from fastapi import APIRouter, HTTPException
from datetime import datetime
import logging

from app.models import AnalysisRequest, AnalysisResponse, FocusStatus
from app.services import VisionAnalyzer
from app.config import settings

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["Vision Analysis"])

# Initialize vision analyzer (singleton)
vision_analyzer = VisionAnalyzer()


@router.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "timestamp": datetime.now().isoformat(),
    }


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_frame(request: AnalysisRequest):
    """
    Analyze a webcam frame for focus detection.

    Accepts a base64 encoded image and returns:
    - Focus status (focused, distracted, away)
    - Warnings (face not detected, standing, looking away, etc.)
    - Face and pose detection details

    Args:
        request: AnalysisRequest with base64 image

    Returns:
        AnalysisResponse with detection results
    """
    try:
        result = vision_analyzer.analyze(request)

        if not result.success:
            logger.warning(f"Analysis failed: {result.message}")

        return result

    except Exception as e:
        logger.error(f"Analysis endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/reset")
async def reset_analyzer():
    """
    Reset the vision analyzer state.

    Call this when:
    - Timer is paused
    - Timer is stopped
    - Break time starts

    This clears tracking state (face absent timer, standing timer, etc.)
    """
    try:
        vision_analyzer.reset_state()
        return {
            "success": True,
            "message": "Analyzer state reset successfully",
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        logger.error(f"Reset error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/status")
async def get_status():
    """
    Get current analyzer status and configuration.
    """
    return {
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "config": {
            "face_detection_confidence": settings.FACE_DETECTION_CONFIDENCE,
            "pose_detection_confidence": settings.POSE_DETECTION_CONFIDENCE,
            "face_absent_threshold_seconds": settings.FACE_ABSENT_THRESHOLD,
            "standing_threshold_seconds": settings.STANDING_THRESHOLD,
        },
        "timestamp": datetime.now().isoformat(),
    }
