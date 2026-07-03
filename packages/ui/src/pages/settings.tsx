import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useActivation, useSettings, mockCustomer } from "@capston/core";
import { cn } from "../lib/utils";
import { PageHeader } from "../components/page-header";
import { ActivationModal } from "../components/activation-modal";
import { AlertBanner } from "../components/alert-banner";

export function SettingsPage() {
  const { t } = useTranslation();
  const { activated, licenseKey, loading, error, activate } = useActivation();
  const { boostEnabled, autoApply, saving, toggleBoost, toggleAutoApply, toggleAllBoost, toggleAllAutoApply, save } = useSettings();
  const [showModal, setShowModal] = useState(false);
  const customer = mockCustomer;

  useEffect(() => {
    if (activated) setShowModal(false);
  }, [activated]);

  return (
    <div className="max-w-5xl mx-auto space-y-3">
      <PageHeader
        title={t("settings.title")}
        description={t("settings.description")}
      />

      {!activated && (
        <AlertBanner
          message={t("settings.notActivatedAlert")}
          actionLabel={t("settings.activateBtn")}
          onAction={() => setShowModal(true)}
        />
      )}

      <div className="space-y-3">
        <div className="rounded-lg border border-capston-black/10 bg-white p-4 shadow-capston-3d-xs">
          <h3 className="mb-3 font-recoleta text-base font-semibold text-capston-black">
            {t("settings.activation")}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "h-2 w-2 rounded-full",
                  activated ? "bg-[#34a853]" : "bg-cpink-400"
                )}
              />
              <div>
                <p className="text-xs font-medium text-capston-black">
                  {activated ? t("settings.activated") : t("settings.notActivated")}
                </p>
                {activated && (
                  <p className="text-[10px] font-mono text-capston-black/50">
                    {licenseKey}
                  </p>
                )}
              </div>
            </div>
            {!activated && (
              <button
                onClick={() => setShowModal(true)}
                className="rounded-md bg-cream-200 px-3 py-1.5 text-xs font-medium text-capston-black hover:bg-cream-300"
              >
                {t("settings.activateBtn")}
              </button>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <ActivationModal
          loading={loading}
          error={error}
          onActivate={async (key) => {
            await activate(key);
          }}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}