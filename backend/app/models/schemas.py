from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum
from datetime import datetime


class WarningType(str, Enum):
    """Types of warnings that can be triggered."""

    FACE_NOT_DETECTED = "face_not_detected"
    USER_STANDING = "user_standing"
    USER_AWAY = "user_away"
    PHONE_DETECTED = "phone_detected"
    LOOKING_AWAY = "looking_away"


class Warning(BaseModel):
    """A warning triggered by the vision system."""

    type: WarningType
    message: str
    severity: str = "medium"  # low, medium, high
    timestamp: datetime = Field(default_factory=datetime.now)


class FaceData(BaseModel):
    """Face detection results."""

    detected: bool = False
    confidence: float = 0.0
    position: Optional[dict] = None  # x, y, width, height
    looking_at_screen: bool = True


class PoseData(BaseModel):
    """Pose detection results."""

    detected: bool = False
    confidence: float = 0.0
    is_sitting: bool = True
    is_standing: bool = False
    shoulder_position: Optional[dict] = None  # For posture analysis


class PhoneData(BaseModel):
    """Phone detection results."""

    detected: bool = False
    count: int = 0
    confidence: float = 0.0
    boxes: list = []  # List of bounding boxes


class FocusStatus(str, Enum):
    """Overall focus status of the user."""

    FOCUSED = "focused"
    DISTRACTED = "distracted"
    AWAY = "away"
    UNKNOWN = "unknown"


class AnalysisRequest(BaseModel):
    """Request body for image analysis."""

    image: str = Field(..., description="Base64 encoded image data")
    session_id: Optional[str] = Field(None, description="Session identifier")
    timestamp: Optional[datetime] = Field(default_factory=datetime.now)


class AnalysisResponse(BaseModel):
    """Response from image analysis."""

    success: bool = True
    status: FocusStatus = FocusStatus.UNKNOWN
    focused: bool = True
    warnings: list[Warning] = []
    face: FaceData = Field(default_factory=FaceData)
    pose: PoseData = Field(default_factory=PoseData)
    phone: PhoneData = Field(default_factory=PhoneData)
    message: str = "Analysis complete"
    processing_time_ms: float = 0.0
    timestamp: datetime = Field(default_factory=datetime.now)
