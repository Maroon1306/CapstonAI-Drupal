declare global {
  interface Window {
    drupalSettings?: {
      language?: string;
      capston?: {
        siteUrl?: string;
        apiBaseUrl?: string;
        pluginId?: string;
        csrfToken?: string;
      };
    };
  }
}

export {};
