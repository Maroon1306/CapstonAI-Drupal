import { useState, useEffect, useMemo } from "react";
import type { BoostScore, ApiCountData } from "@capston/types";
import { mockBoostScore } from "../mock/data";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

function computeBoostScore(data: ApiCountData, totalPages: number): BoostScore {
  const total = Math.max(totalPages, 1);
  const titles = Math.min(Math.round(((data.metaTitle ?? 0) / total) * 100), 100);
  const descriptions = Math.min(Math.round(((data.metaDescription ?? 0) / total) * 100), 100);
  const keywords = Math.min(Math.round(((data.metaKeyword ?? 0) / total) * 100), 100);
  const altImages = Math.min(Math.round(((data.altImages ?? 0) / total) * 100), 100);
  const webpConversions = 0;
  const overall = Math.round((titles + descriptions + keywords + altImages + webpConversions) / 5);
  return { overall, titles, descriptions, keywords, altImages, webpConversions };
}

export function useBoostScore() {
  const [boostScore, setBoostScore] = useState<BoostScore | null>(null);
  const [loading, setLoading] = useState(true);
  const client = useApiClient();
  const endpoints = useMemo(() => (client ? createEndpoints(client) : null), [client]);

  useEffect(() => {
    const siteUrl = window.drupalSettings?.capston?.siteUrl;

    if (siteUrl) {
      fetch(`${siteUrl}/admin/capston/api/count`)
        .then((r) => r.json() as Promise<ApiCountData>)
        .then((countData) => {
          const totalPages = Math.max(
            countData.metaTitle ?? 0,
            countData.metaDescription ?? 0,
            countData.metaKeyword ?? 0,
            countData.altImages ?? 0,
            1
          );
          setBoostScore(computeBoostScore(countData, totalPages));
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch boost score from Drupal:", err);
          setBoostScore(mockBoostScore);
          setLoading(false);
        });
      return;
    }

    if (endpoints) {
      endpoints
        .getCount()
        .then((data) => {
          const countData = data as ApiCountData;
          const totalPages = Math.max(
            countData.metaTitle ?? 0,
            countData.metaDescription ?? 0,
            countData.metaKeyword ?? 0,
            countData.altImages ?? 0,
            1
          );
          setBoostScore(computeBoostScore(countData, totalPages));
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch boost score from remote:", err);
          setBoostScore(mockBoostScore);
          setLoading(false);
        });
    } else {
      const timer = setTimeout(() => {
        setBoostScore(mockBoostScore);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [endpoints]);

  return { boostScore, loading };
}
