import { useState, useEffect, useCallback, useRef } from "react";
import type { TimerMode, TimerState, TimerSettings } from "../types";

interface UseTimerReturn {
  timeRemaining: number;
  timerMode: TimerMode;
  timerState: TimerState;
  sessionsCompleted: number;
  progress: number;
  formattedTime: string;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  skip: () => void;
  setSettings: (settings: Partial<TimerSettings>) => void;
  settings: TimerSettings;
}

const DEFAULT_SETTINGS: TimerSettings = {
  workDuration: 25 * 60, // 25 minutes
  breakDuration: 5 * 60, // 5 minutes
  longBreakDuration: 15 * 60, // 15 minutes
  sessionsBeforeLongBreak: 4,
};

export function useTimer(
  onStateChange?: (state: TimerState, mode: TimerMode) => void,
): UseTimerReturn {
  const [settings, setSettingsState] =
    useState<TimerSettings>(DEFAULT_SETTINGS);
  const [timerMode, setTimerMode] = useState<TimerMode>("work");
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [timeRemaining, setTimeRemaining] = useState(settings.workDuration);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  const intervalRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Calculate progress (0 to 1)
  const getTotalDuration = useCallback(() => {
    switch (timerMode) {
      case "work":
        return settings.workDuration;
      case "break":
        return settings.breakDuration;
      case "longBreak":
        return settings.longBreakDuration;
    }
  }, [timerMode, settings]);

  const progress = 1 - timeRemaining / getTotalDuration();

  // Format time as MM:SS
  const formattedTime = `${Math.floor(timeRemaining / 60)
    .toString()
    .padStart(2, "0")}:${(timeRemaining % 60).toString().padStart(2, "0")}`;

  // Play notification sound
  const playSound = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(
        "data:audio/wav;base64,UklGRhwMAABXQVZFZm10IBAAAAABAAEAgD4AAIA+AAABAAgAZGF0YfgLAACAg" +
          "ICAg4SEhoeIiImLjI2Oj5GSk5SVlpeYmZqbnJ2en6ChoqOkpaanqKmqq6ytrq+wsbKztLW2t7i5uru8vb6/",
      );
    }
    audioRef.current.play().catch(() => {});
  }, []);

  // Switch to next mode
  const switchMode = useCallback(() => {
    playSound();

    if (timerMode === "work") {
      const newSessions = sessionsCompleted + 1;
      setSessionsCompleted(newSessions);

      if (newSessions % settings.sessionsBeforeLongBreak === 0) {
        setTimerMode("longBreak");
        setTimeRemaining(settings.longBreakDuration);
      } else {
        setTimerMode("break");
        setTimeRemaining(settings.breakDuration);
      }
    } else {
      setTimerMode("work");
      setTimeRemaining(settings.workDuration);
    }

    setTimerState("idle");
  }, [timerMode, sessionsCompleted, settings, playSound]);

  // Timer tick effect
  useEffect(() => {
    if (timerState === "running") {
      intervalRef.current = window.setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            switchMode();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState, switchMode]);

  // Notify parent of state changes
  useEffect(() => {
    onStateChange?.(timerState, timerMode);
  }, [timerState, timerMode, onStateChange]);

  // Control functions
  const start = useCallback(() => {
    setTimerState("running");
  }, []);

  const pause = useCallback(() => {
    setTimerState("paused");
  }, []);

  const resume = useCallback(() => {
    setTimerState("running");
  }, []);

  const reset = useCallback(() => {
    setTimerState("idle");
    setTimerMode("work");
    setTimeRemaining(settings.workDuration);
    setSessionsCompleted(0);
  }, [settings.workDuration]);

  const skip = useCallback(() => {
    switchMode();
  }, [switchMode]);

  const setSettings = useCallback(
    (newSettings: Partial<TimerSettings>) => {
      setSettingsState((prev) => {
        const updated = { ...prev, ...newSettings };
        // Reset timer if duration changed
        if (newSettings.workDuration && timerState === "idle") {
          setTimeRemaining(newSettings.workDuration);
        }
        return updated;
      });
    },
    [timerState],
  );

  return {
    timeRemaining,
    timerMode,
    timerState,
    sessionsCompleted,
    progress,
    formattedTime,
    start,
    pause,
    resume,
    reset,
    skip,
    setSettings,
    settings,
  };
}
