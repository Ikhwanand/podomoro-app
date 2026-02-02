"""
PomoVision Backend API

AI-powered focus monitoring for Pomodoro productivity.
Uses MediaPipe for face detection and pose estimation.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.api import router
from app.config import settings

# Configure logging
logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="""
    ## PomoVision API
    
    AI-powered focus monitoring for Pomodoro productivity app.
    
    ### Features:
    - **Face Detection**: Detects if user is present at workstation
    - **Pose Detection**: Detects if user is sitting or standing
    - **Gaze Tracking**: Detects if user is looking at screen
    - **Focus Status**: Combines all signals to determine focus level
    
    ### Endpoints:
    - `POST /api/analyze` - Analyze webcam frame
    - `POST /api/reset` - Reset analyzer state (call on pause/break)
    - `GET /api/health` - Health check
    - `GET /api/status` - Get configuration and status
    """,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(router)


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup."""
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    logger.info(f"CORS origins: {settings.CORS_ORIGINS}")
    logger.info("API documentation available at /docs")


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown."""
    logger.info("Shutting down PomoVision API")


# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with API info."""
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/api/health",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=settings.DEBUG)
