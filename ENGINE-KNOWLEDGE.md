# Knowledge Base — KEDIRECTORY ENGINE V2.8 (CURRENT STATE)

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

UNIFIED NICHE LOADING (V2.3 / V2.8)
`src/lib/firestore.ts` loads `fields`, `layout`, AND `bookingFormFields` from `nicheFields/{nicheSlug}` for EVERY niche. There is no niche blacklist; the original 5 (guesthouse, hotel, apartment, school, health) load from Firestore exactly like custom niches.
`nicheSlug` (the explicit field on the directory document) is the authoritative key. It is used intact — never split on '-' and never stripped of hyphens — so multi-word ids like `restaurant-grill-and-choma-zone` resolve correctly.
`getBookingFormFields(nicheSlug)` also supplies booking field definitions for standalone business pages (falling back to `[Preferred Date, Preferred Time]` if absent).

LAYOUT SECTION CONTRACT & UX HIERARCHY (V2.7 — PHASE D)
`[slug].astro` renders: hero, primary_actions, photos, decision_facts, details_table, location, deep_content.
UX Hierarchy Polish (V2.7):
- **Hero & Primary Actions First:** Hero (image, title, claim badge, summary) sits at the very top, followed immediately by **Primary Actions** (Call, WhatsApp, Book Now when enabled, Website, Social Media buttons).
- **On This Page (`TableOfContents`):** Positioned immediately below primary actions so visitors can jump instantly to what they need without scrolling.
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

DYNAMIC AI BOOKING SYSTEM (V2.8 — PHASE E)
`src/components/BookingModal.astro` (used on `[slug].astro` and `[business].astro`):
- Renders AI-generated niche fields (`bookingFormFields` from `nicheFields/{nicheSlug}`, max 6 fields) + 4 universal fields appended automatically: Full Name, Phone Number (Kenya `07xx`/`01xx`/`+254`), optional Email, optional Special Requests / Notes.
- Server-verified anti-abuse: fetches HMAC-signed math challenge from `https://us-central1-directory-engine-7a41f.cloudfunctions.net/getBookingChallenge` on modal open, includes hidden honeypot field, enforces min 2s fill time, date-logic validation (`min` today EAT + checkout >= checkin), and submits via `POST` to `https://us-central1-directory-engine-7a41f.cloudfunctions.net/submitBooking` (server also checks IP 10-min rate limit and Standing Gate).
- Displays confirmation screen with server-generated booking reference (`BK-YYYY-NNNN`).

VALUE GUARD & FALLBACK (V2.3)
`hasValue()` hides values that are null, undefined, empty string, 0, boolean, or empty array. Zero-value chips never render.

GLOBAL HOMEPAGE AI & TRAINING (V2.7)
Modern compact hero section with AI Search Bar.
Dispatches `open-ai-chat` custom event.
`ChatWidget.astro` listens and sends to backend in `homepage` mode.
Backend `askDirectoryAssistant` (Homepage mode) trained to handle diverse user intents (recommendations, price comparisons, amenities, quick contacts) with welcoming concierge tone and clickable directory links.

PROGRESSIVE DISCLOSURE (V1.8)
Location Description: Truncated to 3 lines with "Read More" toggle.
Business Summary: Truncated to 3 lines with "Read More" toggle in Hero.

DIRECTORY POSITION SORTING & PRICING PRIVACY (V2.5.2)
`src/pages/[directory]/index.astro` sorts `listings` ascending by `directoryPosition` (preserving array order as tie-breaker when unset). Each card displays its top 3 quick facts.
`annualPriceKES` is NEVER displayed on the public website; public cards retain Claimed/Unclaimed badges only.

AI ASSISTANT CHAT WIDGET (V2.8.1 / V2.7)
Feature: Floating chat widget on Listing, Directory, and Homepage. Remains 100% free/included for all active, trial, unclaimed, directory, and homepage views (NOT tied to SMS wallet balance).
AI Engine: DeepSeek Primary, Gemini Fallback.
Persistence: Chat history saved to `localStorage` with 3-hour expiration.
Memory: Last 5 messages sent as `chatHistory`.
Director Rule: In Directory mode, contacts are limited to first 3 (Premium slots) + "View Full Directory" link.
Owner Story E-E-A-T (V2.6.1): In Listing mode, `ChatWidget.astro` forwards `listingData.ownerStory` to `askDirectoryAssistant` for richer, authentic answers. `ownerStory` is NEVER rendered raw on the public page.
Gated listings (V2.8.1): When gated, contacts are stripped (including regex-stripping phone numbers from `ownerStory`, `blog`, and `faqs`), AI refuses to share phone/WhatsApp, and blocks the 4th question client-side with helpline instructions.

CLAIM & TRIAL WORKFLOW (V2.4 / V2.6)
Unclaimed Listings (`ownerUid: null`): Orange "Unclaimed" badge + "Claim this business →" button. Page is fully open.
Claimed Listings (`ownerUid` present): Blue verified checkmark. Trial fields written on claim approval: `trialStartedAt`, `trialEndsAt`, `actionsLocked: null` (defers to trial date), `aiUpdateCount`, `aiUpdateResetAt`.

STANDING GATE (V2.4 / V2.6 / V2.8) — build-time, in `[slug].astro` & `[business].astro`
`isGated = verified && ( actionsLocked === true || (actionsLocked === false && actionsUnlockedUntil expired) || (actionsLocked null/absent && trialEndsAt expired) )`.
When gated: Phone, WhatsApp, Book Now, Website, Social Badges, and Full-size photos open terminal modal ("Contact temporarily unavailable" or "Full photo unavailable"); ChatWidget receives `gated=true`; BookingModal is omitted (and `submitBooking` also enforces `isListingLocked()` server-side).
Main Page Cover Photo (thumbnail): Updates live and remains visible on the page even when gated.

DYNAMIC FOOTER (V1.6 / V2.7)
Listing & Business Pages: Shows specific business's phone and WhatsApp (gated-aware).
Directory & Home Pages: Shows "Kedirectory Helpline" button.
Includes direct link to **"How It Works (Owner Guide)"** pointing to `owners.kedirectory.co.ke/how-it-works.html`.

JSON-LD SCHEMAS
Directory pages: LocalBusiness per listing, ItemList (ordered by `directoryPosition`), FAQPage, BreadcrumbList
Individual listings: Niche schema, Article, BreadcrumbList, geo coordinates
Business pages: LocalBusiness, FAQPage, Article
All schemas include `addressCountry: "KE"`

ALL FILES
src/lib/registry.ts — Regex patterns per niche
src/lib/firestore.ts — Firebase Admin, types, getRelatedDirectories(), getBookingFormFields(); loads nicheFieldDefs, nicheLayout, and bookingFormFields; parses blog markdown to bodyHtml
src/lib/schema.ts — JSON-LD generators
src/layouts/BaseLayout.astro — HTML shell, Firebase SDK init, professional CSS design tokens
src/components/Header.astro — Sticky header
src/components/Footer.astro — Dynamic footer (gated-aware + owner guide link)
src/components/LocationIntro.astro — Truncated location description
src/components/ChatWidget.astro — AI Assistant widget (gated-aware, forwards `ownerStory`)
src/components/BookingModal.astro — Dynamic AI booking request modal with math challenge, honeypot, and Kenya phone validation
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
src/pages/[directory]/[slug].astro — Listing page with polished UX hierarchy, compact gallery, lightbox browsing, Book Now + BookingModal, social buttons, and Standing Gate
src/pages/business/[business].astro — Standalone Business page with Book Now + BookingModal and Standing Gate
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