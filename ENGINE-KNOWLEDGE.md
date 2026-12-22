# Knowledge Base — KEDIRECTORY ENGINE V2.9.9 (PHASE 5B COMPLETE + UX & DISCOVERY POLISH)

PROJECT OVERVIEW
Astro static site engine (SSG) for Kenya Accommodation & Business Directory. Reads published data from Firestore via Firebase Admin SDK at build time, generating fast static pages for unlimited business niches per location, legacy standalone business pages, and self-created `niche_location` standalone business pages. Zero hardcoded content. Live at `https://kedirectory.co.ke`. Deployed via GitHub Actions to Firebase Hosting.

STACK
Astro SSG + TypeScript + Firebase Admin SDK (build-time) + Firebase Client SDK (ChatWidget only) + Cloud Functions HTTP/Callable endpoints + Firebase Hosting + GitHub Actions + Cloudflare (DNS & Email Routing)

LIVE DOMAIN & ECOSYSTEM URLS
- Public Site: `kedirectory.co.ke`
- Admin Dashboard: `admin-dashboard-dc821.web.app`
- Owner Dashboard: `owners.kedirectory.co.ke`
- Search Verification: Google Search Console (verified), Bing Webmaster Tools (verified)

URL STRUCTURE (NEVER CHANGES)
- Directory pages: `kedirectory.co.ke/{directory}/`
- Individual listing pages: `kedirectory.co.ke/{directory}/{slug}/`
- Self-created standalone pages (`businesses` with `routeType: 'niche_location'`): `kedirectory.co.ke/{nicheSlug}-{locationSlug}/{businessSlug}/` (no empty directory page is created unless Admin approves into or creates that directory)
- Legacy Business pages (`businesses` without `routeType: 'niche_location'`): `kedirectory.co.ke/business/{business-slug}/`
- Homepage: `kedirectory.co.ke/`
- About: `kedirectory.co.ke/about/`
- Privacy: `kedirectory.co.ke/privacy/`

AI LAYOUT ENGINE (V1.8) — THE CORE
The Engine is 100% driven by AI-generated layouts stored in Firestore (`nicheFields/{nicheSlug}`).
- Dynamic Directory Cards: Cards rendered from `directoryCard` array (sorted by `directoryPosition`, top 3 quick facts per card).
- Dynamic Listing Pages: `[slug].astro` loops through `listingPage` array (`hero`, `primary_actions`, `photos`, `decision_facts`, `details_table`, `location`, `deep_content`). This applies identically to directory listings AND self-created standalone `niche_location` pages.
- Unknown Means No: Empty/null/false/0 fields hide that section.
- Fallback: `defaultLayout` if AI layout is missing.

UNIFIED NICHE LOADING (V2.3 / V2.9 / V2.9.5)
`src/lib/firestore.ts` loads `fields`, `layout`, `bookingFormFields`, AND `bookingCatalogTemplate.sectionTitle` (`bookingCatalogTitle`) from `nicheFields/{nicheSlug}` for EVERY niche. There is no niche blacklist; the original 5 (`guesthouse`, `hotel`, `apartment`, `school`, `health`) load from Firestore identically to custom niches.
`nicheSlug` (the explicit field on the directory or `niche_location` business document) is the authoritative key — used intact, never split on `-` and never stripped of hyphens — so multi-word ids like `restaurant-grill-and-choma-zone` resolve accurately.
`getBookingFormFields(nicheSlug)` and `getBookingCatalogTitle(nicheSlug)` also supply booking field definitions and catalog titles for standalone business pages (falling back to `[Preferred Date, Preferred Time]` and `'Prices, Menu & Booking'` if absent).
Build-time caching in `src/lib/firestore.ts` (`cachedDirectoriesSummary`, `cachedPublishedBusinesses`) prevents duplicate Firestore reads across `getStaticPaths()`, `getCrossLinks()`, and `getNicheLocationPages()`.

