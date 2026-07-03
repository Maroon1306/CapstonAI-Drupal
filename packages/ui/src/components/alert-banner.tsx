import { AlertTriangle } from "lucide-react";

interface AlertBannerProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function AlertBanner({ message, actionLabel, onAction }: AlertBannerProps) {
  return (
    <div className="mb-3 flex items-center gap-2 rounded-lg border border-cream-400 bg-cream-100 px-3 py-2">
      <AlertTriangle size={14} className="flex-shrink-0 text-cream-600" />
      <p className="flex-1 text-xs text-capston-black/80">{message}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="rounded-md bg-cream-300 px-2.5 py-1 text-[11px] font-semibold text-capston-black hover:bg-cream-400"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}