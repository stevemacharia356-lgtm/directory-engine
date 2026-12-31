import type { MarketplaceProductItem } from './firestore';

export interface FairPriceBadge {
  tier: 'below' | 'within' | 'premium';
  label: string;
  hint: string;
  comparableCount: number;
  medianKES: number;
}

const MIN_COMPARABLES = 8;
const MIN_SHOPS = 2;

const NOISE_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'new', 'brand', 'original', 'genuine',
  'quality', 'high', 'best', 'good', 'fresh', 'hot', 'cold', 'local', 'kenya',
  'per', 'each', 'pack', 'item', 'set', 'pcs', 'piece', 'pieces', 'size', 'type',
  'grade', 'offer', 'sale', 'price', 'nairobi', 'mombasa', 'kisumu', 'nakuru',
  'eldoret', 'thika', 'lamu', 'diani', 'malindi', 'nyeri', 'meru', 'machakos'
]);

export function normalizeFairPriceUnit(raw?: string): string {
  const cleaned = String(raw || '')
    .toLowerCase()
    .replace(/^(\/|per\s+|a\s+|@\s*)/i, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (!cleaned) return 'unspecified';
  if (/^(bag|bags)$/.test(cleaned)) return 'bag';
  if (/^(kg|kgs|kilo|kilos|kilogram|kilograms)$/.test(cleaned)) return 'kg';
  if (/^(g|gm|gms|gram|grams)$/.test(cleaned)) return 'gram';
  if (/^(l|lt|ltr|litre|litres|liter|liters)$/.test(cleaned)) return 'litre';
  if (/^(ml|mls|millilitre|milliliter)$/.test(cleaned)) return 'ml';
  if (/^(pc|pcs|piece|pieces|each|unit|units|item|items)$/.test(cleaned)) return 'each';
  if (/^(night|nights|per night)$/.test(cleaned)) return 'night';
  if (/^(day|days)$/.test(cleaned)) return 'day';
  if (/^(month|months|mo)$/.test(cleaned)) return 'month';
  if (/^(sheet|sheets)$/.test(cleaned)) return 'sheet';
  if (/^(m|meter|meters|metre|metres)$/.test(cleaned)) return 'metre';
  if (/^(pair|pairs)$/.test(cleaned)) return 'pair';
  if (/^(box|boxes|carton|cartons|ctn)$/.test(cleaned)) return 'carton';
  if (/^(crate|crates)$/.test(cleaned)) return 'crate';
  if (/^(hour|hours|hr|hrs)$/.test(cleaned)) return 'hour';
  if (/^(session|sessions|visit|visits)$/.test(cleaned)) return 'session';
  return cleaned;
}

function extractTokens(name: string): { core: string[]; sizes: string[] } {
  const words = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9x]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !NOISE_WORDS.has(w));

  const sizes: string[] = [];
  const core: string[] = [];
  for (const w of words) {
    if (/\d/.test(w)) {
      sizes.push(w);
    } else {
      core.push(w);
    }
  }
  return { core: Array.from(new Set(core)), sizes: Array.from(new Set(sizes)) };
}

function productsMatch(a: { core: string[]; sizes: string[] }, b: { core: string[]; sizes: string[] }): boolean {
  if (a.sizes.length > 0 && b.sizes.length > 0) {
    const bSizeSet = new Set(b.sizes);
    const sizeMatch = a.sizes.some((s) => bSizeSet.has(s));
    if (!sizeMatch) return false;
  }
  if (a.core.length === 0 || b.core.length === 0) return false;
  const bSet = new Set(b.core);
  const shared = a.core.filter((t) => bSet.has(t));
  if (shared.length === 0) return false;
  const minLen = Math.min(a.core.length, b.core.length);
  return shared.length / minLen >= 0.5 || shared.length >= 2;
}

function computeMedian(sortedNums: number[]): number {
  const n = sortedNums.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sortedNums[mid] : (sortedNums[mid - 1] + sortedNums[mid]) / 2;
}

export function computeFairPriceMap(items: MarketplaceProductItem[]): Record<string, FairPriceBadge> {
  const out: Record<string, FairPriceBadge> = {};
  if (!Array.isArray(items) || items.length < MIN_COMPARABLES) return out;

  const prepared = items
    .filter((it) => it && Number(it.priceKES) > 0 && it.nicheSlug && it.locationSlug)
    .map((it) => ({
      item: it,
      key: `${it.shopKey}::${it.id}`,
      bucket: `${it.nicheSlug}::${it.locationSlug}::${normalizeFairPriceUnit(it.priceUnit)}`,
      tokens: extractTokens(it.name)
    }));

  const byBucket = new Map<string, typeof prepared>();
  for (const entry of prepared) {
    if (!byBucket.has(entry.bucket)) byBucket.set(entry.bucket, []);
    byBucket.get(entry.bucket)!.push(entry);
  }

  for (const group of byBucket.values()) {
    if (group.length < MIN_COMPARABLES) continue;
    for (const target of group) {
      const matched = group.filter((cand) => productsMatch(target.tokens, cand.tokens));
      if (matched.length < MIN_COMPARABLES) continue;

      const distinctShops = new Set(matched.map((m) => m.item.shopKey));
      if (distinctShops.size < MIN_SHOPS) continue;

      const prices = matched.map((m) => Number(m.item.priceKES)).sort((a, b) => a - b);
      const median = computeMedian(prices);
      if (!Number.isFinite(median) || median <= 0) continue;

      const p = Number(target.item.priceKES);
      let tier: FairPriceBadge['tier'] = 'within';
      let label = 'Within local range';
      if (p < median * 0.88) {
        tier = 'below';
        label = 'Below typical local price';
      } else if (p > median * 1.15) {
        tier = 'premium';
        label = 'Premium option';
      }

      out[target.key] = {
        tier,
        label,
        hint: `Based on ${matched.length} similar items in ${target.item.locationDisplay}`,
        comparableCount: matched.length,
        medianKES: Math.round(median)
      };
    }
  }

  return out;
}