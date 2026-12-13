# Knowledge Base — KEDIRECTORY ENGINE V2.9.2 (CURRENT STATE)

PROJECT OVERVIEW
Astro static site engine for Kenya Accommodation & Business Directory. Reads from Firestore, generates pages for unlimited business niches per location plus standalone business pages. Zero hardcoded content. Live at kedirectory.co.ke. Deployed via GitHub Actions to Firebase Hosting.

STACK
Astro SSG + Firestore Admin SDK + Firebase Hosting + GitHub Actions + Cloudflare (DNS)

LIVE DOMAIN
kedirectory.co.ke
Dashboard: admin-dashboard-dc821.web.app
Owner Dashboard: owners.kedirectory.co.ke
Google Search Console: verified
Bing Webmaster Tools: verified

URL STRUCTURE (NEVER CHANGES)
Directory pages: kedirectory.co.ke/{directory}/
Individual listing pages: kedirectory.co.ke/{directory}/{slug}/
Business pages: kedirectory.co.ke/business/{business-slug}/
Homepage: kedirectory.co.ke/
About: kedirectory.co.ke/about/
Privacy: kedirectory.co.ke/privacy/

AI LAYOUT ENGINE (V1.8) — THE CORE
The Engine is 100% driven by AI-generated layouts stored in Firestore (`nicheFields/{nicheSlug}`).
Dynamic Directory Cards: Cards rendered from `directoryCard` array.
Dynamic Listing Pages: `[slug].astro` loops through `listingPage` array.
Unknown Means No: Empty/null fields hide that section.
Fallback: `defaultLayout` if AI layout is missing.

UNIFIED NICHE LOADING (V2.3 / V2.9)
`src/lib/firestore.ts` loads `fields`, `layout`, `bookingFormFields`, AND `bookingCatalogTemplate.sectionTitle` (`bookingCatalogTitle`) from `nicheFields/{nicheSlug}` for EVERY niche. There is no niche blacklist; the original 5 (guesthouse, hotel, apartment, school, health) load from Firestore exactly like custom niches.
`nicheSlug` (the explicit field on the directory document) is the authoritative key. It is used intact — never split on '-' and never stripped of hyphens — so multi-word ids like `restaurant-grill-and-choma-zone` resolve correctly.
`getBookingFormFields(nicheSlug)` and `getBookingCatalogTitle(nicheSlug)` also supply booking field definitions and catalog titles for standalone business pages (falling back to `[Preferred Date, Preferred Time]` and `'Prices, Menu & Booking'` if absent).

LAYOUT SECTION CONTRACT & UX HIERARCHY (V2.7 / V2.9)
`[slug].astro` renders: hero, primary_actions, (TableOfContents + BookingShowcase), photos, decision_facts, details_table, location, deep_content.
UX Hierarchy Polish (V2.7):
- **Hero & Primary Actions First:** Hero (image, title, claim badge, summary) sits at the very top, followed immediately by **Primary Actions** (Call, WhatsApp, Book Now when enabled, Website, Social Media buttons).
- **On This Page (`TableOfContents`):** Positioned immediately below primary actions so visitors can jump instantly to what they need without scrolling.
- **Visual Booking Showcase (`BookingShowcase.astro`):** Rendered right below `TableOfContents` when `bookingsEnabled === true` (and items, intro, or rules exist), showcasing category filter pills, item cards with KES prices + units + 0–3 photo switcher, accepted direct payment methods, and business booking rules.
- **Quick Facts & Details:** Shown fully without progressive disclosure toggles for instant scannability on mobile phones.
- **Photo Gallery:** Accordion categories (first open by default) with compact thumbnails (never stretch full-screen) and full-size lightbox browser.
- **Listing FAQs:** Clean, professional accordion styling matching directory-level FAQs.

HOMEPAGE UX & DISCOVERY (V2.7 — PHASE D)
`src/pages/index.astro`:
- **Immersive Hero:** Booking.com / TripAdvisor inspired dark navy hero (`#0f172a`) with confident value proposition and prominent AI Search Bar.
- **Interactive Capability Chips:** Quick example prompt pills ("Try asking...") right under the search bar to guide first-time users on what the AI can do.
- **Scalable Location Selector:** Clean dropdown selector allowing users to pick any town/region to view its available directory categories instantly, paired with a hidden SEO internal linking mesh that indexes every link for search engine authority without cluttering the UI.

