import type {
  DashboardStats,
  SiteStats,
  BoostScore,
  MetaTitle,
  MetaDescription,
  MetaKeyword,
  AltImage,
  ConversionImage,
  Customer,
  License,
} from "@capston/types";
import { CustomerStatus, LicenseStatus } from "@capston/types";

export const mockSiteStats: SiteStats = {
  totalContent: 156,
  totalPosts: 87,
  totalPages: 24,
  totalImages: 312,
  totalJpgImages: 198,
};

export const mockBoostScore: BoostScore = {
  overall: 54,
  titles: 72,
  descriptions: 58,
  keywords: 43,
  altImages: 65,
  webpConversions: 32,
};

export const mockStats: DashboardStats = {
  totalTitlesBoosted: 47,
  totalDescriptionsBoosted: 38,
  totalKeywordsBoosted: 52,
  totalAltImagesBoosted: 124,
  totalImagesConverted: 89,
  tokensRemaining: 1250,
  tokensTitle: 450,
  tokensDescription: 380,
  tokensKeyword: 520,
};

export const mockTitles: MetaTitle[] = [
  {
    id: "t1",
    idPage: 1,
    oldTitle: "Home - My Website",
    newTitle: "Expert Web Solutions | Award-Winning Digital Services",
    idCustomer: "c1",
    urlPage: "/home",
    createdAt: "2025-03-01T10:00:00Z",
    updatedAt: "2025-03-01T10:00:00Z",
  },
  {
    id: "t2",
    idPage: 2,
    oldTitle: "About Us",
    newTitle: "About Our Team | 10+ Years of Digital Excellence",
    idCustomer: "c1",
    urlPage: "/about",
    createdAt: "2025-03-02T10:00:00Z",
    updatedAt: "2025-03-02T10:00:00Z",
  },
  {
    id: "t3",
    idPage: 3,
    oldTitle: "Services",
    newTitle: "Professional SEO & Web Development Services",
    idCustomer: "c1",
    urlPage: "/services",
    createdAt: "2025-03-03T10:00:00Z",
    updatedAt: "2025-03-03T10:00:00Z",
  },
  {
    id: "t4",
    idPage: 4,
    oldTitle: "Contact",
    newTitle: "Get in Touch | Free Consultation Available",
    idCustomer: "c1",
    urlPage: "/contact",
    createdAt: "2025-03-04T10:00:00Z",
    updatedAt: "2025-03-04T10:00:00Z",
  },
  {
    id: "t5",
    idPage: 5,
    oldTitle: "Blog",
    newTitle: "Industry Insights & Expert Tips | Capston Blog",
    idCustomer: "c1",
    urlPage: "/blog",
    createdAt: "2025-03-05T10:00:00Z",
    updatedAt: "2025-03-05T10:00:00Z",
  },
];

export const mockDescriptions: MetaDescription[] = [
  {
    id: "d1",
    idPage: 1,
    oldDescription: "Welcome to our website",
    newDescription:
      "Discover award-winning digital solutions. We help businesses grow with expert SEO, web design, and marketing strategies.",
    idCustomer: "c1",
    urlPage: "/home",
    createdAt: "2025-03-01T10:00:00Z",
    updatedAt: "2025-03-01T10:00:00Z",
  },
  {
    id: "d2",
    idPage: 2,
    oldDescription: "Learn about our company",
    newDescription:
      "Meet our team of certified experts with 10+ years of experience delivering measurable results for 500+ clients worldwide.",
    idCustomer: "c1",
    urlPage: "/about",
    createdAt: "2025-03-02T10:00:00Z",
    updatedAt: "2025-03-02T10:00:00Z",
  },
  {
    id: "d3",
    idPage: 3,
    oldDescription: "Our services",
    newDescription:
      "From technical SEO audits to full-stack development, explore our comprehensive range of digital services tailored to your needs.",
    idCustomer: "c1",
    urlPage: "/services",
    createdAt: "2025-03-03T10:00:00Z",
    updatedAt: "2025-03-03T10:00:00Z",
  },
];

