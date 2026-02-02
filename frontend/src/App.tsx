import { useState, useCallback, useEffect } from "react";
import {
  Header,
  Timer,
  Controls,
  Webcam,
  StatusBar,
  Warnings,
  Settings,
  MusicPlayer,
} from "./components";
import { useTimer, useWebcam, useVisionAnalysis } from "./hooks";
import type { TimerState, TimerMode } from "./types";

function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Timer hook
  const handleTimerStateChange = useCallback(
    (state: TimerState, mode: TimerMode) => {
      // Will be used to control monitoring
      console.log("Timer state changed:", state, mode);
    },
    [],
  );

  const timer = useTimer(handleTimerStateChange);

  // Webcam hook
  const webcam = useWebcam();

  // Vision analysis hook
  const vision = useVisionAnalysis();

  // Handle webcam toggle
  const handleWebcamToggle = async () => {
    if (webcam.isActive) {
      webcam.stop();
      vision.stopMonitoring();
    } else {
      await webcam.start();
    }
  };

  // Start/stop monitoring based on timer state
  useEffect(() => {
    const isWorking =
      timer.timerState === "running" && timer.timerMode === "work";

    if (isWorking && webcam.isActive && !vision.isMonitoring) {
      vision.startMonitoring(webcam.captureFrame);
    } else if (!isWorking && vision.isMonitoring) {
      vision.stopMonitoring();
      vision.reset();
    }
  }, [
    timer.timerState,
    timer.timerMode,
    webcam.isActive,
    vision.isMonitoring,
    webcam.captureFrame,
    vision,
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <Header onSettingsClick={() => setSettingsOpen(true)} />

      {/* Warnings Toast */}
      <Warnings warnings={vision.warnings} />

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 pt-24 pb-8">
        <div className="w-full max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Timer Section */}
            <div className="flex flex-col items-center">
              {/* Status Badge */}
              <div className="mb-8">
                <StatusBar
                  focusStatus={vision.focusStatus}
                  timerMode={timer.timerMode}
                  timerState={timer.timerState}
                  isMonitoring={vision.isMonitoring}
                />
              </div>

              {/* Timer */}
              <Timer
                timeRemaining={timer.timeRemaining}
                formattedTime={timer.formattedTime}
                progress={timer.progress}
                timerMode={timer.timerMode}
                timerState={timer.timerState}
                sessionsCompleted={timer.sessionsCompleted}
              />

              {/* Controls */}
              <Controls
                timerState={timer.timerState}
                timerMode={timer.timerMode}
                onStart={timer.start}
                onPause={timer.pause}
                onResume={timer.resume}
                onReset={timer.reset}
                onSkip={timer.skip}
              />
            </div>

            {/* Right: Webcam Section */}
            <div className="flex flex-col items-center lg:items-start">
              <div className="glass p-6 rounded-2xl w-full max-w-sm">
                <h3 className="text-lg font-semibold text-white mb-4 text-center lg:text-left">
                  AI Focus Guardian
                </h3>
                <Webcam
                  videoRef={webcam.videoRef}
                  canvasRef={webcam.canvasRef}
                  isActive={webcam.isActive}
                  isLoading={webcam.isLoading}
                  error={webcam.error}
                  focusStatus={vision.focusStatus}
                  isMonitoring={vision.isMonitoring}
                  onToggle={handleWebcamToggle}
                />
              </div>

              {/* Info Card */}
              <div className="glass p-4 rounded-xl mt-4 w-full max-w-sm">
                <p className="text-sm text-slate-400 text-center lg:text-left">
                  📸 Turn on camera and start the timer. AI will monitor your
                  focus and alert you if you get distracted, leave your seat, or
                  use your phone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      <Settings
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={timer.settings}
        onSave={timer.setSettings}
      />

      {/* Music Player */}
      <MusicPlayer />
    </div>
  );
}

export default App;
