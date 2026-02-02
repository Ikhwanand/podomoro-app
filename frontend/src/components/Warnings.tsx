import {
  FaExclamationTriangle,
  FaUserSlash,
  FaWalking,
  FaMobileAlt,
  FaEyeSlash,
} from "react-icons/fa";
import type { Warning, WarningType } from "../types";

interface WarningsProps {
  warnings: Warning[];
}

const warningIcons: Record<WarningType, React.ElementType> = {
  face_not_detected: FaUserSlash,
  user_standing: FaWalking,
  user_away: FaUserSlash,
  phone_detected: FaMobileAlt,
  looking_away: FaEyeSlash,
};

export function Warnings({ warnings }: WarningsProps) {
  if (warnings.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 max-w-sm">
      {warnings.map((warning, index) => {
        const Icon = warningIcons[warning.type] || FaExclamationTriangle;

        return (
          <div
            key={`${warning.type}-${index}`}
            className={`warning-toast ${
              warning.severity === "high"
                ? "border-red-500/50 bg-red-500/15"
                : "border-yellow-500/50 bg-yellow-500/15"
            }`}
          >
            <Icon
              className={
                warning.severity === "high" ? "text-red-400" : "text-yellow-400"
              }
              size={20}
            />
            <p className="text-sm text-white">{warning.message}</p>
          </div>
        );
      })}
    </div>
  );
}
