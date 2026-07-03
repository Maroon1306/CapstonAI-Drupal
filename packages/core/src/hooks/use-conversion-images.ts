import { useState, useEffect, useMemo } from "react";
import type { ConversionImage } from "@capston/types";
import { mockConversionImages } from "../mock/data";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

export function useConversionImages() {
  const [images, setImages] = useState<ConversionImage[]>([]);
  const [loading, setLoading] = useState(true);
  const client = useApiClient();
  const endpoints = useMemo(() => (client ? createEndpoints(client) : null), [client]);

  useEffect(() => {
    const siteUrl = window.drupalSettings?.capston?.siteUrl;

    if (siteUrl) {
      fetch(`${siteUrl}/admin/capston/api/converted-images`)
        .then((r) => r.json())
        .then((data: ConversionImage[]) => {
          setImages(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch conversion images from Drupal:", err);
          setImages(mockConversionImages);
          setLoading(false);
        });
      return;
    }

    if (endpoints) {
      endpoints
        .getConvertedImages()
        .then((data) => {
          setImages(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch conversion images from remote:", err);
          setImages(mockConversionImages);
          setLoading(false);
        });
    } else {
      const timer = setTimeout(() => {
        setImages(mockConversionImages);
        setLoading(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [endpoints]);

  return { images, loading };
}
