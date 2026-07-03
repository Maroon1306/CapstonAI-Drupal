export { ApiClient } from "./api/client";
export type { ApiClientConfig } from "./api/client";
export { ApiProvider, useApiClient } from "./api/context";
export { createEndpoints } from "./api/endpoints";
export type { Endpoints } from "./api/endpoints";

export { useActivation } from "./hooks/use-activation";
export { useBatchBoost } from "./hooks/use-batch-boost";
export { useBoostScore } from "./hooks/use-boost-score";
export { useCockpit } from "./hooks/use-cockpit";
export { useGscConnection } from "./hooks/use-gsc-connection";
export { useInitialSync } from "./hooks/use-initial-sync";
export { useGscData } from "./hooks/use-gsc-data";
export { useDashboardStats } from "./hooks/use-dashboard-stats";
export { useSettings } from "./hooks/use-settings";
export { useSiteStats } from "./hooks/use-site-stats";
export { useMetaTitles } from "./hooks/use-meta-titles";
export { useMetaDescriptions } from "./hooks/use-meta-descriptions";
export { useMetaKeywords } from "./hooks/use-meta-keywords";
export { useAltImages } from "./hooks/use-alt-images";
export { useConversionImages } from "./hooks/use-conversion-images";

export {
  mockBoostScore,
  mockSiteStats,
  mockStats,
  mockTitles,
  mockDescriptions,
  mockKeywords,
  mockAltImages,
  mockConversionImages,
  mockCustomer,
  mockLicense,
} from "./mock/data";
export { mockCockpitData } from "./mock/cockpit-data";
export { mockGscData } from "./mock/gsc-data";
