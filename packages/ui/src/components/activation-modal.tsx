import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CapstonLogo } from "./capston-logo";

interface ActivationModalProps {
  loading: boolean;
  error: string | null;
  onActivate: (key: string) => void;
  onClose: () => void;
}

export function ActivationModal({
  loading,
  error,
  onActivate,
  onClose,
}: ActivationModalProps) {
  const [key, setKey] = useState("");
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-capston-black/60">
      <div className="w-full max-w-sm rounded-xl border border-capston-black/20 bg-white p-5 shadow-capston-3d-sm">
        <div className="mb-4 flex justify-center">
          <CapstonLogo width={100} height={18} color="#151515" />
        </div>

        <p className="mb-3 text-center text-sm font-bold text-capston-black">
          {t("settings.activateTitle")}
        </p>

        <input
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder={t("settings.activatePlaceholder")}
          className="mb-3 w-full rounded-md border border-capston-black/20 px-3 py-2 text-xs text-capston-black placeholder:text-capston-black/30 focus:border-cream-400 focus:outline-none"
        />

        {error && (
          <p className="mb-3 text-center text-xs text-cpink-600">{error}</p>
        )}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-md border border-capston-black/20 px-3 py-2 text-xs font-medium text-capston-black hover:bg-cream-50"
          >
            {t("settings.cancel")}
          </button>
          <button
            onClick={() => onActivate(key)}
            disabled={loading}
            className="flex-1 rounded-md bg-cream-300 px-3 py-2 text-xs font-bold text-capston-black border border-capston-black/20 shadow-capston-3d-xs transition-all hover:bg-cream-400 disabled:opacity-50"
          >
            {loading ? t("settings.activating") : t("settings.activateBtn")}
          </button>
        </div>
      </div>
    </div>
  );
}