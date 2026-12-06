import type { DirectoryData, Listing } from './firestore';
import { getDirectoryConfig } from './registry';

// GEO GUARD (V2.4): a listing without a valid pin must never crash the build.
// Returns a schema.org GeoCoordinates object, or null when unusable.
function validCoordinates(listing: Listing) {
  const c: any = (listing as any).coordinates;
  if (!c || typeof c.lat !== 'number' || typeof c.lng !== 'number') return null;
  if (!isFinite(c.lat) || !isFinite(c.lng)) return null;
  if (c.lat < -90 || c.lat > 90 || c.lng < -180 || c.lng > 180) return null;
  return {
    '@type': 'GeoCoordinates',
    latitude: c.lat,
    longitude: c.lng
  };
}

// PRICE GUARD (V2.4): never emit "KSh undefined" into JSON-LD.
function priceRangeBlock(listing: Listing) {
  const p: any = (listing as any).priceNumeric;
  if (typeof p !== 'number' || !isFinite(p) || p <= 0) return {};
  return { priceRange: `KSh ${p}` };
}

export function generateLocalBusinessSchema(listing: Listing, directory: string) {
  const geo = validCoordinates(listing);
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: listing.name,
    description: listing.summary,
    image: listing.thumbnail,
    ...priceRangeBlock(listing),
    telephone: listing.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: directory.split('-').slice(1).join(' '),
      addressCountry: 'KE'
    },
    ...(geo ? { geo } : {})
  };
}

export function generateHotelSchema(listing: Listing, directory: string) {
  const geo = validCoordinates(listing);
  return {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name: listing.name,
    description: listing.summary,
    image: listing.thumbnail,
    ...priceRangeBlock(listing),
    telephone: listing.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: directory.split('-').slice(1).join(' '),
      addressCountry: 'KE'
    },
    ...(geo ? { geo } : {})
  };
}

export function generateApartmentSchema(listing: Listing, directory: string) {
  const geo = validCoordinates(listing);
  return {
    '@context': 'https://schema.org',
    '@type': 'ApartmentComplex',
    name: listing.name,
    description: listing.summary,
    image: listing.thumbnail,
    telephone: listing.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: directory.split('-').slice(1).join(' '),
      addressCountry: 'KE'
    },
    ...(geo ? { geo } : {})
  };
}

export function generateSchoolSchema(listing: Listing, directory: string) {
  const geo = validCoordinates(listing);
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: listing.name,
    description: listing.summary,
    image: listing.thumbnail,
    telephone: listing.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: directory.split('-').slice(1).join(' '),
      addressCountry: 'KE'
    },
    ...(geo ? { geo } : {})
  };
}

export function generateMedicalSchema(listing: Listing, directory: string) {
  const geo = validCoordinates(listing);
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalOrganization',
    name: listing.name,
    description: listing.summary,
    image: listing.thumbnail,
    telephone: listing.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: directory.split('-').slice(1).join(' '),
      addressCountry: 'KE'
    },
    ...(geo ? { geo } : {})
  };
}

export function generateArticleSchema(listing: Listing, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: listing.blog?.title || listing.name,
    description: listing.blog?.excerpt || listing.summary,
    image: listing.thumbnail,
    dateModified: listing.blog?.lastModified || listing.lastEditedAt,
    author: {
      '@type': 'Organization',
      name: 'Kenya Accommodation Directory'
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url }
  };
}

export function generateFAQPageSchema(globalFaqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: globalFaqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer
      }
    }))
  };
}

export function generateItemListSchema(data: DirectoryData, baseUrl: string) {
  const config = getDirectoryConfig(data.directory);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: data.listings.map((listing, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': config.schemaType,
        name: listing.name,
        url: `${baseUrl}#${listing.slug}`
      }
    }))
  };
}