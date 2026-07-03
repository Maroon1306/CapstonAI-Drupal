import { useTranslation } from "react-i18next";
import { useGscConnection, useGscData } from "@capston/core";
import { PageHeader } from "../components/page-header";
import { GscConnectionCard } from "../components/gsc-connection-card";
import { GscFilters } from "../components/gsc-filters";
import { GscChart } from "../components/gsc-chart";
import { ExportMenu } from "../components/export-menu";

export function ReportingPage() {
  const { t } = useTranslation();
  const { connected, loading: connLoading, connect, disconnect } = useGscConnection();
  const { data, filter, setFilter, loading: dataLoading } = useGscData();

  return (
    <div>
      <PageHeader
        title={t("reporting.title")}
        description={t("reporting.description")}
      />

      <div className="mb-6">
        <GscConnectionCard
          connected={connected}
          loading={connLoading}
          onConnect={connect}
          onDisconnect={disconnect}
        />
      </div>

      {connected && (
        <>
          <div className="mb-6 flex items-start justify-between gap-4">
            <GscFilters filter={filter} onChange={setFilter} />
            <ExportMenu data={data} />
          </div>

          {dataLoading ? (
            <div className="p-8 text-center text-capston-black/40">Loading chart data...</div>
          ) : (
            <GscChart data={data} metric={filter.metric} />
          )}
        </>
      )}

      {!connected && (
        <div className="mt-8 rounded-xl border border-capston-black/10 bg-white p-12 text-center">
          <p className="text-lg font-semibold text-capston-black/60">
            {t("reporting.connectPrompt")}
          </p>
          <p className="mt-2 text-sm text-capston-black/40">
            {t("reporting.connectPromptDesc")}
          </p>
        </div>
      )}
    </div>
  );
}
