import base64
import cv2
import numpy as np
from datetime import datetime
from typing import Optional
import logging
import time

from app.models import (
    AnalysisRequest,
    AnalysisResponse,
    FocusStatus,
    Warning,
    WarningType,
    PhoneData,
)
from app.services.face_detector import FaceDetector
from app.services.pose_detector import PoseDetector
from app.services.phone_detector import PhoneDetector
from app.config import settings

logger = logging.getLogger(__name__)


class VisionAnalyzer:
    """
    Main vision analysis orchestrator.
    Combines face, pose, and phone detection to determine user focus status.
    """

    def __init__(self):
        """Initialize all detection services."""
        self.face_detector = FaceDetector()
        self.pose_detector = PoseDetector()
        self.phone_detector = PhoneDetector(
            confidence_threshold=getattr(settings, "PHONE_CONFIDENCE", 0.5)
        )

        # Track state over time for better accuracy
        self._face_absent_start: Optional[datetime] = None
        self._standing_start: Optional[datetime] = None
        self._phone_detected_start: Optional[datetime] = None

        logger.info("VisionAnalyzer initialized with phone detection")

    def analyze(self, request: AnalysisRequest) -> AnalysisResponse:
        """
        Analyze an image and return focus status with warnings.

        Args:
            request: Analysis request with base64 encoded image

        Returns:
            AnalysisResponse with detection results and warnings
        """
        start_time = time.time()
        warnings = []

        try:
            # Decode base64 image
            image = self._decode_image(request.image)

            if image is None:
                return AnalysisResponse(
                    success=False,
                    status=FocusStatus.UNKNOWN,
                    focused=False,
                    message="Failed to decode image",
                    processing_time_ms=self._calc_time(start_time),
                )

            # Run detections
            face_data = self.face_detector.detect(image)
            pose_data = self.pose_detector.detect(image)

            # Phone detection (YOLOv8 expects BGR)
            image_bgr = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)
            phone_result = self.phone_detector.detect(image_bgr)
            phone_data = PhoneData(
                detected=phone_result["detected"],
                count=phone_result["count"],
                confidence=phone_result["confidence"],
                boxes=phone_result["boxes"],
            )

            # Analyze results and generate warnings
            now = datetime.now()

            # Check for phone usage
            if phone_data.detected:
                if self._phone_detected_start is None:
                    self._phone_detected_start = now

                # Warn immediately when phone is detected
                warnings.append(
                    Warning(
                        type=WarningType.PHONE_DETECTED,
                        message="📱 Phone detected! Put it down and stay focused!",
                        severity="high",
                    )
                )
            else:
                self._phone_detected_start = None

            # Check face presence
            if not face_data.detected:
                if self._face_absent_start is None:
                    self._face_absent_start = now

                absent_duration = (now - self._face_absent_start).total_seconds()

                if absent_duration >= settings.FACE_ABSENT_THRESHOLD:
                    warnings.append(
                        Warning(
                            type=WarningType.FACE_NOT_DETECTED,
                            message=f"Face not detected for {absent_duration:.1f} seconds. Where did you go?",
                            severity="high",
                        )
                    )
            else:
                self._face_absent_start = None

                # Check gaze direction
                if not face_data.looking_at_screen:
                    warnings.append(
                        Warning(
                            type=WarningType.LOOKING_AWAY,
                            message="You seem to be looking away. Focus on the screen!",
                            severity="medium",
                        )
                    )

            # Check pose (sitting vs standing)
            if pose_data.detected and pose_data.is_standing:
                if self._standing_start is None:
                    self._standing_start = now

                standing_duration = (now - self._standing_start).total_seconds()

                if standing_duration >= settings.STANDING_THRESHOLD:
                    warnings.append(
                        Warning(
                            type=WarningType.USER_STANDING,
                            message=f"You've been standing for {standing_duration:.1f} seconds. Stay in your work zone!",
                            severity="medium",
                        )
                    )
            else:
                self._standing_start = None

            # Determine overall focus status
            status = self._determine_status(face_data, pose_data, phone_data, warnings)
            focused = status == FocusStatus.FOCUSED

            return AnalysisResponse(
                success=True,
                status=status,
                focused=focused,
                warnings=warnings,
                face=face_data,
                pose=pose_data,
                phone=phone_data,
                message="Analysis complete",
                processing_time_ms=self._calc_time(start_time),
            )

        except Exception as e:
            logger.error(f"Analysis error: {e}")
            return AnalysisResponse(
                success=False,
                status=FocusStatus.UNKNOWN,
                focused=False,
                message=f"Analysis error: {str(e)}",
                processing_time_ms=self._calc_time(start_time),
            )

    def _decode_image(self, base64_string: str) -> Optional[np.ndarray]:
        """
        Decode base64 image string to numpy array.

        Args:
            base64_string: Base64 encoded image (with or without data URL prefix)

        Returns:
            RGB image as numpy array, or None if decoding fails
        """
        try:
            # Remove data URL prefix if present
            if "," in base64_string:
                base64_string = base64_string.split(",")[1]

            # Decode base64
            image_bytes = base64.b64decode(base64_string)

            # Convert to numpy array
            nparr = np.frombuffer(image_bytes, np.uint8)

            # Decode image
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            if image is None:
                return None

            # Convert BGR to RGB (MediaPipe expects RGB)
            image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

            return image_rgb

        except Exception as e:
            logger.error(f"Image decode error: {e}")
            return None

    def _determine_status(
        self, face_data, pose_data, phone_data, warnings
    ) -> FocusStatus:
        """
        Determine overall focus status based on detections and warnings.

        Args:
            face_data: Face detection results
            pose_data: Pose detection results
            phone_data: Phone detection results
            warnings: List of generated warnings

        Returns:
            FocusStatus enum value
        """
        # If phone detected, user is distracted
        if phone_data.detected:
            return FocusStatus.DISTRACTED

        # If face not detected for a while, user is away
        has_face_warning = any(
            w.type == WarningType.FACE_NOT_DETECTED for w in warnings
        )
        if has_face_warning:
            return FocusStatus.AWAY

        # If there are any warnings, user is distracted
        if warnings:
            return FocusStatus.DISTRACTED

        # If face is detected and no warnings, user is focused
        if face_data.detected:
            return FocusStatus.FOCUSED

        return FocusStatus.UNKNOWN

    def _calc_time(self, start_time: float) -> float:
        """Calculate processing time in milliseconds."""
        return (time.time() - start_time) * 1000

    def reset_state(self):
        """Reset tracking state (call when timer pauses/stops)."""
        self._face_absent_start = None
        self._standing_start = None
        self._phone_detected_start = None
        logger.info("VisionAnalyzer state reset")

    def close(self):
        """Release all resources."""
        self.face_detector.close()
        self.pose_detector.close()
        self.phone_detector.cleanup()
        logger.info("VisionAnalyzer closed")
