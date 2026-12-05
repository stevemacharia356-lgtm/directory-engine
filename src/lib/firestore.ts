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
}

export interface BusinessData {
  name: string;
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
}

export interface RelatedDirectories {
  sameNiche: DirectoryData[];
  sameLocation: DirectoryData[];
}

function sanitizeHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/on\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/on\w+\s*=\s*'[^']*'/gi, '');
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

export async function getNicheFieldDefs(nicheSlug: string): Promise<{ fields: NicheFieldDef[], layout?: NicheLayout } | null> {
  try {
    const doc = await db.collection('nicheFields').doc(nicheSlug.toLowerCase()).get();
    if (!doc.exists) return null;
    const data = doc.data();
    if (!data || !data.fields) return null;
    return { fields: data.fields as NicheFieldDef[], layout: data.layout as NicheLayout | undefined };
  } catch (error) {
    console.error(`Failed to fetch niche fields for ${nicheSlug}:`, error);
    return null;
  }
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
    // UNIFIED NICHE LOADING (V2.3)
    // ============================================
    // REMOVED: the `knownNiches` blacklist that skipped the original 5 niches
    // (guesthouse, hotel, apartment, school, health). It forced them onto
    // `defaultLayout` with legacy keys (rooms/checkIn/amenities), so once their
    // data moved to Firestore-driven field names nothing matched and every
    // section was hidden. ALL niches now load fields + layout from Firestore.
    const result = await getNicheFieldDefs(data.nicheSlug);
    if (result) {
      data.nicheFieldDefs = result.fields;
      data.nicheLayout = result.layout;
    } else {
      console.warn(`No nicheFields/${data.nicheSlug} document — ${directory} will use defaultLayout.`);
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