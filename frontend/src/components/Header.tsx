import { FaEye, FaCog } from "react-icons/fa";

interface HeaderProps {
  onSettingsClick?: () => void;
}

export function Header({ onSettingsClick }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 glass-strong">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <FaEye className="text-white" size={18} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">PomoVision</h1>
            <p className="text-xs text-slate-500">AI Focus Guardian</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={onSettingsClick}
            className="btn-icon bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all"
            title="Settings"
          >
            <FaCog size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
