KNOWLEDGE.md — KEDIRECTORY ENGINE V2.3 (CURRENT STATE)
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
LAYOUT SECTION CONTRACT (V2.3)
`[slug].astro` renders ONLY these sections: hero, primary_actions, photos, decision_facts, details_table, location, deep_content.
A layout section with any other name is ignored and its fields do not render.
If the layout has no `photos` section, the gallery does not render.
The `deep_content` section ignores its `fields` array; it always renders FAQs + blog.
VALUE GUARD & FALLBACK (V2.3)
`hasValue()` hides values that are null, undefined, empty string, 0, boolean, or empty array. Zero-value chips (e.g. "✓ 0") never render.
If a layout section produces zero valid fields but the listing has niche data, `[slug].astro` renders ALL niche keys in that section. This fallback exists in BOTH `decision_facts` and `details_table`.
Current consequence: on niches whose stored layout names differ from their stored data names, the same values appear twice — once as Quick Facts chips and once as Details rows. This is the Engine's present behaviour.
CORE-5 LAYOUTS (V2.3)
The layouts for guesthouse, hotel, apartment, school and health are generated deterministically in code, not by AI: checkbox-group fields go to `decision_facts`; text/number/dropdown fields go to `details_table`; hero, primary_actions, photos, location and deep_content are always emitted with empty field arrays. Field names are copied directly from the stored `fields`, so layout and data always match for these niches.
GLOBAL HOMEPAGE AI (V1.9)
Modern compact hero section with AI Search Bar.
Dispatches `open-ai-chat` custom event.
`ChatWidget.astro` listens and sends to backend in `homepage` mode.
PROGRESSIVE DISCLOSURE (V1.8)
Location Description: Truncated to 3 lines with "Read More" toggle.
Business Summary: Truncated to 3 lines with "Read More" toggle in Hero.
Internal Linking: All cross-linking in `<details>` tags at bottom.
NICHES (UNLIMITED — DYNAMIC)
Original 5: Guesthouse, Hotel, Apartment, School, Health.
Now supports ANY niche via dynamic AI fields and layout from dashboard.
AI ASSISTANT CHAT WIDGET (V2.7)
Feature: Floating chat widget on Listing, Directory, and Homepage.
AI Engine: DeepSeek Primary, Gemini Fallback.
Persistence: Chat history saved to `localStorage` with 3-hour expiration.
Memory: Last 5 messages sent as `chatHistory`.
Director Rule: In Directory mode, contacts are limited to first 3 (Premium slots) + "View Full Directory" link.
Homepage mode reads the `system/semantic_index` JSON built by `rebuildSemanticIndex`.
CLAIM & TRIAL WORKFLOW (V2.2)
Unclaimed Listings (`ownerUid: null`):
Orange "Unclaimed" badge
Orange "Claim this business →" button linking to `owners.kedirectory.co.ke/claim.html?dir=...&id=...`
Call/WhatsApp/Map/Gallery are visually LOCKED with "Contact for Claimed Businesses" CTA
Claimed Listings (`ownerUid` present):
Blue verified checkmark
Claim button hidden
Call/WhatsApp/Map/Gallery UNLOCKED
Trial fields (`trialStartedAt`, `trialEndsAt`, `actionsLocked`) are written to the listing when a claim is approved. No component currently reads `actionsLocked`; expiry is not enforced anywhere in the system today.
DYNAMIC FOOTER (V1.6)
Listing & Business Pages: Shows specific business's phone and WhatsApp.
Directory & Home Pages: Shows "Kedirectory Helpline" button.
INTERNAL LINKING MESH (V1.6)
All pages have collapsible internal linking sections to spread SEO authority.
STRICT CUSTOM NICHE FILTERING (V1.6)
In `[slug].astro`, custom niche details are strictly filtered. Hidden if value is:
`false` (Boolean), `null`, empty string
`"Other"`, `"Other County"`, `"N/A"`
Empty arrays
VISUAL REFRESH (V1.5 - V1.9)
Modern white cards, box-shadow, 12px border-radius
Sticky header with white background and shadow
Dark navy footer with white text
JSON-LD SCHEMAS
Directory pages: LocalBusiness per listing, ItemList, FAQPage, BreadcrumbList
Individual listings: Niche schema (fallback LocalBusiness), Article, BreadcrumbList, geo coordinates
Business pages: LocalBusiness, FAQPage, Article
All schemas include `addressCountry: "KE"`
DATA INTEGRITY & SEO (V1.9.2)
URL/Data Sync: When changing a Firestore doc ID, update the internal `directory` field to match.
Ghost Documents: Empty `listings` array = ghost directory, safely skipped.
Trailing Slash: All URLs MUST end with `/`. Confirmed in `firebase.json`.
ALL FILES
src/lib/registry.ts — Regex patterns per niche
src/lib/firestore.ts — Firebase Admin, types, getRelatedDirectories(); loads nicheFieldDefs AND nicheLayout for ALL niches; parses blog markdown to bodyHtml
src/lib/schema.ts — JSON-LD generators
src/layouts/BaseLayout.astro — HTML shell, Firebase SDK init
src/components/Header.astro — Sticky header
src/components/Footer.astro — Dynamic footer
src/components/LocationIntro.astro — Truncated location description
src/components/ChatWidget.astro — AI Assistant widget
src/components/GlobalFaq.astro — Directory-level FAQ accordion
src/components/ListingFaqs.astro — Listing-level FAQ accordion
src/components/BlogArticle.astro — Renders AI-generated blog
src/components/TableOfContents.astro — Collapsible "On this page" menu
src/components/MapFacade.astro — Lazy-loaded map facade
src/components/WrittenDirections.astro — Text directions block
src/components/PhoneButton.astro — Call button
src/components/WhatsAppButton.astro — WhatsApp button
src/pages/index.astro — Homepage with AI search bar
src/pages/[directory]/index.astro — Directory page with AI-driven cards
src/pages/[directory]/[slug].astro — Dynamic Listing page with Claim button
src/pages/business/[business].astro — Business page
astro.config.mjs — site: kedirectory.co.ke
firebase.json — Hosting config (no-cache HTML)
.github/workflows/deploy.yml — CI/CD
KEY RULES
Only published directories and businesses rendered.
URLs never change.
Images direct upload, client-side compression.
Markdown parsed at data fetch time.
Geo meta tags on all pages.
HTML cache no-cache, no-store, must-revalidate.
GITHUB SECRETS
`FIREBASE_SERVICE_ACCOUNT_BASE64`
`FIREBASE_TOKEN`
OPERATIONAL NOTES
Deploy timeout on flaky/IPv6 networks (`ConnectTimeoutError`, generic "unexpected error"): run `set NODE_OPTIONS=--dns-result-order=ipv4first` in the same CMD window, then deploy.
If `rebuildSemanticIndex` fails with `ERR_NAME_NOT_RESOLVED`, it is a transient DNS failure; retry from the Admin console with `firebase.functions().httpsCallable('rebuildSemanticIndex')({})`.
Pushing to the Engine repo automatically triggers the GitHub Actions build; no manual `firebase deploy` is needed for the Engine.
CONTACT
WhatsApp: 0741 986 556
Email: stevehungi356@gmail.com