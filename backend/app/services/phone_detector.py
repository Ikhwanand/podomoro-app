"""
Phone Detector Service using YOLOv8
Detects cell phones in webcam frames
"""

import numpy as np
import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

# COCO class ID for cell phone is 67
CELL_PHONE_CLASS_ID = 67


class PhoneDetector:
    """Detects cell phones using YOLOv8"""

    def __init__(self, confidence_threshold: float = 0.5):
        self.confidence_threshold = confidence_threshold
        self.model = None
        self._initialized = False

    def initialize(self) -> bool:
        """Initialize the YOLO model"""
        if self._initialized:
            return True

        try:
            from ultralytics import YOLO

            # Use YOLOv8 nano for speed (smallest and fastest model)
            # Model will be downloaded automatically on first use
            self.model = YOLO("yolov8n.pt")
            self._initialized = True
            logger.info("YOLOv8 model initialized successfully")
            return True

        except Exception as e:
            logger.error(f"Failed to initialize YOLO model: {e}")
            return False

    def detect(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Detect phones in the image

        Args:
            image: BGR image as numpy array

        Returns:
            Dictionary with detection results
        """
        result = {
            "detected": False,
            "count": 0,
            "confidence": 0.0,
            "boxes": [],
        }

        if not self._initialized:
            if not self.initialize():
                return result

        try:
            # Run inference (only detect cell phones for efficiency)
            # classes=[67] filters to only detect cell phones
            predictions = self.model(
                image,
                classes=[CELL_PHONE_CLASS_ID],
                conf=self.confidence_threshold,
                verbose=False,
            )

            if predictions and len(predictions) > 0:
                pred = predictions[0]
                boxes = pred.boxes

                if boxes is not None and len(boxes) > 0:
                    phone_detections = []

                    for box in boxes:
                        cls_id = int(box.cls[0])
                        conf = float(box.conf[0])

                        # Double check it's a cell phone
                        if cls_id == CELL_PHONE_CLASS_ID:
                            xyxy = box.xyxy[0].tolist()
                            phone_detections.append(
                                {
                                    "confidence": conf,
                                    "box": {
                                        "x1": xyxy[0],
                                        "y1": xyxy[1],
                                        "x2": xyxy[2],
                                        "y2": xyxy[3],
                                    },
                                }
                            )

                    if phone_detections:
                        result["detected"] = True
                        result["count"] = len(phone_detections)
                        result["confidence"] = max(
                            d["confidence"] for d in phone_detections
                        )
                        result["boxes"] = phone_detections
                        logger.debug(
                            f"Phone detected with confidence: {result['confidence']:.2f}"
                        )

            return result

        except Exception as e:
            logger.error(f"Phone detection error: {e}")
            return result

    def cleanup(self):
        """Cleanup resources"""
        self.model = None
        self._initialized = False