LAYOUT SECTION CONTRACT & UX HIERARCHY (V2.7 / V2.9.4 / V2.9.5 / V2.9.9)
`[slug].astro` renders: `hero`, `primary_actions`, (`TableOfContents` + `BookingShowcase`), `photos`, `decision_facts`, `details_table`, `location`, `deep_content`.
UX Hierarchy Polish (V2.7 / V2.9.4 / V2.9.5 / V2.9.9):
- **Hero & Primary Actions First:** Hero (cover image, title, claim badge, niche/location subline, expandable summary) sits at the top, followed immediately by **Primary Actions** (Call, WhatsApp, Book Now when enabled, Website, Social Media buttons).
- **On This Page (`TableOfContents`):** Positioned immediately below primary actions so visitors can jump directly to any section without scrolling.
- **Visual Booking Showcase (`BookingShowcase.astro`):** Rendered right below `TableOfContents` when `bookingsEnabled === true` (and items, intro, or rules exist), showcasing category filter pills, item cards with KES prices + units + 0–3 photo switcher, accepted direct payment methods, and business booking rules.
- **Quick Facts & Details (V2.9.9 Progressive Disclosure):** `decision_facts` displays the first **8 highlights** (`INITIAL_FACTS_LIMIT = 8`) with a `"Show all X highlights"` / `"Show fewer highlights"` rotating-chevron toggle button when more than 8 exist (keeping 100% of highlights in the DOM for Google Search SEO). `details_table` renders `Operating Hours` whenever `listing.hours` is present alongside niche fields using balanced `.ke-detail-label` / `.ke-detail-value` alignment, displaying the first **5 rows** (`INITIAL_DETAILS_LIMIT = 5`) with a `"Show all X details"` / `"Show fewer details"` rotating-chevron toggle button when more than 5 exist (keeping 100% of rows in the DOM for Google Search SEO).
- **Written Directions (`WrittenDirections.astro`, V2.9.4):** Automatically clamps long *"How to Get There"* directions to **3 lines** with a *"Read full directions"* / *"Show less"* toggle and smooth rotating chevron SVG (button stays hidden when directions fit within 3 lines; full text remains in DOM for Google Search SEO). Applies automatically to both `[slug].astro` and `[business].astro`.
- **Photo Gallery:** Accordion categories (first open by default) with compact thumbnails and full-size lightbox browser (`galleryPhotos`).
- **Listing FAQs & Full Review Blog Accordion (V2.9.9):** Clean FAQ accordion styling matching directory-level FAQs. Below FAQs, `[directory]/[slug].astro` renders the blog review in `.ke-blog-card` / `.ke-blog-accordion` with an editorial document SVG icon, `"Full Review & Local Guide"` eyebrow, blog title, and smooth rotating chevron SVG (without emoji or `"Tap to expand"` clutter), matching `TableOfContents`, `ListingFaqs`, and `InternalLinks`.

SINGLE-LISTING DIRECTORY SEO & UX (V2.9.7)
`src/pages/[directory]/index.astro` adapts dynamically to `listings.length` so single-business directories never show awkward `"Compare All 1 Options"` copy:
- **1 Listing (`listings.length === 1`):**
  - `<title>` renders `{nicheDisplay} in {locationDisplay} — {listing.name} (Contacts & Guide)` (omitting `(Contacts & Guide)` when `shortTitle.length > 42`), keeping the primary local niche keyword first while spotlighting the featured business.
  - `<meta name="description">` highlights `{listing.name}`, `{nicheDisplay}`, `{locationDisplay}`, its trimmed `summary` (up to 95 chars) when available, and direct phone/WhatsApp/directions/FAQs.
  - Summary bar renders `1 featured listing • {faqCount} FAQ(s) answered`, section intro shifts to single-business wording, and `"1. "` list numbering is omitted from `TableOfContents` and listing card `<h3>` headings.
- **0 Listings (`listings.length === 0`):** Safe fallback `<title>` (`{nicheDisplay} in {locationDisplay} — Local Business Guide`) and update message.
- **Multiple Listings (`listings.length > 1`):** Preserves `{nicheDisplay} in {locationDisplay} — Compare All {listingCount} Options` and numbered `TableOfContents` / card headings.
- `TableOfContents` only appends the `#faq` anchor when `globalFaqs.length > 0`.

