# Knowledge Base — KEDIRECTORY ENGINE V3.5 (PHASE 4 COMPLETE: CUSTOMER REVIEWS, GENUINE AGGREGATE RATING & FAIR-PRICE INDICATOR)

PROJECT OVERVIEW
Astro static site engine (SSG) for Kenya Accommodation & Business Directory + Zero-Commission Local Marketplace. Reads published data from Firestore via Firebase Admin SDK at build time, generating fast static pages for unlimited business niches per location, legacy standalone business pages, self-created `niche_location` standalone business pages, the `/marketplace/` product & service hub, and auto-generated `/marketplace/{town}/` hubs (when a town reaches 4+ active items). Zero hardcoded content. Live at `https://kedirectory.co.ke`. Deployed via GitHub Actions to Firebase Hosting.

STACK
Astro SSG + TypeScript + PWA (`public/manifest.webmanifest`, `public/sw.js`, `public/pwa.js`, `public/icons/`) + Firebase Admin SDK (build-time) + Firebase Client SDK (ChatWidget only) + Cloud Functions HTTP/Callable endpoints + Firebase Hosting + GitHub Actions + Cloudflare (DNS & Email Routing)

LIVE DOMAIN & ECOSYSTEM URLS
- Public Site: `kedirectory.co.ke`
- Admin Dashboard: `admin-dashboard-dc821.web.app`
- Owner Dashboard: `owners.kedirectory.co.ke`
- Employee Portal: `employee.kedirectory.co.ke`
- Search Verification: Google Search Console (verified), Bing Webmaster Tools (verified)

URL STRUCTURE (NEVER CHANGES)
- Directory pages: `kedirectory.co.ke/{directory}/`
- Individual listing pages: `kedirectory.co.ke/{directory}/{slug}/` (owner Marketplace share link: `/{directory}/{slug}/#shop` and per-item deep link `?item={itemId}#shop` — canonical remains `/{directory}/{slug}/`)
- Self-created standalone pages (`businesses` with `routeType: 'niche_location'`): `kedirectory.co.ke/{nicheSlug}-{locationSlug}/{businessSlug}/` (no empty directory page is created unless Admin approves into or creates that directory)
- Legacy Business pages (`businesses` without `routeType: 'niche_location'`): `kedirectory.co.ke/business/{business-slug}/`
- Marketplace Hub: `kedirectory.co.ke/marketplace/`
- Auto-Generated Town Marketplace Hubs (`>= 4` active items): `kedirectory.co.ke/marketplace/{townSlug}/`
- Homepage: `kedirectory.co.ke/`
- About: `kedirectory.co.ke/about/`
- Privacy: `kedirectory.co.ke/privacy/`

