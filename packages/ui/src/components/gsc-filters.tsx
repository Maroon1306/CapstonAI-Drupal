import type { GscFilter } from "@capston/types";
import { GscGranularity, GscMetric } from "@capston/types";
import { cn } from "../lib/utils";

const METRIC_TABS = [
  { id: GscMetric.Clicks, label: "Clicks", color: "#34a853" },
  { id: GscMetric.Impressions, label: "Impressions", color: "#4285f4" },
  { id: GscMetric.Ctr, label: "CTR", color: "#ea4335" },
  { id: GscMetric.Position, label: "Position", color: "#fbbc05" },
  { id: GscMetric.Combined, label: "Combined", color: "#151515" },
];

const GRANULARITY_OPTIONS = [
  { value: GscGranularity.Day, label: "Day" },
  { value: GscGranularity.Week, label: "Week" },
  { value: GscGranularity.Month, label: "Month" },
];

interface GscFiltersProps {
  filter: GscFilter;
  onChange: (filter: GscFilter) => void;
}

export function GscFilters({ filter, onChange }: GscFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {METRIC_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange({ ...filter, metric: tab.id })}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              filter.metric === tab.id
                ? "text-white shadow-capston-3d-xs"
                : "bg-white text-capston-black/60 border border-capston-black/10 hover:bg-cream-50"
            )}
            style={
              filter.metric === tab.id
                ? { backgroundColor: tab.color }
                : undefined
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <select
          value={filter.granularity}
          onChange={(e) =>
            onChange({ ...filter, granularity: e.target.value as GscGranularity })
          }
          className="rounded-lg border border-capston-black/20 bg-white px-3 py-1.5 text-sm text-capston-black"
        >
          {GRANULARITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filter.startDate}
          onChange={(e) => onChange({ ...filter, startDate: e.target.value })}
          className="rounded-lg border border-capston-black/20 bg-white px-3 py-1.5 text-sm text-capston-black"
        />
        <span className="text-sm text-capston-black/40">to</span>
        <input
          type="date"
          value={filter.endDate}
          onChange={(e) => onChange({ ...filter, endDate: e.target.value })}
          className="rounded-lg border border-capston-black/20 bg-white px-3 py-1.5 text-sm text-capston-black"
        />
      </div>
    </div>
  );
}