HOMEPAGE UX & DISCOVERY (V2.7 / V2.9.5 / V2.9.6 / V2.9.7 / V2.9.9 — PHASE D & 3A)
`src/pages/index.astro`:
- **Immersive Hero:** Dark navy hero (`#0f172a`) with prominent AI Search Bar (dispatches `open-ai-chat` custom event to `ChatWidget.astro`).
- **Interactive Capability Chips:** Quick example prompt pills ("Try asking...") right under the search bar.
- **Scalable Location Selector (`#locationResultsBox`):** Clean dropdown selector grouping BOTH published directories AND published standalone businesses by town, instantly rendering unified `.ke-loc-card` cards via safe DOM construction (`createLinkCard`): directory cards display blue category titles + `1 listing` / `{count} listings` blue pills, while standalone business cards display blue business titles, wrapped category subtitles (`.ke-loc-card-sub`), and compact `Business` green pills (`flex-shrink: 0`) so long niche names never overflow.
- **Featured Local Businesses Across Kenya (V2.9.9 Search & Town Filter):** Scalable town dropdown (`#featuredLocationSelect` showing per-town counts) paired with an instant keyword search input (`#featuredSearchInput` matching business name, niche, town, or summary). `#featuredResultsBox` stays hidden by default on page load so long lists never clutter the homepage, and dynamically reveals matching `.ke-biz-card` cards (sorted `verified: true` first then newest `lastEditedAt`, paginated 12 at a time via `Show more businesses` with `Clear filter`) once a town or search term is entered. Paired with a hidden SEO internal linking mesh covering 100% of directories and standalone businesses so zero orphan pages exist.

3-WAY INTERNAL LINKING ARCHITECTURE (V2.9.5)
- **Top-Down (`index.astro`):** Links directly to every published directory AND every published standalone business (both via the Location Selector / Featured Businesses filter and the hidden SEO internal linking mesh).
- **Bottom-Up (Safe Breadcrumbs & Hubs):** In `[directory]/[slug].astro`, `hasParentDirectory` checks whether a published `directories/{routeDirectory}` document actually exists; standalone `niche_location` pages without a directory page skip any broken directory link (`Home / Business Name`) and link back to Home, while still linking upward/sideways to same-town & same-niche hubs.
- **Sideways (`src/components/InternalLinks.astro` + `getCrossLinks()`):** Bidirectional links across `[directory]/[slug].astro`, `[directory]/index.astro`, and `business/[business].astro` connecting directories and standalone businesses in the same town (`sameTownDirectories`, `sameTownBusinesses`) and same niche (`sameNicheDirectories`, `sameNicheBusinesses`) with descriptive keyword-rich anchor text.

PRIMARY ACTIONS & SOCIAL MEDIA (V2.6 / V2.7 / V2.8 / V2.9.3)
In `primary_actions`:
- Phone Button (`PhoneButton.astro`, gated-aware via `data-gated="1"`).
- WhatsApp Button (`WhatsAppButton.astro`, gated-aware).
- Book Now Button (`#ea580c` Booking Orange): Renders only when `verified === true` AND `bookingsEnabled === true` (and `ownerUid` present on legacy `/business/{slug}/` pages). Never renders on unclaimed listings or directory cards. Gated-aware.
- Website Button & Social Badges (Facebook, Instagram, Twitter/X): Sanitized via `safeExternalUrl()` (blocks `javascript:`, `data:`, `vbscript:`); gated-aware.

