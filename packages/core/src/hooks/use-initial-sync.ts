import { useState, useCallback, useRef } from "react";
import type { SyncProgress } from "@capston/types";
import { SyncPhase } from "@capston/types";
import { useApiClient } from "../api/context";

const TOTAL_META = 50;
const TOTAL_IMAGES = 15;
const META_BATCH_SIZE = 10;
const IMAGE_BATCH_SIZE = 5;
const META_DELAY_MS = 400;
const IMAGE_DELAY_MS = 600;

const INITIAL_PROGRESS: SyncProgress = {
  phase: SyncPhase.Checking,
  totalItems: 0,
  processedItems: 0,
  overallProgress: 0,
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useInitialSync() {
  const [synced, setSynced] = useState(() => {
    try {
      return localStorage.getItem("capston_synced") === "true";
    } catch {
      return false;
    }
  });

  const [progress, setProgress] = useState<SyncProgress>(INITIAL_PROGRESS);

  // ✅ données récupérées
  const [nodes, setNodes] = useState<any[]>([]);
  const [images, setImages] = useState<any[]>([]);

  const cancelledRef = useRef(false);
  const client = useApiClient();

  const startSync = useCallback(async () => {
    cancelledRef.current = false;

    try {
      if (client) {
        const siteUrl = window.drupalSettings?.capston?.siteUrl;

        if (!siteUrl) {
          throw new Error("Missing drupalSettings.capston.siteUrl");
        }

        setProgress(INITIAL_PROGRESS);

        // ---------------- COUNT ----------------
        const countResponse = await fetch(
          `${siteUrl}/admin/capston/api/count`
        );

        if (!countResponse.ok) {
          throw new Error("Failed to fetch count");
        }

        const countData = await countResponse.json();

        const totalItems =
          (countData.totalNodes || 0) +
          (countData.totalImages || 0);

        // ---------------- NODES ----------------
        setProgress({
          phase: SyncPhase.SyncingMeta,
          totalItems,
          processedItems: 0,
          overallProgress: 0,
        });

        const nodesResponse = await fetch(
          `${siteUrl}/admin/capston/api/nodes`
        );

        if (!nodesResponse.ok) {
          throw new Error("Failed to fetch nodes");
        }

        const nodesData = await nodesResponse.json();

        if (cancelledRef.current) return;

        setNodes(nodesData);

        setProgress({
          phase: SyncPhase.SyncingMeta,
          totalItems,
          processedItems: countData.totalNodes,
          overallProgress: Math.round(
            (countData.totalNodes / totalItems) * 100
          ),
        });

        // ---------------- IMAGES ----------------
        setProgress({
          phase: SyncPhase.SyncingImages,
          totalItems,
          processedItems: countData.totalNodes,
          overallProgress: Math.round(
            (countData.totalNodes / totalItems) * 100
          ),
        });

        const imagesResponse = await fetch(
          `${siteUrl}/admin/capston/api/images`
        );

        if (!imagesResponse.ok) {
          throw new Error("Failed to fetch images");
        }

        const imagesData = await imagesResponse.json();

        if (cancelledRef.current) return;

        setImages(imagesData);

        // ---------------- DONE ----------------
        setProgress({
          phase: SyncPhase.Done,
          totalItems,
          processedItems: totalItems,
          overallProgress: 100,
        });

        setSynced(true);

        try {
          localStorage.setItem("capston_synced", "true");
        } catch {}
      } else {
        // fallback demo mode
        const totalItems = TOTAL_META + TOTAL_IMAGES;

        setProgress(INITIAL_PROGRESS);
        await delay(500);

        for (
          let offset = 0;
          offset < TOTAL_META;
          offset += META_BATCH_SIZE
        ) {
          const processed = Math.min(
            offset + META_BATCH_SIZE,
            TOTAL_META
          );

          setProgress({
            phase: SyncPhase.SyncingMeta,
            totalItems,
            processedItems: processed,
            overallProgress: Math.round(
              (processed / totalItems) * 100
            ),
          });

          await delay(META_DELAY_MS);
        }

        for (
          let offset = 0;
          offset < TOTAL_IMAGES;
          offset += IMAGE_BATCH_SIZE
        ) {
          const processed =
            TOTAL_META +
            Math.min(
              offset + IMAGE_BATCH_SIZE,
              TOTAL_IMAGES
            );

          setProgress({
            phase: SyncPhase.SyncingImages,
            totalItems,
            processedItems: processed,
            overallProgress: Math.round(
              (processed / totalItems) * 100
            ),
          });

          await delay(IMAGE_DELAY_MS);
        }

        setProgress({
          phase: SyncPhase.Done,
          totalItems,
          processedItems: totalItems,
          overallProgress: 100,
        });

        setSynced(true);
      }
    } catch (err) {
      console.error(err);

      setProgress((prev) => ({
        ...prev,
        phase: SyncPhase.Error,
        error:
          err instanceof Error
            ? err.message
            : "Sync failed",
      }));
    }
  }, [client]);

  const retry = useCallback(() => {
    cancelledRef.current = true;
    setProgress(INITIAL_PROGRESS);
    setTimeout(() => startSync(), 0);
  }, [startSync]);

  return {
    synced,
    progress,
    nodes,
    images,
    startSync,
    retry,
  };
}