import type { TimerMode, TimerState } from "../types";

interface TimerProps {
  timeRemaining: number;
  formattedTime: string;
  progress: number;
  timerMode: TimerMode;
  timerState: TimerState;
  sessionsCompleted: number;
}

export function Timer({
  formattedTime,
  progress,
  timerMode,
  timerState,
  sessionsCompleted,
}: TimerProps) {
  // SVG circle properties
  const size = 320;
  const strokeWidth = 12;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const isRunning = timerState === "running";
  const isWork = timerMode === "work";

  // Get status text
  const getStatusText = () => {
    if (timerState === "idle") return "Ready to focus";
    if (timerState === "paused") return "Paused";
    if (timerMode === "work") return "Focus Time";
    if (timerMode === "break") return "Short Break";
    return "Long Break";
  };

  // Get gradient colors based on mode
  const gradientColors = isWork
    ? { start: "#ef4444", end: "#f97316" }
    : { start: "#22c55e", end: "#06b6d4" };

  return (
    <div className="relative flex flex-col items-center">
      {/* Glow effect behind timer */}
      <div
        className={`absolute w-80 h-80 rounded-full blur-3xl opacity-30 transition-colors duration-500 ${
          isWork ? "bg-red-500" : "bg-green-500"
        }`}
      />

      {/* Timer Ring */}
      <div className="relative">
        <svg width={size} height={size} className="timer-ring">
          {/* Gradient definitions */}
          <defs>
            <linearGradient
              id="gradient-work"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient
              id="gradient-break"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>

          {/* Background ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="timer-ring-bg"
          />

          {/* Progress ring */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={`timer-ring-progress ${isWork ? "work" : "break"}`}
            style={{
              stroke: `url(#gradient-${isWork ? "work" : "break"})`,
            }}
          />

          {/* Pulse circle when running */}
          {isRunning && (
            <circle
              cx={center}
              cy={center}
              r={radius + 20}
              fill="none"
              strokeWidth={2}
              stroke={gradientColors.start}
              opacity={0.3}
              className="pulse-animation origin-center"
              style={{ transformOrigin: `${center}px ${center}px` }}
            />
          )}
        </svg>

        {/* Timer content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {/* Time display */}
          <span
            className="text-7xl font-bold tracking-tight"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {formattedTime}
          </span>

          {/* Status text */}
          <span className="text-lg text-slate-400 mt-2">{getStatusText()}</span>

          {/* Session counter */}
          <div className="flex items-center gap-2 mt-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i < sessionsCompleted % 4
                    ? isWork
                      ? "bg-red-500"
                      : "bg-green-500"
                    : "bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Sessions completed badge */}
      {sessionsCompleted > 0 && (
        <div className="mt-6 glass px-4 py-2 rounded-full">
          <span className="text-sm text-slate-400">
            {sessionsCompleted} session{sessionsCompleted > 1 ? "s" : ""}{" "}
            completed
          </span>
        </div>
      )}
    </div>
  );
}
