import { useState, useCallback, useMemo, useEffect } from "react";
import { useApiClient } from "../api/context";
import { createEndpoints } from "../api/endpoints";

export function useActivation() {
  // Lire l'état initial depuis drupalSettings
  const drupalSettings = (window as any).drupalSettings?.capston;
  const initialActivated = drupalSettings?.activated === true;
  const initialLicenseKey = drupalSettings?.licenseKey || "";
  
  const [activated, setActivated] = useState(initialActivated);
  const [licenseKey, setLicenseKey] = useState(initialLicenseKey);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const client = useApiClient();
  const endpoints = useMemo(() => client ? createEndpoints(client) : null, [client]);

  // Vérifier le statut réel au chargement du composant
  useEffect(() => {
    const checkLicenseStatus = async () => {
      if (!client) return;
      
      try {
        // Appeler l'API Drupal pour vérifier le statut réel
        const response = await fetch('/admin/capston/api/license-status', {
          headers: {
            'Accept': 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setActivated(data.activated === true);
            if (data.licenseKey) {
              setLicenseKey(data.licenseKey);
            }
          }
        }
      } catch (err) {
        console.error("Failed to check license status:", err);
      }
    };
    
    checkLicenseStatus();
  }, [client]);

  const activate = useCallback(async (key: string) => {
    if (!key.trim()) {
      setError("Please enter a license key");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (endpoints) {
        await endpoints.activateLicense(key);
      } else {
        await new Promise((r) => setTimeout(r, 500));
      }

      // Après activation, vérifier le statut réel
      const statusResponse = await fetch('/admin/capston/api/license-status', {
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        if (statusData.success && statusData.activated) {
          setLicenseKey(key);
          setActivated(true);
        } else {
          setError("License activation pending. Please refresh the page.");
        }
      } else {
        setLicenseKey(key);
        setActivated(true);
      }
    } catch (err) {
      console.error("Activation failed:", err);
      setError("Activation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [endpoints]);

  return { activated, licenseKey, loading, error, activate };
}