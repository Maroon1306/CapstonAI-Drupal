import { useState, useEffect, useMemo } from "react";
import type { MetaTitle } from "@capston/types";
import { mockTitles } from "../mock/data";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

export function useMetaTitles() {
  const [titles, setTitles] = useState<MetaTitle[]>([]);
  const [loading, setLoading] = useState(true);
  const client = useApiClient();
  const endpoints = useMemo(() => client ? createEndpoints(client) : null, [client]);

  useEffect(() => {
    if (endpoints) {
      endpoints
        .getTitles()
        .then((data) => {
          setTitles(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch meta titles:", err);
          setTitles(mockTitles);
          setLoading(false);
        });
    } else {
      const timer = setTimeout(() => {
        setTitles(mockTitles);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [endpoints]);

  return { titles, loading };
}
