// API Types
export interface AnalysisRequest {
  image: string;
  session_id?: string;
}

export interface FaceData {
  detected: boolean;
  confidence: number;
  position?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  looking_at_screen: boolean;
}

export interface PoseData {
  detected: boolean;
  confidence: number;
  is_sitting: boolean;
  is_standing: boolean;
  shoulder_position?: {
    left: { x: number; y: number };
    right: { x: number; y: number };
    center_y: number;
  };
}

export type WarningType =
  | "face_not_detected"
  | "user_standing"
  | "user_away"
  | "phone_detected"
  | "looking_away";

export interface Warning {
  type: WarningType;
  message: string;
  severity: "low" | "medium" | "high";
  timestamp: string;
}

export type FocusStatus = "focused" | "distracted" | "away" | "unknown";

export interface AnalysisResponse {
  success: boolean;
  status: FocusStatus;
  focused: boolean;
  warnings: Warning[];
  face: FaceData;
  pose: PoseData;
  message: string;
  processing_time_ms: number;
  timestamp: string;
}

// Timer Types
export type TimerMode = "work" | "break" | "longBreak";

export interface TimerSettings {
  workDuration: number; // in seconds
  breakDuration: number; // in seconds
  longBreakDuration: number; // in seconds
  sessionsBeforeLongBreak: number;
}

export type TimerState = "idle" | "running" | "paused";

// App State
export interface AppState {
  timerMode: TimerMode;
  timerState: TimerState;
  timeRemaining: number;
  sessionsCompleted: number;
  focusStatus: FocusStatus;
  warnings: Warning[];
  isMonitoring: boolean;
}