VISUAL BOOKING SHOWCASE, DIRECT PAYMENTS, RULES & 30-DAY TRACKER (V2.9)
- **`src/components/BookingShowcase.astro` (Option B):** Rendered directly on `[slug].astro` and `[business].astro` when `bookingsEnabled === true`. Displays `bookingPageIntro`, category filter pills, item cards (`bookingItems`) with KES price + unit and up to 3 switchable photos, accepted direct payment options, and business rules. Clicking `Book This →` opens `BookingModal` with that item pre-selected at quantity `1` (gated-aware via `data-gated="1"`).
- **`src/components/BookingModal.astro`:**
  - Supports both `targetType="listing"` (directory listings) and `targetType="business"` (`businessId` for legacy `/business/{slug}/` and standalone `niche_location` pages in `[directory]/[slug].astro`).
  - Optional visual item cart (`selectedItems`, quantity `-/+`, live `Est. Total: KES X`).
  - AI-generated niche fields (`bookingFormFields`, max 6 fields) + 4 universal fields (Full Name, Kenya Phone, optional Email, optional Notes).
  - **Optional Direct-to-Owner Payment Choice (NEVER mandatory to submit):** Visitor chooses `Pay when I arrive / on delivery`, `Pay directly to business after they confirm`, or `I have paid now via M-Pesa (optional)` (with optional M-Pesa confirmation code + tap-to-copy owner Till / Paybill / M-Pesa Phone details).
  - **Owner Rules & Conditions Agreement:** Displays `bookingRulesConfig` with a required agreement checkbox when rules are configured.
  - Server-verified anti-abuse: HMAC math challenge (`getBookingChallenge`), hidden honeypot, min 2s fill time, EAT date-logic validation, and `POST` to `submitBooking` (server enforces IP 10-min rate limit, server-side item price calculation, and Standing Gate).
  - Clear **"Request Sent — Wait for Confirmation"** screen displaying `BK-YYYY-NNNN` and saving the booking + HMAC `trackingToken` in `localStorage` (`kedirectory_my_bookings_v1`) for **30 days**.
- **`src/components/MyBookingsDrawer.astro` (included site-wide via `BaseLayout.astro`):**
  - Bottom-left floating `📋 My Bookings` pill (automatically hidden when empty; never overlaps bottom-right `ChatWidget`).
  - Lets returning visitors within **30 days** check live booking status (`Pending / Confirmed / Declined / Completed`) via `POST https://us-central1-directory-engine-7a41f.cloudfunctions.net/checkBookingStatus`, view owner payment details, and follow up via **Call**, **WhatsApp** (pre-filled reference message), or **View Page**.

VISITOR & LEAD ANALYTICS TRACKING (V2.9.8 — PHASE 5B)
- **Central Non-Blocking Tracker (`src/layouts/BaseLayout.astro`):**
  - Accepts optional `analytics: AnalyticsContext` prop (`targetType: 'homepage'|'directory'|'listing'|'business'`, `directoryId`, `listingId`, `businessId`, `slug`, `gated`) passed by `index.astro`, `[directory]/index.astro`, `[directory]/[slug].astro` (handling both directory listings and standalone `niche_location` `businesses`), and `business/[business].astro`.
  - Dispatches events via `navigator.sendBeacon` (with `fetch(..., { keepalive: true })` fallback and 800ms client-side debounce) to `https://us-central1-directory-engine-7a41f.cloudfunctions.net/trackAnalyticsEvent`.
  - **Events Recorded:** `view` (150ms post-DOM), `call` (`tel:`), `whatsapp` (`wa.me` / `api.whatsapp.com`), `map` (`google.com/maps` / `maps.google.com`), `website` (external non-kedirectory links inside `<main>`), `book_open` (wraps `window.openBookingModal` + `#bookNowBtn` + `#chatBookNowBtn` + `a[href="#book-now"]`), `chat_open` (`#chatToggle`, `#heroSearchBtn`, `.ai-capability-chip`, `open-ai-chat`), `chat_message` (`#chatSend`, `Enter` in `#chatInput`, `.chat-suggestion-chip`, `open-ai-chat`), and `booking_submit` (`kedirectory-bookings-updated` custom event).
  - **Directory Card Attribution (`[directory]/index.astro`):** Listing cards carry `data-an-type="listing"`, `data-an-dir`, `data-an-id`, and `data-an-slug` so Call/WhatsApp taps directly on directory comparison cards credit the specific listing.
  - **Gate & Helpline Guards:** Clicks inside `[data-gated]` elements are ignored, and Kedirectory Helpline footer links (`#helplineBtn` or footer links on `directory`/`homepage`/`gated` pages) are excluded from business lead counts.

