export type SeoRobotsDirective =
  | 'index, follow'
  | 'noindex, follow'
  | 'index, nofollow'
  | 'noindex, nofollow';

export type SeoOgType = 'website' | 'product' | 'article';
export type SeoTwitterCardType = 'summary_large_image' | 'summary';
export type SeoSchemaPreset = 'organization_website' | 'online_store' | 'local_business_faq';
export type VisitorDeviceType = 'Mobile' | 'Tablet' | 'Desktop';
export type VisitorIdentityType = 'Guest' | 'Customer' | 'Admin';

export interface SiteSeoConfig {
  siteTitle: string;
  metaDescription: string;
  metaKeywords: string;
  canonicalUrl: string;
  robotsDirective: SeoRobotsDirective;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  ogSiteName: string;
  ogType: SeoOgType;
  twitterCard: SeoTwitterCardType;
  twitterTitle: string;
  twitterDescription: string;
  twitterImageUrl: string;
  jsonLdEnabled: boolean;
  schemaPreset: SeoSchemaPreset;
  organizationName: string;
  organizationUrl: string;
  organizationLogoUrl: string;
  contactPhone: string;
  contactEmail: string;
  priceRange: string;
  sameAsUrls: string;
  customJsonLdMode: boolean;
  customJsonLd: string;
  updatedBy: string;
  updatedAtIso: string;
}

export interface OgImagePreset {
  id: string;
  label: string;
  url: string;
  caption: string;
}

export interface JsonLdValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  parsed: Record<string, unknown> | null;
  nodeTypes: string[];
  formatted: string;
}

export interface VisitorIpLog {
  id: string;
  ipAddress: string;
  city: string;
  region: string;
  country: string;
  pincode: string;
  landingPath: string;
  lastPath: string;
  referrer: string;
  deviceType: VisitorDeviceType;
  browserSummary: string;
  visitorType: VisitorIdentityType;
  customerName: string;
  customerEmail: string;
  visitCount: number;
  recentPaths: string[];
  firstSeenIso: string;
  lastSeenIso: string;
}

export interface SeoHealthCheckItem {
  id: string;
  label: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
  points: number;
  maxPoints: number;
}

export interface SeoHealthReport {
  score: number;
  grade: 'Excellent' | 'Good' | 'Needs Attention';
  checks: SeoHealthCheckItem[];
}

export const SEO_CONFIG_DOC_ID = 'global';
export const SEO_STORAGE_KEY = 'rm0_site_seo_config';
export const VISITOR_LOGS_STORAGE_KEY = 'rm0_visitor_ip_logs';
export const VISITOR_SESSION_LOGGED_KEY = 'rm0_visitor_ip_logged_v1';

export const OG_IMAGE_PRESETS: OgImagePreset[] = [
  {
    id: 'furniture-lifestyle',
    label: 'Living Room Lifestyle',
    url: '/assets/catalog/sofa-lifestyle.jpg',
    caption: 'Warm editorial home & furniture banner',
  },
  {
    id: 'laptops-tech',
    label: 'Tech & Laptops',
    url: '/assets/catalog/gaming-laptop-angle.jpg',
    caption: 'Flagship laptop & mobile rental visual',
  },
  {
    id: 'smart-tv',
    label: '4K Smart TVs',
    url: '/assets/catalog/tv-lifestyle.jpg',
    caption: 'Home entertainment & appliance showcase',
  },
  {
    id: 'split-ac',
    label: 'Home Appliances',
    url: '/assets/catalog/ac-lifestyle.jpg',
    caption: 'Brand-new inverter AC lifestyle banner',
  },
];

export const DEFAULT_SITE_SEO_CONFIG: SiteSeoConfig = {
  siteTitle: 'Rentmojo — Rent Mobiles, Laptops & Appliances Online',
  metaDescription:
    'Rent flagship iPhones, MacBooks, gaming gadgets, furniture & appliances across India with 48-hour express delivery, flexible plans, and instant KYC.',
  metaKeywords:
    'rent iphone india, laptop on rent, appliances rental, furniture rental india, rentmojo, 48 hour delivery rental',
  canonicalUrl: 'https://rentmojo.in/',
  robotsDirective: 'index, follow',
  ogTitle: 'Rentmojo — Smart Gadgets, Mobiles, Laptops & Lifestyle Rentals',
  ogDescription:
    'Upgrade your lifestyle without heavy upfront costs. Rent latest iPhones, laptops, furniture & appliances with guaranteed 48-hour Pan-India delivery.',
  ogImageUrl: '/assets/catalog/sofa-lifestyle.jpg',
  ogSiteName: 'Rentmojo',
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Rentmojo — Smart Gadgets & Lifestyle Rentals India',
  twitterDescription:
    'Rent latest smartphones, laptops, furniture & appliances with 48h express Pan-India delivery and zero-hassle digital KYC.',
  twitterImageUrl: '/assets/catalog/sofa-lifestyle.jpg',
  jsonLdEnabled: true,
  schemaPreset: 'online_store',
  organizationName: 'Rentmojo Rentals India',
  organizationUrl: 'https://rentmojo.in/',
  organizationLogoUrl: '/assets/catalog/mojo-secure.svg',
  contactPhone: '+91-80-6889-6889',
  contactEmail: 'support@rentmojo.in',
  priceRange: '₹499 - ₹8,999/mo',
  sameAsUrls:
    'https://www.instagram.com/rentmojo, https://twitter.com/rentmojo, https://www.linkedin.com/company/rentmojo',
  customJsonLdMode: false,
  customJsonLd: '',
  updatedBy: 'system',
  updatedAtIso: new Date('2026-01-01T00:00:00.000Z').toISOString(),
};

