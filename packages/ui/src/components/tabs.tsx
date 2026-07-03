import { cn } from "../lib/utils";

interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export function Tabs({ tabs, activeTab, onTabChange }: TabsProps) {
  return (
    <div className="mb-6 flex gap-1 rounded-lg bg-cream-100 p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "rounded-md px-4 py-2 text-sm font-medium transition-colors",
            activeTab === tab.id
              ? "bg-white text-capston-black shadow-capston-3d-xs"
              : "text-capston-black/60 hover:text-capston-black"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
