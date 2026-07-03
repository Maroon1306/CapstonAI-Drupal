import type { LucideIcon } from "lucide-react";
import { cn } from "../lib/utils";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  className?: string;
}

export function StatCard({ label, value, icon: Icon, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-capston-black/10 bg-white p-6 shadow-capston-3d-xs",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-capston-black/50">{label}</p>
          <p className="mt-1 text-3xl font-bold text-capston-black">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cream-100">
          <Icon size={20} className="text-cream-600" />
        </div>
      </div>
    </div>
  );
}
