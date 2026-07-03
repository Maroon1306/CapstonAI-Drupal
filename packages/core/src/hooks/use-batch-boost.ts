import { useState, useCallback, useRef, useMemo } from "react";
import type { BatchProgress } from "@capston/types";
import { BatchStatus, BoostStep } from "@capston/types";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

const STEPS = [
  BoostStep.Titles,
  BoostStep.Descriptions,
  BoostStep.Keywords,
  BoostStep.Alt,
  BoostStep.Webp,
];

const BATCHES_PER_STEP = 3;
const BATCH_DELAY_MS = 500;

const INITIAL_PROGRESS: BatchProgress = {
  status: BatchStatus.Idle,
  currentStep: BoostStep.Titles,
  overallProgress: 0,
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useBatchBoost() {
  const [progress, setProgress] = useState<BatchProgress>(INITIAL_PROGRESS);
  const cancelledRef = useRef(false);
  const client = useApiClient();
  const endpoints = useMemo(() => client ? createEndpoints(client) : null, [client]);

  const start = useCallback(async () => {
    cancelledRef.current = false;

    try {
      // Récupérer l'URL de base Drupal depuis drupalSettings
      const drupalSettings = (window as any).drupalSettings?.capston;
      const baseUrl = drupalSettings?.siteUrl || '';

      // Construire l'URL absolue pour l'API Drupal
      const apiUrl = `${baseUrl}/admin/capston/api/batch-boost`;

      // Démarrer la progression
      setProgress({
        status: BatchStatus.Running,
        currentStep: BoostStep.Titles,
        overallProgress: 10,
      });

      // Appeler l'API Drupal pour le batch boost
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({}),
        credentials: 'same-origin',
      });

      if (cancelledRef.current) return;

      // Vérifier la réponse
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (e) {
          // Ignorer l'erreur de parsing
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (cancelledRef.current) return;

      if (data.success) {
        // Mise à jour progressive de la progression pour l'UX
        // Simuler une progression douce pendant que le backend traite
        for (let stepIndex = 0; stepIndex < STEPS.length; stepIndex++) {
          if (cancelledRef.current) return;
          
          const step = STEPS[stepIndex];
          const overallProgress = Math.round(((stepIndex + 1) / STEPS.length) * 100);
          
          setProgress({
            status: BatchStatus.Running,
            currentStep: step,
            overallProgress,
          });
          
          // Petit délai pour l'effet visuel
          if (stepIndex < STEPS.length - 1) {
            await delay(300);
          }
        }

        // Terminé avec succès
        setProgress({
          status: BatchStatus.Done,
          currentStep: BoostStep.Webp,
          overallProgress: 100,
        });
      } else {
        throw new Error(data.error || data.message || 'Batch boost failed');
      }
    } catch (err) {
      if (!cancelledRef.current) {
        console.error('[useBatchBoost] Error:', err);
        setProgress((prev) => ({
          ...prev,
          status: BatchStatus.Error,
          error: err instanceof Error ? err.message : "An unexpected error occurred",
        }));
      }
    }
  }, []);

  const reset = useCallback(() => {
    cancelledRef.current = true;
    setProgress(INITIAL_PROGRESS);
  }, []);

  return { progress, start, reset };
}