import { CockpitFilter } from "@capston/types";

const FILTER_LABELS: Record<CockpitFilter, string> = {
  [CockpitFilter.All]: "All",
  [CockpitFilter.Boosted]: "Boosted",
  [CockpitFilter.NotBoosted]: "Not Boosted",
  [CockpitFilter.Applied]: "Applied",
  [CockpitFilter.Pending]: "Pending",
};

interface FilterDropdownProps {
  value: CockpitFilter;
  onChange: (filter: CockpitFilter) => void;
}

export function FilterDropdown({ value, onChange }: FilterDropdownProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as CockpitFilter)}
      className="rounded-lg border border-capston-black/20 bg-white px-3 py-1.5 text-sm text-capston-black focus:border-cream-400 focus:outline-none focus:ring-1 focus:ring-cream-400"
    >
      {Object.values(CockpitFilter).map((filter) => (
        <option key={filter} value={filter}>
          {FILTER_LABELS[filter]}
        </option>
      ))}
    </select>
  );
}