PROGRESSIVE WEB APP (PWA), SMART OFFLINE SHELL & BUYER TRUST (PHASE 0B — V3.2)
- **Branded PNG Icon Set (`public/icons/`):** Generated via `sharp` — blue `#0066cc` KE badge + orange `#ea580c` shopping dot with white ring: `icon-192.png` (192×192), `icon-512.png` (512×512), `icon-maskable-512.png` (512×512 full-bleed safe zone), `apple-touch-icon.png` (180×180 opaque iOS icon).
- **Manifest (`public/manifest.webmanifest`):** `id: '/kedirectory-app'`, `name: 'Kedirectory — Kenya Business Directory & Marketplace'`, `short_name: 'Kedirectory'`, `start_url: '/'`, `scope: '/'`, `display: 'standalone'`, `orientation: 'portrait-primary'`, `theme_color: '#0066cc'`, `background_color: '#f8fafc'`, referencing `any` + `maskable` icons.
- **Network-First Service Worker (`public/sw.js`, cache `'ke-public-shell-v1'`):** Pre-caches `/`, `/marketplace/`, `/about/`, `/privacy/`, `/pwa.js`, `/manifest.webmanifest`, and `/icons/*.png`. Uses Stale-While-Revalidate for static reference pages (`/about/`, `/privacy/`), `/icons/`, and `/manifest.webmanifest`; uses Network-First with cached-page → `/marketplace/` or `/` → inline offline fallback HTML (never Chrome's dinosaur) for HTML navigations and same-origin CSS/JS. Explicitly bypasses `/sw.js`, `/__/`, `/api/`, POST requests, and all cross-origin Firebase/Cloud Functions/Firestore calls.
- **Public PWA Manager (`public/pwa.js`):**
  - Registers `/sw.js` across every page (loaded via `<script src="/pwa.js" defer></script>` in `BaseLayout.astro`).
  - Displays calm amber top offline banner (`"You are offline — showing saved info. Turn on mobile data or Wi-Fi to load latest updates or send orders."`), pauses live submit/order/booking/Ask AI buttons (`data-ke-offline-paused="1"`), and restores them seamlessly on reconnect with green toast + `ke-back-online` event.
  - Renders visible, non-intrusive, dismissible slim install bar right below `<header>` (`"📲 Install Kedirectory App (< 1 MB)"`, 7-day dismiss `ke_pub_install_dismissed_at`, automatically hidden when running `standalone` or installed; 1-tap `beforeinstallprompt` on Android/Chrome, 2-step guide on iOS Safari, or Chrome menu fallback).
  - **Post-Order / Post-Booking Trust Prompt & iPhone Order Recovery (`window.__kePwa`):** Listens for `kedirectory-bookings-updated` (dispatched by both `BookingModal.astro` and `MarketplaceHub.astro`) and reads latest `bookingRef` from `localStorage.kedirectory_my_bookings_v1` to inject `"📲 Save App to Track Your Order (< 1 MB)"` (1-tap Android install + automatic 2-step iPhone Safari guide: `Tap Share (↑) → Add to Home Screen` + **`Copy Ref & Recovery Link`** with `?ke_ref=BK-...` so iOS Safari's isolated Home Screen storage never loses orders) inside the visible modal/drawer (or floating dismissible card fallback). Also injects the prompt inside `My Orders & Bookings` drawer via throttled `MutationObserver` and displays a calm recovery banner when opened via `?ke_ref=BK-...`.
- **Layout & Hosting Updates:** `src/layouts/BaseLayout.astro` wired with `theme-color`, `apple-mobile-web-app-*`, `manifest.webmanifest`, `icon-192.png`, `apple-touch-icon.png`, and `<script src="/pwa.js" defer></script>` (covering `index.astro`, `/marketplace/`, directories, listings, standalone pages, `/about/`, `/privacy/`). `firebase.json` places explicit `/sw.js` and `/pwa.js` `Cache-Control: no-cache, no-store, must-revalidate` and `/manifest.webmanifest` `Content-Type: application/manifest+json` (`max-age=3600`) overrides **after** the `**/*.@(js|css)` 1-year `immutable` rule.

AI LAYOUT ENGINE (V1.8) — THE CORE
The Engine is 100% driven by AI-generated layouts stored in Firestore (`nicheFields/{nicheSlug}`).
- Dynamic Directory Cards: Cards rendered from `directoryCard` array (sorted by `directoryPosition`, top 3 quick facts per card).
- Dynamic Listing Pages: `[slug].astro` loops through `listingPage` array (`hero`, `primary_actions`, `photos`, `decision_facts`, `details_table`, `location`, `deep_content`). This applies identically to directory listings AND self-created standalone `niche_location` pages.
- Unknown Means No: Empty/null/false/0 fields hide that section.
- Fallback: `defaultLayout` if AI layout is missing.

PHASE 4 CUSTOMER REVIEWS, GENUINE AGGREGATE RATING & LOCAL FAIR-PRICE INDICATOR (V3.5)
- **Milestone 4A — Customer Reviews & Genuine `AggregateRating` JSON-LD (`src/components/CustomerReviews.astro`, `src/lib/firestore.ts`, `src/lib/schema.ts`, `[directory]/[slug].astro`, `business/[business].astro`):**
  - `getApprovedReviewsMap()` & `getApprovedReviewsForParent(parentKey)` in `src/lib/firestore.ts` query **only `status === "approved"`** reviews once per SSG build (zero N+1 reads, stripped of all phone numbers/IPs/hashes) and propagate `reviewSummary` across listings and `businesses`.
  - `CustomerReviews.astro` renders approved reviews with gold stars + green `✓ Verified Buyer` badges, auto-prefills `bookingRef` from `?ke_ref=` / `localStorage.kedirectory_my_bookings_v1`, and offers a 2-tab `Write a Review` form (`Verified Order / Booking` instant-publish vs `Walk-In Customer` phone-checked Admin queue) calling `submitReview` directly via `fetch`.
  - `buildAggregateRatingBlock()` in `src/lib/schema.ts` emits `AggregateRating` JSON-LD **strictly** when `!gated` and genuine approved `count >= 1` (`1 <= avgRating <= 5`) on `[directory]/[slug].astro` and `business/[business].astro`.
- **Milestone 4C — Local Fair-Price Indicator Badge (`src/lib/fair-price.ts`, `MarketplaceHub.astro`, `src/pages/marketplace/item/[slug].astro`):**
  - Deterministic `computeFairPriceMap(items)` normalizes `priceUnit`, matches core product & size/spec tokens within `(nicheSlug, townSlug, normalizedUnit)`, and stays **strictly hidden** until **8+ unit- & product-matched local comparables across 2+ shops** exist.
  - Uses calm neutral Kenyan wording only (`Below typical local price`, `Within local range`, `Premium option` with `"Based on X similar items in [Town]"`) inside the Quick-Order Decision Drawer and Item SEO pages.

PHASE 2 VERTICAL MARKETPLACES, MOBILE UX, ITEM SEO & NICHE EXPERT AI (V3.4)
- **Clean Subfolder URLs & Consistent 4+ Auto-Generation Rules (No Subdomain, No Wildcard Redirects):**
  - `/marketplace/` (`src/pages/marketplace/index.astro`): Visual Niche Lobby grouping active `nicheHubs` (`>= 4` items nationwide) into blueprint-themed tiles, grouping tiny `< 4`-item niches under `"More Local Shops"` filter pills, Buyer Town Switcher (`kedirectory_buyer_town_v1` / `kedirectory_buyer_town_slug_v1`) prioritizing saved town first, Featured Real-Photo Picks strip, and `"Newest Local Additions"` crawl strip.
  - `/marketplace/{nicheSlug}/` (`src/pages/marketplace/[niche]/index.astro`): Dedicated Vertical Niche Hub auto-built at `>= 4` active items nationwide (guarded by `isReservedRouteSlug()`), styled with `nicheFields/{nicheSlug}.marketplaceBlueprint` theme CSS variables, linking sub-town hubs and optional collapsible `practicalGuide`.
  - `/marketplace/{nicheSlug}/{townSlug}/` (`src/pages/marketplace/[niche]/[town].astro`): Dedicated Niche + Town Hub auto-built at `>= 4` active items.
  - `/marketplace/town/{townSlug}/` (`src/pages/marketplace/town/[town].astro`): Mixed Town Hub (keeps `>= 4` rule; old `src/pages/marketplace/[town].astro` deleted; **67 explicit single-hop per-town 301 regex redirects** in `firebase.json`, zero wildcards, `67/850` budget).
  - `src/pages/index.astro` & `src/pages/[directory]/index.astro` updated with Niche Hub, Niche + Town Hub, and `/marketplace/town/{townSlug}/` links (homepage #1 `<title>` & `<h1>` untouched).
- **Mobile Card Density, Auto Price-List View & Clean HTML/SVG Icon Tiles (`src/lib/item-icons.ts`, `BookingShowcase.astro`, `MarketplaceHub.astro`):**
  - Shared `getItemIconTile()` with 8-shade palette + strict word-boundary `\b` Kenyan keyword SVG icon matcher + niche fallback (`isVisualFirstNiche()`), zero raster placeholders and zero shop cover-photo fallback.
  - Single-shop `#shop` mobile 2-col cards show strictly **3 fields** (Photo/Icon Tile + 2-line Title + Bold KES Price/unit); multi-shop `/marketplace/` hubs show 2-col mobile (3–4 desktop) + 1 quiet 4th line (`📍 Town` + 1 micro-anchor).
  - Sleek 1-column **Price-List view** (`⊞ Grid` | `☰ Price List` toggle; 6–8 rows/screen at 360px) auto-defaults when `blueprint.viewMode === "price_list"`, commodity archetype, or `< 30%` real-photo items on non-visual niches. Visual niches separate real-photo items (Grid) from photo-less items (`More Priced Options` text Price List).
  - `6.5rem` (`104px`) `.mkt-grid-section` bottom clearance; horizontal single-row pills on mobile; **360px Bottom Collision Guard** docking `#mktCompareTray` (`48px`) at `bottom: 72px` on `<= 640px` above `My Orders` & `Shop AI`.
  - Quick-Order Drawer displays `"📷 Ask seller for photo on WhatsApp"` when an item has no photo.
- **5-Stage Human-Brain Shopping Flow & Buyer Features (`MarketplaceHub.astro`):**
  - **Side-by-Side Compare** (up to 3 same-niche items, amber difference highlight, green `Best Price` badge, blueprint `compareConfig.compareFields`).
  - **Safe Arithmetic Estimators** (`nights_stay`, `bulk_qty` w/ bulk-tier pricing, `price_per_unit`, and neutral illustrative `car_deposit_guide` w/ clear non-loan disclaimer).
  - `Price Dropped!` badge + strikethrough `originalPriceKES`, Bulk-Tier pricing display + auto-calculation in `renderCart()`, opt-in **Make an Offer / Bulk Quote** (`>= 50%` floor), Kenyan anti-scam **Buyer Safety Checklist**, and **60+ day stale-price notice** (`priceConfirmedAt`).
- **Pre-Paint Zero-Flicker `#shop` Switch, Quality-Gated Item SEO Pages & Zero-404 Sold Lifecycle:**
  - `BaseLayout.astro`: adds `enableShopSwitch` pre-paint `<head>` script toggling `html.ke-shop-view` before paint + `noindex` meta support + optional `ogTitle`/`ogDescription` overrides (enriched WhatsApp previews on shop-enabled `[directory]/[slug].astro` & `business/[business].astro` pages with `#keShopSwitchBar` `"← View Full Business Profile"` button).
  - `src/pages/marketplace/item/[slug].astro`: quality-gated Item SEO pages (`/marketplace/item/{slug}-{shortId}/`) built ONLY when `seoEligible === true` (`getItemSeoData()`), separating Short Summary (Drawer) vs Full Description (Item Page), Specs table, `generateItemSeoSchema()` (`Product`/`Service` + `Offer` + `BreadcrumbList`), `BookingModal` pre-selected item, and Similar Items strip.
  - **Zero-404 Sold Lifecycle + `src/pages/410.astro`:** Restockable stays `200 OK`; permanent Sold → Stage 1 (Day 0–30: `200 OK` + `SOLD` badge + `"See Similar in [Town]"` + `noindex, follow` + dropped from sitemap) → Stage 2 (Day 30+: stop rebuild + single-hop `301` redirect merged into `firebase.json` capped `<= 850` rules + branded `410.astro` fallback).
  - **Live Stock & Price Check:** Quick-Order Drawer fetches public `marketplaceItems/{itemDocId}` via Firestore REST on open to flag just-sold/out-of-stock/updated KES prices immediately.
- **Google Fast Discovery Upgrade (`scripts/postbuild-seo.mjs`, `public/robots.txt`, `package.json`, `.github/workflows/deploy.yml`):**
  - `writeSeoBuildManifest()` writes `.astro/ke-seo-manifest.json` during build; `scripts/postbuild-seo.mjs` (chained into `postbuild`) generates split XML sitemaps (`sitemap-hubs.xml`, `sitemap-businesses.xml`, `sitemap-items.xml`, `sitemap-index.xml`, `sitemap.xml`) with real `<lastmod>` excluding Stage 1/2 Sold items, plus `rss-latest.xml`, and merges Stage-2 Sold 301s safely (`<= 850` total).
  - `public/robots.txt` added pointing to `sitemap-index.xml` and `sitemap.xml`.
  - `.github/workflows/deploy.yml` updates IndexNow to read `sitemap-(hubs|businesses|items).xml` and adds non-fatal **Google Search Console Sitemaps API** notify step.
- **Dedicated Niche Expert AI & Item-Level AI (`ChatWidget.astro`):** Forwards `nicheSlug`, `nicheDisplay`, and `itemContext` in `marketplace` mode with tailored subtitles, greetings, suggestion chips, and isolated per-niche/per-item `localStorage` thread keys.

PHASE 1 SCALABLE CATALOG DUAL-READ & RESERVED-SLUG PROTECTION (V3.3)
- **True Dual-Read (`marketplaceItems` → Fallback `bookingItems`):** `src/lib/firestore.ts` adds `getAllMarketplaceItemsByParentMap()` (build-time cached, querying active docs from scalable top-level `marketplaceItems/{itemId}` grouped by `parentKey`). Used automatically inside `getMarketplaceData()`, `getDirectoryData()`, `getBusinessData()`, and `getNicheLocationPages()` — seamlessly falling back to legacy embedded `bookingItems` when a shop has not yet migrated.
- **Reserved-Slug Blocklist (`RESERVED_ROUTE_SLUGS` & `isReservedRouteSlug()`):** Blocks `town`, `item`, `shop`, `search`, `marketplace`, `business`, `about`, `privacy`, `api`, `admin`, `assets`, `icons`, `sw`, `manifest`, `sitemap`, `rss`, and `robots` in `getAllDirectorySlugs()`, `getNicheLocationPages()`, `src/pages/[directory]/index.astro` `getStaticPaths()`, and `src/pages/[directory]/[slug].astro` `getStaticPaths()` so vertical Marketplace hubs never collide with directory or business routes.
- **Unlimited Niche Blueprint Support:** `getNicheFieldDefs()` now also returns `marketplaceBlueprint` (contrast-checked `blueprintVersion: 1`) from `nicheFields/{nicheSlug}`, ready for Phase 2 vertical hubs.

UNIFIED NICHE LOADING, COMMERCE MODE & MARKETPLACE DATA (V2.3 / V2.9 / V2.9.5 / V3.0 / V3.1 / V3.3)
`src/lib/firestore.ts` loads `fields`, `layout`, `commerceMode`, `commerceLabels`, `bookingFormFields`, AND `bookingCatalogTemplate.sectionTitle` (`bookingCatalogTitle`) from `nicheFields/{nicheSlug}` for EVERY niche (cached build-wide via `getAllNicheFieldsMap()`).
`nicheSlug` is the authoritative key — used intact, never split on `-` and never stripped of hyphens.
- **`inferCommerceMode()` / `getCommerceLabels()`:** Resolves `'order' | 'booking' | 'both'` and matching labels (`Order Now` / `Book Now` / `Order / Book Now`).
- **`isEntityGated()`:** Central build-time Standing Gate check matching backend `isListingLocked()`.
- **`getMarketplaceData()` (build-time cached):** Collects active `bookingItems` (`available !== false`) from all published, verified, `bookingsEnabled === true`, non-gated (`!isEntityGated`) directory listings and standalone `businesses` (`ownerUid` required on legacy/standalone). Never falls back to shop cover photo (`primaryPhoto` is `''` when item has no own photo). Sorts items with real product photos (`hasOwnPhoto: true`) first, then newest `updatedAt` (`bookingCatalogUpdatedAt`), then alphabetical. Builds `shopsByKey` for the Quick-Order Drawer and automatically generates `townHubs` for every town with **`>= 4` active items**.
Build-time caches (`cachedDirectoriesSummary`, `cachedPublishedBusinesses`, `cachedNicheFieldsMap`, `cachedPublishedDirectoriesFull`, `cachedMarketplaceData`) prevent duplicate Firestore reads.

LAYOUT SECTION CONTRACT & UX HIERARCHY (V2.7 / V2.9.4 / V2.9.5 / V2.9.9 / V3.0 / V3.1)
`[slug].astro` renders: `hero`, `primary_actions`, (`TableOfContents` + `BookingShowcase`), `photos`, `decision_facts`, `details_table`, `location`, `deep_content`.
- **Hero & Primary Actions First:** Hero sits at top, followed immediately by Primary Actions (Call, WhatsApp, commerce-aware `Order Now` / `Order / Book Now` / `Book Now`, Website, Social Media buttons) and **1-tap Quick-Jump Anchor Pills** (`🛍️ Shop & Prices (X)` → `#shop`, `📍 Map & Directions` → `#location`, `💬 FAQs & Review` → `#deep_content`), keeping 100% of Shop + Profile content naturally visible on one canonical page.
- **On This Page (`TableOfContents`):** Positioned immediately below primary actions (`#shop` label adapts to `Shop & Prices` vs `Prices & Booking`).
- **Visual Shop / Booking Showcase (`BookingShowcase.astro`, V3.1):** Carries both `#booking_showcase` and `#shop` anchors (`scroll-margin-top: 90px`), `commerceMode` labels, `"Prices updated [Month Year]"` freshness badge, 2-column mobile grid, clean SVG `.bks-no-photo-tile` placeholder when item has no own photo (never repeating shop cover photo `fallbackCoverImage`), `cleanLabel()` stripping stray trailing `.` periods on headings/categories, 2-line mobile title clamp, single horizontally scrollable `.bks-cats` category pill row, 6-item progressive disclosure (`"Show all X items"` toggle keeping 100% in DOM for Google SEO), `?item={itemId}` highlight & auto-scroll, 1-tap `Copy Till / Paybill / M-Pesa` buttons, anti-scam 0%-fee reminder, and pre-filled item WhatsApp fallback (`Hi [Shop], I saw [Item]...`).
- **Quick Facts & Details (V2.9.9 Progressive Disclosure):** `decision_facts` shows first 8 highlights + toggle; `details_table` shows `Operating Hours` + first 5 rows + toggle (100% in DOM for SEO).
- **Written Directions (`WrittenDirections.astro`, V2.9.4):** 3-line clamp + smooth chevron toggle (full text in DOM).
- **Photo Gallery:** Accordion categories (first open) with compact thumbnails and full-size lightbox (`galleryPhotos`).
- **Listing FAQs & Full Review Blog Accordion (V2.9.9):** Clean `.ke-blog-accordion` matching `TableOfContents`, `ListingFaqs`, and `InternalLinks`.

ZERO-COMMISSION LOCAL MARKETPLACE HUB & AUTO TOWN HUBS (V3.0 / V3.1 — PHASE 6B + PHASE 0A)
- **Header 2-Tab Navigation (`Header.astro` & `index.astro`):** Compact pill switcher (`Businesses` `/` | `Marketplace` `/marketplace/`) across every page, plus safe JSON-LD escaping (`<` → `\u003c`).
- **`src/pages/marketplace/index.astro` & `src/pages/marketplace/[town].astro`:** Render `MarketplaceHub.astro` using `getMarketplaceData()` and `generateMarketplaceSchema()` (`CollectionPage` + `ItemList` + `Product`/`Service` + `Offer` + `BreadcrumbList`). Town pages (`/marketplace/{townSlug}/`) auto-generate whenever a town reaches **4+ active items**.
- **`src/components/MarketplaceHub.astro` (2-Stage Cognitive UX, V3.1):**
  - **Stage 1 — Browse Grid:** Mobile 2-column visual grid (desktop 3-col), strictly 4 fields per card (Photo w/ `📷 X` multi-photo indicator or crisp SVG `.mkt-card-placeholder` when no item photo exists, Item Name, Bold KES Price, Town), Shopkeeper AI search bar + starter chips, crawlable Town Hub pills (single-row horizontally scrollable on mobile), Search/Town/Category filters, `All` / `Buy Products` / `Book Services` single-row scrollable pills, `5.5rem` `.mkt-grid-section` bottom clearance above floating pills, and 24-item pagination keeping 100% of crawlable `<a href="...?item=...#shop">` cards in DOM.
  - **Stage 2 — Quick-Order Decision Drawer (`#mktDrawerOverlay`):** Interactive 1–3 photo gallery switcher (strictly item's own photos — hides gallery cleanly if item has no photo, never repeating `shop.thumbnail`), full item description, freshness date, shop hours, verified & payment trust badges, 1-tap `Copy Till / Paybill / M-Pesa` + anti-scam 0%-fee note, shop rules, `"More from this shop"` quick-switch chips, 3 buyer actions (`Order / Book Now`, pre-filled `💬 Ask Shop on WhatsApp`, `📍 See Full Shop Profile, Map & Reviews →`), inline checkout submitting to untouched `submitBooking` (HMAC math check, honeypot, dynamic `bookingFormFields`, optional collapsed email, rules checkbox), saves to `kedirectory_my_bookings_v1` for 30 days, sets dynamic `data-an-*` shop attribution & dispatches `kedirectory-bookings-updated` with `{ detail: { target } }` (triggering `public/pwa.js` post-order install + iPhone recovery prompt). Exposes `window.openMarketplaceItemByUrl()` so AI chat links open the drawer in-place.

SINGLE-LISTING DIRECTORY SEO & MARKETPLACE CARDS (V2.9.7 / V3.0)
`src/pages/[directory]/index.astro` adapts dynamically to `listings.length` (`1 featured listing` vs `Compare All X Options`), locks `canonicalURL` to `https://kedirectory.co.ke/{dir}/`, adds a town Marketplace hub pill when `townHub` exists, passes `{ gated, canonicalUrl, locationDisplay }` to listing schemas, and displays `From KES X · Y items` pills + `🛍️ Shop & Order` / `Prices & Book` (`#shop`) buttons on active catalog cards.

HOMEPAGE UX & #1 RANKING PROTECTION (V2.7 / V2.9.5 / V2.9.9 / V3.0)
`src/pages/index.astro`:
- Preserves exact #1 Google `<title>` (`Kedirectory | Kenya Accommodation & Business Directory`) and `<h1>`, naturally adding `"local marketplace prices"` in meta description and hero subtitle.
- Compact header with `Businesses` | `Marketplace` 2-tab switch + `Owner Portal ↗`.
- Fast, lightweight **`.ke-mkt-banner`** callout linking directly to `/marketplace/` and active `townHubs` (zero heavy product grid bloat on `/`).
- Location Selector (`#locationResultsBox`), Featured Local Businesses town + keyword filter (`#featuredResultsBox` hidden until searched/filtered, 12-per-page), and hidden SEO internal linking mesh covering `/marketplace/`, all `townHubs`, all directories, and all standalone businesses.

3-WAY INTERNAL LINKING ARCHITECTURE (V2.9.5 / V3.0)
- Top-Down (`index.astro`), Bottom-Up (safe `hasParentDirectory` breadcrumbs), and Sideways (`InternalLinks.astro` + `getCrossLinks()`).

PRIMARY ACTIONS, BOOKING MODAL & 30-DAY TRACKER (V2.6 / V2.9 / V3.0 / V3.2)
- **`BookingModal.astro`:** Adapts labels to `commerceMode`, hides `Email (optional)` behind `"+ Add email (optional)"` in `order`/`both` mode for faster mobile checkout, keeps 100% of HMAC math security challenge, honeypot, min 2s fill time, IP rate limit, Kenya phone validation, optional direct payment choices, rules checkbox, and 30-day save (triggering `public/pwa.js` post-order install + iPhone recovery prompt via `kedirectory-bookings-updated`).
- **`MyBookingsDrawer.astro`:** Floating bottom-left **`📋 My Orders & Bookings`** pill (hidden when empty), 30-day live status tracker via `checkBookingStatus`, 1-tap `Copy` M-Pesa details, Call, WhatsApp follow-up, and `View Shop` (receives compact `"Save App to Track Your Order (< 1 MB)"` card from `public/pwa.js` when opened).

VISITOR & LEAD ANALYTICS TRACKING (V2.9.8 / V3.0)
- `BaseLayout.astro` dispatches non-blocking `sendBeacon`/`fetch` events to `trackAnalyticsEvent` (`view`, `call`, `whatsapp`, `map`, `website`, `book_open`, `chat_open`, `chat_message`, `booking_submit`).
- Exposes `window.__keTrackAnalyticsEvent` and supports `ev.detail.target` on `kedirectory-bookings-updated` so `/marketplace/` Quick-Order Drawer actions attribute straight to the specific shop.
- `[directory]/index.astro` carries `data-an-*` listing attribution; `[data-gated]` and Helpline footer links are excluded.

AI ASSISTANT CHAT WIDGET (V2.9.3 / V2.9.5 / V2.9.7 / V3.0)
Floating chat widget (`data-nosnippet`, 3-hour `localStorage` persistence, `DOMParser` node/URL sanitizer, mobile `visualViewport` pinning & Back-button collapse) supporting 4 modes: `homepage`, `directory`, `listing` (commerce-aware quick-action bar `🛒 Order Now` / `🛒 Order / Book` / `📅 Book Now`), and **`marketplace`** (`buyerTown` + `kedirectory_buyer_town_v1` sync, quick starter chips, styled `?item=` orange action pills, and `window.openMarketplaceItemByUrl()` interception opening the Quick-Order Drawer directly inside `/marketplace/`).

SECURITY, STANDING GATE & JSON-LD SCHEMAS (V2.9.3 / V3.0)
- `sanitizeHtml()` strict allowlist, `sanitizeBotToFragment()` DOM sanitizer, `safeJson()` `<` escaping, `safeExternalUrl()`, and `firebase.json` HTTP security headers.
- Standing Gate (`isEntityGated()`) enforced at build time on `[slug].astro`, `[business].astro`, `[directory]/index.astro`, and `getMarketplaceData()`.
- JSON-LD (`src/lib/schema.ts`): `buildOfferCatalogBlock()` attaches `OfferCatalog` / `Offer` (`priceCurrency: "KES"`, omitting `0` prices & hiding `telephone` when gated) onto business schemas; `generateMarketplaceSchema()` outputs `CollectionPage` + `ItemList` + `Product`/`Service` + `Offer` + `BreadcrumbList` for `/marketplace/` and `/marketplace/{town}/`.

ALL FILES
- `public/manifest.webmanifest` — Kedirectory Public PWA manifest (`#0066cc`, `start_url: '/'`)
- `public/sw.js` — Network-First Service Worker (`ke-public-shell-v1`, offline fallback HTML, bypasses Firebase/Cloud Functions/APIs)
- `public/pwa.js` — Public PWA manager (SW registration, calm amber offline banner, button pause, slim `< 1 MB` install bar, auto post-order/booking trust prompt via `kedirectory-bookings-updated`, `My Orders & Bookings` drawer prompt, iPhone Safari 2-step guide & `?ke_ref=` Order Ref recovery banner)
- `public/icons/` — Branded PNG app icon set (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`)
- `src/lib/registry.ts` — Regex patterns per niche
- `src/lib/fair-price.ts` — Deterministic Local Fair-Price Indicator helper (strict `>= 8` unit- & product-matched local comparables across `>= 2` shops; neutral Kenyan tiers)
- `src/lib/firestore.ts` — Firebase Admin SDK, types (`CommerceMode`, `CommerceLabels`, `BookingItem`, `MarketplaceData`, `MarketplaceProductItem`, `MarketplaceShopMeta`, `MarketplaceTownSummary`), `inferCommerceMode()`, `getCommerceLabels()`, `isEntityGated()`, `getMarketplaceData()` (no cover-photo fallback on items), `getAllNicheFieldsMap()`, `getRelatedDirectories()`, `getAllPublishedBusinesses()`, `getAllPublishedDirectoriesSummary()`, `getNicheLocationPages()`, `getCrossLinks()`, `getBookingFormFields()`, `getBookingCatalogTitle()`, strict `sanitizeHtml()`
- `src/lib/schema.ts` — JSON-LD generators incl. `buildOfferCatalogBlock()` and `generateMarketplaceSchema()`
- `src/layouts/BaseLayout.astro` — HTML shell (PWA meta tags, manifest, PNG icons, `<script src="/pwa.js" defer></script>`), `--booking` token, Firebase SDK init, `<MyBookingsDrawer />`, non-blocking `AnalyticsContext` tracker (`window.__keTrackAnalyticsEvent`, `ev.detail.target` support)
- `src/components/Header.astro` — Sticky header with `Businesses` | `Marketplace` 2-tab switch & safe `BreadcrumbList`
- `src/components/Footer.astro` — Dynamic footer (gated-aware + owner guide link)
- `src/components/InternalLinks.astro` — 3-way internal linking accordion
- `src/components/LocationIntro.astro` — Truncated location description
- `src/components/ChatWidget.astro` — AI Assistant widget (`homepage`, `directory`, `listing` commerce-aware, `marketplace` Shopkeeper AI w/ `buyerTown` sync & `?item=` drawer hook)
- `src/components/BookingShowcase.astro` — Visual Shop/Catalog showcase (`#shop` + `#booking_showcase`, 2-col mobile grid, `.bks-no-photo-tile` placeholder with zero cover-photo fallback, stray `.` cleanup, single-row `.bks-cats`, 6-item progressive disclosure, `?item=` highlight, freshness pill, `Copy` M-Pesa, anti-scam note, pre-filled item WhatsApp)
- `src/components/BookingModal.astro` — Commerce-aware Order/Booking modal (collapsed optional email in order/both mode, HMAC math check, honeypot, Kenya phone validation, 30-day save)
- `src/components/MarketplaceHub.astro` — Reusable Marketplace UI: 2-column mobile grid (4 fields/card, SVG placeholder for no-photo items, single-row mobile pills, `5.5rem` bottom clearance) + Stage 2 Quick-Order Decision Drawer (1–3 item-only photos, trust badges, copy M-Pesa, same-shop cart, inline `submitBooking` checkout)
- `src/components/MyBookingsDrawer.astro` — Floating 30-day **`My Orders & Bookings`** tracker
- `src/components/CustomerReviews.astro` — Approved Customer Reviews list + 2-tab Verified Buyer / Walk-In review form calling `submitReview`
- `src/components/GlobalFaq.astro`, `ListingFaqs.astro`, `BlogArticle.astro`, `TableOfContents.astro`, `MapFacade.astro`, `WrittenDirections.astro`, `PhoneButton.astro`, `WhatsAppButton.astro`
- `src/pages/index.astro` — Protected #1 homepage (uses `BaseLayout.astro`) with 2-tab header switch, `.ke-mkt-banner`, location selector, Featured Local Businesses filter, and full SEO mesh
- `src/pages/marketplace/index.astro` — Main Zero-Commission Marketplace hub (`/marketplace/`)
- `src/pages/marketplace/[town].astro` — Auto-generated Town Marketplace hubs (`/marketplace/{town}/` when town has 4+ active items)
- `src/pages/about.astro`, `src/pages/privacy.astro`
- `src/pages/[directory]/index.astro` — Directory page with `From KES X · Y items` pills, `#shop` buttons, town hub pill, single-listing SEO adaptation, `data-an-*` attribution
- `src/pages/[directory]/[slug].astro` — Listing & standalone `niche_location` page with `commerceMode`, `OfferCatalog` JSON-LD, 1-tap `#shop`/`#location`/`#deep_content` jump pills, `BookingShowcase`, `BookingModal`, `ChatWidget`, progressive disclosure, Standing Gate
- `src/pages/business/[business].astro` — Legacy Standalone Business page (`/business/{slug}/`) with `commerceMode`, `OfferCatalog` JSON-LD, `#shop` jump pill, `BookingShowcase`, `BookingModal`, `ChatWidget`, Standing Gate
- `astro.config.mjs`, `package.json` (`"type": "module"` — use `.cjs` for temporary CommonJS scripts), `firebase.json` (places `/sw.js`, `/pwa.js` `no-cache` and `/manifest.webmanifest` content-type after `**/*.@(js|css)` immutable rule), `.github/workflows/deploy.yml`
- `ENGINE-KNOWLEDGE.md` — This file (V3.5)

KEY RULES
- Only published directories, businesses, and non-gated active Marketplace items rendered.
- Existing URLs never change; Marketplace lives on subfolder `kedirectory.co.ke/marketplace/` (never subdomain); owner share link is `/{dir}/{slug}/#shop`.
- Markdown parsed & strictly sanitized at build/data-fetch time.
- Geo meta tags on all pages; HTML cache `public, max-age=0, must-revalidate`; `/sw.js` & `/pwa.js` cache `no-cache, no-store, must-revalidate`.

OPERATIONAL NOTES
- Pushing to `main` automatically triggers GitHub Actions Astro SSG build & Firebase Hosting deploy.
- Scheduled 6-hour builds skip unless `system/build_status.dirty === true`.
- Optional `INDEXNOW_KEY` submits updated URLs (incl. `/marketplace/` and `/marketplace/{town}/`) to Bing IndexNow after deploy.

CONTACT
WhatsApp: 0741 986 556
Email: info@kedirectory.co.ke