VALUE GUARD & FALLBACK (V2.3)
`hasValue()` hides values that are `null`, `undefined`, `''`, `0`, `boolean`, or `[]`. Zero-value chips never render.

GLOBAL HOMEPAGE AI & TRAINING (V2.7 / V2.9.2)
Homepage AI Search Bar dispatches `open-ai-chat` to `ChatWidget.astro` (`homepage` mode).
Backend `askDirectoryAssistant` (Homepage mode) uses the Pre-Computed Hybrid AI Brain (`searchIndex` + Zero-Read Intent Gate + 5-min cached `directory_overview` + Vector/Keyword RRF fusion + 5-provider task router) to handle diverse intents, Swahili/Sheng/typo queries, follow-up memory, and clean bulleted recommendations with clickable links.

AI ASSISTANT CHAT WIDGET (V2.9.3 / V2.9.5 / V2.9.7)
Floating chat widget rendered across Listing (`[slug].astro`, including standalone `niche_location` pages), Legacy Standalone Business (`[business].astro`), Directory (`[directory]/index.astro`), and Homepage (`index.astro`). Remains 100% free/included for all views (NOT tied to SMS wallet balance). `#chatWidgetContainer` carries `data-nosnippet` so Google Search does not extract hidden chat widget greeting text into search snippets.
- **Persistence & Memory:** Saved in `localStorage` with 3-hour expiration (`contextKey` uses `slug || pathname` in listing mode). Sends up to 6 prior turns (`priorHistory`) without duplicating the current user question.
- **Director Rule:** In Directory mode, contacts are limited to first 3 slots + "View Full Directory" link, with `isListingLocked()` protection. When `directoryData.listings.length === 1`, the initial greeting and quick-ask suggestion chips (`Services & prices offered`, `Location & opening hours`, `Contact details & directions`) focus on the single featured business instead of multi-listing comparison prompts.
- **Sales Representative Mode (`[slug].astro` & `[business].astro`):**
  - `[slug].astro` enriches `listingData` with `niche`, `location`, `directory`, `bookingsEnabled: showBookNow`, and `businessId` (when `isStandalone === true` so `askDirectoryAssistant` verifies directly against `businesses`); `[business].astro` passes `slug: business`, `niche`, `location`, `summary`, `ownerStory`, and `bookingsEnabled: showBookNow`.
  - `ChatWidget.astro` forwards `directory`, `slug`, and `id` (enabling authoritative Firestore lookup & server-side Standing Gate validation in `askDirectoryAssistant`), plus `bookingItems` (top 25 available items), `bookingPaymentConfig`, `bookingRulesConfig`, `hours`, `directions`, `services`, `website`, and `ownerStory`.
  - Renders slim **Sales Quick-Action Bar** (`📞 Call`, `💬 WhatsApp`, and `#ea580c` `📅 Book / Order` when `bookingsEnabled === true`) above the input bar (omitted at build time when `gated === true`).
  - Input capped at `maxlength="400"` on client (`#chatInput`) and server.
  - Formats bulleted rows (`•`/`-`), `**bold**`, and styled action pills (`tel:`, `wa.me`, `#book-now`), where clicking `#book-now` or `📅 Book / Order` closes chat and calls `window.openBookingModal()`.
- **Gated Listings:** When `gated === true`, Sales Action Bar and contact/booking fields are omitted, server strips phones from `ownerStory`/`blog`/`faqs`/`summary`/`hours`/`directions`, DOM sanitizer strips any `tel:`/`wa.me`/`#book-now` links, AI refuses contacts/bookings, and the 4th question stops client-side with helpline instructions.
- **Mobile Full-Sheet & Keyboard UX (V2.9.1):** Full-screen sheet on `<= 640px` synced to `window.visualViewport` with background scroll lock, `16px` mobile input font, in-stream `#chatTyping`, quick-ask suggestion chips, and Android/browser Back-button collapse (`history.pushState` + `popstate`).

