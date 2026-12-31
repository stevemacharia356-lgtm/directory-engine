export interface ItemIconTile {
  key: string;
  bg: string;
  border: string;
  color: string;
  svg: string;
}

const PALETTES = {
  slateBlue: { bg: '#eff6ff', border: '#bfdbfe', color: '#1d4ed8' },
  emerald: { bg: '#ecfdf5', border: '#a7f3d0', color: '#047857' },
  amber: { bg: '#fffbeb', border: '#fde68a', color: '#b45309' },
  indigo: { bg: '#eef2ff', border: '#c7d2fe', color: '#4338ca' },
  rose: { bg: '#fff1f2', border: '#fecdd3', color: '#be123c' },
  cyan: { bg: '#ecfeff', border: '#a5f3fc', color: '#0e7490' },
  charcoal: { bg: '#f1f5f9', border: '#cbd5e1', color: '#334155' },
  orange: { bg: '#fff7ed', border: '#fed7aa', color: '#c2410c' }
} as const;

const SVGS: Record<string, string> = {
  hardware_blocks:
    '<rect x="3" y="13" width="8" height="7" rx="1"></rect><rect x="13" y="13" width="8" height="7" rx="1"></rect><rect x="8" y="4" width="8" height="7" rx="1"></rect>',
  hardware_roof:
    '<path d="M3 10l9-6 9 6"></path><path d="M5 14l7-4.5L19 14"></path><path d="M5 18l7-4.5L19 18"></path>',
  paint:
    '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>',
  plumbing:
    '<path d="M6 3v12"></path><path d="M6 9h10a2 2 0 0 1 2 2v2"></path><circle cx="18" cy="18" r="2"></circle>',
  furniture:
    '<path d="M4 12V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5"></path><path d="M2 12h20v4H2z"></path><path d="M5 16v3"></path><path d="M19 16v3"></path>',
  phone:
    '<rect x="7" y="2" width="10" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line>',
  tech:
    '<rect x="3" y="4" width="18" height="12" rx="2" ry="2"></rect><line x1="2" y1="20" x2="22" y2="20"></line>',
  solar:
    '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>',
  stay_bed:
    '<path d="M3 7v11"></path><path d="M21 18V11a2 2 0 0 0-2-2H8v9"></path><path d="M3 14h18"></path><circle cx="6.5" cy="10.5" r="1.5"></circle>',
  cake:
    '<path d="M4 15h16v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-5z"></path><path d="M6 15v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"></path><line x1="12" y1="6" x2="12" y2="10"></line><circle cx="12" cy="4" r="1"></circle>',
  food:
    '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path>',
  car:
    '<path d="M5 17h14v-5l-2-5H7L5 12v5z"></path><circle cx="7.5" cy="17.5" r="1.5"></circle><circle cx="16.5" cy="17.5" r="1.5"></circle>',
  salon:
    '<circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><line x1="20" y1="4" x2="8.12" y2="15.88"></line><line x1="14.47" y1="14.48" x2="20" y2="20"></line><line x1="8.12" y1="8.12" x2="12" y2="12"></line>',
  apparel:
    '<path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"></path>',
  health_agro:
    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M12 8v8"></path><path d="M8 12h8"></path>',
  print_book:
    '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>',
  bag:
    '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path>'
};

