import type { TFunction } from "i18next";
import type { SyncProgress } from "@capston/types";
import { SyncPhase } from "@capston/types";
import { useTranslation } from "react-i18next";
import { CapstonLogo } from "./capston-logo";

function getPhaseMessage(t: TFunction, phase: SyncPhase, progress: SyncProgress): string {
  switch (phase) {
    case SyncPhase.Checking:
      return t("sync.checking");
    case SyncPhase.SyncingMeta:
      return t("sync.syncingMeta", { processed: progress.processedItems, total: progress.totalItems });
    case SyncPhase.SyncingImages:
      return t("sync.syncingImages", { processed: progress.processedItems, total: progress.totalItems });
    case SyncPhase.Done:
      return t("sync.done");
    case SyncPhase.Error:
      return progress.error ?? t("sync.error");
  }
}

interface SyncWizardProps {
  progress: SyncProgress;
  onComplete: () => void;
  onRetry: () => void;
}

export function SyncWizard({ progress, onComplete, onRetry }: SyncWizardProps) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-offwhite px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-8">
          <CapstonLogo width={160} height={30} color="#151515" />
        </div>

        <h1 className="mb-2 font-recoleta text-2xl font-bold text-capston-black">
          {t("sync.title")}
        </h1>

        {progress.phase !== SyncPhase.Done && progress.phase !== SyncPhase.Error && (
          <p className="mb-8 text-sm text-capston-black/40">
            {t("sync.doNotClose")}
          </p>
        )}

        <div className="mb-4 h-6 overflow-hidden rounded-full bg-cream-100">
          <div
            className="h-full rounded-full bg-cream-400 transition-all duration-300"
            style={{ width: `${progress.overallProgress}%` }}
          />
        </div>

        <p className="mb-2 text-3xl font-bold text-cream-700">
          {progress.overallProgress}%
        </p>

        <p className="mb-8 text-sm text-capston-black/60">
          {getPhaseMessage(t, progress.phase, progress)}
        </p>

        {progress.phase === SyncPhase.Done && (
          <button
            onClick={onComplete}
            className="w-full rounded-xl bg-cream-300 px-6 py-4 text-lg font-bold text-capston-black border-2 border-capston-black shadow-capston-3d transition-all hover:bg-cream-400 active:shadow-capston-3d-xs active:translate-x-[2px] active:translate-y-[2px]"
          >
            {t("sync.goToDashboard")}
          </button>
        )}

        {progress.phase === SyncPhase.Error && (
          <button
            onClick={onRetry}
            className="w-full rounded-xl bg-cream-300 px-6 py-4 text-lg font-bold text-capston-black border-2 border-capston-black shadow-capston-3d-sm transition-all hover:bg-cream-400"
          >
            {t("sync.retry")}
          </button>
        )}
      </div>
    </div>
  );
}