PRIMARY ACTIONS & SOCIAL MEDIA (V2.6 / V2.7 / V2.8)
In `primary_actions`:
- Phone Button (gated-aware)
- WhatsApp Button (gated-aware)
- Book Now Button (`#ea580c` Booking Orange): Renders only when `verified === true` AND `bookingsEnabled === true` (and `ownerUid` present on standalone business pages). Never renders on unclaimed listings or directory cards. Gated-aware (`data-gated="1"`).
- Website Button: `🌐 Visit Website` (renders if `listing.website` exists; gated-aware)
- Social Badges: Clean badges for Facebook, Instagram, and Twitter/X (open native mobile apps via universal links; gated-aware)

VISUAL BOOKING SHOWCASE, DIRECT PAYMENTS, RULES & 30-DAY TRACKER (V2.9)
- **`src/components/BookingShowcase.astro` (Option B):** Rendered directly on `[slug].astro` and `[business].astro` when `bookingsEnabled === true`. Displays `bookingPageIntro`, category filter pills, item cards (`bookingItems`) with KES price + unit and up to 3 switchable photos, accepted direct payment options, and business rules. Clicking `Book This →` opens `BookingModal` with that item pre-selected at quantity `1` (gated-aware via `data-gated="1"`).
- **`src/components/BookingModal.astro`:**
  - Optional visual item cart (`selectedItems`, quantity `-/+`, live `Est. Total: KES X`).
  - AI-generated niche fields (`bookingFormFields`, max 6 fields) + 4 universal fields (Full Name, Kenya Phone, optional Email, optional Notes).
  - **Optional Direct-to-Owner Payment Choice (NEVER mandatory to submit):** Visitor chooses `Pay when I arrive / on delivery`, `Pay directly to business after they confirm`, or `I have paid now via M-Pesa (optional)` (with optional M-Pesa confirmation code input + tap-to-copy owner Till / Paybill / M-Pesa Phone details).
  - **Owner Rules & Conditions Agreement:** Displays `bookingRulesConfig` (advance notice, service mode, cancellation policy, custom rules) with a required agreement checkbox when rules are configured.
  - Server-verified anti-abuse: HMAC math challenge (`getBookingChallenge`), hidden honeypot, min 2s fill time, EAT date-logic validation, and `POST` to `submitBooking` (server enforces IP 10-min rate limit, server-side item price calculation, and Standing Gate).
  - Clear **"Request Sent — Wait for Confirmation"** screen displaying `BK-YYYY-NNNN` and saving the booking + HMAC `trackingToken` in `localStorage` (`kedirectory_my_bookings_v1`) for **30 days**.
- **`src/components/MyBookingsDrawer.astro` (included site-wide via `BaseLayout.astro`):**
  - Bottom-left floating `📋 My Bookings` pill (automatically hidden when empty; never overlaps bottom-right `ChatWidget`).
  - Lets returning visitors within **30 days** check live booking status (`Pending / Confirmed / Declined / Completed`) via `POST https://us-central1-directory-engine-7a41f.cloudfunctions.net/checkBookingStatus`, view owner payment details, and follow up in 1 tap via **Call**, **WhatsApp** (pre-filled reference message), or **View Page**.

VALUE GUARD & FALLBACK (V2.3)
`hasValue()` hides values that are null, undefined, empty string, 0, boolean, or empty array. Zero-value chips never render.

GLOBAL HOMEPAGE AI & TRAINING (V2.7 / V2.9.2)
Modern compact hero section with AI Search Bar.
Dispatches `open-ai-chat` custom event.
`ChatWidget.astro` listens and sends to backend in `homepage` mode.
Backend `askDirectoryAssistant` (Homepage mode) uses the Pre-Computed Hybrid AI Brain (`searchIndex` + Zero-Read Intent Gate + 5-min cached `directory_overview` + Vector/Keyword RRF fusion + 5-provider task router) to handle diverse intents, Swahili/Sheng/typo queries, follow-up memory, and clean bulleted recommendations with clickable links.