SECURITY & XSS HARDENING (V2.9.3)
1. **Strict Markdown-to-HTML Allowlist (`src/lib/firestore.ts` → `sanitizeHtml()`):**
   - Replaces basic regex stripping with an iterative multi-pass block remover (`<!--...-->`, `<script>`, `<style>`, `<iframe>`, `<object>`, `<embed>`, `<svg>`, `<form>`, `<noscript>`) followed by a strict tag allowlist (`p`, `br`, `hr`, `h1`–`h6`, `strong`, `b`, `em`, `i`, `u`, `s`, `blockquote`, `code`, `pre`, `ul`, `ol`, `li`, `table`, `thead`, `tbody`, `tr`, `th`, `td`, `a`, `img`).
   - Strips ALL attributes (including `on*` handlers and inline `style`) from standard tags; validates `a[href]` strictly against `https?:`, `tel:`, `mailto:`, `/`, `#` (decoding hex/decimal entities before checking) and adds `rel="noopener noreferrer"` on external URLs; validates `img[src]` strictly against `https?://` or `/`.
2. **Client Chat DOM Sanitizer (`src/components/ChatWidget.astro` → `sanitizeBotToFragment()`):**
   - Parses formatted AI output via `DOMParser` and walks every node through `sanitizeDomNode()`.
   - Drops blocked subtrees (`SCRIPT`, `STYLE`, `IFRAME`, `SVG`, `IMG`, `OBJECT`, `EMBED`, `FORM`, `INPUT`, `BUTTON`, etc.), allows only safe formatting tags (`A`, `STRONG`, `B`, `EM`, `I`, `BR`, `DIV`, `SPAN`, `P`, `UL`, `OL`, `LI`), restricts `DIV`/`SPAN` classes strictly to `chat-bullet-item`/`chat-bullet-dot`/`chat-line`, validates `A[href]` strictly (`#book-now`, `tel:+?[0-9\s-]{5,22}`, `https?://`), blocks gated action links, and appends safe DOM nodes directly (never re-evaluating untrusted HTML with `innerHTML`).
3. **Inline `<script>` JSON Escaping (`[slug].astro` & `[business].astro`):**
   - `safeJson()` replaces all `<` characters with `\u003c` inside `galleryPhotos` (`<script set:html>`) and all JSON-LD `<script type="application/ld+json">` blocks to prevent `</script>` breakout XSS.
   - `safeExternalUrl()` blocks `javascript:`, `data:`, and `vbscript:` protocols on Website and Social links.
4. **HTTP Security Headers (`firebase.json`):**
   - Adds `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Strict-Transport-Security: max-age=31536000; includeSubDomains` across all routes while preserving `Cache-Control` rules for assets (`max-age=31536000, immutable`) and HTML/XML/TXT (`max-age=0, must-revalidate`).

CLAIM & TRIAL WORKFLOW (V2.4 / V2.6 / V2.9.6)
- Unclaimed Directory Listings (`ownerUid: null`, `verified !== true`): Orange "Unclaimed" badge + `"Claim this business →"` button linking to `https://owners.kedirectory.co.ke/claim.html?dir={directory}&id={listing.id || listing.slug}`. Page is fully open.
- Unclaimed Standalone Pages (`niche_location` in `[directory]/[slug].astro` and legacy `/business/{slug}/` in `business/[business].astro`): Orange `"Unclaimed"` badge + `"Claim this business →"` button linking to `https://owners.kedirectory.co.ke/claim.html?dir=__business__&id={businessDocId}`.
- Claimed / Self-Created Listings (`ownerUid` present): Blue verified checkmark. Trial fields written on claim/submission approval: `trialStartedAt`, `trialEndsAt`, `actionsLocked: null` (defers to trial date), `aiUpdateCount`, `aiUpdateResetAt`.

