import { Layers, FileText, File, Image } from "lucide-react";
import type { SiteStats } from "@capston/types";
import { StatCard } from "./stat-card";

interface SiteStatsCardsProps {
  siteStats: SiteStats;
}

export function SiteStatsCards({ siteStats }: SiteStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Total Content" value={siteStats.totalContent} icon={Layers} />
      <StatCard label="Posts" value={siteStats.totalPosts} icon={FileText} />
      <StatCard label="Pages" value={siteStats.totalPages} icon={File} />
      <StatCard label={`Images (${siteStats.totalJpgImages} JPG)`} value={siteStats.totalImages} icon={Image} />
    </div>
  );
}
