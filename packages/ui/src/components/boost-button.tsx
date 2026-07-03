import { useTranslation } from "react-i18next";
import { cn } from "../lib/utils";

interface BoostButtonProps {
  onBoost: () => void;
  disabled?: boolean;
  className?: string;
}

export function BoostButton({ onBoost, disabled, className }: BoostButtonProps) {
  const { t } = useTranslation();

  return (
    <button
      onClick={onBoost}
      disabled={disabled}
      className={cn(
        "w-full rounded-xl bg-cream-300 px-6 py-4 text-lg font-bold text-capston-black border-2 border-capston-black shadow-capston-3d transition-all hover:bg-cream-400 active:shadow-capston-3d-xs active:translate-x-[2px] active:translate-y-[2px] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    >
      {t("boost.button")}
    </button>
  );
}
