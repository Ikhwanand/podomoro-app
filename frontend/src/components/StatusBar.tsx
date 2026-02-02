import {
  FaCheckCircle,
  FaExclamationCircle,
  FaTimesCircle,
  FaCoffee,
  FaPause,
} from "react-icons/fa";
import type { FocusStatus, TimerMode, TimerState } from "../types";

interface StatusBarProps {
  focusStatus: FocusStatus;
  timerMode: TimerMode;
  timerState: TimerState;
  isMonitoring: boolean;
}

export function StatusBar({
  focusStatus,
  timerMode,
  timerState,
  isMonitoring,
}: StatusBarProps) {
  // Determine what status to show
  const getDisplayStatus = () => {
    if (timerState === "idle") {
      return { type: "ready", label: "Ready", icon: FaCheckCircle };
    }
    if (timerState === "paused") {
      return { type: "paused", label: "Paused", icon: FaPause };
    }
    if (timerMode !== "work") {
      return {
        type: "break",
        label: timerMode === "longBreak" ? "Long Break" : "Break",
        icon: FaCoffee,
      };
    }
    if (!isMonitoring) {
      return { type: "ready", label: "Working", icon: FaCheckCircle };
    }

    switch (focusStatus) {
      case "focused":
        return { type: "focused", label: "Focused", icon: FaCheckCircle };
      case "distracted":
        return {
          type: "distracted",
          label: "Distracted",
          icon: FaExclamationCircle,
        };
      case "away":
        return { type: "away", label: "Away", icon: FaTimesCircle };
      default:
        return { type: "unknown", label: "Analyzing...", icon: FaCheckCircle };
    }
  };

  const status = getDisplayStatus();
  const StatusIcon = status.icon;

  return (
    <div className="flex items-center justify-center">
      <div className={`status-badge ${status.type}`}>
        <StatusIcon size={14} />
        <span>{status.label}</span>
      </div>
    </div>
  );
}
