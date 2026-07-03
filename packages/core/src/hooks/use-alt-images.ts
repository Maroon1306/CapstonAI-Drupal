import { useState, useEffect, useMemo } from "react";
import type { AltImage } from "@capston/types";
import { mockAltImages } from "../mock/data";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

export function useAltImages() {
  const [images, setImages] = useState<AltImage[]>([]);
  const [loading, setLoading] = useState(true);
  const client = useApiClient();
  const endpoints = useMemo(() => (client ? createEndpoints(client) : null), [client]);

  useEffect(() => {
    const siteUrl = window.drupalSettings?.capston?.siteUrl;

    if (siteUrl) {
      fetch(`${siteUrl}/admin/capston/api/alt-images`)
        .then((r) => r.json())
        .then((data: AltImage[]) => {
          setImages(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch alt images from Drupal:", err);
          setImages(mockAltImages);
          setLoading(false);
        });
      return;
    }

    if (endpoints) {
      endpoints
        .getAltImages()
        .then((data) => {
          setImages(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch alt images from remote:", err);
          setImages(mockAltImages);
          setLoading(false);
        });
    } else {
      const timer = setTimeout(() => {
        setImages(mockAltImages);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [endpoints]);

  return { images, loading };
}