STANDING GATE (V2.4 / V2.6 / V2.8 / V2.9) — build-time, in `[slug].astro` & `[business].astro`
`isGated = verified && ( actionsLocked === true || (actionsLocked === false && actionsUnlockedUntil expired) || (actionsLocked null/absent && trialEndsAt expired) )`.
When gated: Phone, WhatsApp, Book Now, BookingShowcase `Book This` buttons, Website, Social Badges, and Full-size photos open terminal modal ("Contact temporarily unavailable" or "Full photo unavailable"); `ChatWidget` receives `gated=true`; `BookingModal` is omitted (and `submitBooking` enforces `isListingLocked()` server-side).
Main Page Cover Photo (`thumbnail`): Updates live and remains visible even when gated.

DYNAMIC FOOTER (V1.6 / V2.7)
- Listing & Business Pages: Shows specific business's phone and WhatsApp (gated-aware, including `gated={isGated}` on `[business].astro`).
- Directory & Home Pages: Shows "Kedirectory Helpline" button.
- Includes direct link to **"How It Works (Owner Guide)"** pointing to `owners.kedirectory.co.ke/how-it-works.html`.

JSON-LD SCHEMAS
- Directory pages: `LocalBusiness` per listing, `ItemList` (ordered by `directoryPosition`), `FAQPage`, `BreadcrumbList`.
- Individual listings & `niche_location` pages: Niche schema (`LocalBusiness`, `Hotel`, `Apartment`, `School`, `MedicalBusiness`), `Article`, `BreadcrumbList`, geo coordinates.
- Legacy Business pages: `LocalBusiness`, `FAQPage`, `Article` (all escaped via `safeJson()`).
All schemas include `addressCountry: "KE"`.

