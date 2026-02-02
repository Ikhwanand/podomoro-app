import type { RefObject } from "react";
import {
  FaVideo,
  FaVideoSlash,
  FaExclamationTriangle,
  FaSpinner,
} from "react-icons/fa";
import type { FocusStatus } from "../types";

interface WebcamProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  isActive: boolean;
  isLoading?: boolean;
  error: string | null;
  focusStatus: FocusStatus;
  isMonitoring: boolean;
  onToggle: () => void;
}

export function Webcam({
  videoRef,
  canvasRef,
  isActive,
  isLoading = false,
  error,
  focusStatus,
  isMonitoring,
  onToggle,
}: WebcamProps) {
  // Get border color based on status
  const getBorderClass = () => {
    if (!isActive || !isMonitoring) return "";
    switch (focusStatus) {
      case "focused":
        return "glow-focused";
      case "distracted":
        return "glow-warning";
      case "away":
        return "glow-danger";
      default:
        return "";
    }
  };

  // Get status indicator color
  const getStatusColor = () => {
    switch (focusStatus) {
      case "focused":
        return "bg-green-500";
      case "distracted":
        return "bg-yellow-500";
      case "away":
        return "bg-red-500";
      default:
        return "bg-slate-500";
    }
  };

  const showWarningOverlay =
    isActive &&
    isMonitoring &&
    focusStatus !== "focused" &&
    focusStatus !== "unknown";

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Webcam container */}
      <div
        className={`webcam-container w-full max-w-sm aspect-4/3 bg-black/50 rounded-xl overflow-hidden transition-shadow duration-500 relative ${getBorderClass()}`}
      >
        {/* Video element - always rendered but visibility controlled */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "scaleX(-1)",
            display: isActive ? "block" : "none",
          }}
        />

        {/* Hidden canvas for frame capture */}
        <canvas ref={canvasRef} style={{ display: "none" }} />

        {/* Loading state */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
            <FaSpinner size={32} className="animate-spin mb-3" />
            <p className="text-sm">Starting camera...</p>
          </div>
        )}

        {/* Camera off state */}
        {!isActive && !isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
            <FaVideoSlash size={40} className="mb-3" />
            <p className="text-sm">Camera is off</p>
            {error && (
              <p className="text-xs text-red-400 mt-2 px-4 text-center">
                {error}
              </p>
            )}
          </div>
        )}

        {/* Monitoring indicator */}
        {isActive && isMonitoring && (
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${getStatusColor()} animate-pulse`}
            />
            <span className="text-xs text-white/70 font-medium">
              AI Monitoring
            </span>
          </div>
        )}

        {/* Status overlay */}
        {showWarningOverlay && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="text-center">
              <FaExclamationTriangle
                className={`mx-auto mb-2 ${
                  focusStatus === "away" ? "text-red-500" : "text-yellow-500"
                }`}
                size={32}
              />
              <p className="text-white font-medium">
                {focusStatus === "away" ? "You left!" : "Stay focused!"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Camera toggle button */}
      <button
        onClick={onToggle}
        disabled={isLoading}
        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
          isLoading
            ? "bg-white/5 text-slate-500 cursor-not-allowed"
            : isActive
              ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
              : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <FaSpinner size={14} className="animate-spin" />
            Starting...
          </span>
        ) : isActive ? (
          <span className="flex items-center gap-2">
            <FaVideoSlash size={14} />
            Turn Off Camera
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <FaVideo size={14} />
            Turn On Camera
          </span>
        )}
      </button>

      {/* Monitoring status */}
      {isActive && (
        <p className="text-xs text-slate-500 text-center">
          {isMonitoring
            ? "AI is watching to help you stay focused"
            : "Start the timer to enable AI monitoring"}
        </p>
      )}
    </div>
  );
}
