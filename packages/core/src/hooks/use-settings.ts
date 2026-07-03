import { useState, useCallback } from "react";
import type { BoostConfig } from "@capston/types";

const ALL_ENABLED: BoostConfig = {
  titles: true,
  descriptions: true,
  keywords: true,
  alt: true,
  webp: true,
};

const ALL_DISABLED: BoostConfig = {
  titles: false,
  descriptions: false,
  keywords: false,
  alt: false,
  webp: false,
};

export function useSettings() {
  const [boostEnabled, setBoostEnabled] = useState<BoostConfig>({ ...ALL_ENABLED });
  const [autoApply, setAutoApply] = useState<BoostConfig>({ ...ALL_DISABLED });
  const [saving, setSaving] = useState(false);

  const toggleBoost = useCallback((key: keyof BoostConfig) => {
    setBoostEnabled((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const toggleAutoApply = useCallback((key: keyof BoostConfig) => {
    setAutoApply((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const toggleAllBoost = useCallback((enabled: boolean) => {
    setBoostEnabled(enabled ? { ...ALL_ENABLED } : { ...ALL_DISABLED });
  }, []);

  const toggleAllAutoApply = useCallback((enabled: boolean) => {
    setAutoApply(enabled ? { ...ALL_ENABLED } : { ...ALL_DISABLED });
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 300));
    setSaving(false);
  }, []);

  return {
    boostEnabled,
    autoApply,
    saving,
    toggleBoost,
    toggleAutoApply,
    toggleAllBoost,
    toggleAllAutoApply,
    save,
  };
}
