import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { ApiClient } from "./client";

const ApiContext = createContext<ApiClient | null>(null);

interface ApiProviderProps {
  baseUrl: string;
  pluginId: string;
  children: ReactNode;
}

export function ApiProvider({ baseUrl, pluginId, children }: ApiProviderProps) {
  const client = useMemo(
    () => new ApiClient({ baseUrl, pluginId }),
    [baseUrl, pluginId]
  );

  return <ApiContext value={client}>{children}</ApiContext>;
}

export function useApiClient(): ApiClient | null {
  return useContext(ApiContext);
}
