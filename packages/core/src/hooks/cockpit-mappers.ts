import type { CockpitItem, MetaTitle, MetaDescription, MetaKeyword, AltImage, ConversionImage } from "@capston/types";
import { BoostStatus } from "@capston/types";

function mapStatus(apiStatus: string | undefined): BoostStatus {
  if (!apiStatus) return BoostStatus.NotBoosted;
  switch (apiStatus) {
    case 'Applied': return BoostStatus.Applied;
    case 'Boosted': return BoostStatus.Boosted;
    case 'Pending': return BoostStatus.Pending;
    case 'NotBoosted': return BoostStatus.NotBoosted;
    default: return BoostStatus.NotBoosted;
  }
}

export function mapTitlesToCockpitItems(titles: any[]): CockpitItem[] {
  return titles.map((t) => ({
    id: t.id,
    idPage: t.idPage,
    urlPage: t.urlPage,
    originalValue: t.oldTitle,
    suggestedValue: t.newTitle,
    status: mapStatus(t.status),
  }));
}

export function mapDescriptionsToCockpitItems(descriptions: any[]): CockpitItem[] {
  return descriptions.map((d) => ({
    id: d.id,
    idPage: d.idPage,
    urlPage: d.urlPage,
    originalValue: d.oldDescription,
    suggestedValue: d.newDescription,
    status: mapStatus(d.status),
  }));
}

export function mapKeywordsToCockpitItems(keywords: any[]): CockpitItem[] {
  return keywords.map((k) => ({
    id: k.id,
    idPage: k.idPage,
    urlPage: k.urlPage,
    originalValue: k.oldKeyword,
    suggestedValue: k.newKeyword,
    status: mapStatus(k.status),
  }));
}

export function mapAltImagesToCockpitItems(images: any[]): CockpitItem[] {
  return images.map((i) => ({
    id: i.id,
    idPage: i.idPage,
    urlPage: i.urlPage,
    originalValue: i.oldAltImage,
    suggestedValue: i.newAltImage,
    status: mapStatus(i.status),
    imageUrl: i.imageUrl,
  }));
}

export function mapConversionImagesToCockpitItems(images: any[]): CockpitItem[] {
  return images.map((i) => ({
    id: i.id,
    idPage: i.idPage,
    urlPage: i.urlPage,
    originalValue: i.oldPath,
    suggestedValue: i.newPath,
    status: mapStatus(i.status),
    originalSize: i.originalSize ?? undefined,
    compressedSize: i.compressedSize ?? undefined,
    imageUrl: i.imageUrl ?? i.ancienne_image_url ?? i.oldPath ?? i.newPath,
  }));
}

// --- NOUVEAU : mapper pour JSON‑LD ---
export function mapJsonLdToCockpitItems(items: any[]): CockpitItem[] {
  return items.map((item) => ({
    id: item.id,
    idPage: item.idPage,
    urlPage: item.urlPage,
    originalValue: item.oldJsonLd,
    suggestedValue: item.newJsonLd,
    status: mapStatus(item.status),
    schemaType: item.schemaType || 'Article', // propriété supplémentaire pour l'affichage
  }));
}