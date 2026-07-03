import { BoostStatus } from "@capston/types";
import { cn } from "../lib/utils";

interface ActionButtonsProps {
  status: BoostStatus;
  onGenerate: () => void;
  onApply: () => void;
  onUnapply: () => void;
}

export function ActionButtons({
  status,
  onGenerate,
  onApply,
  onUnapply,
}: ActionButtonsProps) {
  return (
    <div className="flex gap-1">
      {status === BoostStatus.NotBoosted && (
        <ActionBtn label="Generate" onClick={onGenerate} variant="primary" />
      )}
      {status === BoostStatus.Boosted && (
        <>
          <ActionBtn label="Apply" onClick={onApply} variant="success" />
          <ActionBtn label="Regenerate" onClick={onGenerate} variant="default" />
        </>
      )}
      {status === BoostStatus.Applied && (
        <ActionBtn label="Unapply" onClick={onUnapply} variant="danger" />
      )}
      {status === BoostStatus.Pending && (
        <span className="rounded px-2 py-1 text-xs text-gray-400">
          Processing...
        </span>
      )}
    </div>
  );
}

function ActionBtn({
  label,
  onClick,
  variant,
}: {
  label: string;
  onClick: () => void;
  variant: "primary" | "success" | "danger" | "default";
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded px-2.5 py-1 text-xs font-medium transition-colors",
        variant === "primary" && "bg-cream-200 text-capston-black hover:bg-cream-300",
        variant === "success" &&
          "bg-[#90A365]/20 text-[#90A365] hover:bg-[#90A365]/30",
        variant === "danger" && "bg-cpink-100 text-cpink-600 hover:bg-cpink-200",
        variant === "default" && "bg-gray-100 text-gray-700 hover:bg-gray-200"
      )}
    >
      {label}
    </button>
  );
}
