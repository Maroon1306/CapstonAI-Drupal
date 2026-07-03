import { useState, useEffect } from "react";
import { ApiProvider, useInitialSync } from "@capston/core";
import {
  DashboardLayout,
  OverviewPage,
  CockpitPage,
  ReportingPage,
  SettingsPage,
  SyncWizard,
  GatekeeperPage, // New import for the Gatekeeper page
} from "@capston/ui";
import type { Page } from "@capston/ui";

const capston = window.drupalSettings?.capston;
const apiBaseUrl = capston?.apiBaseUrl ?? "";
const pluginId = capston?.pluginId ?? "";

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>("overview");
  const { synced, progress, startSync, retry } = useInitialSync();

  useEffect(() => {
    if (!synced) startSync();
  }, [synced, startSync]);

  if (!synced) {
    return (
      <SyncWizard
        progress={progress}
        onComplete={() => {}}
        onRetry={retry}
      />
    );
  }

  return (
    <DashboardLayout currentPage={currentPage} onNavigate={setCurrentPage}>
      {currentPage === "overview" && <OverviewPage />}
      {currentPage === "cockpit" && <CockpitPage />}
      {currentPage === "reporting" && <ReportingPage />}
      {currentPage === "settings" && <SettingsPage />}
      {currentPage === "gatekeeper" && <GatekeeperPage />}
    </DashboardLayout>
  );
}

export function App() {
  if (apiBaseUrl && pluginId) {
    return (
      <ApiProvider baseUrl={apiBaseUrl} pluginId={pluginId}>
        <AppContent />
      </ApiProvider>
    );
  }

  return <AppContent />;
}
