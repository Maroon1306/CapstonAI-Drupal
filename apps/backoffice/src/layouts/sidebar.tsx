import { NavLink } from "react-router-dom";
import {
  Coins,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Search,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../lib/cn";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Vue d'ensemble", icon: LayoutDashboard, end: true },
  { to: "/customers", label: "Clients", icon: Users },
  { to: "/licenses", label: "Licences", icon: KeyRound },
  { to: "/tokens", label: "Tokens", icon: Coins },
  { to: "/seo", label: "SEO Meta", icon: Search },
  { to: "/images", label: "Images", icon: ImageIcon },
];

export function Sidebar() {
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r-2 border-capston-black bg-cream-50">
      <div className="flex h-16 items-center border-b-2 border-capston-black px-6">
        <span className="font-recoleta text-xl font-bold text-capston-black">
          Capston
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-4">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "border-2 border-capston-black bg-cream-200 text-capston-black shadow-capston-3d-xs"
                  : "border-2 border-transparent text-capston-black/70 hover:bg-cream-100 hover:text-capston-black",
              )
            }
          >
            <item.icon className="size-4" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
