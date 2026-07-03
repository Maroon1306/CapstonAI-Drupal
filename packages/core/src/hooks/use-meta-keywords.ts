import { useState, useEffect, useMemo } from "react";
import type { MetaKeyword } from "@capston/types";
import { mockKeywords } from "../mock/data";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

export function useMetaKeywords() {
  const [keywords, setKeywords] = useState<MetaKeyword[]>([]);
  const [loading, setLoading] = useState(true);
  const client = useApiClient();
  const endpoints = useMemo(() => (client ? createEndpoints(client) : null), [client]);

  useEffect(() => {
    const siteUrl = window.drupalSettings?.capston?.siteUrl;

    if (siteUrl) {
      // Prefer local Drupal API (site-specific)
      fetch(`${siteUrl}/admin/capston/api/keywords`)
        .then((r) => r.json())
        .then((data: MetaKeyword[]) => {
          setKeywords(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch meta keywords from Drupal:", err);
          setKeywords(mockKeywords);
          setLoading(false);
        });
      return;
    }

    if (endpoints) {
      endpoints
        .getKeywords()
        .then((data) => {
          setKeywords(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch meta keywords from remote:", err);
          setKeywords(mockKeywords);
          setLoading(false);
        });
    } else {
      const timer = setTimeout(() => {
        setKeywords(mockKeywords);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [endpoints]);

  return { keywords, loading };
}
