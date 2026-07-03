import type { CockpitItem } from "@capston/types";
import { BoostStatus } from "@capston/types";

function item(
  id: string,
  idPage: number,
  urlPage: string,
  originalValue: string | null,
  suggestedValue: string | null,
  status: BoostStatus,
  extra?: Partial<CockpitItem>
): CockpitItem {
  return { id, idPage, urlPage, originalValue, suggestedValue, status, ...extra };
}

export const mockCockpitTitles: CockpitItem[] = [
  item("ct1", 1, "/home", "Home - My Website", "Expert Web Solutions | Award-Winning Digital Services", BoostStatus.Applied),
  item("ct2", 2, "/about", "About Us", "About Our Team | 10+ Years of Digital Excellence", BoostStatus.Boosted),
  item("ct3", 3, "/services", "Services", null, BoostStatus.NotBoosted),
  item("ct4", 4, "/contact", "Contact", "Get in Touch | Free Consultation Available", BoostStatus.Pending),
  item("ct5", 5, "/blog", "Blog", null, BoostStatus.NotBoosted),
  item("ct6", 6, "/pricing", "Pricing", "Flexible Plans & Transparent Pricing", BoostStatus.Boosted),
];

export const mockCockpitDescriptions: CockpitItem[] = [
  item("cd1", 1, "/home", "Welcome to our website", "Discover award-winning digital solutions for your business.", BoostStatus.Applied),
  item("cd2", 2, "/about", "Learn about our company", "Meet our certified experts with 10+ years of experience.", BoostStatus.Boosted),
  item("cd3", 3, "/services", "Our services", null, BoostStatus.NotBoosted),
  item("cd4", 4, "/contact", "Contact us", null, BoostStatus.NotBoosted),
  item("cd5", 5, "/blog", "Read our blog", "Industry insights and expert tips for digital growth.", BoostStatus.Pending),
];

export const mockCockpitKeywords: CockpitItem[] = [
  item("ck1", 1, "/home", "website, home", "digital solutions, SEO, web development", BoostStatus.Applied),
  item("ck2", 2, "/about", "about, company", "digital agency, certified experts", BoostStatus.Boosted),
  item("ck3", 3, "/services", "services", null, BoostStatus.NotBoosted),
  item("ck4", 4, "/contact", "", null, BoostStatus.NotBoosted),
];

export const mockCockpitAlt: CockpitItem[] = [
  item("ca1", 1, "/about", "image1", "Team of developers collaborating on a web project", BoostStatus.Applied,
    { imageUrl: "https://picsum.photos/seed/alt1/80/60" }),
  item("ca2", 1, "/services", "", "Dashboard showing real-time website analytics", BoostStatus.Boosted,
    { imageUrl: "https://picsum.photos/seed/alt2/80/60" }),
  item("ca3", 2, "/home", "photo", null, BoostStatus.NotBoosted,
    { imageUrl: "https://picsum.photos/seed/alt3/80/60" }),
  item("ca4", 3, "/blog", "banner", "Colorful blog header with abstract design pattern", BoostStatus.Pending,
    { imageUrl: "https://picsum.photos/seed/alt4/80/60" }),
];

export const mockCockpitWebp: CockpitItem[] = [
  item("cw1", 1, "/home", "/files/hero-banner.jpg", "/files/hero-banner.webp", BoostStatus.Applied,
    { imageUrl: "https://picsum.photos/seed/webp1/80/60", originalSize: 245000, compressedSize: 68000 }),
  item("cw2", 1, "/about", "/files/team-photo.jpg", "/files/team-photo.webp", BoostStatus.Applied,
    { imageUrl: "https://picsum.photos/seed/webp2/80/60", originalSize: 189000, compressedSize: 52000 }),
  item("cw3", 2, "/services", "/files/service-icon.jpg", null, BoostStatus.NotBoosted,
    { imageUrl: "https://picsum.photos/seed/webp3/80/60", originalSize: 95000 }),
  item("cw4", 3, "/blog", "/files/blog-cover.jpg", null, BoostStatus.NotBoosted,
    { imageUrl: "https://picsum.photos/seed/webp4/80/60", originalSize: 320000 }),
];

export const mockCockpitData: Record<string, CockpitItem[]> = {
  titles: mockCockpitTitles,
  descriptions: mockCockpitDescriptions,
  keywords: mockCockpitKeywords,
  alt: mockCockpitAlt,
  webp: mockCockpitWebp,
};
