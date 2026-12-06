# Knowledge Base — KEDIRECTORY ENGINE V2.4 (CURRENT STATE)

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
If the layout has no `photos` section, the gallery does not render. As of 2026-12-06 a one-time data patch ensured every directory's stored layout carries a `photos` section (see OPERATIONAL NOTES — the layout's read-source was not re-verified, so persistence across rebuilds is unconfirmed).
The `photos` section's full-size view is subject to the STANDING GATE (V2.4); thumbnails always render.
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

AI ASSISTANT CHAT WIDGET (V2.8)
Feature: Floating chat widget on Listing, Directory, and Homepage.
AI Engine: DeepSeek Primary, Gemini Fallback.
Persistence: Chat history saved to `localStorage` with 3-hour expiration.
Memory: Last 5 messages sent as `chatHistory`.
Director Rule: In Directory mode, contacts are limited to first 3 (Premium slots) + "View Full Directory" link.
Homepage mode reads the `system/semantic_index` JSON built by `rebuildSemanticIndex`.
Gated listings (V2.8): `ChatWidget` takes a `gated` prop. When gated in listing mode, the phone/whatsapp/phoneDisplay fields are stripped from the context payload sent to `askDirectoryAssistant`, so the model cannot return them; after 3 answered user questions (counted from persisted history, survives reload inside the 3-hour window) further questions are blocked with a helpline instruction. Live behaviour of the cap and the strip is NOT yet verified on a live gated page (committed e01a781).

CLAIM & TRIAL WORKFLOW (V2.4)
Unclaimed Listings (`ownerUid: null`):
Orange "Unclaimed" badge.
Orange "Claim this business →" button linking to `owners.kedirectory.co.ke/claim.html?dir=...&id=...`.
Page is fully open — contact and photos are NOT gated for unclaimed listings; gating applies only to claimed listings.
Claimed Listings (`ownerUid` present):
Blue verified checkmark.
Claim button hidden.
Standing (paid vs lapsed) decides gating via the STANDING GATE below.
Trial fields written on claim approval: `trialStartedAt`, `trialEndsAt`, `actionsLocked`, `aiUpdateCount`, `aiUpdateResetAt`.

STANDING GATE (V2.4) — build-time, in `[slug].astro`
`isGated = verified && ( actionsLocked === true || (actionsLocked null/absent && trialEndsAt expired) )`.
`actionsLocked === false` forces the page open (paid / renewed); null/absent defers to the trial date. Only a claimed listing can ever be gated. This supersedes the V2.2 binary claimed/unclaimed lock model — the earlier statement "no component reads `actionsLocked`; expiry is not enforced" is obsolete.
When gated: `PhoneButton`, `WhatsAppButton`, `MapFacade`, `Footer` receive `gated=true` → contact actions open the terminal modal ("Contact temporarily unavailable") instead of dialing/linking; gallery thumbnails stay visible but tapping one opens the terminal modal ("Full photo unavailable") instead of the lightbox; `ChatWidget` receives `gated=true` (see V2.8 above).
When not gated: everything open — lightbox works, contact dials, full AI context.
Terminal modal: capture-phase delegated click listener on `[data-gated]`; no "proceed" button; the helpline button reuses the footer's protected helpline.

DYNAMIC FOOTER (V1.6)
Listing & Business Pages: Shows specific business's phone and WhatsApp.
Directory & Home Pages: Shows "Kedirectory Helpline" button.
On gated listing pages the footer contact is intercepted by the STANDING GATE (V2.4).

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
src/components/ChatWidget.astro — AI Assistant widget (V2.8 gated)
src/components/GlobalFaq.astro — Directory-level FAQ accordion
src/components/ListingFaqs.astro — Listing-level FAQ accordion
src/components/BlogArticle.astro — Renders AI-generated blog
src/components/TableOfContents.astro — Collapsible "On this page" menu
src/components/MapFacade.astro — Lazy-loaded map facade (gated-aware)
src/components/WrittenDirections.astro — Text directions block
src/components/PhoneButton.astro — Call button (gated-aware)
src/components/WhatsAppButton.astro — WhatsApp button (gated-aware)
src/pages/index.astro — Homepage with AI search bar
src/pages/[directory]/index.astro — Directory page with AI-driven cards
src/pages/[directory]/[slug].astro — Dynamic Listing page with Claim button + STANDING GATE (V2.4)
src/pages/business/[business].astro — Business page
astro.config.mjs — site: kedirectory.co.ke
firebase.json — Hosting config (no-cache HTML)
.github/workflows/deploy.yml — CI/CD

KEY RULES
Only published directories and businesses rendered.
URLs never change.
Owner gallery photos: client-side compression (800px / JPEG 0.7) then upload via the Cloud Function callable `uploadOwnerGalleryPhoto` (server-side Admin SDK write) — NOT a client-side Storage upload. The admin dashboard has no gallery UI (removed).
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

OPEN / UNVERIFIED (recorded as facts, cause not determined)
Owner-gallery stored IMAGES do not display in the browser: opening a saved photo's `src` URL in a tab returns the body `{"detail":"Internal server error"}`; an in-page `fetch` of the same URL returns HTTP 403; reproduces on the laptop and on a phone using mobile data. The mephi lightbox shows only the alt caption over a blank area; the New Joy thumbnail is a broken-image icon. The WRITE side (the callable) succeeded and produced a URL + alt. Cause not determined; OPEN.
Maleo Grill's public page renders no Photo Gallery section; its stored `gallery` value was not captured this session, so empty-vs-present is unconfirmed.
The photos-section fix was a one-time Firestore data patch inserting `{section:"photos"}` after `primary_actions` in each directory document's `nicheLayout.listingPage`. This doc states the layout source is `nicheFields/{nicheSlug}`; whether `[slug].astro` reads the directory doc's `nicheLayout` or a `nicheFields`-derived value at build time was not re-verified. If `firestore.ts` overwrites `directory.nicheLayout` from `nicheFields` during build, the patch may not survive future rebuilds. UNVERIFIED.
A V2.5 code guard that would inject a `photos` section in `[slug].astro` when the layout lacks one was NOT deployed (its commit reported "no changes added to commit"); the gallery renders via the data patch above instead.
`firebase deploy --only storage` after pinning the bucket in `directory-dashboard/firebase.json` errored on expired CLI credentials (`firebase login --reauth` required); whether the redeploy after re-auth completed is unconfirmed (no success output captured).
From the user's browser, a request to `api.deepseek.com/chat/completions` returned a Chinese spam/QR page (`luoli001.com`, `github.com/luoli001/luoli`, `luoli001@gmail.com`) instead of a JSON API response; the same endpoint called server-side inside Cloud Functions (alt/summary/FAQ generation) returned valid AI output. Recorded as observed results; cause not determined; OPEN.

CONTACT
WhatsApp: 0741 986 556
Email: stevehungi356@gmail.com