const KEYWORD_RULES: Array<{ re: RegExp; key: keyof typeof SVGS; palette: keyof typeof PALETTES }> = [
  { re: /\b(cement|saruji|simiti|ballast|kokoto|sand|mchanga|bricks?|blocks?|concrete|mortar|mawe)\b/i, key: 'hardware_blocks', palette: 'charcoal' },
  { re: /\b(mabati|iron\s*sheets?|roofing|gutter|nails?|misumari|wire|mesh|steel|chuma|rebar|angle\s*line|hollow\s*section)\b/i, key: 'hardware_roof', palette: 'slateBlue' },
  { re: /\b(paint|rangi|varnish|primer|emulsion|gloss|thinner|brush|roller)\b/i, key: 'paint', palette: 'amber' },
  { re: /\b(pipe|pipes?|plumbing|tap|faucet|tank|tanki|pump|pvc|valve|sink|toilet)\b/i, key: 'plumbing', palette: 'cyan' },
  { re: /\b(timber|mbao|wood|plywood|door|mlango|window|dirisha|chair|table|sofa|couch|cabinet|wardrobe|mattress|godoro)\b/i, key: 'furniture', palette: 'amber' },
  { re: /\b(phone|simu|iphone|samsung|tecno|infinix|redmi|xiaomi|oppo|charger|earphones?|power\s*bank|smartwatch)\b/i, key: 'phone', palette: 'slateBlue' },
  { re: /\b(laptop|computer|pc|macbook|printer|router|wifi|wi-fi|tv|monitor|fridge|cooker|microwave|blender|electronics)\b/i, key: 'tech', palette: 'indigo' },
  { re: /\b(solar|battery|inverter|panel|bulb|cable|socket|switch|generator|borehole)\b/i, key: 'solar', palette: 'amber' },
  { re: /\b(room|chumba|suite|bed|bedsitter|studio|1br|2br|3br|apartment|house|nyumba|villa|cottage|tent|night|stay|lodge|guesthouse|hotel)\b/i, key: 'stay_bed', palette: 'indigo' },
  { re: /\b(cake|keki|bread|mkate|pastry|pastries|muffin|cupcake|donut|mandazi|samosa|chapati|bakery)\b/i, key: 'cake', palette: 'rose' },
  { re: /\b(nyama|choma|pilau|biryani|ugali|chicken|kuku|fish|samaki|tea|chai|coffee|kahawa|juice|soda|water|maji|meal|lunch|dinner|breakfast|plate|mbuzi)\b/i, key: 'food', palette: 'orange' },
  { re: /\b(car|cars|suv|sedan|4wd|toyota|nissan|subaru|mazda|honda|mitsubishi|isuzu|lorry|pickup|motorbike|boda|nduthi|tyre|tire|rim|oil|filter|brake|spark)\b/i, key: 'car', palette: 'charcoal' },
  { re: /\b(hair|nywele|braids?|braiding|locs|dreads|weave|wig|salon|kinyozi|barber|shave|fade|manicure|pedicure|nails?|facial|massage|spa|makeup)\b/i, key: 'salon', palette: 'rose' },
  { re: /\b(dress|shirt|t-shirt|trouser|jeans|suit|coat|jacket|nguo|shoe|shoes|viatu|sneaker|sandals?|heels|bag|mkoba|kitenge|deras?)\b/i, key: 'apparel', palette: 'rose' },
  { re: /\b(seeds?|mbegu|fertilizer|mbolea|pesticide|feed|dairy|vet|dawa|medicine|tablet|syrup|clinic|checkup|lab|dental|chemist|pharmacy)\b/i, key: 'health_agro', palette: 'emerald' },
  { re: /\b(school|tuition|course|class|uniform|book|kitabu|stationery|print|banner|sticker|branding|sign|signage|flyer)\b/i, key: 'print_book', palette: 'slateBlue' }
];

const NICHE_FALLBACKS: Array<{ re: RegExp; key: keyof typeof SVGS; palette: keyof typeof PALETTES }> = [
  { re: /\b(hardware|building|construction|timber|plumbing|paint)\b/i, key: 'hardware_blocks', palette: 'charcoal' },
  { re: /\b(guesthouse|hotel|apartment|lodge|resort|hostel|stay|real-estate|property)\b/i, key: 'stay_bed', palette: 'indigo' },
  { re: /\b(car|auto|motor|garage|spare|tyre)\b/i, key: 'car', palette: 'charcoal' },
  { re: /\b(salon|barber|kinyozi|beauty|spa|boutique|fashion|shoe|clothing)\b/i, key: 'salon', palette: 'rose' },
  { re: /\b(bakery|cake|catering)\b/i, key: 'cake', palette: 'rose' },
  { re: /\b(restaurant|eatery|cafe|food|hotel|butchery|grocery|supermarket|minimart)\b/i, key: 'food', palette: 'orange' },
  { re: /\b(phone|electronics|computer|solar)\b/i, key: 'phone', palette: 'slateBlue' },
  { re: /\b(health|clinic|hospital|pharmacy|chemist|agrovet|vet)\b/i, key: 'health_agro', palette: 'emerald' },
  { re: /\b(school|printing|signage|branding|bookshop)\b/i, key: 'print_book', palette: 'slateBlue' }
];

export function getItemIconTile(itemName: string, category?: string, nicheSlug?: string): ItemIconTile {
  const haystack = `${String(itemName || '')} ${String(category || '')}`;
  for (const rule of KEYWORD_RULES) {
    if (rule.re.test(haystack)) {
      const p = PALETTES[rule.palette];
      return { key: rule.key, bg: p.bg, border: p.border, color: p.color, svg: SVGS[rule.key] };
    }
  }
  const nicheText = String(nicheSlug || '').replace(/-/g, ' ');
  for (const rule of NICHE_FALLBACKS) {
    if (rule.re.test(nicheText)) {
      const p = PALETTES[rule.palette];
      return { key: rule.key, bg: p.bg, border: p.border, color: p.color, svg: SVGS[rule.key] };
    }
  }
  const p = PALETTES.orange;
  return { key: 'bag', bg: p.bg, border: p.border, color: p.color, svg: SVGS.bag };
}

export function isVisualFirstNiche(nicheSlug?: string, viewMode?: string, archetype?: string): boolean {
  if (viewMode === 'visual_grid' || archetype === 'visual_high_ticket') return true;
  if (viewMode === 'price_list' || archetype === 'commodity_hardware') return false;
  const slug = String(nicheSlug || '').replace(/-/g, ' ').toLowerCase();
  return /\b(car|cars|dealer|motors|automotive|real estate|property|apartment|guesthouse|hotel|villa|lodge|resort|stay|fashion|boutique|clothing|shoes|cake|bakery|furniture)\b/i.test(slug);
}