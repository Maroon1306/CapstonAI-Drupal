import React from "react";
import { Gatekeeper } from "../components/Gatekeeper";
import { PageHeader } from "../components/page-header";
import { useTranslation } from "react-i18next";

export function GatekeeperPage() {
  const { t } = useTranslation();
  return (
    <div className="max-w-7xl mx-auto space-y-4">
      <Gatekeeper />
    </div>
  );
}