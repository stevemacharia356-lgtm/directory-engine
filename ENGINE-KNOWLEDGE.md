# Knowledge Base — KEDIRECTORY ENGINE V2.6.1 (CURRENT STATE)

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

UNIFIED NICHE LOADING (V2.3)
`src/lib/firestore.ts` loads `fields` AND `layout` from `nicheFields/{nicheSlug}` for EVERY niche. There is no niche blacklist; the original 5 (guesthouse, hotel, apartment, school, health) load from Firestore exactly like custom niches.
`nicheSlug` (the explicit field on the directory document) is the authoritative key. It is used intact — never split on '-' and never stripped of hyphens — so multi-word ids like `restaurant-grill-and-choma-zone` resolve correctly.

LAYOUT SECTION CONTRACT (V2.6)
`[slug].astro` renders: hero, primary_actions, photos, decision_facts, details_table, location, deep_content.
`photos` section: Renders whenever `listing.gallery` has at least one category with photos. If an AI layout omitted `photos`, `[slug].astro` auto-injects it after `primary_actions`.
`tocSections` dynamically includes "Photos" ONLY when `gallery` has photos (no dead anchors).

PHOTO GALLERY (V2.6 - PHASE B RESTORATION)
Gallery images stored on dedicated public storage bucket: `kedirectory-images.firebasestorage.app`.
Thumbnails: Displayed in a responsive, non-stretching grid `repeat(auto-fill, minmax(130px, 160px))` with a fixed 4:3 card aspect ratio. A single photo never stretches full screen.
Accordion Categories: The first category is open by default; subsequent categories are collapsed with photo count badges (e.g. `Bedrooms (4 photos) View ↓`).
Lightbox & Sideways Browsing: Tapping any thumbnail opens the full-size view with `←` and `→` navigation and keyboard arrow keys across all categories.
Standing Gate: Subject to the 14-day lock. Unpaid listings display thumbnails, but tapping one triggers the terminal gate ("Full photo unavailable").

PRIMARY ACTIONS & SOCIAL MEDIA (V2.6)
In `primary_actions`:
- Phone Button (gated-aware)
- WhatsApp Button (gated-aware)
- Website Button: `🌐 Visit Website` (renders if `listing.website` exists; gated-aware)
- Social Badges: Clean, branded badges for Facebook, Instagram, and Twitter/X (open native mobile apps via universal links; gated-aware)

VALUE GUARD & FALLBACK (V2.3)
`hasValue()` hides values that are null, undefined, empty string, 0, boolean, or empty array. Zero-value chips (e.g. "✓ 0") never render.
If a layout section produces zero valid fields but the listing has niche data, `[slug].astro` renders ALL niche keys in that section. This fallback exists in BOTH `decision_facts` and `details_table`.

CORE-5 LAYOUTS (V2.3)
The layouts for guesthouse, hotel, apartment, school and health are generated deterministically in code, not by AI: checkbox-group fields go to `decision_facts`; text/number/dropdown fields go to `details_table`; hero, primary_actions, photos, location and deep_content are always emitted with empty field arrays.

GLOBAL HOMEPAGE AI (V1.9)
Modern compact hero section with AI Search Bar.
Dispatches `open-ai-chat` custom event.
`ChatWidget.astro` listens and sends to backend in `homepage` mode.

PROGRESSIVE DISCLOSURE (V1.8)
Location Description: Truncated to 3 lines with "Read More" toggle.
Business Summary: Truncated to 3 lines with "Read More" toggle in Hero.
Internal Linking: All cross-linking in `<details>` tags at bottom.

DIRECTORY POSITION SORTING & PRICING PRIVACY (V2.5.2)
`src/pages/[directory]/index.astro` sorts `listings` ascending by `directoryPosition` (preserving array order as tie-breaker when unset).
`annualPriceKES` is NEVER displayed on the public website; public cards retain Claimed/Unclaimed badges only.

