import type { BoostConfig } from "@capston/types";
import { cn } from "../lib/utils";

const BOOST_KEYS: { key: keyof BoostConfig; label: string }[] = [
  { key: "titles", label: "Titles" },
  { key: "descriptions", label: "Descriptions" },
  { key: "keywords", label: "Keywords" },
  { key: "alt", label: "Alt Text" },
  { key: "webp", label: "WebP Conversion" },
];

interface BoostTogglesProps {
  title: string;
  config: BoostConfig;
  onToggle: (key: keyof BoostConfig) => void;
  onToggleAll: (enabled: boolean) => void;
}

export function BoostToggles({
  title,
  config,
  onToggle,
  onToggleAll,
}: BoostTogglesProps) {
  const allEnabled = Object.values(config).every(Boolean);

  return (
    <div className="rounded-xl border border-capston-black/10 bg-white p-6 shadow-capston-3d-xs">
      <h3 className="mb-4 font-recoleta text-lg font-semibold text-capston-black">
        {title}
      </h3>
      <div className="space-y-3">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={allEnabled}
            onChange={() => onToggleAll(!allEnabled)}
            className={cn(
              "h-4 w-4 rounded border-capston-black/30",
              allEnabled && "accent-cream-500"
            )}
          />
          <span className="text-sm font-semibold text-capston-black">
            All
          </span>
        </label>
        <div className="ml-2 border-l-2 border-cream-200 pl-4 space-y-2">
          {BOOST_KEYS.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={config[key]}
                onChange={() => onToggle(key)}
                className="h-4 w-4 rounded border-capston-black/30"
              />
              <span className="text-sm text-capston-black/80">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
