import { useState, useEffect } from "react";
import type { SiteStats } from "@capston/types";
import { mockSiteStats } from "../mock/data";
import { useApiClient } from "../api/context";

export function useSiteStats() {
  const [siteStats, setSiteStats] = useState<SiteStats | null>(null);
  const [loading, setLoading] = useState(true);
  const client = useApiClient();

  useEffect(() => {
    if (client) {
      const siteUrl = window.drupalSettings?.capston?.siteUrl;
      if (siteUrl) {
        fetch(`${siteUrl}/admin/capston/api/stats`)
          .then((r) => r.json() as Promise<SiteStats>)
          .then((data) => {
            setSiteStats(data);
            setLoading(false);
          })
          .catch((err) => {
            console.error("Failed to fetch site stats:", err);
            setSiteStats(mockSiteStats);
            setLoading(false);
          });
      } else {
        console.error("Missing drupalSettings.capston.siteUrl");
        setSiteStats(mockSiteStats);
        setLoading(false);
      }
    } else {
      const timer = setTimeout(() => {
        setSiteStats(mockSiteStats);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [client]);

  return { siteStats, loading };
}
