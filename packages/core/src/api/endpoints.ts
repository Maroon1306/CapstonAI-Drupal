import type {
  MetaTitle,
  MetaDescription,
  MetaKeyword,
  AltImage,
  ConversionImage,
  DashboardStats,
  Customer,
  SiteStats,
} from "@capston/types";
import type { ApiClient } from "./client";

export function createEndpoints(client: ApiClient) {
  // Récupérer le token CSRF et l'URL de base depuis drupalSettings
  const drupalSettings = (window as any).drupalSettings?.capston;
  const csrfToken = drupalSettings?.csrfToken || '';
  const baseUrl = drupalSettings?.siteUrl || '';
  
  return {
    // Dashboard
    getCount: () => client.get<DashboardStats>("/scraper/count"),
    checkCustomer: () => client.get<Customer>("/customer/check/" + client.getPluginId()),

    // SEO Meta — Single
    boostTitle: (idPage: number, currentTitle: string, url: string) =>
      client.post<MetaTitle>("/scraper/meta/title/single", { idPage, currentTitle, url }),
    boostDescription: (idPage: number, currentDescription: string, url: string) =>
      client.post<MetaDescription>("/scraper/meta/description/single", { idPage, currentDescription, url }),
    boostKeyword: (idPage: number, currentKeyword: string, url: string) =>
      client.post<MetaKeyword>("/scraper/meta/keyword/single", { idPage, currentKeyword, url }),

    // SEO Meta — Multiple (batch)
    boostTitleMultiple: (pages: Array<{ idPage: number; currentTitle: string; url: string }>) =>
      client.post<unknown>("/scraper/meta/title/multiple", { pages }),
    boostDescriptionMultiple: (pages: Array<{ idPage: number; currentDescription: string; url: string }>) =>
      client.post<unknown>("/scraper/meta/description/multiple", { pages }),
    boostKeywordMultiple: (pages: Array<{ idPage: number; currentKeyword: string; url: string }>) =>
      client.post<unknown>("/scraper/meta/keyword/multiple", { pages }),

    // SEO Meta — List
    getTitles: (search?: string) =>
      client.get<MetaTitle[]>("/scraper/titles", search ? { search } : {}),
    getDescriptions: (search?: string) =>
      client.get<MetaDescription[]>("/scraper/descriptions", search ? { search } : {}),
    getKeywords: (search?: string) =>
      client.get<MetaKeyword[]>("/scraper/keywords", search ? { search } : {}),

    // Images — Single
    boostAltImage: (idPage: number, idImage: number, currentAlt: string, imageUrl: string, pageUrl: string) =>
      client.post<AltImage>("/image/audit/single", { idPage, idImage, currentAlt, imageUrl, pageUrl }),
    convertImage: (idPage: number, idImage: number, imageUrl: string, pageUrl: string) =>
      client.post<ConversionImage>("/image/converter/single", { idPage, idImage, imageUrl, pageUrl }),

    // Images — Multiple (batch)
    boostAltMultiple: (images: Array<{ idPage: number; idImage: number; currentAlt: string; imageUrl: string; pageUrl: string }>) =>
      client.post<unknown>("/image/audit/multiple", { images }),
    convertMultiple: (data: Array<{ idPage: number; idImage: number; imageUrl: string; pageUrl: string }>) =>
      client.post<unknown>("/image/converter/multiple", { data }),

    // Images — List
    getAltImages: () => client.get<AltImage[]>("/image/alt-images/customer"),
    getConvertedImages: () => client.get<ConversionImage[]>("/image/converter-images/customer"),

    // ACTIVATION - CORRECTION AVEC URL COMPLÈTE
    activateLicense: async (licenseKey: string) => {
      // Utiliser l'URL complète de Drupal
      const url = `${baseUrl}/admin/capston/api/activate-license`;
      
      console.log('Activation URL:', url); // Pour déboguer
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ licenseKey }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Activation failed');
      }
      
      return data;
    },

    // GSC
    getGscAuthUrl: () => client.get<{ url: string }>("/gsc/auth-url"),

    // Site stats (Drupal local endpoint)
    getSiteStats: (drupalBaseUrl: string) =>
      fetch(`${drupalBaseUrl}/admin/capston/api/stats`).then((r) => r.json() as Promise<SiteStats>),
  };
}

export type Endpoints = ReturnType<typeof createEndpoints>;