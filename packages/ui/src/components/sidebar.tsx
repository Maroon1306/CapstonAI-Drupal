import {
  LayoutDashboard,
  Radar,
  Search,
  Image,
  BarChart3,
  Settings,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../lib/utils";
import { CapstonLogo } from "./capston-logo";

export type Page = "overview" | "cockpit" | "reporting" | "settings" | "gatekeeper";

interface NavItem {
  id: Page;
  labelKey: string;
  icon: LucideIcon;
}

// A decommenter puis ajouter les items dans le tableau NAV_ITEMS
// { id: "reporting", labelKey: "nav.gscReporting", icon: BarChart3 },

const NAV_ITEMS: NavItem[] = [
  { id: "overview", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { id: "cockpit", labelKey: "nav.cockpit", icon: Radar },
  { id: "gatekeeper", labelKey: "nav.gatekeeper", icon: ShieldCheck },
  { id: "settings", labelKey: "nav.settings", icon: Settings },
];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  const { t } = useTranslation();

  return (
    <nav className="flex w-65 flex-col bg-capston-black">
      <div className="border-b border-white/10 px-5 py-5 ml-4">
        <CapstonLogo />
      </div>
      <span className="text-sm font-small text-white/60 mt-4 ml-8 menu-span">MENU</span>
      <ul className="flex-1 space-y-2 p-4 mr-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <button
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  currentPage === item.id
                    ? "bg-cream-200 text-capston-black font-semibold"
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon size={18} />
                {t(item.labelKey)}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