export const mockKeywords: MetaKeyword[] = [
  {
    id: "k1",
    idPage: 1,
    oldKeyword: "website, home",
    newKeyword: "digital solutions, SEO services, web development, marketing",
    idCustomer: "c1",
    urlPage: "/home",
    createdAt: "2025-03-01T10:00:00Z",
    updatedAt: "2025-03-01T10:00:00Z",
  },
  {
    id: "k2",
    idPage: 2,
    oldKeyword: "about, company",
    newKeyword:
      "digital agency, certified experts, web development team, SEO specialists",
    idCustomer: "c1",
    urlPage: "/about",
    createdAt: "2025-03-02T10:00:00Z",
    updatedAt: "2025-03-02T10:00:00Z",
  },
  {
    id: "k3",
    idPage: 3,
    oldKeyword: "services",
    newKeyword:
      "SEO audit, web development, digital marketing, performance optimization",
    idCustomer: "c1",
    urlPage: "/services",
    createdAt: "2025-03-03T10:00:00Z",
    updatedAt: "2025-03-03T10:00:00Z",
  },
];

export const mockAltImages: AltImage[] = [
  {
    id: "ai1",
    idPage: 1,
    idImage: 101,
    oldAltImage: "image1",
    newAltImage:
      "Team of developers collaborating on a web project in a modern office",
    imageUrl: "https://picsum.photos/seed/img1/400/300",
    idCustomer: "c1",
    urlPage: "/about",
    createdAt: "2025-03-01T10:00:00Z",
    updatedAt: "2025-03-01T10:00:00Z",
  },
  {
    id: "ai2",
    idPage: 1,
    idImage: 102,
    oldAltImage: "",
    newAltImage: "Dashboard showing real-time website analytics and SEO metrics",
    imageUrl: "https://picsum.photos/seed/img2/400/300",
    idCustomer: "c1",
    urlPage: "/services",
    createdAt: "2025-03-02T10:00:00Z",
    updatedAt: "2025-03-02T10:00:00Z",
  },
  {
    id: "ai3",
    idPage: 2,
    idImage: 103,
    oldAltImage: "photo",
    newAltImage:
      "Client meeting discussing digital marketing strategy and growth plan",
    imageUrl: "https://picsum.photos/seed/img3/400/300",
    idCustomer: "c1",
    urlPage: "/home",
    createdAt: "2025-03-03T10:00:00Z",
    updatedAt: "2025-03-03T10:00:00Z",
  },
];

export const mockConversionImages: ConversionImage[] = [
  {
    id: "ci1",
    idPage: 1,
    idImage: 101,
    oldPath: "/sites/default/files/hero-banner.jpg",
    newPath: "/sites/default/files/hero-banner.webp",
    idCustomer: "c1",
    urlPage: "/home",
    originalSize: 245000,
    compressedSize: 68000,
    createdAt: "2025-03-01T10:00:00Z",
    updatedAt: "2025-03-01T10:00:00Z",
  },
  {
    id: "ci2",
    idPage: 1,
    idImage: 102,
    oldPath: "/sites/default/files/team-photo.jpg",
    newPath: "/sites/default/files/team-photo.webp",
    idCustomer: "c1",
    urlPage: "/about",
    originalSize: 189000,
    compressedSize: 52000,
    createdAt: "2025-03-02T10:00:00Z",
    updatedAt: "2025-03-02T10:00:00Z",
  },
  {
    id: "ci3",
    idPage: 2,
    idImage: 103,
    oldPath: "/sites/default/files/service-icon.jpg",
    newPath: "/sites/default/files/service-icon.webp",
    idCustomer: "c1",
    urlPage: "/services",
    originalSize: 95000,
    compressedSize: 28000,
    createdAt: "2025-03-03T10:00:00Z",
    updatedAt: "2025-03-03T10:00:00Z",
  },
];

export const mockCustomer: Customer = {
  id: "c1",
  status: CustomerStatus.Active,
  website: "https://example-drupal.com",
  siteDescription: "Example Drupal website",
  isFreemium: false,
  blockedByAdmin: false,
  tokens: 1250,
  tokensTitle: 450,
  tokensDescription: 380,
  tokensKeyword: 520,
  licenseId: "l1",
  createdAt: "2025-01-15T10:00:00Z",
  updatedAt: "2025-03-15T10:00:00Z",
};

export const mockLicense: License = {
  id: "l1",
  key: "CAP-XXXX-XXXX-XXXX",
  email: "admin@example-drupal.com",
  status: LicenseStatus.Activated,
  activatedAt: "2025-01-15T10:00:00Z",
  priceId: "p1",
  subscriptionId: "s1",
  paymentIntentId: null,
  createdAt: "2025-01-15T10:00:00Z",
  updatedAt: "2025-01-15T10:00:00Z",
};
