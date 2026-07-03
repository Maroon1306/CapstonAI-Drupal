import type { ReactNode } from "react";
import { Sidebar, type Page } from "./sidebar";

interface DashboardLayoutProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  children: ReactNode;
}

export function DashboardLayout({
  currentPage,
  onNavigate,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-[#FDE8A6] font-sans text-gray-900">
      <Sidebar currentPage={currentPage} onNavigate={onNavigate} />
      <main className="flex-1 overflow-y-auto p-5">{children}</main>
    </div>
  );
}
