import { useState, useCallback, useMemo } from "react";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

export function useGscConnection() {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const client = useApiClient();
  const endpoints = useMemo(() => client ? createEndpoints(client) : null, [client]);

  const connect = useCallback(async () => {
    setLoading(true);

    if (endpoints) {
      try {
        const { url } = await endpoints.getGscAuthUrl();
        window.open(url, "_blank");
        setConnected(true);
      } catch (err) {
        console.error("Failed to get GSC auth URL:", err);
      } finally {
        setLoading(false);
      }
    } else {
      await new Promise((r) => setTimeout(r, 800));
      setConnected(true);
      setLoading(false);
    }
  }, [endpoints]);

  const disconnect = useCallback(async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    setConnected(false);
    setLoading(false);
  }, []);

  return { connected, loading, connect, disconnect };
}
