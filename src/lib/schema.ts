import type { DirectoryData, Listing, MarketplaceProductItem, MarketplaceSeoItem } from './firestore';
import { getDirectoryConfig } from './registry';

const BASE_SITE_URL = 'https://kedirectory.co.ke';

export interface ReviewSummaryData {
  count: number;
  avgRating: number;
  verifiedCount?: number;
  lastReviewAt?: string;
}

export interface SchemaEntityOptions {
  gated?: boolean;
  canonicalUrl?: string;
  locationDisplay?: string;
  reviewSummary?: ReviewSummaryData | null;
}

// GEO GUARD (V2.4): a listing without a valid pin must never crash the build.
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
  if (typeof p === 'number' && isFinite(p) && p > 0) {
    return { priceRange: `KSh ${p}` };
  }
  const items = Array.isArray(listing.bookingItems)
    ? listing.bookingItems.filter(i => i && i.available !== false && Number(i.priceKES) > 0)
    : [];
  if (items.length > 0) {
    const prices = items.map(i => Math.round(Number(i.priceKES)));
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    return {
      priceRange: maxP > minP ? `KES ${minP} - KES ${maxP}` : `From KES ${minP}`
    };
  }
  return {};
}

export function buildOfferCatalogBlock(listing: Listing, options: SchemaEntityOptions = {}) {
  if (options.gated || listing.bookingsEnabled !== true) return {};
  const rawItems = Array.isArray(listing.bookingItems) ? listing.bookingItems : [];
  const activeItems = rawItems.filter(i => i && i.available !== false && String(i.name || '').trim()).slice(0, 30);
  if (activeItems.length === 0) return {};

  const isProduct = listing.commerceMode === 'order' || listing.commerceMode === 'both';
  const itemType = isProduct ? 'Product' : 'Service';
  const basePageUrl = options.canonicalUrl || '';

  return {
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${listing.name} Catalog & Prices`,
      itemListElement: activeItems.map((item) => {
        const firstPhoto = Array.isArray(item.photos) && item.photos[0]?.src ? item.photos[0].src : '';
        const itemUrl = basePageUrl ? `${basePageUrl}?item=${encodeURIComponent(item.id)}#shop` : undefined;
        const priceNum = Number(item.priceKES);
        const offer: Record<string, any> = {
          '@type': 'Offer',
          availability: 'https://schema.org/InStock',
          itemOffered: {
            '@type': itemType,
            name: item.name,
            ...(item.description ? { description: item.description } : {}),
            ...(firstPhoto ? { image: firstPhoto } : {}),
            ...(item.category ? { category: item.category } : {})
          },
          ...(itemUrl ? { url: itemUrl } : {})
        };
        if (Number.isFinite(priceNum) && priceNum > 0) {
          offer.price = Math.round(priceNum);
          offer.priceCurrency = 'KES';
        }
        return offer;
      })
    }
  };
}

export function buildAggregateRatingBlock(listing: Listing, options: SchemaEntityOptions = {}) {
  if (options.gated) return {};
  const src = options.reviewSummary || (listing as any).reviewSummary;
  const count = Math.floor(Number(src?.count || 0));
  const avg = Number(src?.avgRating || 0);
  if (!Number.isFinite(count) || count < 1) return {};
  if (!Number.isFinite(avg) || avg < 1 || avg > 5) return {};
  return {
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: Math.round(avg * 10) / 10,
      reviewCount: count,
      bestRating: 5,
      worstRating: 1
    }
  };
}

function buildCommonEntityFields(listing: Listing, directory: string, options: SchemaEntityOptions = {}) {
  const geo = validCoordinates(listing);
  const locality = options.locationDisplay || directory.split('-').slice(1).join(' ');
  const catalogBlock = buildOfferCatalogBlock(listing, options);
  const ratingBlock = buildAggregateRatingBlock(listing, options);

  return {
    name: listing.name,
    description: listing.summary,
    ...(listing.thumbnail ? { image: listing.thumbnail } : {}),
    ...(!options.gated && listing.phone ? { telephone: listing.phone } : {}),
    ...(options.canonicalUrl ? { url: options.canonicalUrl } : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: locality,
      addressCountry: 'KE'
    },
    ...(geo ? { geo } : {}),
    ...catalogBlock,
    ...ratingBlock
  };
}

export function generateLocalBusinessSchema(listing: Listing, directory: string, options: SchemaEntityOptions = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    ...priceRangeBlock(listing),
    ...buildCommonEntityFields(listing, directory, options)
  };
}

export function generateHotelSchema(listing: Listing, directory: string, options: SchemaEntityOptions = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    ...priceRangeBlock(listing),
    ...buildCommonEntityFields(listing, directory, options)
  };
}

export function generateApartmentSchema(listing: Listing, directory: string, options: SchemaEntityOptions = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ApartmentComplex',
    ...buildCommonEntityFields(listing, directory, options)
  };
}

