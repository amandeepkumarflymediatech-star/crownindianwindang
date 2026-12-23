export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  external?: boolean;
  showInSidebar: boolean;
  showInHeader: boolean;
}

export interface CrawlerSettings {
  robotsAllow: string[];
  robotsDisallow: string[];
  robotsIncludeSitemap: boolean;
  sitemapIncludeCategories: boolean;
  sitemapIncludeTags: boolean;
  llmsSummary: string;
  llmsExtraNotes: string;
}

export interface GlobalTrackingSettings {
  gtmId: string;
  gaMeasurementId: string;
  metaPixelId: string;
  googleSiteVerification: string;
  bingSiteVerification: string;
  customHeadHtml: string;
  customBodyStartHtml: string;
  customFooterHtml: string;
}

export interface TurnstileSettings {
  enabled: boolean;
  siteKey: string;
  secretKey: string;
  theme?: "auto" | "light" | "dark";
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  orderOnlineUrl: string;
  googleMapEmbedUrl: string;
  logoDark: string;
  logoLight: string;
  favicon: string;
  hours: {
    dailySummary: string;
    lunchHours: string;
    dinnerHours: string;
    weekly: Array<{ day: string; hours: string }>;
  };
  socials: {
    facebook: string;
    instagram: string;
    twitter: string;
    pinterest: string;
    youtube: string;
  };
  navigation: NavLinkItem[];
  sidebar: {
    promoBadge: string;
    promoTitle: string;
    promoText: string;
    promoCtaLabel: string;
    promoCtaHref: string;
    showHoursWidget: boolean;
    showContactWidget: boolean;
  };
  footer: {
    aboutText: string;
    copyright: string;
  };
  crawlers?: CrawlerSettings;
  turnstile?: TurnstileSettings;
  tracking?: GlobalTrackingSettings;
  enableChristmasEffect?: boolean;
}

export interface CmsDishItem {
  id: string;
  name: string;
  price: string;
  description: string;
  dietary: string[];
  image: string;
  alt: string;
  featured?: boolean;
}

export interface CmsMenuCategory {
  id: string;
  title: string;
  subtitle?: string;
  items: CmsDishItem[];
}

export interface CmsFaqItem {
  question: string;
  answer: string;
  active?: boolean;
}

export interface CmsSeoRecord {
  route: string;
  type: "page" | "post" | "category" | "tag" | "custom";
  title: string;
  description: string;
  canonical: string;
  robots: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: "website" | "article";
  schemaJsonLd?: string;
  updatedAt?: string;
}

export interface CmsPageContent {
  slug: string;
  route: string;
  badge: string;
  heading: string;
  subheading: string;
  seoTitle: string;
  seoDescription: string;
  ogImage?: string;
  heroImage?: string;
  isCustom?: boolean;
  showFaqs?: boolean;
  faqTitle?: string;
  faqSubtitle?: string;
  faqVariant?: "dark" | "light";
  heroBanners?: Array<{ src: string; alt: string; badge: string }>;
  sections: Array<{ id: string; heading: string; body: string }>;
  testimonials?: Array<{ author: string; quote: string }>;
  benefits?: string[];
  faqs?: CmsFaqItem[];
}

export interface CmsMediaCard {
  id: string;
  title: string;
  image: string;
  alt: string;
  caption?: string;
  active?: boolean;
}

export interface CmsPost {
  id: number;
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  date: string;
  modified: string;
  categories: string[];
  tags: string[];
  featuredImage: string;
  featuredImageAlt: string;
  excerpt: string;
  contentHtml: string;
  published: boolean;
}

export interface CmsInquiry {
  id: string;
  formType: "book-a-table" | "catering" | "contact";
  name: string;
  email: string;
  phone: string;
  date?: string;
  message?: string;
  status: "new" | "confirmed" | "archived";
  createdAt: string;
}
