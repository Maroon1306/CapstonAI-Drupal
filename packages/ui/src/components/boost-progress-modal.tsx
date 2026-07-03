import type { BatchProgress } from "@capston/types";
import { BatchStatus, BoostStep } from "@capston/types";
import { useTranslation } from "react-i18next";
import { CapstonLogo } from "./capston-logo";

const STEP_LABEL_KEYS: Record<BoostStep, string> = {
  [BoostStep.Titles]: "boost.titles",
  [BoostStep.Descriptions]: "boost.descriptions",
  [BoostStep.Keywords]: "boost.keywords",
  [BoostStep.Alt]: "boost.alt",
  [BoostStep.Webp]: "boost.webp",
};

interface BoostProgressModalProps {
  progress: BatchProgress;
  onClose: () => void;
  onRetry: () => void;
}

export function BoostProgressModal({
  progress,
  onClose,
  onRetry,
}: BoostProgressModalProps) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-capston-black/60">
      <div className="w-full max-w-md rounded-2xl border-2 border-capston-black bg-white p-8 shadow-capston-3d">
        <div className="mb-6 flex justify-center">
          <CapstonLogo width={140} height={26} color="#151515" />
        </div>

        {progress.status === BatchStatus.Running && (
          <>
            <p className="mb-2 text-center text-sm font-medium text-capston-black">
              {t(STEP_LABEL_KEYS[progress.currentStep])}
            </p>
            <div className="mb-2 h-4 overflow-hidden rounded-full bg-cream-100">
              <div
                className="h-full rounded-full bg-cream-400 transition-all duration-300"
                style={{ width: `${progress.overallProgress}%` }}
              />
            </div>
            <p className="text-center text-2xl font-bold text-cream-700">
              {progress.overallProgress}%
            </p>
            <p className="mt-4 text-center text-xs text-capston-black/40">
              {t("boost.doNotClose")}
            </p>
          </>
        )}

        {progress.status === BatchStatus.Done && (
          <>
            <p className="mb-2 text-center text-lg font-bold text-capston-black">
              {t("boost.complete")}
            </p>
            <p className="mb-6 text-center text-sm text-capston-black/60">
              {t("boost.completeDesc")}
            </p>
            <button
              onClick={onClose}
              className="w-full rounded-xl bg-cream-300 px-6 py-3 font-bold text-capston-black border-2 border-capston-black shadow-capston-3d-sm transition-all hover:bg-cream-400 active:shadow-capston-3d-xs active:translate-x-[1px] active:translate-y-[1px]"
            >
              {t("boost.close")}
            </button>
          </>
        )}

        {progress.status === BatchStatus.Error && (
          <>
            <p className="mb-2 text-center text-lg font-bold text-cpink-600">
              {t("boost.error")}
            </p>
            <p className="mb-6 text-center text-sm text-capston-black/60">
              {progress.error ?? t("boost.errorDesc")}
            </p>
            <button
              onClick={onRetry}
              className="w-full rounded-xl bg-cream-300 px-6 py-3 font-bold text-capston-black border-2 border-capston-black shadow-capston-3d-sm transition-all hover:bg-cream-400"
            >
              {t("boost.retry")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