export function generateSchoolSchema(listing: Listing, directory: string, options: SchemaEntityOptions = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    ...buildCommonEntityFields(listing, directory, options)
  };
}

export function generateMedicalSchema(listing: Listing, directory: string, options: SchemaEntityOptions = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalOrganization',
    ...buildCommonEntityFields(listing, directory, options)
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
      name: 'Kedirectory'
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

export function generateMarketplaceSchema(params: {
  pageUrl: string;
  pageTitle: string;
  pageDescription: string;
  items: MarketplaceProductItem[];
  nicheDisplay?: string;
  nicheSlug?: string;
  townDisplay?: string;
  townSlug?: string;
  hubType?: 'lobby' | 'niche' | 'niche_town' | 'town';
}) {
  const breadcrumbs: Array<Record<string, any>> = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_SITE_URL + '/' },
    { '@type': 'ListItem', position: 2, name: 'Marketplace', item: BASE_SITE_URL + '/marketplace/' }
  ];
  if (params.nicheDisplay) {
    const nicheUrl = params.nicheSlug
      ? BASE_SITE_URL + '/marketplace/' + params.nicheSlug + '/'
      : params.pageUrl;
    breadcrumbs.push({
      '@type': 'ListItem',
      position: breadcrumbs.length + 1,
      name: params.nicheDisplay,
      item: params.townDisplay ? nicheUrl : params.pageUrl
    });
  }
  if (params.townDisplay) {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: breadcrumbs.length + 1,
      name: params.townDisplay,
      item: params.pageUrl
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: params.pageTitle,
        description: params.pageDescription,
        url: params.pageUrl,
        isPartOf: {
          '@type': 'WebSite',
          name: 'Kedirectory',
          url: `${BASE_SITE_URL}/`
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs
      },
      {
        '@type': 'ItemList',
        numberOfItems: params.items.length,
        itemListElement: params.items.slice(0, 50).map((item, idx) => {
          const itemUrl = `${BASE_SITE_URL}${item.shopUrl}?item=${encodeURIComponent(item.id)}#shop`;
          const isProduct = item.commerceMode === 'order' || item.commerceMode === 'both';
          return {
            '@type': 'ListItem',
            position: idx + 1,
            url: itemUrl,
            item: {
              '@type': isProduct ? 'Product' : 'Service',
              name: item.name,
              ...(item.description ? { description: item.description } : {}),
              ...(item.primaryPhoto ? { image: item.primaryPhoto } : {}),
              url: itemUrl,
              offers: {
                '@type': 'Offer',
                availability: 'https://schema.org/InStock',
                ...(item.priceKES > 0 ? { price: Math.round(item.priceKES), priceCurrency: 'KES' } : {}),
                seller: {
                  '@type': 'LocalBusiness',
                  name: item.shopName,
                  address: {
                    '@type': 'PostalAddress',
                    addressLocality: item.locationDisplay,
                    addressCountry: 'KE'
                  }
                }
              }
            }
          };
        })
      }
    ]
  };
}
export function generateItemSeoSchema(item: MarketplaceSeoItem) {
  const pageUrl = BASE_SITE_URL + item.url;
  const isProduct = item.commerceMode === 'order' || item.commerceMode === 'both';
  const availability =
    item.lifecycleStage === 'sold_stage1'
      ? 'https://schema.org/SoldOut'
      : item.lifecycleStage === 'out_of_stock'
        ? 'https://schema.org/OutOfStock'
        : 'https://schema.org/InStock';

  const breadcrumbs: Array<Record<string, any>> = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_SITE_URL + '/' },
    { '@type': 'ListItem', position: 2, name: 'Marketplace', item: BASE_SITE_URL + '/marketplace/' }
  ];
  if (item.nicheHubUrl && item.nicheHubUrl !== '/marketplace/') {
    breadcrumbs.push({
      '@type': 'ListItem',
      position: 3,
      name: item.nicheDisplay,
      item: BASE_SITE_URL + item.nicheHubUrl
    });
  }
  breadcrumbs.push({
    '@type': 'ListItem',
    position: breadcrumbs.length + 1,
    name: item.name,
    item: pageUrl
  });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': isProduct ? 'Product' : 'Service',
        name: item.name,
        description: item.fullDescription || item.shortSummary || item.name,
        image: item.photos.map((p) => p.src),
        category: item.category,
        sku: item.shortId,
        url: pageUrl,
        offers: {
          '@type': 'Offer',
          url: pageUrl,
          availability,
          ...(item.priceKES > 0 ? { price: Math.round(item.priceKES), priceCurrency: 'KES' } : {}),
          seller: {
            '@type': 'LocalBusiness',
            name: item.shopName,
            url: BASE_SITE_URL + item.shopUrl,
            address: {
              '@type': 'PostalAddress',
              addressLocality: item.townDisplay,
              addressCountry: 'KE'
            }
          }
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs
      }
    ]
  };
}