const VALID_ROBOTS: SeoRobotsDirective[] = [
  'index, follow',
  'noindex, follow',
  'index, nofollow',
  'noindex, nofollow',
];
const VALID_OG_TYPES: SeoOgType[] = ['website', 'product', 'article'];
const VALID_TWITTER_CARDS: SeoTwitterCardType[] = ['summary_large_image', 'summary'];
const VALID_SCHEMA_PRESETS: SeoSchemaPreset[] = [
  'organization_website',
  'online_store',
  'local_business_faq',
];

export function sanitizeSeoConfig(
  raw: Partial<SiteSeoConfig> | null | undefined,
  updatedByFallback = 'admin'
): SiteSeoConfig {
  const base = DEFAULT_SITE_SEO_CONFIG;
  const siteTitle = String(raw?.siteTitle ?? base.siteTitle).trim().slice(0, 120);
  const metaDescription = String(raw?.metaDescription ?? base.metaDescription).trim().slice(0, 320);
  const metaKeywords = String(raw?.metaKeywords ?? base.metaKeywords).trim().slice(0, 320);
  const canonicalUrl = String(raw?.canonicalUrl ?? base.canonicalUrl).trim().slice(0, 300);
  const robotsDirective = VALID_ROBOTS.includes(raw?.robotsDirective as SeoRobotsDirective)
    ? (raw?.robotsDirective as SeoRobotsDirective)
    : base.robotsDirective;
  const ogTitle = String(raw?.ogTitle ?? (siteTitle || base.ogTitle)).trim().slice(0, 120);
  const ogDescription = String(raw?.ogDescription ?? (metaDescription || base.ogDescription))
    .trim()
    .slice(0, 320);
  const ogImageUrl = String(raw?.ogImageUrl ?? base.ogImageUrl).trim().slice(0, 500);
  const ogSiteName = String(raw?.ogSiteName ?? base.ogSiteName).trim().slice(0, 80);
  const ogType = VALID_OG_TYPES.includes(raw?.ogType as SeoOgType)
    ? (raw?.ogType as SeoOgType)
    : base.ogType;
  const twitterCard = VALID_TWITTER_CARDS.includes(raw?.twitterCard as SeoTwitterCardType)
    ? (raw?.twitterCard as SeoTwitterCardType)
    : base.twitterCard;
  const twitterTitle = String(raw?.twitterTitle ?? ogTitle).trim().slice(0, 120);
  const twitterDescription = String(raw?.twitterDescription ?? ogDescription).trim().slice(0, 320);
  const twitterImageUrl = String(raw?.twitterImageUrl ?? ogImageUrl).trim().slice(0, 500);
  const jsonLdEnabled =
    typeof raw?.jsonLdEnabled === 'boolean' ? raw.jsonLdEnabled : base.jsonLdEnabled;
  const schemaPreset = VALID_SCHEMA_PRESETS.includes(raw?.schemaPreset as SeoSchemaPreset)
    ? (raw?.schemaPreset as SeoSchemaPreset)
    : base.schemaPreset;
  const organizationName = String(raw?.organizationName ?? base.organizationName)
    .trim()
    .slice(0, 100);
  const organizationUrl = String(raw?.organizationUrl ?? (canonicalUrl || base.organizationUrl))
    .trim()
    .slice(0, 300);
  const organizationLogoUrl = String(raw?.organizationLogoUrl ?? base.organizationLogoUrl)
    .trim()
    .slice(0, 500);
  const contactPhone = String(raw?.contactPhone ?? base.contactPhone).trim().slice(0, 40);
  const contactEmail = String(raw?.contactEmail ?? base.contactEmail).trim().slice(0, 140);
  const priceRange = String(raw?.priceRange ?? base.priceRange).trim().slice(0, 40);
  const sameAsUrls = String(raw?.sameAsUrls ?? base.sameAsUrls).trim().slice(0, 600);
  const customJsonLdMode =
    typeof raw?.customJsonLdMode === 'boolean' ? raw.customJsonLdMode : base.customJsonLdMode;
  const customJsonLd = String(raw?.customJsonLd ?? base.customJsonLd).slice(0, 12000);
  const updatedBy = String(raw?.updatedBy ?? updatedByFallback).trim().slice(0, 128) || 'admin';
  const updatedAtIso =
    String(raw?.updatedAtIso ?? new Date().toISOString()).trim().slice(0, 60) ||
    new Date().toISOString();

  return {
    siteTitle: siteTitle.length >= 3 ? siteTitle : base.siteTitle,
    metaDescription: metaDescription.length >= 10 ? metaDescription : base.metaDescription,
    metaKeywords,
    canonicalUrl,
    robotsDirective,
    ogTitle: ogTitle.length >= 3 ? ogTitle : siteTitle.length >= 3 ? siteTitle : base.ogTitle,
    ogDescription:
      ogDescription.length >= 10
        ? ogDescription
        : metaDescription.length >= 10
          ? metaDescription
          : base.ogDescription,
    ogImageUrl,
    ogSiteName: ogSiteName.length >= 1 ? ogSiteName : base.ogSiteName,
    ogType,
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImageUrl,
    jsonLdEnabled,
    schemaPreset,
    organizationName: organizationName.length >= 1 ? organizationName : base.organizationName,
    organizationUrl,
    organizationLogoUrl,
    contactPhone,
    contactEmail,
    priceRange,
    sameAsUrls,
    customJsonLdMode,
    customJsonLd,
    updatedBy,
    updatedAtIso,
  };
}

