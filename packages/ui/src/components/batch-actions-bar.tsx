import { cn } from "../lib/utils";

interface BatchActionsBarProps {
  selectedCount: number;
  onGenerateSelected: () => void;
  onApplySelected: () => void;
  onUnapplySelected: () => void;
}

const batchBtnBase = "rounded px-3 py-1 text-xs font-medium transition-colors";

export function BatchActionsBar({
  selectedCount,
  onGenerateSelected,
  onApplySelected,
  onUnapplySelected,
}: BatchActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex items-center gap-3 rounded-lg bg-cream-100 px-4 py-2">
      <span className="text-sm font-medium text-cream-700">
        {selectedCount} selected
      </span>
      <div className="flex gap-2">
        <button
          onClick={onGenerateSelected}
          className={cn(batchBtnBase, "bg-cream-200 text-capston-black hover:bg-cream-300")}
        >
          Generate
        </button>
        <button
          onClick={onApplySelected}
          className={cn(batchBtnBase, "bg-[#90A365]/20 text-[#90A365] hover:bg-[#90A365]/30")}
        >
          Apply
        </button>
        <button
          onClick={onUnapplySelected}
          className={cn(batchBtnBase, "bg-cpink-100 text-cpink-600 hover:bg-cpink-200")}
        >
          Unapply
        </button>
      </div>
    </div>
  );
}