AI ASSISTANT CHAT WIDGET (V2.9.2 / V2.9.1 / V2.8.1 / V2.7)
Feature: Floating chat widget rendered across Listing (`[slug].astro`), Standalone Business (`[business].astro`), Directory (`[directory]/index.astro`), and Homepage (`index.astro`). Remains 100% free/included for all active, trial, unclaimed, directory, and homepage views (NOT tied to SMS wallet balance).
AI Engine: 5-provider task-routed fallback matrix (DeepSeek, Gemini, Groq, OpenAI, Mistral).
Persistence & Memory: Chat history saved to `localStorage` with 3-hour expiration (`contextKey` uses `slug || pathname` in listing mode to prevent collisions). Sends up to 6 prior turns (`priorHistory`) without duplicating the current user question.
Director Rule: In Directory mode, contacts are limited to first 3 (Premium slots) + "View Full Directory" link, with `isListingLocked()` protection.
Sales Representative Mode (Listing & Business Pages, V2.9.2):
- `[slug].astro` enriches `listingData` with `niche`, `location`, `directory`, and `bookingsEnabled: showBookNow`; `[business].astro` renders `<ChatWidget mode="listing" ... />` with `bookingItems`, `bookingsEnabled: showBookNow`, `ownerStory`, and Standing Gate protection.
- `ChatWidget.astro` forwards `niche`, `location`, `hours`, `directions`, `services`, `bookingsEnabled`, `bookingItems` (top 25 available items), `bookingPaymentConfig`, `bookingRulesConfig`, `website`, and `ownerStory` (E-E-A-T, never rendered raw on the public page).
- Renders a slim **Sales Quick-Action Bar** (`📞 Call`, `💬 WhatsApp`, and `#ea580c` `📅 Book / Order` when `bookingsEnabled === true`) right above the input bar (omitted at build time when `gated === true`).
- Cleanly formats bulleted rows (`•`/`-`), `**bold**`, and styled action pills (`tel:`, `wa.me`, `#book-now`), where clicking `#book-now` or `📅 Book / Order` closes chat and calls `window.openBookingModal()`.
- Quick-ask chips dynamically adapt when `bookingsEnabled === true && !gated`.
Gated listings (V2.8.1 / V2.9.2): When `gated === true`, Sales Action Bar and all contact/booking fields are omitted, `ownerStory`/`blog`/`faqs`/`summary`/`hours`/`directions` are phone-stripped server-side, any `tel:`/`wa.me`/`#book-now` links are defensively blocked in DOM, AI refuses contacts/bookings, and the 4th question stops client-side with helpline instructions.
Mobile Full-Sheet & Keyboard UX (V2.9.1): On mobile (`<= 640px`), opens as a full-screen sheet synced to `window.visualViewport` (`height` & `offsetTop`) with background scroll lock so the `Kedirectory AI` header, context subtitle, and `✕` button stay pinned when the keyboard opens; uses `16px` mobile input font, places `#chatTyping` inside the message stream, renders context-aware gated-safe quick-ask suggestion chips, and collapses on browser/Android Back button (`history.pushState` + `popstate`) without leaving the page.

CLAIM & TRIAL WORKFLOW (V2.4 / V2.6)
Unclaimed Listings (`ownerUid: null`): Orange "Unclaimed" badge + "Claim this business →" button. Page is fully open.
Claimed Listings (`ownerUid` present): Blue verified checkmark. Trial fields written on claim approval: `trialStartedAt`, `trialEndsAt`, `actionsLocked: null` (defers to trial date), `aiUpdateCount`, `aiUpdateResetAt`.

STANDING GATE (V2.4 / V2.6 / V2.8 / V2.9) — build-time, in `[slug].astro` & `[business].astro`
`isGated = verified && ( actionsLocked === true || (actionsLocked === false && actionsUnlockedUntil expired) || (actionsLocked null/absent && trialEndsAt expired) )`.
When gated: Phone, WhatsApp, Book Now, BookingShowcase `Book This` buttons, Website, Social Badges, and Full-size photos open terminal modal ("Contact temporarily unavailable" or "Full photo unavailable"); ChatWidget receives `gated=true`; BookingModal is omitted (and `submitBooking` also enforces `isListingLocked()` server-side).
Main Page Cover Photo (thumbnail): Updates live and remains visible on the page even when gated.

