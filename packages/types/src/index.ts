// Enums

export enum CustomerStatus {
  Active = "active",
  Inactive = "inactive",
  Uninstalled = "uninstalled",
}

export enum ProductType {
  OneTime = "one_time",
  Recurring = "recurring",
}

export enum LicenseStatus {
  Free = "free",
  Activated = "activated",
  Expired = "expired",
}

export enum BoostStatus {
  NotBoosted = "not_boosted",
  Boosted = "boosted",
  Applied = "applied",
  Pending = "pending",
}

export enum CockpitFilter {
  All = "all",
  Boosted = "boosted",
  NotBoosted = "not_boosted",
  Applied = "applied",
  Pending = "pending",
}

export enum CockpitTab {
  Titles = "titles",
  Descriptions = "descriptions",
  Keywords = "keywords",
  Alt = "alt",
  Webp = "webp",
  JsonLd = "jsonld", // <-- AJOUTÉ POUR JSON‑LD
}

export interface CockpitItem {
  id: string;
  idPage: number;
  urlPage: string | null;
  originalValue: string | null;
  suggestedValue: string | null;
  status: BoostStatus;
  imageUrl?: string;
  originalSize?: number;
  compressedSize?: number;
  schemaType?: string; // <-- AJOUTÉ POUR AFFICHER LE TYPE DE SCHÉMA JSON‑LD
}

export enum BoostStep {
  Titles = "titles",
  Descriptions = "descriptions",
  Keywords = "keywords",
  Alt = "alt",
  Webp = "webp",
}

export enum BatchStatus {
  Idle = "idle",
  Running = "running",
  Done = "done",
  Error = "error",
}

export interface BatchProgress {
  status: BatchStatus;
  currentStep: BoostStep;
  overallProgress: number;
  error?: string;
}

export enum GscGranularity {
  Day = "day",
  Week = "week",
  Month = "month",
}

export enum GscMetric {
  Clicks = "clicks",
  Impressions = "impressions",
  Ctr = "ctr",
  Position = "position",
  Combined = "combined",
}

export interface GscDataPoint {
  date: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscFilter {
  granularity: GscGranularity;
  startDate: string;
  endDate: string;
  metric: GscMetric;
}

// Entities

export interface Customer {
  id: string;
  status: CustomerStatus;
  website: string;
  siteDescription: string | null;
  isFreemium: boolean;
  blockedByAdmin: boolean;
  tokens: number;
  tokensTitle: number;
  tokensDescription: number;
  tokensKeyword: number;
  licenseId: string | null;
  license?: License;
  createdAt: string;
  updatedAt: string;
}

export interface License {
  id: string;
  key: string;
  email: string;
  status: LicenseStatus;
  activatedAt: string | null;
  priceId: string;
  subscriptionId: string | null;
  paymentIntentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  stripeProductId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  prices: Price[];
  createdAt: string;
  updatedAt: string;
}

export interface Price {
  id: string;
  productId: string;
  stripePriceId: string;
  unitAmount: number;
  token: number;
  currency: string;
  type: ProductType;
  interval: string | null;
  isActive: boolean;
  paymentLinkUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MetaTitle {
  id: string;
  idPage: number;
  oldTitle: string | null;
  newTitle: string | null;
  idCustomer: string;
  urlPage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MetaDescription {
  id: string;
  idPage: number;
  oldDescription: string | null;
  newDescription: string | null;
  idCustomer: string;
  urlPage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MetaKeyword {
  id: string;
  idPage: number;
  oldKeyword: string | null;
  newKeyword: string | null;
  idCustomer: string;
  urlPage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AltImage {
  id: string;
  idPage: number;
  idImage: number;
  oldAltImage: string | null;
  newAltImage: string | null;
  imageUrl: string;
  idCustomer: string;
  urlPage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ConversionImage {
  id: string;
  idPage: number;
  idImage: number;
  oldPath: string | null;
  newPath: string | null;
  idCustomer: string;
  urlPage: string | null;
  originalSize: number | null;
  compressedSize: number | null;
  createdAt: string;
  updatedAt: string;
}

export enum SyncPhase {
  Checking = "checking",
  SyncingMeta = "syncing_meta",
  SyncingImages = "syncing_images",
  Done = "done",
  Error = "error",
}

export interface SyncProgress {
  phase: SyncPhase;
  totalItems: number;
  processedItems: number;
  overallProgress: number;
  error?: string;
}

export interface BoostConfig {
  titles: boolean;
  descriptions: boolean;
  keywords: boolean;
  alt: boolean;
  webp: boolean;
}

export interface PluginSettings {
  activated: boolean;
  licenseKey: string;
  boostEnabled: BoostConfig;
  autoApply: BoostConfig;
}

export interface ApiCountData {
  metaTitle?: number;
  metaDescription?: number;
  metaKeyword?: number;
  altImages?: number;
}

// Frontend DTOs

export interface BoostMetaRequest {
  pluginId: string;
  idPage: number;
  url: string;
  lang?: string;
}

export interface BoostImageRequest {
  pluginId: string;
  idPage: number;
  idImage: number;
  imageUrl: string;
  pageUrl: string;
}

export interface SiteStats {
  totalContent: number;
  totalPosts: number;
  totalPages: number;
  totalImages: number;
  totalJpgImages: number;
}

export interface BoostScore {
  overall: number;
  titles: number;
  descriptions: number;
  keywords: number;
  altImages: number;
  webpConversions: number;
}

export interface DashboardStats {
  totalTitlesBoosted: number;
  totalDescriptionsBoosted: number;
  totalKeywordsBoosted: number;
  totalAltImagesBoosted: number;
  totalImagesConverted: number;
  tokensRemaining: number;
  tokensTitle: number;
  tokensDescription: number;
  tokensKeyword: number;
}