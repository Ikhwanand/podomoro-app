import { useState, useCallback, useRef, useEffect } from "react";
import axios from "axios";
import type { AnalysisResponse, FocusStatus, Warning } from "../types";

// Import alert sound
import alertSound from "../assets/alert-102266.mp3";

const API_BASE_URL = import.meta.env.VITE_API_BASE;

interface UseVisionAnalysisReturn {
  focusStatus: FocusStatus;
  warnings: Warning[];
  isAnalyzing: boolean;
  lastAnalysis: AnalysisResponse | null;
  error: string | null;
  analyze: (imageData: string) => Promise<AnalysisResponse | null>;
  reset: () => Promise<void>;
  startMonitoring: (captureFrame: () => string | null) => void;
  stopMonitoring: () => void;
  isMonitoring: boolean;
}

export function useVisionAnalysis(): UseVisionAnalysisReturn {
  const [focusStatus, setFocusStatus] = useState<FocusStatus>("unknown");
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<AnalysisResponse | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);

  const monitoringIntervalRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastAlertTimeRef = useRef<number>(0);

  // Initialize audio on mount
  useEffect(() => {
    audioRef.current = new Audio(alertSound);
    audioRef.current.volume = 0.7;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Play alert sound with cooldown (don't spam)
  const playAlertSound = useCallback(() => {
    const now = Date.now();
    const cooldownMs = 3000; // 3 second cooldown between alerts

    if (now - lastAlertTimeRef.current > cooldownMs && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((err) => {
        console.warn("Failed to play alert sound:", err);
      });
      lastAlertTimeRef.current = now;
    }
  }, []);

  const analyze = useCallback(
    async (imageData: string): Promise<AnalysisResponse | null> => {
      try {
        setIsAnalyzing(true);
        setError(null);

        const response = await axios.post<AnalysisResponse>(
          `${API_BASE_URL}/api/analyze`,
          { image: imageData },
          {
            headers: {
              "Content-Type": "application/json",
            },
            timeout: 5000,
          },
        );

        const result = response.data;
        setLastAnalysis(result);
        setFocusStatus(result.status);
        setWarnings(result.warnings);

        // Play alert sound if there are high severity warnings
        if (result.warnings && result.warnings.length > 0) {
          const hasHighSeverity = result.warnings.some(
            (w) => w.severity === "high",
          );
          if (hasHighSeverity) {
            playAlertSound();
          }
        }

        return result;
      } catch (err) {
        const message = axios.isAxiosError(err)
          ? err.response?.data?.detail || err.message
          : "Analysis failed";
        setError(message);
        console.error("Vision analysis error:", err);
        return null;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [playAlertSound],
  );

  const reset = useCallback(async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/reset`);
      setFocusStatus("unknown");
      setWarnings([]);
      setLastAnalysis(null);
      setError(null);
    } catch (err) {
      console.error("Reset failed:", err);
    }
  }, []);

  const startMonitoring = useCallback(
    (captureFrame: () => string | null) => {
      if (monitoringIntervalRef.current) {
        clearInterval(monitoringIntervalRef.current);
      }

      setIsMonitoring(true);

      // Analyze every 1.5 seconds
      monitoringIntervalRef.current = window.setInterval(async () => {
        const frame = captureFrame();
        if (frame) {
          await analyze(frame);
        }
      }, 1500);
    },
    [analyze],
  );

  const stopMonitoring = useCallback(() => {
    if (monitoringIntervalRef.current) {
      clearInterval(monitoringIntervalRef.current);
      monitoringIntervalRef.current = null;
    }
    setIsMonitoring(false);
    setWarnings([]);
  }, []);

  return {
    focusStatus,
    warnings,
    isAnalyzing,
    lastAnalysis,
    error,
    analyze,
    reset,
    startMonitoring,
    stopMonitoring,
    isMonitoring,
  };
}
