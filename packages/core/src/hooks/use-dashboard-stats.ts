import { useState, useEffect, useMemo } from "react";
import type { DashboardStats, ApiCountData } from "@capston/types";
import { mockStats } from "../mock/data";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

function countDataToStats(data: ApiCountData): DashboardStats {
  return {
    totalTitlesBoosted: data.metaTitle ?? 0,
    totalDescriptionsBoosted: data.metaDescription ?? 0,
    totalKeywordsBoosted: data.metaKeyword ?? 0,
    totalAltImagesBoosted: data.altImages ?? 0,
    totalImagesConverted: 0,
    tokensRemaining: 0,
    tokensTitle: 0,
    tokensDescription: 0,
    tokensKeyword: 0,
  };
}

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const client = useApiClient();
  const endpoints = useMemo(() => (client ? createEndpoints(client) : null), [client]);

  useEffect(() => {
    const siteUrl = window.drupalSettings?.capston?.siteUrl;

    if (siteUrl) {
      fetch(`${siteUrl}/admin/capston/api/count`)
        .then((r) => r.json() as Promise<ApiCountData>)
        .then((data) => {
          setStats(countDataToStats(data));
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch dashboard stats from Drupal:", err);
          setStats(mockStats);
          setLoading(false);
        });
      return;
    }

    if (endpoints) {
      endpoints
        .getCount()
        .then((data) => {
          setStats(countDataToStats(data as ApiCountData));
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch dashboard stats from remote:", err);
          setStats(mockStats);
          setLoading(false);
        });
    } else {
      const timer = setTimeout(() => {
        setStats(mockStats);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [endpoints]);

  return { stats, loading };
}
