import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { marked } from 'marked';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

if (!getApps().length) {
  const serviceAccount = JSON.parse(
    Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 || '', 'base64').toString('utf-8')
  );
  initializeApp({
    credential: cert(serviceAccount)
  });
}

const db = getFirestore();

export type CommerceMode = 'order' | 'booking' | 'both';

export interface CommerceLabels {
  ctaLabel: string;
  sectionTitle: string;
  itemNoun: string;
  actionVerb: string;
}

export interface Photo { src: string; alt: string; }
export interface ReviewSummary {
  count: number;
  avgRating: number;
  verifiedCount?: number;
  lastReviewAt?: string;
}
export interface PublicReviewItem {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  verifiedBuyer: boolean;
  reviewType: 'verified_order' | 'walk_in';
  createdAt: string;
}
export interface Faq { question: string; answer: string; }
export interface Blog { title: string; slug: string; excerpt: string; body: string; bodyHtml?: string; lastModified: string; }
export interface Coordinates { lat: number; lng: number; }
export interface GuesthouseSpecific { rooms: number; checkIn: string; checkOut: string; amenities: string[]; }
export interface HotelSpecific { rooms: number; starRating: number; checkIn: string; checkOut: string; amenities: string[]; }
export interface ApartmentSpecific { apartmentType: string; monthlyRent: number; deposit: number; furnished: boolean; unitsAvailable: number; amenities: string[]; }
export interface SchoolSpecific { schoolType: string; curriculum: string; studentCount: number; feesPerTerm: number; boarding: boolean; daySchool: boolean; facilities: string[]; }
export interface HealthSpecific { facilityType: string; services: string[]; doctorCount: number; visitingHours: string; emergency: boolean; insuranceAccepted: string; }

export interface NicheFieldDef {
  fieldName: string;
  label: string;
  inputType: 'text' | 'number' | 'dropdown' | 'checkbox-group' | 'toggle';
  required?: boolean;
  options?: string[];
  placeholder?: string;
  nicheSpecificKey?: string;
}

export interface BookingFormField {
  fieldName: string;
  label: string;
  inputType: 'text' | 'number' | 'date' | 'time' | 'dropdown' | 'textarea';
  required?: boolean;
  options?: string[];
  min?: number | null;
  max?: number | null;
}

export interface BookingItem {
  id: string;
  category: string;
  name: string;
  priceKES: number;
  priceUnit: string;
  description?: string;
  photos?: Photo[];
  available?: boolean;
}

export interface BookingPaymentConfig {
  acceptsPayOnArrival?: boolean;
  acceptsPayAfterConfirm?: boolean;
  acceptsPayBefore?: boolean;
  paybillNumber?: string;
  paybillAccount?: string;
  tillNumber?: string;
  mpesaPhone?: string;
  accountName?: string;
  paymentNote?: string;
}

export interface BookingRulesConfig {
  advanceNotice?: string;
  serviceMode?: string;
  cancellationPolicy?: string;
  customRules?: string[];
}

export interface NicheLayout {
  directoryCard?: string[];
  listingPage?: Array<{ section: string; fields: string[]; }>;
}

export type NicheSpecific = GuesthouseSpecific | HotelSpecific | ApartmentSpecific | SchoolSpecific | HealthSpecific | Record<string, any>;

export interface Listing {
  id: string;
  name: string;
  slug: string;
  priceNumeric: number;
  summary: string;
  thumbnail: string;
  thumbnailAlt: string;
  thumbnailStatus: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  whatsappMessage: string;
  directions: string;
  hours?: string;
  email?: string;
  website?: string;
  socialLinks?: { facebook?: string; instagram?: string; twitter?: string };
  gallery?: Array<{ category: string; photos: Photo[] }>;
  coordinates: Coordinates;
  faqs: Faq[];
  blog: Blog;
  nicheSpecific: NicheSpecific;
  lastEditedAt: string;
  ownerUid?: string | null;
  verified?: boolean;
  commerceMode?: CommerceMode;
  bookingsEnabled?: boolean;
  bookingItems?: BookingItem[];
  bookingPageIntro?: string;
  bookingPaymentConfig?: BookingPaymentConfig;
  bookingRulesConfig?: BookingRulesConfig;
  bookingCatalogUpdatedAt?: string;
  actionsLocked?: boolean | null;
  actionsUnlockedUntil?: string;
  trialEndsAt?: string;
  reviewSummary?: ReviewSummary;
}

export interface DirectoryData {
  directory: string;
  nicheSlug: string;
  nicheDisplay: string;
  location: string;
  locationDisplay: string;
  locationDescription: string;
  heroImage: string;
  heroImageAlt: string;
  heroImageStatus: string;
  status: string;
  categoryTag?: string;
  lastModified: string;
  lastEditedAt: string;
  listings: Listing[];
  globalFaqs: Faq[];
  nicheFieldDefs?: NicheFieldDef[];
  nicheLayout?: NicheLayout;
  commerceMode?: CommerceMode;
  commerceLabels?: CommerceLabels;
  bookingFormFields?: BookingFormField[];
  bookingCatalogTitle?: string;
}

export interface BusinessData {
  id?: string;
  slug?: string;
  routeType?: string;
  routeDirectory?: string;
  name: string;
  category?: string;
  nicheSlug?: string;
  nicheDisplay?: string;
  tagline?: string;
  summary?: string;
  description: string;
  location?: string;
  locationDisplay?: string;
  locationSlug?: string;
  county?: string;
  phone?: string;
  phoneDisplay?: string;
  whatsapp?: string;
  whatsappMessage?: string;
  email?: string;
  website?: string;
  socialLinks?: { facebook?: string; instagram?: string; twitter?: string };
  hours?: string;
  openingHours?: any;
  services?: string[];
  nicheSpecific?: Record<string, any>;
  directions?: string;
  coordinates?: Coordinates;
  thumbnail?: string;
  thumbnailAlt?: string;
  heroImage?: string;
  heroImageAlt?: string;
  gallery?: Array<{ category: string; photos: Photo[] }>;
  faqs?: Faq[];
  blog?: { title: string; excerpt?: string; body: string; bodyHtml?: string; lastModified: string; };
  ownerStory?: string;
  blogOwnerStory?: string;
  status: string;
  lastEditedAt: string;
  ownerUid?: string | null;
  verified?: boolean;
  commerceMode?: CommerceMode;
  commerceLabels?: CommerceLabels;
  bookingsEnabled?: boolean;
  bookingItems?: BookingItem[];
  bookingPageIntro?: string;
  bookingPaymentConfig?: BookingPaymentConfig;
  bookingRulesConfig?: BookingRulesConfig;
  bookingCatalogUpdatedAt?: string;
  actionsLocked?: boolean | null;
  actionsUnlockedUntil?: string;
  trialEndsAt?: string;
  bookingFormFields?: BookingFormField[];
  bookingCatalogTitle?: string;
  priceRange?: string;
  source?: string;
  reviewSummary?: ReviewSummary;
}

export interface RelatedDirectories {
  sameNiche: DirectoryData[];
  sameLocation: DirectoryData[];
}

export interface PublishedBusinessRecord {
  docId: string;
  slug: string;
  url: string;
  isNicheLocation: boolean;
  routeDirectory: string;
  nicheSlug: string;
  nicheDisplay: string;
  locationDisplay: string;
  locationSlug: string;
  data: BusinessData;
}

export interface CrossLinkDirectoryItem {
  directory: string;
  nicheSlug: string;
  nicheDisplay: string;
  locationDisplay: string;
  locationSlug: string;
  listingCount: number;
  url: string;
}

export interface CrossLinkBusinessItem {
  name: string;
  url: string;
  nicheSlug: string;
  nicheDisplay: string;
  locationDisplay: string;
  locationSlug: string;
  isVerified: boolean;
}

export interface CrossLinksData {
  sameTownDirectories: CrossLinkDirectoryItem[];
  sameTownBusinesses: CrossLinkBusinessItem[];
  sameNicheDirectories: CrossLinkDirectoryItem[];
  sameNicheBusinesses: CrossLinkBusinessItem[];
}

export interface NicheLocationPageItem {
  routeDirectory: string;
  slug: string;
  businessDocId: string;
  hasParentDirectory: boolean;
  directoryData: DirectoryData;
  listing: Listing;
}

export interface MarketplaceShopMeta {
  shopKey: string;
  targetType: 'listing' | 'business';
  directoryId: string;
  listingId: string;
  businessId: string;
  name: string;
  slug: string;
  url: string;
  shopUrl: string;
  nicheSlug: string;
  nicheDisplay: string;
  locationDisplay: string;
  locationSlug: string;
  commerceMode: CommerceMode;
  ctaLabel: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  hours: string;
  thumbnail: string;
  verified: boolean;
  bookingPageIntro: string;
  bookingPaymentConfig: BookingPaymentConfig;
  bookingRulesConfig: BookingRulesConfig;
  bookingFormFields: BookingFormField[];
  bookingCatalogUpdatedAt: string;
  items: BookingItem[];
}

