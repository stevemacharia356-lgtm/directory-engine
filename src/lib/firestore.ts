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
  nicheSpecificKey: string;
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

export type NicheSpecific = GuesthouseSpecific | HotelSpecific | ApartmentSpecific | SchoolSpecific | HealthSpecific;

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
  name: string;
  category?: string;
  nicheSlug?: string;
  tagline?: string;
  description: string;
  phone?: string;
  phoneDisplay?: string;
  whatsapp?: string;
  whatsappMessage?: string;
  services?: string[];
  directions?: string;
  coordinates?: Coordinates;
  heroImage?: string;
  heroImageAlt?: string;
  blog?: { title: string; body: string; bodyHtml?: string; lastModified: string; };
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
}

export interface RelatedDirectories {
  sameNiche: DirectoryData[];
  sameLocation: DirectoryData[];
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

  // Strip dangerous multi-line blocks iteratively to defeat nested tag tricks
  let prev = '';
  while (clean !== prev) {
    prev = clean;
    clean = clean
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style|iframe|object|embed|svg|form|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  }

  // Filter every remaining tag against a strict allowlist & strip unsafe attributes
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

    // All other allowed tags render with zero attributes (strips all on* handlers & inline styles)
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
    if (!data || !data.fields) return null;
    return {
      fields: data.fields as NicheFieldDef[],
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
    
    // ULTIMATE SAFETY NET: Only require directory and nicheSlug
    if (!data || !data.directory || !data.nicheSlug) {
      console.warn(`Skipping ghost/broken document in Firestore: ${directory}`);
      return null;
    }
    
    if (data.status !== 'published') return null;
    
    // Ensure listings is always an array, even if empty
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

    // ============================================
    // UNIFIED NICHE LOADING (V2.3 / V2.9)
    // ============================================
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

export function formatPrice(numeric: number, suffix: string): string {
  const formatted = numeric.toLocaleString('en-KE');
  if (!suffix) return `KSh ${formatted}`;
  return `KSh ${formatted}${suffix}`;
}

export async function getAllBusinessSlugs(): Promise<string[]> {
  try {
    const snapshot = await db.collection('businesses')
      .where('status', '==', 'published')
      .select('name')
      .get();
    
    return snapshot.docs.map(doc => doc.id);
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