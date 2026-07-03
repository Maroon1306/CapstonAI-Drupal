import { useState, useEffect, useMemo } from "react";
import type { MetaDescription } from "@capston/types";
import { mockDescriptions } from "../mock/data";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

export function useMetaDescriptions() {
  const [descriptions, setDescriptions] = useState<MetaDescription[]>([]);
  const [loading, setLoading] = useState(true);
  const client = useApiClient();
  const endpoints = useMemo(() => (client ? createEndpoints(client) : null), [client]);

  useEffect(() => {
    const siteUrl = window.drupalSettings?.capston?.siteUrl;

    if (siteUrl) {
      fetch(`${siteUrl}/admin/capston/api/descriptions`)
        .then((r) => r.json())
        .then((data: MetaDescription[]) => {
          setDescriptions(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch meta descriptions from Drupal:", err);
          setDescriptions(mockDescriptions);
          setLoading(false);
        });
      return;
    }

    if (endpoints) {
      endpoints
        .getDescriptions()
        .then((data) => {
          setDescriptions(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch meta descriptions from remote:", err);
          setDescriptions(mockDescriptions);
          setLoading(false);
        });
    } else {
      const timer = setTimeout(() => {
        setDescriptions(mockDescriptions);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [endpoints]);

  return { descriptions, loading };
}