export interface MarketplaceBlueprint {
  blueprintVersion?: number;
  archetype?: 'commodity_hardware' | 'visual_high_ticket' | 'local_services' | 'general_retail';
  viewMode?: 'price_list' | 'visual_grid' | 'service_cards';
  theme?: {
    primaryColor?: string;
    accentColor?: string;
    bgTint?: string;
    badgeBg?: string;
    badgeText?: string;
    contrastChecked?: boolean;
  };
  scanAnchors?: string[];
  itemAttributes?: Array<{ key: string; label: string; type?: string; options?: string[]; requiredForSeo?: boolean }>;
  eliminationFilters?: Array<{ key: string; label: string; type?: string; options?: string[] }>;
  compareConfig?: { enabled?: boolean; maxItems?: number; compareFields?: string[] };
  estimatorConfig?: { type?: string; label?: string; unitLabel?: string; disclaimer?: string };
  buyerChecklist?: string[];
  practicalGuide?: string;
}

export interface MarketplaceProductItem {
  id: string;
  itemDocId?: string;
  shortId?: string;
  itemSlug?: string;
  itemSeoUrl?: string;
  seoEligible?: boolean;
  shopKey: string;
  name: string;
  category: string;
  priceKES: number;
  originalPriceKES?: number;
  priceDropAt?: string;
  priceConfirmedAt?: string;
  priceUnit: string;
  bulkTiers?: Array<{ minQty: number; priceKES: number }>;
  allowOffers?: boolean;
  minOfferKES?: number;
  specs?: Record<string, any>;
  description: string;
  photos: Photo[];
  primaryPhoto: string;
  photoCount: number;
  hasOwnPhoto: boolean;
  shopName: string;
  shopUrl: string;
  commerceMode: CommerceMode;
  ctaLabel: string;
  locationDisplay: string;
  locationSlug: string;
  nicheDisplay: string;
  nicheSlug: string;
  verified: boolean;
  payOnArrival: boolean;
  directMpesa: boolean;
  serviceMode: string;
  updatedAt: string;
}

export interface MarketplaceTownSummary {
  locationSlug: string;
  locationDisplay: string;
  itemCount: number;
  shopCount: number;
  url: string;
}

export interface MarketplaceNicheSummary {
  nicheSlug: string;
  nicheDisplay: string;
  itemCount: number;
  shopCount: number;
  realPhotoCount: number;
  minPriceKES: number;
  url: string;
  samplePhoto: string;
  blueprint: MarketplaceBlueprint | null;
}

export interface MarketplaceNicheTownSummary {
  nicheSlug: string;
  nicheDisplay: string;
  locationSlug: string;
  locationDisplay: string;
  itemCount: number;
  shopCount: number;
  url: string;
  blueprint: MarketplaceBlueprint | null;
}

export interface MarketplaceData {
  items: MarketplaceProductItem[];
  shops: MarketplaceShopMeta[];
  shopsByKey: Record<string, MarketplaceShopMeta>;
  townHubs: MarketplaceTownSummary[];
  allTowns: MarketplaceTownSummary[];
  nicheHubs: MarketplaceNicheSummary[];
  smallNiches: MarketplaceNicheSummary[];
  allNiches: MarketplaceNicheSummary[];
  nicheTownHubs: MarketplaceNicheTownSummary[];
  categories: string[];
}

const DEFAULT_BOOKING_FIELDS: BookingFormField[] = [
  { fieldName: 'date', label: 'Preferred Date', inputType: 'date', required: true, options: [], min: null, max: null },
  { fieldName: 'time', label: 'Preferred Time', inputType: 'time', required: false, options: [], min: null, max: null }
];

const DEFAULT_ORDER_FIELDS: BookingFormField[] = [
  { fieldName: 'fulfillmentMethod', label: 'Pickup or Delivery', inputType: 'dropdown', required: true, options: ['Deliver to my location', 'Pickup at shop'], min: null, max: null },
  { fieldName: 'deliveryArea', label: 'Delivery Area / Estate (if delivery)', inputType: 'text', required: false, options: [], min: null, max: null }
];

const DEFAULT_HYBRID_FIELDS: BookingFormField[] = [
  { fieldName: 'serviceOption', label: 'Order / Booking Type', inputType: 'dropdown', required: true, options: ['Delivery', 'Pickup / Takeaway', 'Visit / On-site Service'], min: null, max: null },
  { fieldName: 'deliveryOrDetails', label: 'Delivery Area or Request Details', inputType: 'text', required: false, options: [], min: null, max: null }
];

const DEFAULT_CATALOG_TITLE = 'Prices, Menu & Booking';

export function inferCommerceMode(explicitMode?: string, nicheSlug?: string, nicheDisplay?: string): CommerceMode {
  const raw = String(explicitMode || '').toLowerCase().trim();
  if (raw === 'order' || raw === 'booking' || raw === 'both') return raw;
  const text = `${String(nicheSlug || '').replace(/-/g, ' ')} ${String(nicheDisplay || '')}`.toLowerCase();
  if (/\b(restaurant|restaurants|eatery|mgahawa|cafe|bakery|bakeries|cake|catering|choma|grill|kibanda|food|signage|signboard|printing|branding|tailor|tailoring|carpentry|welding|fabrication|florist|decor|events|laundry|dry clean|butchery)\b/i.test(text)) {
    return 'both';
  }
  if (/\b(hardware|supermarket|minimart|mart|grocery|groceries|boutique|clothing|fashion|shoes|electronics|phone|computer|laptop|appliance|pharmacy|chemist|agrovet|furniture|cosmetics|bookshop|stationery|spare|parts|tyres|liquor|shop|store|duka|wholesale|retail|supply|supplies|solar|timber|paint)\b/i.test(text)) {
    return 'order';
  }
  return 'booking';
}

export function getCommerceLabels(mode: CommerceMode): CommerceLabels {
  if (mode === 'order') {
    return {
      ctaLabel: 'Order Now',
      sectionTitle: 'Shop Products & Prices',
      itemNoun: 'Product',
      actionVerb: 'Order'
    };
  }
  if (mode === 'both') {
    return {
      ctaLabel: 'Order / Book Now',
      sectionTitle: 'Catalog, Menu & Booking',
      itemNoun: 'Item / Service',
      actionVerb: 'Order or Book'
    };
  }
  return {
    ctaLabel: 'Book Now',
    sectionTitle: 'Services, Packages & Booking',
    itemNoun: 'Service',
    actionVerb: 'Book'
  };
}

export function getDefaultFormFieldsForMode(mode: CommerceMode): BookingFormField[] {
  if (mode === 'order') return DEFAULT_ORDER_FIELDS;
  if (mode === 'both') return DEFAULT_HYBRID_FIELDS;
  return DEFAULT_BOOKING_FIELDS;
}

export function isEntityGated(entity: any): boolean {
  if (!entity || entity.verified !== true) return false;
  const nowMs = Date.now();
  const rawLock = entity.actionsLocked;

  if (rawLock === true) return true;
  if (rawLock === false) {
    if (entity.actionsUnlockedUntil) {
      const unlockMs = new Date(entity.actionsUnlockedUntil).getTime();
      if (Number.isFinite(unlockMs) && nowMs > unlockMs) return true;
    }
    return false;
  }
  if (entity.trialEndsAt) {
    const trialEndMs = new Date(entity.trialEndsAt).getTime();
    if (Number.isFinite(trialEndMs) && nowMs > trialEndMs) return true;
  }
  return false;
}

const ALLOWED_HTML_TAGS = new Set([
  'p', 'br', 'hr',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'strong', 'b', 'em', 'i', 'u', 's',
  'blockquote', 'code', 'pre',
  'ul', 'ol', 'li',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'a', 'img'
]);