AI ASSISTANT CHAT WIDGET (V2.8.1 / V2.6.1)
Feature: Floating chat widget on Listing, Directory, and Homepage.
AI Engine: DeepSeek Primary, Gemini Fallback.
Persistence: Chat history saved to `localStorage` with 3-hour expiration.
Memory: Last 5 messages sent as `chatHistory`.
Director Rule: In Directory mode, contacts are limited to first 3 (Premium slots) + "View Full Directory" link.
Owner Story E-E-A-T (V2.6.1 - Phase C): In Listing mode, `ChatWidget.astro` forwards `listingData.ownerStory` to `askDirectoryAssistant` for richer, authentic answers. `ownerStory` is NEVER rendered raw on the public page.
Gated listings (V2.8.1): When gated, contacts are stripped (including regex-stripping phone numbers from `ownerStory`, `blog`, and `faqs`), AI refuses to share phone/WhatsApp, and blocks the 4th question client-side with helpline instructions.

CLAIM & TRIAL WORKFLOW (V2.4 / V2.6)
Unclaimed Listings (`ownerUid: null`):
Orange "Unclaimed" badge + "Claim this business →" button. Page is fully open.
Claimed Listings (`ownerUid` present):
Blue verified checkmark.
Trial fields written on claim approval: `trialStartedAt`, `trialEndsAt`, `actionsLocked: null` (defers to trial date), `aiUpdateCount`, `aiUpdateResetAt`.

STANDING GATE (V2.4 / V2.6) — build-time, in `[slug].astro`
`isGated = verified && ( actionsLocked === true || (actionsLocked === false && actionsUnlockedUntil expired) || (actionsLocked null/absent && trialEndsAt expired) )`.
`actionsLocked === false` keeps the page open while `actionsUnlockedUntil` is in the future.
When gated: Phone, WhatsApp, Website, Social Badges, and Full-size photos open terminal modal ("Contact temporarily unavailable" or "Full photo unavailable"); ChatWidget receives `gated=true`.
Main Page Cover Photo (thumbnail): Updates live and remains visible on the page even when gated.

DYNAMIC FOOTER (V1.6)
Listing & Business Pages: Shows specific business's phone and WhatsApp (gated-aware).
Directory & Home Pages: Shows "Kedirectory Helpline" button.

INTERNAL LINKING MESH (V1.6)
All pages have collapsible internal linking sections to spread SEO authority.

JSON-LD SCHEMAS
Directory pages: LocalBusiness per listing, ItemList (ordered by `directoryPosition`), FAQPage, BreadcrumbList
Individual listings: Niche schema, Article, BreadcrumbList, geo coordinates
Business pages: LocalBusiness, FAQPage, Article
All schemas include `addressCountry: "KE"`

ALL FILES
src/lib/registry.ts — Regex patterns per niche
src/lib/firestore.ts — Firebase Admin, types, getRelatedDirectories(); loads nicheFieldDefs AND nicheLayout; parses blog markdown to bodyHtml
src/lib/schema.ts — JSON-LD generators
src/layouts/BaseLayout.astro — HTML shell, Firebase SDK init
src/components/Header.astro — Sticky header
src/components/Footer.astro — Dynamic footer (gated-aware)
src/components/LocationIntro.astro — Truncated location description
src/components/ChatWidget.astro — AI Assistant widget (gated-aware, forwards `ownerStory`)
src/components/GlobalFaq.astro — Directory-level FAQ accordion
src/components/ListingFaqs.astro — Listing-level FAQ accordion
src/components/BlogArticle.astro — Renders AI-generated blog
src/components/TableOfContents.astro — Dynamic "On this page" menu (includes Photos only when photos exist)
src/components/MapFacade.astro — Lazy-loaded map facade (gated-aware)
src/components/WrittenDirections.astro — Text directions block
src/components/PhoneButton.astro — Call button (gated-aware)
src/components/WhatsAppButton.astro — WhatsApp button (gated-aware)
src/pages/index.astro — Homepage with AI search bar
src/pages/[directory]/index.astro — Directory page with AI cards, sorted by `directoryPosition`
src/pages/[directory]/[slug].astro — Listing page with compact gallery, lightbox browsing, social buttons, and Standing Gate
src/pages/business/[business].astro — Business page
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
Manual triggers remain available via `workflow_dispatch` on GitHub.

CONTACT
WhatsApp: 0741 986 556
Email: stevehungi356@gmail.com