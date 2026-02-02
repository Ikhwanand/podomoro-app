import mediapipe as mp
import numpy as np
from typing import Optional
import logging

from app.models import PoseData
from app.config import settings

logger = logging.getLogger(__name__)


class PoseDetector:
    """Pose detection service using MediaPipe."""

    # MediaPipe Pose landmark indices
    NOSE = 0
    LEFT_SHOULDER = 11
    RIGHT_SHOULDER = 12
    LEFT_HIP = 23
    RIGHT_HIP = 24
    LEFT_KNEE = 25
    RIGHT_KNEE = 26

    def __init__(self):
        """Initialize MediaPipe Pose Detection."""
        self.mp_pose = mp.solutions.pose

        self.pose = self.mp_pose.Pose(
            static_image_mode=False,  # For video stream
            model_complexity=1,  # 0, 1, or 2 (higher = more accurate but slower)
            enable_segmentation=False,
            min_detection_confidence=settings.POSE_DETECTION_CONFIDENCE,
            min_tracking_confidence=0.5,
        )

        # Store previous state for smoothing
        self._previous_sitting = True

        logger.info("PoseDetector initialized")

    def detect(self, image: np.ndarray) -> PoseData:
        """
        Detect pose in the image and determine if user is sitting or standing.

        Args:
            image: RGB image as numpy array

        Returns:
            PoseData object with detection results
        """
        try:
            results = self.pose.process(image)

            if not results.pose_landmarks:
                return PoseData(
                    detected=False,
                    confidence=0.0,
                    is_sitting=self._previous_sitting,  # Keep previous state
                    is_standing=not self._previous_sitting,
                )

            landmarks = results.pose_landmarks.landmark

            # Calculate visibility/confidence as average of key landmarks
            key_landmarks = [
                landmarks[self.LEFT_SHOULDER],
                landmarks[self.RIGHT_SHOULDER],
                landmarks[self.LEFT_HIP],
                landmarks[self.RIGHT_HIP],
            ]

            avg_confidence = np.mean([lm.visibility for lm in key_landmarks])

            # Determine sitting vs standing
            is_sitting = self._is_sitting(landmarks, image.shape)
            is_standing = not is_sitting

            # Update previous state
            self._previous_sitting = is_sitting

            # Get shoulder position for posture analysis
            left_shoulder = landmarks[self.LEFT_SHOULDER]
            right_shoulder = landmarks[self.RIGHT_SHOULDER]
            h, w = image.shape[:2]

            shoulder_position = {
                "left": {"x": int(left_shoulder.x * w), "y": int(left_shoulder.y * h)},
                "right": {
                    "x": int(right_shoulder.x * w),
                    "y": int(right_shoulder.y * h),
                },
                "center_y": int(((left_shoulder.y + right_shoulder.y) / 2) * h),
            }

            return PoseData(
                detected=True,
                confidence=float(avg_confidence),
                is_sitting=is_sitting,
                is_standing=is_standing,
                shoulder_position=shoulder_position,
            )

        except Exception as e:
            logger.error(f"Pose detection error: {e}")
            return PoseData(detected=False, confidence=0.0)

    def _is_sitting(self, landmarks: list, image_shape: tuple) -> bool:
        """
        Determine if the user is sitting based on landmark positions.

        Logic:
        - When sitting, hips are typically at a similar or lower Y position compared to when standing
        - The ratio of torso length to visible body changes
        - Shoulders are typically higher in frame when sitting at a desk

        Args:
            landmarks: MediaPipe pose landmarks
            image_shape: Image dimensions (height, width, channels)

        Returns:
            True if user appears to be sitting
        """
        h, w = image_shape[:2]

        # Get key landmark positions
        left_shoulder = landmarks[self.LEFT_SHOULDER]
        right_shoulder = landmarks[self.RIGHT_SHOULDER]
        left_hip = landmarks[self.LEFT_HIP]
        right_hip = landmarks[self.RIGHT_HIP]

        # Check visibility - if hips are not visible, user is likely sitting at desk
        hip_visibility = (left_hip.visibility + right_hip.visibility) / 2
        shoulder_visibility = (left_shoulder.visibility + right_shoulder.visibility) / 2

        # If hips are barely visible but shoulders are clear, likely sitting
        if hip_visibility < 0.3 and shoulder_visibility > 0.5:
            return True

        # If we can see both, check the relative positions
        if hip_visibility > 0.3:
            # Calculate shoulder center and hip center Y positions
            shoulder_center_y = (left_shoulder.y + right_shoulder.y) / 2
            hip_center_y = (left_hip.y + right_hip.y) / 2

            # Torso length (normalized)
            torso_length = hip_center_y - shoulder_center_y

            # When standing, shoulders are typically in upper 30-50% of frame
            # When sitting at desk, shoulders are in upper 20-40% of frame
            # The key is the shoulder position in frame

            # If shoulders are in the upper portion and torso is short, likely sitting
            if shoulder_center_y < 0.4 and torso_length < 0.25:
                return True

            # If we can see a long torso with hips visible, likely standing
            if torso_length > 0.3 and hip_center_y > 0.6:
                return False

        # Check for knees - if visible and high in frame, likely standing
        left_knee = landmarks[self.LEFT_KNEE]
        right_knee = landmarks[self.RIGHT_KNEE]
        knee_visibility = (left_knee.visibility + right_knee.visibility) / 2

        if knee_visibility > 0.5:
            knee_center_y = (left_knee.y + right_knee.y) / 2
            # If knees are visible in frame, user is likely standing
            if knee_center_y < 0.95:  # Knees visible above bottom of frame
                return False

        # Default to sitting (most common for desk work)
        return True

    def close(self):
        """Release resources."""
        self.pose.close()
        logger.info("PoseDetector closed")
