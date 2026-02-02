import mediapipe as mp
import numpy as np
from typing import Optional
import logging

from app.models import FaceData
from app.config import settings

logger = logging.getLogger(__name__)


class FaceDetector:
    """Face detection service using MediaPipe."""

    def __init__(self):
        """Initialize MediaPipe Face Detection."""
        self.mp_face_detection = mp.solutions.face_detection
        self.mp_face_mesh = mp.solutions.face_mesh

        # Face detection for presence
        self.face_detection = self.mp_face_detection.FaceDetection(
            model_selection=0,  # 0 for short-range (within 2 meters)
            min_detection_confidence=settings.FACE_DETECTION_CONFIDENCE,
        )

        # Face mesh for gaze direction (optional, more detailed)
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=settings.FACE_DETECTION_CONFIDENCE,
            min_tracking_confidence=0.5,
        )

        logger.info("FaceDetector initialized")

    def detect(self, image: np.ndarray) -> FaceData:
        """
        Detect face in the image.

        Args:
            image: RGB image as numpy array

        Returns:
            FaceData object with detection results
        """
        try:
            # Run face detection
            results = self.face_detection.process(image)

            if not results.detections:
                return FaceData(detected=False, confidence=0.0, looking_at_screen=False)

            # Get the first (most prominent) face
            detection = results.detections[0]
            confidence = detection.score[0]

            # Get bounding box
            bbox = detection.location_data.relative_bounding_box
            h, w = image.shape[:2]

            position = {
                "x": int(bbox.xmin * w),
                "y": int(bbox.ymin * h),
                "width": int(bbox.width * w),
                "height": int(bbox.height * h),
            }

            # Check if looking at screen using face mesh
            looking_at_screen = self._check_gaze_direction(image)

            return FaceData(
                detected=True,
                confidence=float(confidence),
                position=position,
                looking_at_screen=looking_at_screen,
            )

        except Exception as e:
            logger.error(f"Face detection error: {e}")
            return FaceData(detected=False, confidence=0.0)

    def _check_gaze_direction(self, image: np.ndarray) -> bool:
        """
        Check if user is looking at the screen based on face orientation.
        Uses face mesh landmarks to estimate head pose.

        Args:
            image: RGB image as numpy array

        Returns:
            True if user appears to be looking at screen
        """
        try:
            results = self.face_mesh.process(image)

            if not results.multi_face_landmarks:
                return True  # Assume looking if we can't determine

            landmarks = results.multi_face_landmarks[0].landmark

            # Key landmarks for head pose estimation
            # Nose tip (1), Chin (152), Left eye corner (33), Right eye corner (263)
            nose = landmarks[1]
            left_eye = landmarks[33]
            right_eye = landmarks[263]

            # Simple check: if nose is roughly between eyes horizontally,
            # user is likely facing forward
            eye_center_x = (left_eye.x + right_eye.x) / 2
            nose_offset = abs(nose.x - eye_center_x)

            # If nose is too far from center, user might be looking away
            # Threshold of 0.1 (10% of face width)
            is_facing_forward = nose_offset < 0.1

            return is_facing_forward

        except Exception as e:
            logger.error(f"Gaze direction check error: {e}")
            return True  # Default to looking at screen if error

    def close(self):
        """Release resources."""
        self.face_detection.close()
        self.face_mesh.close()
        logger.info("FaceDetector closed")