export function parseSameAsList(raw: string): string[] {
  const seen = new Set<string>();
  return String(raw || '')
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter((item) => /^https?:\/\/.+/i.test(item))
    .filter((item) => {
      if (seen.has(item)) return false;
      seen.add(item);
      return true;
    });
}

export function parseAndValidateJsonLd(rawJson: string): JsonLdValidationResult {
  const trimmed = String(rawJson || '').trim();
  if (!trimmed) {
    return {
      valid: false,
      errors: ['JSON-LD script is empty. Provide a valid Schema.org JSON object.'],
      warnings: [],
      parsed: null,
      nodeTypes: [],
      formatted: '',
    };
  }

  let parsedUnknown: unknown;
  try {
    parsedUnknown = JSON.parse(trimmed);
  } catch (err) {
    return {
      valid: false,
      errors: [
        `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse JSON.'}`,
      ],
      warnings: [],
      parsed: null,
      nodeTypes: [],
      formatted: trimmed,
    };
  }

  if (!parsedUnknown || typeof parsedUnknown !== 'object' || Array.isArray(parsedUnknown)) {
    return {
      valid: false,
      errors: ['JSON-LD root must be a JSON object with "@context" and "@type" (or "@graph").'],
      warnings: [],
      parsed: null,
      nodeTypes: [],
      formatted: trimmed,
    };
  }

  const parsed = parsedUnknown as Record<string, unknown>;
  const errors: string[] = [];
  const warnings: string[] = [];
  const nodeTypes: string[] = [];

  const ctx = parsed['@context'];
  if (!ctx) {
    errors.push('Missing required "@context" property (expected "https://schema.org").');
  } else if (typeof ctx === 'string' && !ctx.toLowerCase().includes('schema.org')) {
    warnings.push(`Unusual "@context" value ("${ctx}"). Google Rich Results expects "https://schema.org".`);
  }

  const collectType = (node: unknown) => {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return;
    const obj = node as Record<string, unknown>;
    const t = obj['@type'];
    if (typeof t === 'string' && t.trim()) {
      nodeTypes.push(t.trim());
    } else if (Array.isArray(t)) {
      t.forEach((entry) => {
        if (typeof entry === 'string' && entry.trim()) nodeTypes.push(entry.trim());
      });
    }
  };

  collectType(parsed);
  if (Array.isArray(parsed['@graph'])) {
    if (parsed['@graph'].length === 0) {
      errors.push('"@graph" array is empty. Add at least one Schema.org entity.');
    }
    parsed['@graph'].forEach(collectType);
  }

  if (nodeTypes.length === 0) {
    errors.push('Missing "@type" on root object or inside "@graph" entities.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    parsed,
    nodeTypes: Array.from(new Set(nodeTypes)),
    formatted: JSON.stringify(parsed, null, 2),
  };
}

export function validateSeoConfigInput(config: SiteSeoConfig): string | null {
  if (config.siteTitle.trim().length < 3) {
    return 'Site Title must be at least 3 characters.';
  }
  if (config.siteTitle.trim().length > 120) {
    return 'Site Title must be 120 characters or fewer.';
  }
  if (config.metaDescription.trim().length < 10) {
    return 'Meta Description must be at least 10 characters.';
  }
  if (config.metaDescription.trim().length > 320) {
    return 'Meta Description must be 320 characters or fewer.';
  }
  if (config.ogTitle.trim().length < 3) {
    return 'OpenGraph Title must be at least 3 characters.';
  }
  if (config.ogDescription.trim().length < 10) {
    return 'OpenGraph Description must be at least 10 characters.';
  }
  if (
    config.canonicalUrl.trim().length > 0 &&
    !/^https?:\/\/.+/i.test(config.canonicalUrl.trim())
  ) {
    return 'Canonical URL must start with http:// or https:// (or leave empty).';
  }
  if (
    config.ogImageUrl.trim().length > 0 &&
    !/^(https?:\/\/|\/).+/i.test(config.ogImageUrl.trim())
  ) {
    return 'OpenGraph Image URL must be a valid https:// URL or root-relative /path.';
  }
  if (
    config.twitterImageUrl.trim().length > 0 &&
    !/^(https?:\/\/|\/).+/i.test(config.twitterImageUrl.trim())
  ) {
    return 'Twitter / X Image URL must be a valid https:// URL or root-relative /path.';
  }
  if (
    config.organizationLogoUrl.trim().length > 0 &&
    !/^(https?:\/\/|\/).+/i.test(config.organizationLogoUrl.trim())
  ) {
    return 'Organization Logo URL must be a valid https:// URL or root-relative /path.';
  }
  if (config.jsonLdEnabled && config.customJsonLdMode) {
    const check = parseAndValidateJsonLd(config.customJsonLd);
    if (!check.valid) {
      return `Custom JSON-LD Error: ${check.errors[0]}`;
    }
  }
  return null;
}

export function hasUnsavedSeoChanges(draft: SiteSeoConfig, saved: SiteSeoConfig): boolean {
  const keys: Array<keyof SiteSeoConfig> = [
    'siteTitle',
    'metaDescription',
    'metaKeywords',
    'canonicalUrl',
    'robotsDirective',
    'ogTitle',
    'ogDescription',
    'ogImageUrl',
    'ogSiteName',
    'ogType',
    'twitterCard',
    'twitterTitle',
    'twitterDescription',
    'twitterImageUrl',
    'jsonLdEnabled',
    'schemaPreset',
    'organizationName',
    'organizationUrl',
    'organizationLogoUrl',
    'contactPhone',
    'contactEmail',
    'priceRange',
    'sameAsUrls',
    'customJsonLdMode',
    'customJsonLd',
  ];
  return keys.some((k) => draft[k] !== saved[k]);
}

export function computeSeoHealthReport(config: SiteSeoConfig): SeoHealthReport {
  const checks: SeoHealthCheckItem[] = [];

  // 1. Title length (30-60 ideal)
  const titleLen = config.siteTitle.trim().length;
  if (titleLen >= 30 && titleLen <= 60) {
    checks.push({
      id: 'title',
      label: 'Page Title Length',
      status: 'pass',
      detail: `${titleLen} chars (optimal 30–60 chars for Google SERP)`,
      points: 20,
      maxPoints: 20,
    });
  } else if (titleLen >= 15 && titleLen <= 75) {
    checks.push({
      id: 'title',
      label: 'Page Title Length',
      status: 'warn',
      detail: `${titleLen} chars (aim for 30–60 chars to avoid truncation)`,
      points: 12,
      maxPoints: 20,
    });
  } else {
    checks.push({
      id: 'title',
      label: 'Page Title Length',
      status: 'fail',
      detail: `${titleLen} chars (too short or exceeds Google limit)`,
      points: 4,
      maxPoints: 20,
    });
  }

  // 2. Meta description length (120-160 ideal)
  const descLen = config.metaDescription.trim().length;
  if (descLen >= 120 && descLen <= 160) {
    checks.push({
      id: 'description',
      label: 'Meta Description',
      status: 'pass',
      detail: `${descLen} chars (ideal 120–160 chars for snippet CTR)`,
      points: 20,
      maxPoints: 20,
    });
  } else if (descLen >= 70 && descLen <= 200) {
    checks.push({
      id: 'description',
      label: 'Meta Description',
      status: 'warn',
      detail: `${descLen} chars (recommended 120–160 chars)`,
      points: 12,
      maxPoints: 20,
    });
  } else {
    checks.push({
      id: 'description',
      label: 'Meta Description',
      status: 'fail',
      detail: `${descLen} chars (needs a clear 120–160 char summary)`,
      points: 4,
      maxPoints: 20,
    });
  }

  // 3. OpenGraph Social Tags
  const hasOgCore =
    config.ogTitle.trim().length >= 10 &&
    config.ogDescription.trim().length >= 30 &&
    config.ogImageUrl.trim().length > 0;
  checks.push({
    id: 'opengraph',
    label: 'OpenGraph Social Card',
    status: hasOgCore ? 'pass' : config.ogTitle.trim().length > 0 ? 'warn' : 'fail',
    detail: hasOgCore
      ? 'og:title, og:description & og:image configured for WhatsApp, LinkedIn & Facebook'
      : 'Add og:title, og:description and a 1200×630 og:image URL',
    points: hasOgCore ? 20 : 10,
    maxPoints: 20,
  });

  // 4. Twitter / X Card
  const hasTwitter =
    (config.twitterTitle.trim().length > 0 || config.ogTitle.trim().length > 0) &&
    config.twitterCard.length > 0;
  checks.push({
    id: 'twitter',
    label: 'Twitter / X Card',
    status: hasTwitter ? 'pass' : 'warn',
    detail: hasTwitter
      ? `Configured with ${config.twitterCard}`
      : 'Configure twitter:card and twitter:title',
    points: hasTwitter ? 10 : 4,
    maxPoints: 10,
  });

  // 5. Canonical URL
  const hasCanonical = /^https?:\/\/.+/i.test(config.canonicalUrl.trim());
  checks.push({
    id: 'canonical',
    label: 'Canonical URL',
    status: hasCanonical ? 'pass' : 'warn',
    detail: hasCanonical
      ? `Canonical set to ${config.canonicalUrl.trim()}`
      : 'Set an absolute https:// canonical URL to prevent duplicate indexing',
    points: hasCanonical ? 10 : 3,
    maxPoints: 10,
  });

  // 6. Search Engine Indexability
  const isIndexable = config.robotsDirective.startsWith('index');
  checks.push({
    id: 'robots',
    label: 'Search Indexing (Robots)',
    status: isIndexable ? 'pass' : 'warn',
    detail: isIndexable
      ? `Directive "${config.robotsDirective}" allows search discovery`
      : `Directive "${config.robotsDirective}" currently blocks search engines`,
    points: isIndexable ? 10 : 2,
    maxPoints: 10,
  });

  // 7. Structured Data JSON-LD
  const resolvedJsonLd = resolveActiveJsonLd(config);
  const jsonLdOk = config.jsonLdEnabled && resolvedJsonLd.validation.valid;
  checks.push({
    id: 'jsonld',
    label: 'Schema.org JSON-LD',
    status: !config.jsonLdEnabled ? 'warn' : jsonLdOk ? 'pass' : 'fail',
    detail: !config.jsonLdEnabled
      ? 'Enable JSON-LD structured data for Google rich snippets'
      : jsonLdOk
        ? `Valid ${resolvedJsonLd.validation.nodeTypes.join(' + ')} schema (${resolvedJsonLd.source === 'custom' ? 'Custom JSON-LD' : config.schemaPreset})`
        : resolvedJsonLd.validation.errors[0] || 'Fix JSON-LD syntax error',
    points: jsonLdOk ? 10 : 0,
    maxPoints: 10,
  });

  const score = Math.min(
    100,
    checks.reduce((sum, item) => sum + item.points, 0)
  );
  const grade: SeoHealthReport['grade'] =
    score >= 85 ? 'Excellent' : score >= 65 ? 'Good' : 'Needs Attention';

  return { score, grade, checks };
}

function resolveAbsoluteUrl(rawUrl: string, origin: string): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) {
    return `${origin.replace(/\/+$/, '')}${trimmed}`;
  }
  return trimmed;
}

