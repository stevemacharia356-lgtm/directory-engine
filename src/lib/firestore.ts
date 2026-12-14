import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { marked } from 'marked';

if (!getApps().length) {
  const serviceAccount = JSON.parse(
    Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 || '', 'base64').toString('utf-8')
  );
  initializeApp({
    credential: cert(serviceAccount)
  });
}

const db = getFirestore();

export interface Photo { src: string; alt: string; }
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
  bookingsEnabled?: boolean;
  bookingItems?: BookingItem[];
  bookingPageIntro?: string;
  bookingPaymentConfig?: BookingPaymentConfig;
  bookingRulesConfig?: BookingRulesConfig;
  actionsLocked?: boolean | null;
  actionsUnlockedUntil?: string;
  trialEndsAt?: string;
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
  bookingsEnabled?: boolean;
  bookingItems?: BookingItem[];
  bookingPageIntro?: string;
  bookingPaymentConfig?: BookingPaymentConfig;
  bookingRulesConfig?: BookingRulesConfig;
  actionsLocked?: boolean | null;
  actionsUnlockedUntil?: string;
  trialEndsAt?: string;
  bookingFormFields?: BookingFormField[];
  bookingCatalogTitle?: string;
  priceRange?: string;
  source?: string;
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

const DEFAULT_BOOKING_FIELDS: BookingFormField[] = [
  { fieldName: 'date', label: 'Preferred Date', inputType: 'date', required: true, options: [], min: null, max: null },
  { fieldName: 'time', label: 'Preferred Time', inputType: 'time', required: false, options: [], min: null, max: null }
];

const DEFAULT_CATALOG_TITLE = 'Prices, Menu & Booking';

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

export async function getNicheFieldDefs(nicheSlug: string): Promise<{
  fields: NicheFieldDef[],
  layout?: NicheLayout,
  bookingFormFields?: BookingFormField[],
  bookingCatalogTitle?: string
} | null> {
  try {
    const doc = await db.collection('nicheFields').doc(nicheSlug.toLowerCase().trim()).get();
    if (!doc.exists) return null;
    const data = doc.data();
    if (!data) return null;
    return {
      fields: (data.fields || []) as NicheFieldDef[],
      layout: data.layout as NicheLayout | undefined,
      bookingFormFields: Array.isArray(data.bookingFormFields) && data.bookingFormFields.length > 0
        ? (data.bookingFormFields as BookingFormField[])
        : undefined,
      bookingCatalogTitle: data.bookingCatalogTemplate?.sectionTitle || DEFAULT_CATALOG_TITLE
    };
  } catch (error) {
    console.error(`Failed to fetch niche fields for ${nicheSlug}:`, error);
    return null;
  }
}

export async function getBookingFormFields(nicheSlug?: string): Promise<BookingFormField[]> {
  if (!nicheSlug) return DEFAULT_BOOKING_FIELDS;
  try {
    const doc = await db.collection('nicheFields').doc(nicheSlug.toLowerCase().trim()).get();
    if (doc.exists) {
      const data = doc.data();
      if (data && Array.isArray(data.bookingFormFields) && data.bookingFormFields.length > 0) {
        return data.bookingFormFields as BookingFormField[];
      }
    }
  } catch (error) {
    console.warn(`Failed to fetch bookingFormFields for ${nicheSlug}:`, error);
  }
  return DEFAULT_BOOKING_FIELDS;
}

export async function getBookingCatalogTitle(nicheSlug?: string): Promise<string> {
  if (!nicheSlug) return DEFAULT_CATALOG_TITLE;
  try {
    const doc = await db.collection('nicheFields').doc(nicheSlug.toLowerCase().trim()).get();
    if (doc.exists) {
      const data = doc.data();
      if (data?.bookingCatalogTemplate?.sectionTitle) {
        return String(data.bookingCatalogTemplate.sectionTitle);
      }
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

    for (const listing of data.listings) {
      if (listing.blog && listing.blog.body) {
        const rawHtml = marked.parse(listing.blog.body) as string;
        listing.blog.bodyHtml = sanitizeHtml(rawHtml);
      }
    }

    if (!data.globalFaqs || !Array.isArray(data.globalFaqs)) {
      data.globalFaqs = [];
    }

    const result = await getNicheFieldDefs(data.nicheSlug);
    if (result) {
      data.nicheFieldDefs = result.fields;
      data.nicheLayout = result.layout;
      data.bookingFormFields = result.bookingFormFields || DEFAULT_BOOKING_FIELDS;
      data.bookingCatalogTitle = result.bookingCatalogTitle || DEFAULT_CATALOG_TITLE;
    } else {
      console.warn(`No nicheFields/${data.nicheSlug} document — ${directory} will use defaultLayout.`);
      data.bookingFormFields = DEFAULT_BOOKING_FIELDS;
      data.bookingCatalogTitle = DEFAULT_CATALOG_TITLE;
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

    return snapshot.docs.map(doc => doc.id);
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

    if (data.bookingsEnabled) {
      data.bookingFormFields = await getBookingFormFields(data.nicheSlug);
      data.bookingCatalogTitle = await getBookingCatalogTitle(data.nicheSlug);
    }

    return data;
  } catch (error) {
    console.warn(`Failed to fetch business ${business}, skipping.`, error);
    return null;
  }
}

export async function getNicheLocationPages(): Promise<NicheLocationPageItem[]> {
  const [allBiz, dirSummaries] = await Promise.all([
    getAllPublishedBusinesses(),
    getAllPublishedDirectoriesSummary()
  ]);

  const publishedDirSet = new Set(dirSummaries.map(d => d.directory));
  const standaloneList = allBiz.filter(b => b.isNicheLocation);
  const pages: NicheLocationPageItem[] = [];

  for (const item of standaloneList) {
    const b = item.data;
    const nicheDef = item.nicheSlug ? await getNicheFieldDefs(item.nicheSlug) : null;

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
      bookingsEnabled: b.bookingsEnabled === true,
      bookingItems: Array.isArray(b.bookingItems) ? b.bookingItems : [],
      bookingPageIntro: b.bookingPageIntro || '',
      bookingPaymentConfig: b.bookingPaymentConfig || {},
      bookingRulesConfig: b.bookingRulesConfig || {},
      actionsLocked: b.actionsLocked,
      actionsUnlockedUntil: b.actionsUnlockedUntil,
      trialEndsAt: b.trialEndsAt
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
      bookingFormFields: nicheDef?.bookingFormFields || DEFAULT_BOOKING_FIELDS,
      bookingCatalogTitle: nicheDef?.bookingCatalogTitle || DEFAULT_CATALOG_TITLE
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
    return { sameNiche, sameLocation: [] };
  }
}