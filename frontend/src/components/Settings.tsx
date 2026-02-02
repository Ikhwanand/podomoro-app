import { useState, useEffect } from "react";
import { FaTimes } from "react-icons/fa";
import type { TimerSettings } from "../types";

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TimerSettings;
  onSave: (settings: Partial<TimerSettings>) => void;
}

export function Settings({ isOpen, onClose, settings, onSave }: SettingsProps) {
  const [localSettings, setLocalSettings] = useState({
    workMinutes: settings.workDuration / 60,
    breakMinutes: settings.breakDuration / 60,
    longBreakMinutes: settings.longBreakDuration / 60,
    sessions: settings.sessionsBeforeLongBreak,
  });

  useEffect(() => {
    setLocalSettings({
      workMinutes: settings.workDuration / 60,
      breakMinutes: settings.breakDuration / 60,
      longBreakMinutes: settings.longBreakDuration / 60,
      sessions: settings.sessionsBeforeLongBreak,
    });
  }, [settings]);

  const handleSave = () => {
    onSave({
      workDuration: localSettings.workMinutes * 60,
      breakDuration: localSettings.breakMinutes * 60,
      longBreakDuration: localSettings.longBreakMinutes * 60,
      sessionsBeforeLongBreak: localSettings.sessions,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md glass-strong rounded-2xl p-6 fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="btn-icon bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <FaTimes size={16} />
          </button>
        </div>

        {/* Settings Form */}
        <div className="space-y-5">
          {/* Work Duration */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Focus Duration (minutes)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={localSettings.workMinutes}
              onChange={(e) =>
                setLocalSettings((prev) => ({
                  ...prev,
                  workMinutes: parseInt(e.target.value) || 25,
                }))
              }
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Break Duration */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Short Break (minutes)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={localSettings.breakMinutes}
              onChange={(e) =>
                setLocalSettings((prev) => ({
                  ...prev,
                  breakMinutes: parseInt(e.target.value) || 5,
                }))
              }
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Long Break Duration */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Long Break (minutes)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={localSettings.longBreakMinutes}
              onChange={(e) =>
                setLocalSettings((prev) => ({
                  ...prev,
                  longBreakMinutes: parseInt(e.target.value) || 15,
                }))
              }
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Sessions before long break */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Sessions before long break
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={localSettings.sessions}
              onChange={(e) =>
                setLocalSettings((prev) => ({
                  ...prev,
                  sessions: parseInt(e.target.value) || 4,
                }))
              }
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-8">
          <button onClick={onClose} className="flex-1 btn-secondary">
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 btn-primary">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