export function buildJsonLdSchema(config: SiteSeoConfig, fallbackOrigin = 'https://rentmojo.in') {
  const url = config.organizationUrl.trim() || config.canonicalUrl.trim() || fallbackOrigin;
  const normalizedOrigin = (() => {
    try {
      return new URL(url).origin;
    } catch {
      return fallbackOrigin.replace(/\/+$/, '');
    }
  })();

  const logo = resolveAbsoluteUrl(
    config.organizationLogoUrl.trim() || config.ogImageUrl.trim(),
    normalizedOrigin
  );
  const image = resolveAbsoluteUrl(config.ogImageUrl.trim(), normalizedOrigin);
  const sameAs = parseSameAsList(config.sameAsUrls);
  const hasContact = config.contactPhone.trim() || config.contactEmail.trim();

  const contactPoint = hasContact
    ? {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        ...(config.contactPhone.trim() ? { telephone: config.contactPhone.trim() } : {}),
        ...(config.contactEmail.trim() ? { email: config.contactEmail.trim() } : {}),
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi'],
      }
    : undefined;

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${normalizedOrigin}/#website`,
    name: config.ogSiteName || config.siteTitle,
    url,
    description: config.metaDescription,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${normalizedOrigin}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  if (config.schemaPreset === 'online_store') {
    const storeNode = {
      '@type': 'OnlineStore',
      '@id': `${normalizedOrigin}/#store`,
      name: config.organizationName || config.ogSiteName || 'Rentmojo',
      url,
      ...(logo ? { logo } : {}),
      ...(image ? { image } : {}),
      description: config.metaDescription,
      ...(config.priceRange.trim() ? { priceRange: config.priceRange.trim() } : {}),
      areaServed: {
        '@type': 'Country',
        name: 'India',
      },
      ...(contactPoint ? { contactPoint } : {}),
      ...(sameAs.length > 0 ? { sameAs } : {}),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Rentmojo Flexible Monthly Rentals',
        itemListElement: [
          { '@type': 'OfferCatalog', name: 'Flagship Smartphones on Rent' },
          { '@type': 'OfferCatalog', name: 'MacBooks & Laptops on Rent' },
          { '@type': 'OfferCatalog', name: 'Brand-New Home Appliances on Rent' },
          { '@type': 'OfferCatalog', name: 'Studio-Refreshed Furniture on Rent' },
        ],
      },
    };
    return {
      '@context': 'https://schema.org',
      '@graph': [storeNode, websiteNode],
    };
  }

  const orgNode = {
    '@type': 'Organization',
    '@id': `${normalizedOrigin}/#organization`,
    name: config.organizationName || config.ogSiteName || 'Rentmojo',
    url,
    ...(logo ? { logo } : {}),
    description: config.metaDescription,
    ...(contactPoint ? { contactPoint } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  if (config.schemaPreset === 'local_business_faq') {
    const faqNode = {
      '@type': 'FAQPage',
      '@id': `${normalizedOrigin}/#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How fast is doorstep delivery and installation?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Rentmojo delivers and installs rented smartphones, laptops, appliances, and furniture within 48 hours across serviceable Indian pincodes.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does free relocation work?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Moving homes or cities? Schedule a free relocation request from your dashboard and our team will pack, shift, and re-install your rented items.',
          },
        },
        {
          '@type': 'Question',
          name: 'What if I am not satisfied with the product on delivery?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Inspect your item at your doorstep upon delivery. If you are not satisfied, return it on the spot for an instant 100% full refund or free replacement.',
          },
        },
      ],
    };
    return {
      '@context': 'https://schema.org',
      '@graph': [orgNode, websiteNode, faqNode],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [orgNode, websiteNode],
  };
}

export function resolveActiveJsonLd(
  config: SiteSeoConfig,
  fallbackOrigin = 'https://rentmojo.in'
): {
  object: Record<string, unknown>;
  jsonString: string;
  validation: JsonLdValidationResult;
  source: 'builder' | 'custom';
} {
  if (config.customJsonLdMode && config.customJsonLd.trim().length > 0) {
    const validation = parseAndValidateJsonLd(config.customJsonLd);
    if (validation.valid && validation.parsed) {
      return {
        object: validation.parsed,
        jsonString: validation.formatted,
        validation,
        source: 'custom',
      };
    }
    const fallbackObj = buildJsonLdSchema(config, fallbackOrigin);
    return {
      object: fallbackObj,
      jsonString: config.customJsonLd,
      validation,
      source: 'custom',
    };
  }

  const built = buildJsonLdSchema(config, fallbackOrigin);
  const formatted = JSON.stringify(built, null, 2);
  return {
    object: built,
    jsonString: formatted,
    validation: parseAndValidateJsonLd(formatted),
    source: 'builder',
  };
}

function escapeHtmlAttr(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildHeadHtmlSnippet(
  config: SiteSeoConfig,
  fallbackOrigin = 'https://rentmojo.in'
): string {
  const lines: string[] = [];
  const canonical = config.canonicalUrl.trim() || `${fallbackOrigin.replace(/\/+$/, '')}/`;
  const resolvedOgImage = resolveAbsoluteUrl(config.ogImageUrl, fallbackOrigin);
  const resolvedTwitterImage = resolveAbsoluteUrl(
    config.twitterImageUrl || config.ogImageUrl,
    fallbackOrigin
  );

  lines.push(`<title>${escapeHtmlAttr(config.siteTitle)}</title>`);
  lines.push(`<meta name="description" content="${escapeHtmlAttr(config.metaDescription)}" />`);
  if (config.metaKeywords.trim()) {
    lines.push(`<meta name="keywords" content="${escapeHtmlAttr(config.metaKeywords)}" />`);
  }
  lines.push(`<meta name="robots" content="${escapeHtmlAttr(config.robotsDirective)}" />`);
  if (config.canonicalUrl.trim()) {
    lines.push(`<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`);
  }
  lines.push('');
  lines.push('<!-- OpenGraph -->');
  lines.push(`<meta property="og:type" content="${escapeHtmlAttr(config.ogType)}" />`);
  lines.push(`<meta property="og:site_name" content="${escapeHtmlAttr(config.ogSiteName)}" />`);
  lines.push(`<meta property="og:url" content="${escapeHtmlAttr(canonical)}" />`);
  lines.push(`<meta property="og:title" content="${escapeHtmlAttr(config.ogTitle)}" />`);
  lines.push(`<meta property="og:description" content="${escapeHtmlAttr(config.ogDescription)}" />`);
  if (resolvedOgImage) {
    lines.push(`<meta property="og:image" content="${escapeHtmlAttr(resolvedOgImage)}" />`);
  }
  lines.push('');
  lines.push('<!-- Twitter / X -->');
  lines.push(`<meta name="twitter:card" content="${escapeHtmlAttr(config.twitterCard)}" />`);
  lines.push(
    `<meta name="twitter:title" content="${escapeHtmlAttr(config.twitterTitle || config.ogTitle)}" />`
  );
  lines.push(
    `<meta name="twitter:description" content="${escapeHtmlAttr(config.twitterDescription || config.ogDescription)}" />`
  );
  if (resolvedTwitterImage) {
    lines.push(`<meta name="twitter:image" content="${escapeHtmlAttr(resolvedTwitterImage)}" />`);
  }

  if (config.jsonLdEnabled) {
    const active = resolveActiveJsonLd(config, fallbackOrigin);
    lines.push('');
    lines.push('<!-- Schema.org JSON-LD -->');
    lines.push('<script type="application/ld+json">');
    lines.push(active.jsonString);
    lines.push('</script>');
  }

  return lines.join('\n');
}

function upsertMetaTag(
  doc: Document,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  const selector = `meta[${attrName}="${attrValue}"]`;
  let el = doc.head.querySelector(selector) as HTMLMetaElement | null;
  if (!content.trim()) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = doc.createElement('meta');
    el.setAttribute(attrName, attrValue);
    doc.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(doc: Document, href: string) {
  let el = doc.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!href.trim()) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = doc.createElement('link');
    el.setAttribute('rel', 'canonical');
    doc.head.appendChild(el);
  }
  el.setAttribute('href', href.trim());
}

export function applySeoMetadataToDocument(
  rawConfig: SiteSeoConfig,
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined,
  currentHref: string | undefined = typeof window !== 'undefined' ? window.location.href : undefined
): void {
  if (!doc || !doc.head) return;
  const config = sanitizeSeoConfig(rawConfig);

  doc.title = config.siteTitle;

  // Standard Meta Tags
  upsertMetaTag(doc, 'name', 'description', config.metaDescription);
  upsertMetaTag(doc, 'name', 'keywords', config.metaKeywords);
  upsertMetaTag(doc, 'name', 'robots', config.robotsDirective);

  // Canonical Link
  const resolvedUrl = config.canonicalUrl.trim() || currentHref || '';
  upsertCanonicalLink(doc, config.canonicalUrl.trim());

  // OpenGraph Tags
  upsertMetaTag(doc, 'property', 'og:type', config.ogType);
  upsertMetaTag(doc, 'property', 'og:site_name', config.ogSiteName);
  upsertMetaTag(doc, 'property', 'og:title', config.ogTitle);
  upsertMetaTag(doc, 'property', 'og:description', config.ogDescription);
  upsertMetaTag(doc, 'property', 'og:image', config.ogImageUrl);
  upsertMetaTag(doc, 'property', 'og:url', resolvedUrl);

  // Twitter / X Card Tags
  upsertMetaTag(doc, 'name', 'twitter:card', config.twitterCard);
  upsertMetaTag(doc, 'name', 'twitter:title', config.twitterTitle || config.ogTitle);
  upsertMetaTag(
    doc,
    'name',
    'twitter:description',
    config.twitterDescription || config.ogDescription
  );
  upsertMetaTag(doc, 'name', 'twitter:image', config.twitterImageUrl || config.ogImageUrl);

  // Schema.org JSON-LD Structured Data
  const jsonLdId = 'rentmojo-seo-jsonld';
  let scriptEl = doc.head.querySelector(`script#${jsonLdId}`) as HTMLScriptElement | null;
  if (config.jsonLdEnabled) {
    if (!scriptEl) {
      scriptEl = doc.createElement('script');
      scriptEl.id = jsonLdId;
      scriptEl.type = 'application/ld+json';
      doc.head.appendChild(scriptEl);
    }
    const originFallback =
      currentHref && /^https?:\/\//i.test(currentHref)
        ? new URL(currentHref).origin
        : 'https://rentmojo.in';
    const active = resolveActiveJsonLd(config, originFallback);
    scriptEl.textContent = JSON.stringify(active.object);
  } else if (scriptEl) {
    scriptEl.remove();
  }
}

export function buildVisitorDocIdFromIp(ipAddress: string): string {
  const cleaned = String(ipAddress || 'unknown')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 90);
  return `vis_${cleaned || 'unknown_ip'}`;
}

export function parseDeviceAndBrowser(userAgent: string): {
  deviceType: VisitorDeviceType;
  browserSummary: string;
} {
  const ua = String(userAgent || '');
  const lower = ua.toLowerCase();

  let deviceType: VisitorDeviceType = 'Desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    deviceType = 'Tablet';
  } else if (/mobile|iphone|ipod|android.*mobile|blackberry|opera mini|iemobile/i.test(ua)) {
    deviceType = 'Mobile';
  }

  let browser = 'Web Browser';
  if (lower.includes('edg/')) browser = 'Edge';
  else if (lower.includes('opr/') || lower.includes('opera')) browser = 'Opera';
  else if (lower.includes('chrome/') && !lower.includes('edg/')) browser = 'Chrome';
  else if (lower.includes('firefox/')) browser = 'Firefox';
  else if (lower.includes('safari/') && !lower.includes('chrome/')) browser = 'Safari';

  let os = 'Unknown OS';
  if (lower.includes('windows')) os = 'Windows';
  else if (lower.includes('android')) os = 'Android';
  else if (lower.includes('iphone') || lower.includes('ipad') || lower.includes('ios')) os = 'iOS';
  else if (lower.includes('mac os') || lower.includes('macintosh')) os = 'macOS';
  else if (lower.includes('linux')) os = 'Linux';

  return {
    deviceType,
    browserSummary: `${browser} · ${os}`.slice(0, 120),
  };
}

export interface IncomingVisitorPayload {
  ipAddress: string;
  city?: string;
  region?: string;
  country?: string;
  pincode?: string;
  path?: string;
  referrer?: string;
  userAgent?: string;
  visitorType?: VisitorIdentityType;
  customerName?: string;
  customerEmail?: string;
  nowIso?: string;
  incrementVisitCount?: boolean;
}

export function buildOrMergeVisitorRecord(
  existing: VisitorIpLog | undefined,
  payload: IncomingVisitorPayload
): VisitorIpLog {
  const ip = String(payload.ipAddress || 'Unknown IP').trim().slice(0, 80) || 'Unknown IP';
  const id = existing?.id || buildVisitorDocIdFromIp(ip);
  const nowIso = (payload.nowIso || new Date().toISOString()).slice(0, 60);
  const path = String(payload.path || '/').trim().slice(0, 200) || '/';
  const referrer = String(payload.referrer || existing?.referrer || 'Direct')
    .trim()
    .slice(0, 240);
  const { deviceType, browserSummary } = parseDeviceAndBrowser(payload.userAgent || '');

  const prevPaths = Array.isArray(existing?.recentPaths) ? existing.recentPaths : [];
  const nextPaths = [path, ...prevPaths.filter((p) => p !== path)].slice(0, 10);

  const shouldIncrement = payload.incrementVisitCount !== false;
  const nextCount = existing
    ? shouldIncrement
      ? Math.min(1000000, existing.visitCount + 1)
      : Math.max(1, existing.visitCount)
    : 1;

  return {
    id,
    ipAddress: ip,
    city: String(payload.city ?? existing?.city ?? '').trim().slice(0, 80),
    region: String(payload.region ?? existing?.region ?? '').trim().slice(0, 80),
    country: String(payload.country ?? existing?.country ?? 'India').trim().slice(0, 80),
    pincode: String(payload.pincode ?? existing?.pincode ?? '').trim().slice(0, 12),
    landingPath: existing?.landingPath || path,
    lastPath: path,
    referrer: referrer || 'Direct',
    deviceType: payload.userAgent ? deviceType : existing?.deviceType || deviceType,
    browserSummary: payload.userAgent
      ? browserSummary
      : existing?.browserSummary || browserSummary,
    visitorType: payload.visitorType || existing?.visitorType || 'Guest',
    customerName: String(payload.customerName ?? existing?.customerName ?? '').trim().slice(0, 120),
    customerEmail: String(payload.customerEmail ?? existing?.customerEmail ?? '')
      .trim()
      .slice(0, 140),
    visitCount: nextCount,
    recentPaths: nextPaths,
    firstSeenIso: existing?.firstSeenIso || nowIso,
    lastSeenIso: nowIso,
  };
}

export function sortVisitorLogsNewestFirst(logs: VisitorIpLog[]): VisitorIpLog[] {
  return [...logs].sort(
    (a, b) => new Date(b.lastSeenIso).getTime() - new Date(a.lastSeenIso).getTime()
  );
}

export function upsertVisitorIpRecord(
  existingList: VisitorIpLog[],
  payload: IncomingVisitorPayload
): { record: VisitorIpLog; nextList: VisitorIpLog[] } {
  const targetId = buildVisitorDocIdFromIp(payload.ipAddress);
  const existing = existingList.find(
    (item) => item.id === targetId || item.ipAddress === payload.ipAddress.trim()
  );
  const record = buildOrMergeVisitorRecord(existing, payload);
  const nextList = sortVisitorLogsNewestFirst([
    record,
    ...existingList.filter((item) => item.id !== record.id),
  ]);
  return { record, nextList };
}

export function extractDistinctBrowsers(logs: VisitorIpLog[]): string[] {
  const set = new Set<string>();
  logs.forEach((log) => {
    const primary = String(log.browserSummary || '').split('·')[0]?.trim();
    if (primary) set.add(primary);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function extractDistinctLandingPaths(logs: VisitorIpLog[]): string[] {
  const set = new Set<string>();
  logs.forEach((log) => {
    const lp = String(log.landingPath || '/').trim() || '/';
    set.add(lp);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function filterVisitorIpLogs(
  logs: VisitorIpLog[],
  searchQuery: string,
  deviceFilter: 'All' | VisitorDeviceType = 'All',
  browserFilter = 'All',
  landingPathFilter = 'All'
): VisitorIpLog[] {
  const q = searchQuery.trim().toLowerCase();
  const browserQ = browserFilter.trim().toLowerCase();
  const pathQ = landingPathFilter.trim();

  return sortVisitorLogsNewestFirst(logs).filter((log) => {
    if (deviceFilter !== 'All' && log.deviceType !== deviceFilter) {
      return false;
    }
    if (browserQ && browserQ !== 'all') {
      if (!String(log.browserSummary || '').toLowerCase().includes(browserQ)) {
        return false;
      }
    }
    if (pathQ && pathQ !== 'All') {
      if (String(log.landingPath || '/') !== pathQ) {
        return false;
      }
    }
    if (!q) return true;
    const haystack = [
      log.ipAddress,
      log.city,
      log.region,
      log.country,
      log.pincode,
      log.landingPath,
      log.lastPath,
      log.referrer,
      log.deviceType,
      log.browserSummary,
      log.visitorType,
      log.customerName,
      log.customerEmail,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildVisitorCsv(logs: VisitorIpLog[]): string {
  const headers = [
    'IP Address',
    'City',
    'Region',
    'Country',
    'Pincode',
    'Visitor Type',
    'Customer Name',
    'Customer Email',
    'Device',
    'Browser',
    'Landing Path',
    'Last Path',
    'Referrer',
    'Visits',
    'First Seen (ISO)',
    'Last Seen (ISO)',
  ];
  const rows = sortVisitorLogsNewestFirst(logs).map((log) =>
    [
      log.ipAddress,
      log.city,
      log.region,
      log.country,
      log.pincode,
      log.visitorType,
      log.customerName,
      log.customerEmail,
      log.deviceType,
      log.browserSummary,
      log.landingPath,
      log.lastPath,
      log.referrer,
      log.visitCount,
      log.firstSeenIso,
      log.lastSeenIso,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
