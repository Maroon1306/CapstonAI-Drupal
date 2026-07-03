import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, User } from "lucide-react";
import { cn } from "../lib/cn";
import { getCurrentUser, signOut } from "../lib/auth";

export function Topbar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const user = getCurrentUser();
  const email = user?.email ?? "Admin";

  function handleLogout() {
    signOut();
    navigate("/sign-in", { replace: true });
  }

  return (
    <header className="flex h-16 items-center justify-end border-b-2 border-capston-black bg-offwhite px-6">
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={cn(
            "flex items-center gap-2 rounded-md border-2 border-capston-black bg-cream-50 px-3 py-1.5 text-sm font-medium text-capston-black transition-shadow shadow-capston-3d-xs",
            isOpen && "shadow-capston-3d-sm",
          )}
          aria-haspopup="menu"
          aria-expanded={isOpen}
        >
          <User className="size-4" />
          <span className="max-w-[180px] truncate">{email}</span>
          <ChevronDown className="size-4" />
        </button>

        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />
            <div
              role="menu"
              className="absolute right-0 top-full z-20 mt-2 w-48 rounded-md border-2 border-capston-black bg-offwhite p-1 shadow-capston-3d-sm"
            >
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm font-medium text-capston-black hover:bg-cream-100"
              >
                <LogOut className="size-4" />
                <span>Déconnexion</span>
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