DYNAMIC FOOTER (V1.6 / V2.7)
Listing & Business Pages: Shows specific business's phone and WhatsApp (gated-aware, including `gated={isGated}` on `[business].astro`).
Directory & Home Pages: Shows "Kedirectory Helpline" button.
Includes direct link to **"How It Works (Owner Guide)"** pointing to `owners.kedirectory.co.ke/how-it-works.html`.

JSON-LD SCHEMAS
Directory pages: LocalBusiness per listing, ItemList (ordered by `directoryPosition`), FAQPage, BreadcrumbList
Individual listings: Niche schema, Article, BreadcrumbList, geo coordinates
Business pages: LocalBusiness, FAQPage, Article
All schemas include `addressCountry: "KE"`

ALL FILES
src/lib/registry.ts — Regex patterns per niche
src/lib/firestore.ts — Firebase Admin, types (`BookingItem`, `BookingPaymentConfig`, `BookingRulesConfig`), `getRelatedDirectories()`, `getBookingFormFields()`, `getBookingCatalogTitle()`; loads nicheFieldDefs, nicheLayout, bookingFormFields, and bookingCatalogTitle; parses blog markdown to bodyHtml
src/lib/schema.ts — JSON-LD generators
src/layouts/BaseLayout.astro — HTML shell, Firebase SDK init, `<MyBookingsDrawer />`, professional CSS design tokens
src/components/Header.astro — Sticky header
src/components/Footer.astro — Dynamic footer (gated-aware + owner guide link)
src/components/LocationIntro.astro — Truncated location description
src/components/ChatWidget.astro — Sales-rep & hybrid AI Assistant widget (quick-action bar, BookingModal hook, bulleted formatting, gated-aware, forwards `bookingItems` & `ownerStory`, mobile `visualViewport` pinning & Back-button collapse)
src/components/BookingShowcase.astro — Option B visual catalog showcase (0–3 item photos, KES prices, categories, payment options & rules)
src/components/BookingModal.astro — Dynamic AI booking request modal with item cart, optional direct payment choices, rules agreement, math challenge, honeypot, Kenya phone validation & 30-day local save
src/components/MyBookingsDrawer.astro — Floating 30-day customer booking tracker with live status check & Call/WhatsApp follow-up
src/components/GlobalFaq.astro — Directory-level FAQ accordion
src/components/ListingFaqs.astro — Listing-level FAQ accordion
src/components/BlogArticle.astro — Renders AI-generated blog
src/components/TableOfContents.astro — Dynamic "On this page" menu (positioned right after primary actions)
src/components/MapFacade.astro — Lazy-loaded map facade (gated-aware)
src/components/WrittenDirections.astro — Text directions block
src/components/PhoneButton.astro — Call button (gated-aware)
src/components/WhatsAppButton.astro — WhatsApp button (gated-aware)
src/pages/index.astro — Premium Booking.com style homepage with dark hero, AI search bar, capability chips, and scalable location dropdown
src/pages/[directory]/index.astro — Directory page with AI cards (sorted by `directoryPosition`, top 3 quick facts per card)
src/pages/[directory]/[slug].astro — Listing page with polished UX hierarchy, BookingShowcase, compact gallery, lightbox browsing, Book Now + BookingModal, enriched ChatWidget, social buttons, and Standing Gate
src/pages/business/[business].astro — Standalone Business page with BookingShowcase, Book Now + BookingModal, ChatWidget, and Standing Gate
astro.config.mjs — site: kedirectory.co.ke
firebase.json — Hosting config (no-cache HTML)
.github/workflows/deploy.yml — CI/CD with `push: branches: [main]` trigger

KEY RULES
Only published directories and businesses rendered.
URLs never change.
Markdown parsed at data fetch time.
Geo meta tags on all pages.
HTML cache no-cache, no-store, must-revalidate.

OPERATIONAL NOTES
Pushing to the Engine repo automatically triggers the GitHub Actions build via `push: branches: [main]`.

CONTACT
WhatsApp: 0741 986 556
Email: stevehungi356@gmail.com