function slugifyStr(str: string): string {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeAttr(val: string): string {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function decodeHtmlEntitiesQuick(val: string): string {
  return String(val || '')
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#([0-9]+);?/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&colon;/gi, ':');
}

function extractAttr(attrs: string, attrName: string): string {
  const re = new RegExp(`(?:^|\\s)${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + '`' + `]+))`, 'i');
  const match = attrs.match(re);
  if (!match) return '';
  return (match[1] ?? match[2] ?? match[3] ?? '').trim();
}

function isSafeLinkUrl(rawUrl: string): boolean {
  const cleaned = decodeHtmlEntitiesQuick(rawUrl).replace(/[\x00-\x20]/g, '').trim();
  if (!cleaned) return false;
  if (cleaned.startsWith('/') || cleaned.startsWith('#')) return true;
  return /^(https?:|tel:|mailto:)/i.test(cleaned);
}

function isSafeImageUrl(rawUrl: string): boolean {
  const cleaned = decodeHtmlEntitiesQuick(rawUrl).replace(/[\x00-\x20]/g, '').trim();
  if (!cleaned) return false;
  if (cleaned.startsWith('/')) return true;
  return /^https?:\/\//i.test(cleaned);
}

function sanitizeHtml(html: string): string {
  let clean = String(html || '');

  let prev = '';
  while (clean !== prev) {
    prev = clean;
    clean = clean
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style|iframe|object|embed|svg|form|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  }

  return clean.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (full, rawTag, rawAttrs) => {
    const tag = String(rawTag || '').toLowerCase();
    if (!ALLOWED_HTML_TAGS.has(tag)) return '';

    const isClosing = full.startsWith('</');
    if (isClosing) {
      if (tag === 'br' || tag === 'hr' || tag === 'img') return '';
      return `</${tag}>`;
    }

    if (tag === 'br' || tag === 'hr') return `<${tag}>`;

    if (tag === 'a') {
      const href = extractAttr(rawAttrs, 'href');
      if (!href || !isSafeLinkUrl(href)) {
        return '<a>';
      }
      const isExternal = /^https?:\/\//i.test(href) && !/^https:\/\/kedirectory\.co\.ke/i.test(href);
      const relAttr = isExternal ? ' rel="noopener noreferrer"' : '';
      return `<a href="${escapeAttr(href)}"${relAttr}>`;
    }

    if (tag === 'img') {
      const src = extractAttr(rawAttrs, 'src');
      if (!src || !isSafeImageUrl(src)) return '';
      const alt = extractAttr(rawAttrs, 'alt');
      return `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" loading="lazy">`;
    }

    return `<${tag}>`;
  });
}

function validateListing(listing: any, directorySlug: string): Listing | null {
  try {
    if (!listing.id || !listing.name || !listing.slug) {
      console.warn(`Skipping malformed listing in ${directorySlug}: missing required fields`);
      return null;
    }
    return listing as Listing;
  } catch (error) {
    console.warn(`Skipping malformed listing in ${directorySlug}: ${error}`);
    return null;
  }
}

// Build-time caches so SSG builds don't repeatedly fetch the same collections
let cachedDirectoriesSummary: CrossLinkDirectoryItem[] | null = null;
let cachedPublishedBusinesses: PublishedBusinessRecord[] | null = null;
let cachedNicheFieldsMap: Record<string, any> | null = null;
let cachedPublishedDirectoriesFull: DirectoryData[] | null = null;
let cachedMarketplaceData: MarketplaceData | null = null;
let cachedMarketplaceItemsByParent: Map<string, any[]> | null = null;
let cachedApprovedReviewsByParent: Map<string, PublicReviewItem[]> | null = null;

export const RESERVED_ROUTE_SLUGS = new Set([
  'town', 'item', 'shop', 'search', 'marketplace', 'business',
  'about', 'privacy', 'api', 'admin', 'assets', 'icons',
  'sw', 'manifest', 'sitemap', 'rss', 'robots'
]);

export function isReservedRouteSlug(slug?: string): boolean {
  const clean = slugifyStr(slug || '');
  return Boolean(clean && RESERVED_ROUTE_SLUGS.has(clean));
}

async function getAllMarketplaceItemsByParentMap(): Promise<Map<string, any[]>> {
  if (cachedMarketplaceItemsByParent) return cachedMarketplaceItemsByParent;
  const map = new Map<string, any[]>();
  try {
    const snap = await db.collection('marketplaceItems')
      .where('status', '==', 'active')
      .get();
    snap.forEach(doc => {
      const d = doc.data();
      if (!d || !d.parentKey || !d.name) return;
      const key = String(d.parentKey);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push({
        id: d.localId || d.itemId || doc.id,
        itemId: d.itemId || doc.id,
        shortId: d.shortId || '',
        slug: d.slug || '',
        category: d.category || 'General',
        name: d.name,
        priceKES: Number(d.priceKES) || 0,
        originalPriceKES: Number(d.originalPriceKES) || 0,
        priceDropAt: d.priceDropAt || '',
        priceConfirmedAt: d.priceConfirmedAt || '',
        priceUnit: d.priceUnit || '',
        bulkTiers: Array.isArray(d.bulkTiers) ? d.bulkTiers : [],
        allowOffers: Boolean(d.allowOffers),
        minOfferKES: Number(d.minOfferKES) || 0,
        description: d.shortSummary || d.description || '',
        photos: Array.isArray(d.photos)
          ? d.photos.map((u: any) => (typeof u === 'string' ? { src: u, alt: d.name } : u)).filter((p: any) => p && p.src)
          : [],
        available: d.status === 'active' && d.available !== false,
        specs: d.specs || {},
        seoEligible: Boolean(d.seoEligible),
        sortOrder: Number.isFinite(Number(d.sortOrder)) ? Number(d.sortOrder) : 999,
        updatedAt: d.updatedAt || ''
      });
    });
    for (const list of map.values()) {
      list.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    }
  } catch (err) {
    console.warn('marketplaceItems dual-read fallback to bookingItems:', err);
  }
  cachedMarketplaceItemsByParent = map;
  return map;
}

async function getAllNicheFieldsMap(): Promise<Record<string, any>> {
  if (cachedNicheFieldsMap) return cachedNicheFieldsMap;
  try {
    const snap = await db.collection('nicheFields').get();
    const map: Record<string, any> = {};
    snap.forEach(doc => {
      map[doc.id.toLowerCase().trim()] = doc.data();
    });
    cachedNicheFieldsMap = map;
    return map;
  } catch (err) {
    console.warn('Failed to load all nicheFields:', err);
    return {};
  }
}

async function getAllPublishedDirectoriesFull(): Promise<DirectoryData[]> {
  if (cachedPublishedDirectoriesFull) return cachedPublishedDirectoriesFull;
  try {
    const snap = await db.collection('directories')
      .where('status', '==', 'published')
      .get();
    const list: DirectoryData[] = [];
    snap.forEach(doc => {
      const d = doc.data() as DirectoryData;
      if (d && d.directory && d.nicheSlug) {
        list.push({ ...d, directory: d.directory || doc.id });
      }
    });
    cachedPublishedDirectoriesFull = list;
    return list;
  } catch (err) {
    console.warn('Failed to load full published directories:', err);
    return [];
  }
}

export async function getNicheFieldDefs(nicheSlug: string): Promise<{
  fields: NicheFieldDef[],
  layout?: NicheLayout,
  commerceMode: CommerceMode,
  commerceLabels: CommerceLabels,
  bookingFormFields?: BookingFormField[],
  bookingCatalogTitle?: string,
  marketplaceBlueprint?: any
} | null> {
  try {
    const cleanSlug = nicheSlug.toLowerCase().trim();
    const allMap = await getAllNicheFieldsMap();
    const data = allMap[cleanSlug] || (await db.collection('nicheFields').doc(cleanSlug).get()).data();
    if (!data) return null;
    const mode = inferCommerceMode(data.commerceMode, cleanSlug, data.nicheName || cleanSlug);
    const labels = data.commerceLabels && typeof data.commerceLabels === 'object'
      ? { ...getCommerceLabels(mode), ...data.commerceLabels }
      : getCommerceLabels(mode);

    return {
      fields: (data.fields || []) as NicheFieldDef[],
      layout: data.layout as NicheLayout | undefined,
      commerceMode: mode,
      commerceLabels: labels,
      bookingFormFields: Array.isArray(data.bookingFormFields) && data.bookingFormFields.length > 0
        ? (data.bookingFormFields as BookingFormField[])
        : getDefaultFormFieldsForMode(mode),
      bookingCatalogTitle: data.bookingCatalogTemplate?.sectionTitle || labels.sectionTitle || DEFAULT_CATALOG_TITLE,
      marketplaceBlueprint: data.marketplaceBlueprint || null
    };
  } catch (error) {
    console.error(`Failed to fetch niche fields for ${nicheSlug}:`, error);
    return null;
  }
}

export async function getBookingFormFields(nicheSlug?: string): Promise<BookingFormField[]> {
  if (!nicheSlug) return DEFAULT_BOOKING_FIELDS;
  try {
    const cleanSlug = nicheSlug.toLowerCase().trim();
    const allMap = await getAllNicheFieldsMap();
    const data = allMap[cleanSlug] || (await db.collection('nicheFields').doc(cleanSlug).get()).data();
    if (data) {
      if (Array.isArray(data.bookingFormFields) && data.bookingFormFields.length > 0) {
        return data.bookingFormFields as BookingFormField[];
      }
      const mode = inferCommerceMode(data.commerceMode, cleanSlug, data.nicheName || cleanSlug);
      return getDefaultFormFieldsForMode(mode);
    }
  } catch (error) {
    console.warn(`Failed to fetch bookingFormFields for ${nicheSlug}:`, error);
  }
  return DEFAULT_BOOKING_FIELDS;
}

export async function getBookingCatalogTitle(nicheSlug?: string): Promise<string> {
  if (!nicheSlug) return DEFAULT_CATALOG_TITLE;
  try {
    const cleanSlug = nicheSlug.toLowerCase().trim();
    const allMap = await getAllNicheFieldsMap();
    const data = allMap[cleanSlug] || (await db.collection('nicheFields').doc(cleanSlug).get()).data();
    if (data?.bookingCatalogTemplate?.sectionTitle) {
      return String(data.bookingCatalogTemplate.sectionTitle);
    }
    if (data?.commerceLabels?.sectionTitle) {
      return String(data.commerceLabels.sectionTitle);
    }
  } catch (error) {
    console.warn(`Failed to fetch bookingCatalogTitle for ${nicheSlug}:`, error);
  }
  return DEFAULT_CATALOG_TITLE;
}

export async function getDirectoryData(directory: string): Promise<DirectoryData | null> {
  try {
    const doc = await db.collection('directories').doc(directory).get();
    if (!doc.exists) return null;

    const data = doc.data() as DirectoryData;

    if (!data || !data.directory || !data.nicheSlug) {
      console.warn(`Skipping ghost/broken document in Firestore: ${directory}`);
      return null;
    }

    if (data.status !== 'published') return null;

    if (!data.listings || !Array.isArray(data.listings)) {
      data.listings = [];
    }

    data.listings = data.listings
      .map(listing => validateListing(listing, directory))
      .filter((listing): listing is Listing => listing !== null);

    const itemsByParent = await getAllMarketplaceItemsByParentMap();
    for (const listing of data.listings) {
      const colItems = itemsByParent.get(`dir__${directory}__${listing.id || listing.slug}`);
      if (colItems && colItems.length > 0) {
        listing.bookingItems = colItems;
      }
      if (listing.blog && listing.blog.body) {
        const rawHtml = marked.parse(listing.blog.body) as string;
        listing.blog.bodyHtml = sanitizeHtml(rawHtml);
      }
    }

    if (!data.globalFaqs || !Array.isArray(data.globalFaqs)) {
      data.globalFaqs = [];
    }

    const result = await getNicheFieldDefs(data.nicheSlug);
    const fallbackMode = inferCommerceMode(undefined, data.nicheSlug, data.nicheDisplay);
    if (result) {
      data.nicheFieldDefs = result.fields;
      data.nicheLayout = result.layout;
      data.commerceMode = result.commerceMode;
      data.commerceLabels = result.commerceLabels;
      data.bookingFormFields = result.bookingFormFields || getDefaultFormFieldsForMode(result.commerceMode);
      data.bookingCatalogTitle = result.bookingCatalogTitle || result.commerceLabels.sectionTitle || DEFAULT_CATALOG_TITLE;
    } else {
      console.warn(`No nicheFields/${data.nicheSlug} document — ${directory} will use defaultLayout.`);
      data.commerceMode = fallbackMode;
      data.commerceLabels = getCommerceLabels(fallbackMode);
      data.bookingFormFields = getDefaultFormFieldsForMode(fallbackMode);
      data.bookingCatalogTitle = data.commerceLabels.sectionTitle || DEFAULT_CATALOG_TITLE;
    }

    return data;
  } catch (error) {
    console.warn(`Failed to fetch directory ${directory}, skipping.`, error);
    return null;
  }
}
export async function getAllDirectorySlugs(): Promise<string[]> {
  try {
    const snapshot = await db.collection('directories')
      .where('status', '==', 'published')
      .select('directory')
      .get();

    return snapshot.docs.map(doc => doc.id).filter(id => !isReservedRouteSlug(id));
  } catch (error) {
    console.error('Failed to fetch directory slugs:', error);
    return [];
  }
}

export async function getAllPublishedDirectoriesSummary(): Promise<CrossLinkDirectoryItem[]> {
  if (cachedDirectoriesSummary) return cachedDirectoriesSummary;

  try {
    const snapshot = await db.collection('directories')
      .where('status', '==', 'published')
      .select('directory', 'nicheSlug', 'nicheDisplay', 'location', 'locationDisplay', 'listings')
      .get();

    const list: CrossLinkDirectoryItem[] = [];
    snapshot.docs.forEach(doc => {
      const d = doc.data() as Partial<DirectoryData>;
      if (!d || !d.nicheSlug) return;
      const dirSlug = d.directory || doc.id;
      const locDisplay = String(d.locationDisplay || d.location || '').trim();
      const nicheDisplay = String(d.nicheDisplay || d.nicheSlug || '').trim();
      list.push({
        directory: dirSlug,
        nicheSlug: String(d.nicheSlug).toLowerCase().trim(),
        nicheDisplay,
        locationDisplay: locDisplay,
        locationSlug: slugifyStr(locDisplay),
        listingCount: Array.isArray(d.listings) ? d.listings.length : 0,
        url: `/${dirSlug}/`
      });
    });

    cachedDirectoriesSummary = list;
    return list;
  } catch (error) {
    console.error('Failed to fetch directory summaries:', error);
    return [];
  }
}

export function formatPrice(numeric: number, suffix: string): string {
  const formatted = numeric.toLocaleString('en-KE');
  if (!suffix) return `KSh ${formatted}`;
  return `KSh ${formatted}${suffix}`;
}

export async function getAllPublishedBusinesses(): Promise<PublishedBusinessRecord[]> {
  if (cachedPublishedBusinesses) return cachedPublishedBusinesses;

  try {
    const snapshot = await db.collection('businesses')
      .where('status', '==', 'published')
      .get();

    const list: PublishedBusinessRecord[] = [];
    for (const doc of snapshot.docs) {
      const raw = doc.data() as BusinessData;
      if (!raw || !raw.name) continue;

      const data: BusinessData = { ...raw, id: doc.id };
      if (data.blog?.body && !data.blog.bodyHtml) {
        const rawHtml = marked.parse(data.blog.body) as string;
        data.blog.bodyHtml = sanitizeHtml(rawHtml);
      }

      const isNicheLoc = data.routeType === 'niche_location' && Boolean(data.routeDirectory) && Boolean(data.slug);
      const routeDirectory = isNicheLoc ? String(data.routeDirectory).trim() : '';
      const slug = String(data.slug || doc.id).trim();
      const url = isNicheLoc ? `/${routeDirectory}/${slug}/` : `/business/${doc.id}/`;
      const nicheDisplay = String(data.nicheDisplay || data.category || 'Local Business').trim();
      const nicheSlug = String(data.nicheSlug || slugifyStr(nicheDisplay)).toLowerCase().trim();
      const locationDisplay = String(data.locationDisplay || data.location || 'Kenya').trim();
      const locationSlug = String(data.locationSlug || slugifyStr(locationDisplay)).toLowerCase().trim();

      list.push({
        docId: doc.id,
        slug,
        url,
        isNicheLocation: isNicheLoc,
        routeDirectory,
        nicheSlug,
        nicheDisplay,
        locationDisplay,
        locationSlug,
        data
      });
    }

    cachedPublishedBusinesses = list;
    return list;
  } catch (error) {
    console.error('Failed to fetch published businesses:', error);
    return [];
  }
}

export async function getAllBusinessSlugs(): Promise<string[]> {
  try {
    const all = await getAllPublishedBusinesses();
    return all
      .filter(b => !b.isNicheLocation)
      .map(b => b.docId);
  } catch (error) {
    console.error('Failed to fetch business slugs:', error);
    return [];
  }
}

export async function getBusinessData(business: string): Promise<BusinessData | null> {
  try {
    const doc = await db.collection('businesses').doc(business).get();
    if (!doc.exists) return null;

    const data = doc.data() as BusinessData;
    if (!data || !data.name) return null;

    if (data.status !== 'published') return null;

    if (data.blog?.body) {
      const rawHtml = marked.parse(data.blog.body) as string;
      data.blog.bodyHtml = sanitizeHtml(rawHtml);
    }

    const nicheDef = data.nicheSlug ? await getNicheFieldDefs(data.nicheSlug) : null;
    const mode = inferCommerceMode(
      data.commerceMode || nicheDef?.commerceMode,
      data.nicheSlug,
      data.nicheDisplay || data.category
    );
    data.commerceMode = mode;
    data.commerceLabels = getCommerceLabels(mode);

    const itemsByParentBiz = await getAllMarketplaceItemsByParentMap();
    const colBizItems = itemsByParentBiz.get(`biz__${business}`);
    if (colBizItems && colBizItems.length > 0) {
      data.bookingItems = colBizItems;
    }

    if (data.bookingsEnabled) {
      data.bookingFormFields = nicheDef?.bookingFormFields || getDefaultFormFieldsForMode(mode);
      data.bookingCatalogTitle = nicheDef?.bookingCatalogTitle || data.commerceLabels.sectionTitle || DEFAULT_CATALOG_TITLE;
    }

    return data;
  } catch (error) {
    console.warn(`Failed to fetch business ${business}, skipping.`, error);
    return null;
  }
}

export async function getNicheLocationPages(): Promise<NicheLocationPageItem[]> {
  const [allBiz, dirSummaries, itemsByParentNL] = await Promise.all([
    getAllPublishedBusinesses(),
    getAllPublishedDirectoriesSummary(),
    getAllMarketplaceItemsByParentMap()
  ]);

  const publishedDirSet = new Set(dirSummaries.map(d => d.directory));
  const standaloneList = allBiz.filter(b => b.isNicheLocation && !isReservedRouteSlug(b.routeDirectory) && !isReservedRouteSlug(b.slug));
  const pages: NicheLocationPageItem[] = [];

  for (const item of standaloneList) {
    const b = item.data;
    const nicheDef = item.nicheSlug ? await getNicheFieldDefs(item.nicheSlug) : null;
    const mode = inferCommerceMode(
      b.commerceMode || nicheDef?.commerceMode,
      item.nicheSlug,
      item.nicheDisplay
    );
    const labels = getCommerceLabels(mode);

    const thumb = b.thumbnail || b.heroImage || '';
    const thumbAlt = b.thumbnailAlt || b.heroImageAlt || b.name;
    const summaryText = b.summary || b.description || b.tagline || '';

    const listing: Listing = {
      id: item.docId,
      name: b.name,
      slug: item.slug,
      priceNumeric: 0,
      summary: summaryText,
      thumbnail: thumb,
      thumbnailAlt: thumbAlt,
      thumbnailStatus: thumb ? 'ready' : '',
      phone: b.phone || '',
      phoneDisplay: b.phoneDisplay || b.phone || '',
      whatsapp: b.whatsapp || '',
      whatsappMessage: b.whatsappMessage || `Hello ${b.name}, I found you on Kedirectory.`,
      directions: b.directions || '',
      hours: typeof b.hours === 'string' ? b.hours : (typeof b.openingHours === 'string' ? b.openingHours : ''),
      email: b.email || '',
      website: b.website || '',
      socialLinks: b.socialLinks || {},
      gallery: Array.isArray(b.gallery) ? b.gallery : [],
      coordinates: b.coordinates as Coordinates,
      faqs: Array.isArray(b.faqs) ? b.faqs : [],
      blog: (b.blog || {}) as Blog,
      nicheSpecific: (b.nicheSpecific || {}) as NicheSpecific,
      lastEditedAt: b.lastEditedAt || new Date().toISOString(),
      ownerUid: b.ownerUid || null,
      verified: b.verified === true,
      commerceMode: mode,
      bookingsEnabled: b.bookingsEnabled === true,
      bookingItems: (itemsByParentNL.get(`biz__${item.docId}`)?.length ? itemsByParentNL.get(`biz__${item.docId}`)! : (Array.isArray(b.bookingItems) ? b.bookingItems : [])),
      bookingPageIntro: b.bookingPageIntro || '',
      bookingPaymentConfig: b.bookingPaymentConfig || {},
      bookingRulesConfig: b.bookingRulesConfig || {},
      bookingCatalogUpdatedAt: b.bookingCatalogUpdatedAt || b.lastEditedAt || '',
      actionsLocked: b.actionsLocked,
      actionsUnlockedUntil: b.actionsUnlockedUntil,
      trialEndsAt: b.trialEndsAt,
      reviewSummary: b.reviewSummary
    };

    const directoryData: DirectoryData = {
      directory: item.routeDirectory,
      nicheSlug: item.nicheSlug,
      nicheDisplay: item.nicheDisplay,
      location: item.locationDisplay,
      locationDisplay: item.locationDisplay,
      locationDescription: '',
      heroImage: thumb,
      heroImageAlt: thumbAlt,
      heroImageStatus: '',
      status: 'published',
      lastModified: b.lastEditedAt || '',
      lastEditedAt: b.lastEditedAt || '',
      listings: [listing],
      globalFaqs: [],
      nicheFieldDefs: nicheDef?.fields,
      nicheLayout: nicheDef?.layout,
      commerceMode: mode,
      commerceLabels: labels,
      bookingFormFields: nicheDef?.bookingFormFields || getDefaultFormFieldsForMode(mode),
      bookingCatalogTitle: nicheDef?.bookingCatalogTitle || labels.sectionTitle || DEFAULT_CATALOG_TITLE
    };

    pages.push({
      routeDirectory: item.routeDirectory,
      slug: item.slug,
      businessDocId: item.docId,
      hasParentDirectory: publishedDirSet.has(item.routeDirectory),
      directoryData,
      listing
    });
  }

  return pages;
}

export async function getApprovedReviewsMap(): Promise<Map<string, PublicReviewItem[]>> {
  if (cachedApprovedReviewsByParent) return cachedApprovedReviewsByParent;
  const map = new Map<string, PublicReviewItem[]>();
  try {
    const snap = await db.collection('reviews').where('status', '==', 'approved').get();
    snap.forEach((doc) => {
      const d = doc.data() || {};
      const parentKey = String(d.parentKey || "").trim();
      if (!parentKey || !d.comment) return;
      const rating = Math.max(1, Math.min(5, Math.round(Number(d.rating) || 5)));
      if (!map.has(parentKey)) map.set(parentKey, []);
      map.get(parentKey)!.push({
        id: doc.id,
        reviewerName: String(d.reviewerName || 'Customer').trim(),
        rating,
        comment: String(d.comment || '').trim(),
        verifiedBuyer: Boolean(d.verifiedBuyer),
        reviewType: d.verifiedBuyer ? 'verified_order' : 'walk_in',
        createdAt: String(d.createdAt || '')
      });
    });
    for (const list of map.values()) {
      list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    }
  } catch (err) {
    console.warn('getApprovedReviewsMap fallback:', err);
  }
  cachedApprovedReviewsByParent = map;
  return map;
}

export async function getApprovedReviewsForParent(parentKey: string): Promise<{ reviews: PublicReviewItem[]; summary: ReviewSummary }> {
  const cleanKey = String(parentKey || "").trim();
  if (!cleanKey) return { reviews: [], summary: { count: 0, avgRating: 0, verifiedCount: 0 } };
  const map = await getApprovedReviewsMap();
  const reviews = map.get(cleanKey) || [];
  const count = reviews.length;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const verifiedCount = reviews.filter((r) => r.verifiedBuyer).length;
  return {
    reviews,
    summary: {
      count,
      avgRating: count > 0 ? Math.round((sum / count) * 10) / 10 : 0,
      verifiedCount,
      lastReviewAt: count > 0 ? reviews[0].createdAt : ''
    }
  };
}

export async function getMarketplaceData(): Promise<MarketplaceData> {
  if (cachedMarketplaceData) return cachedMarketplaceData;

  const [dirs, allBiz, nicheMap, itemsByParent] = await Promise.all([
    getAllPublishedDirectoriesFull(),
    getAllPublishedBusinesses(),
    getAllNicheFieldsMap(),
    getAllMarketplaceItemsByParentMap()
  ]);

  const items: MarketplaceProductItem[] = [];
  const shops: MarketplaceShopMeta[] = [];
  const shopsByKey: Record<string, MarketplaceShopMeta> = {};
  const categorySet = new Set<string>();
  const townStats = new Map<string, { locationSlug: string; locationDisplay: string; itemCount: number; shopKeys: Set<string> }>();
  const nicheStats = new Map<string, { nicheSlug: string; nicheDisplay: string; itemCount: number; shopKeys: Set<string>; realPhotoCount: number; minPriceKES: number; samplePhoto: string }>();
  const nicheTownStats = new Map<string, { nicheSlug: string; nicheDisplay: string; locationSlug: string; locationDisplay: string; itemCount: number; shopKeys: Set<string> }>();

  const ingestEntity = (params: {
    shopKey: string;
    targetType: 'listing' | 'business';
    directoryId: string;
    listingId: string;
    businessId: string;
    name: string;
    slug: string;
    url: string;
    nicheSlug: string;
    nicheDisplay: string;
    locationDisplay: string;
    locationSlug: string;
    entity: any;
  }) => {
    const e = params.entity;
    if (!e || e.verified !== true || e.bookingsEnabled !== true) return;
    if (params.targetType === 'business' && !e.ownerUid) return;
    if (isEntityGated(e)) return;

    const collectionItems = itemsByParent.get(params.shopKey);
    const rawItems = (collectionItems && collectionItems.length > 0)
      ? collectionItems
      : (Array.isArray(e.bookingItems) ? e.bookingItems : []);
    const activeItems: BookingItem[] = rawItems.filter((it: any) => it && it.available !== false && String(it.name || '').trim());
    if (activeItems.length === 0) return;

    const nicheDoc = nicheMap[params.nicheSlug] || null;
    const mode = inferCommerceMode(e.commerceMode || nicheDoc?.commerceMode, params.nicheSlug, params.nicheDisplay);
    const labels = getCommerceLabels(mode);
    const formFields: BookingFormField[] = Array.isArray(nicheDoc?.bookingFormFields) && nicheDoc.bookingFormFields.length > 0
      ? nicheDoc.bookingFormFields
      : getDefaultFormFieldsForMode(mode);

    const paymentCfg: BookingPaymentConfig = e.bookingPaymentConfig && typeof e.bookingPaymentConfig === 'object' ? e.bookingPaymentConfig : {};
    const rulesCfg: BookingRulesConfig = e.bookingRulesConfig && typeof e.bookingRulesConfig === 'object' ? e.bookingRulesConfig : {};
    const hoursStr = typeof e.hours === 'string' ? e.hours : (typeof e.openingHours === 'string' ? e.openingHours : '');
    const thumb = String(e.thumbnail || e.heroImage || '').trim();
    const updatedAt = String(e.bookingCatalogUpdatedAt || e.lastEditedAt || '').trim();

    const shopMeta: MarketplaceShopMeta = {
      shopKey: params.shopKey,
      targetType: params.targetType,
      directoryId: params.directoryId,
      listingId: params.listingId,
      businessId: params.businessId,
      name: params.name,
      slug: params.slug,
      url: params.url,
      shopUrl: `${params.url}#shop`,
      nicheSlug: params.nicheSlug,
      nicheDisplay: params.nicheDisplay,
      locationDisplay: params.locationDisplay,
      locationSlug: params.locationSlug,
      commerceMode: mode,
      ctaLabel: labels.ctaLabel,
      phone: String(e.phone || '').trim(),
      phoneDisplay: String(e.phoneDisplay || e.phone || '').trim(),
      whatsapp: String(e.whatsapp || e.phone || '').trim(),
      hours: hoursStr,
      thumbnail: thumb,
      verified: true,
      bookingPageIntro: String(e.bookingPageIntro || '').trim(),
      bookingPaymentConfig: paymentCfg,
      bookingRulesConfig: rulesCfg,
      bookingFormFields: formFields,
      bookingCatalogUpdatedAt: updatedAt,
      items: activeItems
    };

    shops.push(shopMeta);
    shopsByKey[params.shopKey] = shopMeta;

    const payOnArrival = paymentCfg.acceptsPayOnArrival !== false;
    const directMpesa = Boolean(paymentCfg.tillNumber || paymentCfg.paybillNumber || paymentCfg.mpesaPhone);
    const serviceMode = String(rulesCfg.serviceMode || '').trim();

    for (const it of activeItems) {
      const photos: Photo[] = Array.isArray(it.photos)
        ? it.photos.filter(p => p && p.src).slice(0, 3)
        : [];
      const hasOwnPhoto = photos.length > 0;
      const primaryPhoto = hasOwnPhoto ? photos[0].src : '';
      const cat = String(it.category || params.nicheDisplay || 'General').trim();
      if (cat) categorySet.add(cat);

      const itemPriceKES = Number(it.priceKES) || 0;
      const itemDocId = String((it as any).itemId || '').trim();
      const shortId = String((it as any).shortId || '').trim();
      const itemSlug = String((it as any).slug || slugifyStr(it.name) || '').trim();
      const isSeoEligible = Boolean((it as any).seoEligible);
      const itemSeoUrl = (isSeoEligible && shortId && itemSlug) ? ('/marketplace/item/' + itemSlug + '-' + shortId + '/') : '';
      items.push({
        id: String(it.id),
        itemDocId,
        shortId,
        itemSlug,
        itemSeoUrl,
        seoEligible: isSeoEligible,
        shopKey: params.shopKey,
        name: String(it.name).trim(),
        category: cat,
        priceKES: itemPriceKES,
        originalPriceKES: Number((it as any).originalPriceKES) || 0,
        priceDropAt: String((it as any).priceDropAt || '').trim(),
        priceConfirmedAt: String((it as any).priceConfirmedAt || '').trim(),
        priceUnit: String(it.priceUnit || '').trim(),
        bulkTiers: Array.isArray((it as any).bulkTiers) ? (it as any).bulkTiers : [],
        allowOffers: Boolean((it as any).allowOffers),
        minOfferKES: Number((it as any).minOfferKES) || 0,
        specs: (it as any).specs && typeof (it as any).specs === 'object' ? (it as any).specs : {},
        description: String(it.description || '').trim(),
        photos,
        primaryPhoto,
        photoCount: photos.length,
        hasOwnPhoto,
        shopName: params.name,
        shopUrl: params.url,
        commerceMode: mode,
        ctaLabel: labels.ctaLabel,
        locationDisplay: params.locationDisplay,
        locationSlug: params.locationSlug,
        nicheDisplay: params.nicheDisplay,
        nicheSlug: params.nicheSlug,
        verified: true,
        payOnArrival,
        directMpesa,
        serviceMode,
        updatedAt
      });

      if (params.locationSlug && !isReservedRouteSlug(params.locationSlug)) {
        if (!townStats.has(params.locationSlug)) {
          townStats.set(params.locationSlug, {
            locationSlug: params.locationSlug,
            locationDisplay: params.locationDisplay,
            itemCount: 0,
            shopKeys: new Set()
          });
        }
        const st = townStats.get(params.locationSlug)!;
        st.itemCount += 1;
        st.shopKeys.add(params.shopKey);
      }

      if (params.nicheSlug && !isReservedRouteSlug(params.nicheSlug)) {
        if (!nicheStats.has(params.nicheSlug)) {
          nicheStats.set(params.nicheSlug, {
            nicheSlug: params.nicheSlug,
            nicheDisplay: params.nicheDisplay,
            itemCount: 0,
            shopKeys: new Set(),
            realPhotoCount: 0,
            minPriceKES: 0,
            samplePhoto: ''
          });
        }
        const ns = nicheStats.get(params.nicheSlug)!;
        ns.itemCount += 1;
        ns.shopKeys.add(params.shopKey);
        if (hasOwnPhoto) {
          ns.realPhotoCount += 1;
          if (!ns.samplePhoto) ns.samplePhoto = primaryPhoto;
        }
        if (itemPriceKES > 0 && (ns.minPriceKES === 0 || itemPriceKES < ns.minPriceKES)) {
          ns.minPriceKES = itemPriceKES;
        }

        if (params.locationSlug && !isReservedRouteSlug(params.locationSlug)) {
          const ntKey = params.nicheSlug + '::' + params.locationSlug;
          if (!nicheTownStats.has(ntKey)) {
            nicheTownStats.set(ntKey, {
              nicheSlug: params.nicheSlug,
              nicheDisplay: params.nicheDisplay,
              locationSlug: params.locationSlug,
              locationDisplay: params.locationDisplay,
              itemCount: 0,
              shopKeys: new Set()
            });
          }
          const nts = nicheTownStats.get(ntKey)!;
          nts.itemCount += 1;
          nts.shopKeys.add(params.shopKey);
        }
      }
    }
  };

  for (const d of dirs) {
    const dirSlug = d.directory;
    const nicheSlug = String(d.nicheSlug || '').toLowerCase().trim();
    const nicheDisplay = String(d.nicheDisplay || nicheSlug).trim();
    const locationDisplay = String(d.locationDisplay || d.location || 'Kenya').trim();
    const locationSlug = slugifyStr(locationDisplay);
    const listings = Array.isArray(d.listings) ? d.listings : [];

    for (const l of listings) {
      if (!l || !l.name || !l.slug) continue;
      const listingId = String(l.id || l.slug);
      ingestEntity({
        shopKey: `dir__${dirSlug}__${listingId}`,
        targetType: 'listing',
        directoryId: dirSlug,
        listingId,
        businessId: '',
        name: l.name,
        slug: l.slug,
        url: `/${dirSlug}/${l.slug}/`,
        nicheSlug,
        nicheDisplay,
        locationDisplay,
        locationSlug,
        entity: l
      });
    }
  }

  for (const b of allBiz) {
    ingestEntity({
      shopKey: `biz__${b.docId}`,
      targetType: 'business',
      directoryId: '',
      listingId: '',
      businessId: b.docId,
      name: b.data.name,
      slug: b.slug,
      url: b.url,
      nicheSlug: b.nicheSlug,
      nicheDisplay: b.nicheDisplay,
      locationDisplay: b.locationDisplay,
      locationSlug: b.locationSlug,
      entity: b.data
    });
  }

  // Sort items: real product photos first, then newest updated, then alphabetical
  items.sort((a, b) => {
    if (a.hasOwnPhoto !== b.hasOwnPhoto) return a.hasOwnPhoto ? -1 : 1;
    const tA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
    const tB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
    if (tB !== tA) return tB - tA;
    return a.name.localeCompare(b.name);
  });

  const allTowns: MarketplaceTownSummary[] = Array.from(townStats.values())
    .map(t => ({
      locationSlug: t.locationSlug,
      locationDisplay: t.locationDisplay,
      itemCount: t.itemCount,
      shopCount: t.shopKeys.size,
      url: '/marketplace/town/' + t.locationSlug + '/'
    }))
    .sort((a, b) => b.itemCount - a.itemCount || a.locationDisplay.localeCompare(b.locationDisplay));

  const townHubs = allTowns.filter(t => t.itemCount >= 4);

  const allNiches: MarketplaceNicheSummary[] = Array.from(nicheStats.values())
    .map(n => ({
      nicheSlug: n.nicheSlug,
      nicheDisplay: n.nicheDisplay,
      itemCount: n.itemCount,
      shopCount: n.shopKeys.size,
      realPhotoCount: n.realPhotoCount,
      minPriceKES: n.minPriceKES,
      url: '/marketplace/' + n.nicheSlug + '/',
      samplePhoto: n.samplePhoto,
      blueprint: (nicheMap[n.nicheSlug]?.marketplaceBlueprint as MarketplaceBlueprint) || null
    }))
    .sort((a, b) => b.itemCount - a.itemCount || a.nicheDisplay.localeCompare(b.nicheDisplay));

  const nicheHubs = allNiches.filter(n => n.itemCount >= 4);
  const smallNiches = allNiches.filter(n => n.itemCount > 0 && n.itemCount < 4);

  const nicheTownHubs: MarketplaceNicheTownSummary[] = Array.from(nicheTownStats.values())
    .filter(nt => nt.itemCount >= 4)
    .map(nt => ({
      nicheSlug: nt.nicheSlug,
      nicheDisplay: nt.nicheDisplay,
      locationSlug: nt.locationSlug,
      locationDisplay: nt.locationDisplay,
      itemCount: nt.itemCount,
      shopCount: nt.shopKeys.size,
      url: '/marketplace/' + nt.nicheSlug + '/' + nt.locationSlug + '/',
      blueprint: (nicheMap[nt.nicheSlug]?.marketplaceBlueprint as MarketplaceBlueprint) || null
    }))
    .sort((a, b) => b.itemCount - a.itemCount || a.locationDisplay.localeCompare(b.locationDisplay));

  const categories = Array.from(categorySet).sort((a, b) => a.localeCompare(b));

  cachedMarketplaceData = {
    items,
    shops,
    shopsByKey,
    townHubs,
    allTowns,
    nicheHubs,
    smallNiches,
    allNiches,
    nicheTownHubs,
    categories
  };

  return cachedMarketplaceData;
}

export async function getCrossLinks(params: {
  currentUrl?: string;
  nicheSlug?: string;
  nicheDisplay?: string;
  locationDisplay?: string;
  excludeDirectorySlug?: string;
  limit?: number;
}): Promise<CrossLinksData> {
  const limit = params.limit || 8;
  const targetNicheSlug = slugifyStr(params.nicheSlug || params.nicheDisplay || '');
  const targetLocSlug = slugifyStr(params.locationDisplay || '');
  const currentUrl = params.currentUrl || '';
  const excludeDir = params.excludeDirectorySlug || '';

  const [allDirs, allBiz] = await Promise.all([
    getAllPublishedDirectoriesSummary(),
    getAllPublishedBusinesses()
  ]);

  const sameTownDirectories: CrossLinkDirectoryItem[] = [];
  const sameNicheDirectories: CrossLinkDirectoryItem[] = [];

  for (const d of allDirs) {
    if (d.directory === excludeDir || d.url === currentUrl) continue;
    if (targetLocSlug && d.locationSlug === targetLocSlug && d.nicheSlug !== targetNicheSlug) {
      if (sameTownDirectories.length < limit) sameTownDirectories.push(d);
    }
    if (targetNicheSlug && d.nicheSlug === targetNicheSlug && d.locationSlug !== targetLocSlug) {
      if (sameNicheDirectories.length < limit) sameNicheDirectories.push(d);
    }
  }

  const sameTownBusinesses: CrossLinkBusinessItem[] = [];
  const sameNicheBusinesses: CrossLinkBusinessItem[] = [];

  for (const b of allBiz) {
    if (b.url === currentUrl) continue;
    const item: CrossLinkBusinessItem = {
      name: b.data.name,
      url: b.url,
      nicheSlug: b.nicheSlug,
      nicheDisplay: b.nicheDisplay,
      locationDisplay: b.locationDisplay,
      locationSlug: b.locationSlug,
      isVerified: b.data.verified === true
    };

    if (targetLocSlug && b.locationSlug === targetLocSlug) {
      if (sameTownBusinesses.length < limit) sameTownBusinesses.push(item);
    }
    if (targetNicheSlug && b.nicheSlug === targetNicheSlug && b.locationSlug !== targetLocSlug) {
      if (sameNicheBusinesses.length < limit) sameNicheBusinesses.push(item);
    }
  }

  return {
    sameTownDirectories,
    sameTownBusinesses,
    sameNicheDirectories,
    sameNicheBusinesses
  };
}

export async function getRelatedDirectories(directorySlug: string, options: { limit?: number } = {}): Promise<RelatedDirectories> {
  const limit = options.limit || 10;
  try {
    const currentDoc = await db.collection('directories').doc(directorySlug).get();
    if (!currentDoc.exists) { return { sameNiche: [], sameLocation: [] }; }
    const current = currentDoc.data() as DirectoryData;
    if (!current || !current.nicheSlug || !current.location) { return { sameNiche: [], sameLocation: [] }; }

    const snapshot = await db.collection('directories').where('status', '==', 'published').select('directory', 'nicheSlug', 'nicheDisplay', 'location', 'locationDisplay', 'heroImage', 'heroImageAlt', 'listings').get();
    const sameNiche: DirectoryData[] = [];
    const sameLocation: DirectoryData[] = [];

    for (const doc of snapshot.docs) {
      if (doc.id === directorySlug) continue;
      const data = doc.data() as Partial<DirectoryData>;
      if (!data) continue;

      if (!data.nicheSlug || !data.location) continue;

      const dirData: DirectoryData = {
        directory: doc.id, nicheSlug: data.nicheSlug || '', nicheDisplay: data.nicheDisplay || '', location: data.location || '', locationDisplay: data.locationDisplay || '', locationDescription: '', heroImage: data.heroImage || '', heroImageAlt: data.heroImageAlt || '', heroImageStatus: '', status: 'published', lastModified: '', lastEditedAt: '', listings: data.listings || [], globalFaqs: []
      };
      if (data.nicheSlug === current.nicheSlug && data.location !== current.location) { if (sameNiche.length < limit) { sameNiche.push(dirData); } }
      if (data.location === current.location && data.nicheSlug !== current.nicheSlug) { if (sameLocation.length < limit) { sameLocation.push(dirData); } }
    }
    return { sameNiche, sameLocation };
  } catch (error) {
    console.error(`Failed to get related directories for ${directorySlug}:`, error);
    return { sameNiche: [], sameLocation: [] };
  }
}
export interface MarketplaceSeoItem {
  itemDocId: string;
  localId: string;
  shortId: string;
  itemSlug: string;
  urlSlug: string;
  url: string;
  parentKey: string;
  entityType: 'listing' | 'business';
  directoryId: string;
  listingId: string;
  businessId: string;
  name: string;
  category: string;
  shortSummary: string;
  fullDescription: string;
  priceKES: number;
  originalPriceKES: number;
  priceUnit: string;
  priceConfirmedAt: string;
  bulkTiers: Array<{ minQty: number; priceKES: number }>;
  allowOffers: boolean;
  minOfferKES: number;
  photos: Photo[];
  specs: Record<string, any>;
  status: 'active' | 'out_of_stock' | 'sold';
  lifecycleStage: 'active' | 'out_of_stock' | 'sold_stage1';
  restockable: boolean;
  soldAt: string;
  soldAtMs: number;
  shopName: string;
  shopUrl: string;
  nicheSlug: string;
  nicheDisplay: string;
  townSlug: string;
  townDisplay: string;
  county: string;
  commerceMode: CommerceMode;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  hours: string;
  bookingPaymentConfig: BookingPaymentConfig;
  bookingRulesConfig: BookingRulesConfig;
  bookingFormFields: BookingFormField[];
  similarHubUrl: string;
  similarHubLabel: string;
  nicheHubUrl: string;
  updatedAt: string;
}

export interface ItemSeoBuildResult {
  pages: MarketplaceSeoItem[];
  stage2Redirects: Array<{ regex: string; destination: string; type: number }>;
}

let cachedItemSeoData: ItemSeoBuildResult | null = null;

export async function getItemSeoData(): Promise<ItemSeoBuildResult> {
  if (cachedItemSeoData) return cachedItemSeoData;
  const mktData = await getMarketplaceData();
  const nicheHubMap = new Map((mktData.nicheHubs || []).map((n) => [n.nicheSlug, n]));
  const townHubMap = new Map((mktData.townHubs || []).map((t) => [t.locationSlug, t]));
  const ntHubMap = new Map((mktData.nicheTownHubs || []).map((nt) => [nt.nicheSlug + '::' + nt.locationSlug, nt]));

  const pages: MarketplaceSeoItem[] = [];
  const stage2Redirects: Array<{ regex: string; destination: string; type: number }> = [];
  const seenUrlSlugs = new Set<string>();

  try {
    const snap = await db.collection('marketplaceItems').where('seoEligible', '==', true).get();
    const nowMs = Date.now();
    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

    snap.forEach((doc) => {
      const d = doc.data();
      if (!d || !d.name || !d.shortId || d.isGated === true || d.bookingsEnabled !== true) return;
      const status = String(d.status || 'active').toLowerCase().trim();
      if (status === 'archived') return;

      const itemSlug = slugifyStr(d.slug || d.name) || ('item-' + d.shortId);
      const urlSlug = itemSlug + '-' + String(d.shortId).trim();
      if (!urlSlug || isReservedRouteSlug(urlSlug) || seenUrlSlugs.has(urlSlug)) return;

      const nicheSlug = slugifyStr(d.nicheSlug || d.nicheDisplay || '');
      const townSlug = slugifyStr(d.parentTownSlug || d.townSlug || d.townDisplay || '');
      const ntHub = ntHubMap.get(nicheSlug + '::' + townSlug);
      const nHub = nicheHubMap.get(nicheSlug);
      const tHub = townHubMap.get(townSlug);
      const shopUrl = String(d.shopUrl || '/').trim() || '/';
      const similarHubUrl = ntHub ? ntHub.url : (nHub ? nHub.url : (tHub ? tHub.url : (shopUrl + '#shop')));
      const similarHubLabel = ntHub
        ? ('See Similar ' + ntHub.nicheDisplay + ' in ' + ntHub.locationDisplay)
        : nHub
          ? ('See All ' + nHub.nicheDisplay + ' in Kenya')
          : tHub
            ? ('Explore ' + tHub.locationDisplay + ' Marketplace')
            : ('Visit ' + String(d.shopName || 'Shop'));

      const restockable = d.restockable !== false;
      const soldAtMs = Number(d.soldAtMs) || (d.soldAt ? Date.parse(d.soldAt) : 0) || 0;

      if (status === 'sold' && !restockable) {
        const soldAgeMs = soldAtMs > 0 ? Math.max(0, nowMs - soldAtMs) : 0;
        if (soldAgeMs > THIRTY_DAYS_MS) {
          stage2Redirects.push({
            regex: '^/marketplace/item/' + urlSlug + '/?$',
            destination: similarHubUrl,
            type: 301
          });
          return;
        }
      }

      seenUrlSlugs.add(urlSlug);
      const shopMeta = mktData.shopsByKey[String(d.parentKey || "")] || null;
      const photos: Photo[] = Array.isArray(d.photos)
        ? d.photos.map((u: any) => (typeof u === 'string' ? { src: u, alt: String(d.name) } : u)).filter((p: any) => p && p.src).slice(0, 5)
        : [];
      if (photos.length === 0) return;

      const lifecycleStage: 'active' | 'out_of_stock' | 'sold_stage1' =
        (status === 'sold' && !restockable) ? 'sold_stage1' : (status === 'out_of_stock' || status === 'sold' ? 'out_of_stock' : 'active');

      pages.push({
        itemDocId: doc.id,
        localId: String(d.localId || doc.id),
        shortId: String(d.shortId),
        itemSlug,
        urlSlug,
        url: '/marketplace/item/' + urlSlug + '/',
        parentKey: String(d.parentKey || ''),
        entityType: d.entityType === 'business' ? 'business' : 'listing',
        directoryId: String(d.directoryId || ''),
        listingId: String(d.listingId || ''),
        businessId: String(d.businessId || ''),
        name: String(d.name).trim(),
        category: String(d.category || d.nicheDisplay || 'General').trim(),
        shortSummary: String(d.shortSummary || '').trim(),
        fullDescription: String(d.description || d.shortSummary || '').trim(),
        priceKES: Number(d.priceKES) || 0,
        originalPriceKES: Number(d.originalPriceKES) || 0,
        priceUnit: String(d.priceUnit || '').trim(),
        priceConfirmedAt: String(d.priceConfirmedAt || d.updatedAt || '').trim(),
        bulkTiers: Array.isArray(d.bulkTiers) ? d.bulkTiers : [],
        allowOffers: Boolean(d.allowOffers),
        minOfferKES: Number(d.minOfferKES) || 0,
        photos,
        specs: d.specs && typeof d.specs === 'object' ? d.specs : {},
        status: status === 'sold' ? 'sold' : (status === 'out_of_stock' ? 'out_of_stock' : 'active'),
        lifecycleStage,
        restockable,
        soldAt: String(d.soldAt || ''),
        soldAtMs,
        shopName: String(d.shopName || shopMeta?.name || 'Local Shop'),
        shopUrl,
        nicheSlug,
        nicheDisplay: String(d.nicheDisplay || shopMeta?.nicheDisplay || 'Marketplace'),
        townSlug,
        townDisplay: String(d.townDisplay || shopMeta?.locationDisplay || 'Kenya'),
        county: String(d.county || ''),
        commerceMode: inferCommerceMode(d.commerceMode || shopMeta?.commerceMode, nicheSlug, d.nicheDisplay),
        phone: shopMeta?.phone || '',
        phoneDisplay: shopMeta?.phoneDisplay || '',
        whatsapp: shopMeta?.whatsapp || '',
        hours: shopMeta?.hours || '',
        bookingPaymentConfig: shopMeta?.bookingPaymentConfig || {},
        bookingRulesConfig: shopMeta?.bookingRulesConfig || {},
        bookingFormFields: shopMeta?.bookingFormFields || getDefaultFormFieldsForMode(inferCommerceMode(d.commerceMode, nicheSlug, d.nicheDisplay)),
        similarHubUrl,
        similarHubLabel,
        nicheHubUrl: nHub ? nHub.url : '/marketplace/',
        updatedAt: String(d.updatedAt || '')
      });
    });
  } catch (err) {
    console.warn('getItemSeoData warning:', err);
  }

  cachedItemSeoData = { pages, stage2Redirects };
  return cachedItemSeoData;
}

let seoManifestWritten = false;
export async function writeSeoBuildManifest(): Promise<void> {
  if (seoManifestWritten) return;
  seoManifestWritten = true;
  try {
    const [dirs, pubBiz, mktData, itemSeo] = await Promise.all([
      getAllPublishedDirectoriesFull(),
      getAllPublishedBusinesses(),
      getMarketplaceData(),
      getItemSeoData()
    ]);

    const nowIso = new Date().toISOString();
    const hubEntries: Array<{ url: string; lastmod: string }> = [
      { url: 'https://kedirectory.co.ke/', lastmod: nowIso },
      { url: 'https://kedirectory.co.ke/marketplace/', lastmod: nowIso },
      { url: 'https://kedirectory.co.ke/about/', lastmod: nowIso },
      { url: 'https://kedirectory.co.ke/privacy/', lastmod: nowIso }
    ];
    dirs.forEach((d) => {
      if (!isReservedRouteSlug(d.directory)) {
        hubEntries.push({ url: 'https://kedirectory.co.ke/' + d.directory + '/', lastmod: d.lastEditedAt || d.lastModified || nowIso });
      }
    });
    (mktData.nicheHubs || []).forEach((n) => {
      hubEntries.push({ url: 'https://kedirectory.co.ke' + n.url, lastmod: nowIso });
    });
    (mktData.nicheTownHubs || []).forEach((nt) => {
      hubEntries.push({ url: 'https://kedirectory.co.ke' + nt.url, lastmod: nowIso });
    });
    (mktData.townHubs || []).forEach((t) => {
      hubEntries.push({ url: 'https://kedirectory.co.ke' + t.url, lastmod: nowIso });
    });

    const businessEntries: Array<{ url: string; lastmod: string }> = [];
    const seenBizUrls = new Set<string>();
    dirs.forEach((d) => {
      (d.listings || []).forEach((l) => {
        const full = 'https://kedirectory.co.ke/' + d.directory + '/' + l.slug + '/';
        if (!seenBizUrls.has(full)) {
          seenBizUrls.add(full);
          businessEntries.push({ url: full, lastmod: l.lastEditedAt || d.lastEditedAt || nowIso });
        }
      });
    });
    pubBiz.forEach((b) => {
      const full = 'https://kedirectory.co.ke' + b.url;
      if (!seenBizUrls.has(full)) {
        seenBizUrls.add(full);
        businessEntries.push({ url: full, lastmod: b.data.lastEditedAt || nowIso });
      }
    });

    // Exclude Stage-1 Sold (noindex) & Stage-2 Sold items from sitemaps
    const activeItemPages = itemSeo.pages.filter((p) => p.lifecycleStage === 'active');
    const itemEntries = activeItemPages.map((p) => ({
      url: 'https://kedirectory.co.ke' + p.url,
      lastmod: p.updatedAt || nowIso
    }));

    const rssItems = [
      ...activeItemPages
        .slice()
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
        .slice(0, 20)
        .map((p) => ({
          title: p.name + (p.priceKES > 0 ? ' — KES ' + p.priceKES.toLocaleString('en-KE') : '') + ' (' + p.townDisplay + ')',
          link: 'https://kedirectory.co.ke' + p.url,
          description: p.shortSummary || p.fullDescription.slice(0, 160),
          pubDate: p.updatedAt || nowIso
        })),
      ...pubBiz
        .slice()
        .sort((a, b) => String(b.data.lastEditedAt || '').localeCompare(String(a.data.lastEditedAt || '')))
        .slice(0, 10)
        .map((b) => ({
          title: b.data.name + ' — ' + b.nicheDisplay + ' in ' + b.locationDisplay,
          link: 'https://kedirectory.co.ke' + b.url,
          description: (b.data.summary || b.data.description || '').slice(0, 160),
          pubDate: b.data.lastEditedAt || nowIso
        }))
    ].slice(0, 30);

    const outDir = join(process.cwd(), '.astro');
    mkdirSync(outDir, { recursive: true });
    writeFileSync(
      join(outDir, 'ke-seo-manifest.json'),
      JSON.stringify({
        generatedAt: nowIso,
        hubEntries,
        businessEntries,
        itemEntries,
        rssItems,
        stage2Redirects: itemSeo.stage2Redirects
      }, null, 2),
      'utf8'
    );
  } catch (err) {
    console.warn('writeSeoBuildManifest warning:', err);
  }
}