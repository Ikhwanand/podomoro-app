import { FaPlay, FaPause, FaRedo, FaForward } from "react-icons/fa";
import type { TimerState, TimerMode } from "../types";

interface ControlsProps {
  timerState: TimerState;
  timerMode: TimerMode;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSkip: () => void;
}

export function Controls({
  timerState,
  timerMode,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkip,
}: ControlsProps) {
  const isIdle = timerState === "idle";
  const isRunning = timerState === "running";
  const isWork = timerMode === "work";

  return (
    <div className="flex items-center justify-center gap-4 mt-8">
      {/* Reset Button */}
      {!isIdle && (
        <button
          onClick={onReset}
          className="btn-icon bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all"
          title="Reset"
        >
          <FaRedo size={16} />
        </button>
      )}

      {/* Main Play/Pause Button */}
      <button
        onClick={isIdle ? onStart : isRunning ? onPause : onResume}
        className={`
          w-16 h-16 rounded-full flex items-center justify-center
          font-semibold text-white transition-all duration-300
          shadow-lg hover:scale-105 active:scale-95
          ${
            isWork
              ? "bg-linear-to-r from-red-500 to-orange-500 shadow-red-500/30"
              : "bg-linear-to-r from-green-500 to-cyan-500 shadow-green-500/30"
          }
        `}
      >
        {isRunning ? (
          <FaPause size={20} />
        ) : (
          <FaPlay size={20} className="ml-1" />
        )}
      </button>

      {/* Skip Button */}
      {!isIdle && (
        <button
          onClick={onSkip}
          className="btn-icon bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all"
          title="Skip to next"
        >
          <FaForward size={16} />
        </button>
      )}

      {/* Start Button (large) - Only show when idle */}
      {isIdle && (
        <div className="absolute -bottom-24">
          <p className="text-center text-slate-500 text-sm">
            Press play to start focusing
          </p>
        </div>
      )}
    </div>
  );
}