ALL FILES
- `src/lib/registry.ts` — Regex patterns per niche
- `src/lib/firestore.ts` — Firebase Admin SDK, types (`BookingItem`, `BookingPaymentConfig`, `BookingRulesConfig`, `PublishedBusinessRecord`, `CrossLinksData`, `NicheLocationPageItem`), `getRelatedDirectories()`, `getAllPublishedBusinesses()`, `getAllPublishedDirectoriesSummary()`, `getNicheLocationPages()`, `getCrossLinks()`, `getBookingFormFields()`, `getBookingCatalogTitle()`, niche loading, and strict allowlist `sanitizeHtml()` for `bodyHtml`
- `src/lib/schema.ts` — JSON-LD generators
- `src/layouts/BaseLayout.astro` — HTML shell, Firebase SDK init, `<MyBookingsDrawer />`, CSS design tokens, and central non-blocking `AnalyticsContext` visitor/lead beacon tracker (`trackAnalyticsEvent`)
- `src/components/Header.astro` — Sticky header
- `src/components/Footer.astro` — Dynamic footer (gated-aware + owner guide link)
- `src/components/InternalLinks.astro` — Reusable 3-way internal linking accordion connecting sibling listings, same-town directories & standalone businesses, and same-niche directories & standalone businesses
- `src/components/LocationIntro.astro` — Truncated location description
- `src/components/ChatWidget.astro` — Sales-rep & hybrid AI Assistant widget (`DOMParser` node/URL sanitizer, `data-nosnippet` SEO snippet guard, single-listing directory greeting/suggestions, quick-action bar, `BookingModal` hook, ID forwarding, `400`-char cap, gated-aware, mobile `visualViewport` pinning & Back-button collapse)
- `src/components/BookingShowcase.astro` — Option B visual catalog showcase (0–3 item photos, KES prices, categories, payment options & rules)
- `src/components/BookingModal.astro` — Dynamic AI booking request modal with item cart, optional direct payment choices, rules agreement, math challenge, honeypot, Kenya phone validation & 30-day local save
- `src/components/MyBookingsDrawer.astro` — Floating 30-day customer booking tracker with live status check & Call/WhatsApp follow-up
- `src/components/GlobalFaq.astro` — Directory-level FAQ accordion
- `src/components/ListingFaqs.astro` — Listing-level FAQ accordion
- `src/components/BlogArticle.astro` — Renders AI-generated blog
- `src/components/TableOfContents.astro` — Dynamic "On this page" menu
- `src/components/MapFacade.astro` — Lazy-loaded map facade (gated-aware)
- `src/components/WrittenDirections.astro` — Text directions block with automatic 3-line progressive disclosure and smooth rotating chevron SVG (only appears when directions exceed 3 lines; full text remains in DOM for SEO)
- `src/components/PhoneButton.astro` — Call button (gated-aware)
- `src/components/WhatsAppButton.astro` — WhatsApp button (gated-aware)
- `src/pages/index.astro` — Dark hero homepage with AI search bar, capability chips, unified town/directory/business dropdown (`.ke-loc-card` with wrapped standalone niche subtitle & compact `Business` badge), scalable town + keyword search filter for Featured Local Businesses (`.ke-biz-card`, `#featuredResultsBox` hidden until filtered/searched, 12-per-page pagination), full SEO internal linking mesh, and homepage `analytics` context
- `src/pages/about.astro` — Public About page (`/about/`, WhatsApp `0741 986 556` & official email `info@kedirectory.co.ke`)
- `src/pages/privacy.astro` — Public Privacy Policy page (`/privacy/`, Data Controller details, WhatsApp `0741 986 556` & official email `info@kedirectory.co.ke`)
- `src/pages/[directory]/index.astro` — Directory page with AI cards (sorted by `directoryPosition`, top 3 quick facts per card), single-listing SEO `<title>` / `<meta description>` / unnumbered card & TOC adaptation (`1 featured listing` vs `Compare All X Options`), conditional `#faq` TOC link, `<InternalLinks />`, directory `analytics` context, and per-card `data-an-*` listing attribution
- `src/pages/[directory]/[slug].astro` — Listing & standalone `niche_location` page with BookingShowcase, compact gallery, lightbox, Book Now + BookingModal, Quick Facts (8-item progressive disclosure) & Details (5-row progressive disclosure with full SEO DOM), clean `.ke-blog-accordion` Full Review header, enriched ChatWidget, safe breadcrumbs, `<InternalLinks />`, social buttons (`safeExternalUrl`), `safeJson` escaping, Standing Gate, `__business__` claim routing on standalone pages, and listing/business `analytics` context
- `src/pages/business/[business].astro` — Legacy Standalone Business page (`/business/{slug}/`) with `Unclaimed` badge + `__business__` claim link, BookingShowcase, Book Now + BookingModal, ChatWidget, `<InternalLinks />`, safeJson escaping, Standing Gate, and business `analytics` context
- `astro.config.mjs` — `site: kedirectory.co.ke`
- `firebase.json` — Hosting config (HTTP security headers + asset/HTML `Cache-Control`)
- `.github/workflows/deploy.yml` — Smart CI/CD (`push: branches: [main]`, `workflow_dispatch`, `repository_dispatch: [manual-deploy]`, 6-hour `schedule` with `system/build_status.dirty` gate, `concurrency` lock with `cancel-in-progress: false`, post-deploy `dirty: false` + `lastDeployedAt` update, Bing IndexNow ping if `INDEXNOW_KEY` configured, and live page/asset health check logging `broken_asset_detected` to `adminNotifications`)

KEY RULES
- Only published directories and businesses rendered.
- Existing URLs never change; standalone self-created pages use `/{nicheSlug}-{locationSlug}/{businessSlug}/`.
- Markdown parsed & strictly sanitized at build/data-fetch time.
- Geo meta tags on all pages.
- HTML cache `public, max-age=0, must-revalidate`.

OPERATIONAL NOTES
- Pushing to the Engine repo automatically triggers the GitHub Actions build via `push: branches: [main]`.
- Scheduled 6-hour builds (`cron: '0 */6 * * *'`) skip `npm ci`, Astro build, and Firebase deploy unless Firestore `system/build_status.dirty === true`. Manual triggers (`push`, `workflow_dispatch`, `manual-deploy`) always build and reset `dirty: false` + `lastDeployedAt` upon deploy.
- Optional GitHub secret `INDEXNOW_KEY` enables automatic Bing IndexNow URL submission after deploy.

CONTACT
WhatsApp: 0741 986 556
Email: info@kedirectory.co.ke