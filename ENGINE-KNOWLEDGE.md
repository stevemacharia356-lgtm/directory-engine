# KNOWLEDGE.md — KEDIRECTORY ENGINE V2.0 (COMPLETE)

## PROJECT OVERVIEW
Astro static site engine for Kenya Accommodation & Business Directory. Reads from Firestore, generates pages for unlimited business niches per location plus standalone business pages. Zero hardcoded content. Live at kedirectory.co.ke. Deployed via GitHub Actions to Firebase Hosting.

## STACK
Astro SSG + Firestore Admin SDK + Firebase Hosting + GitHub Actions + Cloudflare (DNS)

## LIVE DOMAIN
kedirectory.co.ke
Dashboard: admin-dashboard-dc821.web.app
Owner Dashboard: owners.kedirectory.co.ke (NEW)
Google Search Console: verified
Bing Webmaster Tools: verified

## URL STRUCTURE (NEVER CHANGES)
- Directory pages: kedirectory.co.ke/{directory}/
- Individual listing pages: kedirectory.co.ke/{directory}/{slug}/
- Business pages: kedirectory.co.ke/business/{business-slug}/
- Homepage: kedirectory.co.ke/
- About: kedirectory.co.ke/about/
- Privacy: kedirectory.co.ke/privacy/

## AI LAYOUT ENGINE (V1.8) — THE CORE
The Engine is now **100% driven by AI-generated layouts** stored in Firestore (`nicheFields/{nicheSlug}`).
- **Dynamic Directory Cards:** Cards are rendered based on the `directoryCard` array.
- **Dynamic Listing Pages:** The `[slug].astro` page is a pure renderer. It loops through the `listingPage` array.
- **Unknown Means No:** If a field is empty or null, that section is hidden entirely.
- **Fallback:** If an AI layout is missing, the Engine uses a `defaultLayout` fallback.

## GLOBAL HOMEPAGE AI (V1.9)
- **Homepage Design:** Modern, compact hero section with a prominent AI Search Bar.
- **Search Logic:** Dispatches an `open-ai-chat` custom event.
- **Chat Widget Integration:** `ChatWidget.astro` listens for this event and sends the query to the backend in `homepage` mode.

## PROGRESSIVE DISCLOSURE (V1.8)
- **Location Description:** Truncated to 3 lines with a custom "Read More" toggle.
- **Business Summary:** Truncated to 3 lines with a "Read More" toggle in the Hero section.
- **Internal Linking:** All cross-linking sections are inside `<details>` tags at the bottom of the page.

## NICHES (UNLIMITED — DYNAMIC)
Original 5: Guesthouse, Hotel, Apartment, School, Health.
Now supports ANY niche via dynamic Gemini fields and layout from dashboard.

## AI ASSISTANT CHAT WIDGET (V2.7 - PERSISTENT & CONVERSATIONAL)
- **Feature:** Floating chat widget on Listing, Directory, and Homepage.
- **UI:** Built with `ChatWidget.astro`. Renders Markdown and uses a modern bubble layout.
- **AI Engine:** **DeepSeek is the Primary AI**, **Gemini is the Fallback**.
- **Persistence:** The chat history is saved to **`localStorage`** with a **3-hour expiration**.
- **Memory:** The last 5 messages are sent to the backend (`chatHistory`).
- **The Director Rule (Monetization Ready):** In the Directory mode, if a user asks for contacts, it lists ONLY the first 3 (Premium slots) and provides a clickable link to "View Full Directory".

## DYNAMIC FOOTER (V1.6)
- **Listing & Business Pages:** Shows the specific business's phone number and WhatsApp.
- **Directory & Home Pages:** Shows a "Kedirectory Helpline" button.

## INTERNAL LINKING MESH (V1.6)
- Directory, Listing, Homepage, and Business pages all have collapsible internal linking sections to spread SEO authority.

## STRICT CUSTOM NICHE FILTERING (V1.6)
In `src/pages/[directory]/[slug].astro`, custom niche details are strictly filtered.
The engine will **HIDE** any field if its value is:
- `false` (Boolean), `null` or empty string
- `"Other"`, `"Other County"`, `"N/A"`
- Empty arrays

## CLAIM & TRIAL WORKFLOW (V2.0 - NEW)
- **Unclaimed Listings:** If `ownerUid` is null, the engine displays an orange "Unclaimed" badge and a prominent "Claim this business" button linking to `owners.kedirectory.co.ke/claim.html`.
- **Claimed Listings:** If `ownerUid` is present, the engine displays a blue verified checkmark.
- **Action Locking:** The Engine checks the trial status. 
  - If within trial (14 days): Phone, WhatsApp, Map, and Photos are unlocked.
  - If trial expired: Phone, WhatsApp, Map, and Photos are visually locked with a "Contact via Kedirectory" CTA.

## VISUAL REFRESH (V1.5 - V1.9)
- Modern card design: white cards, box-shadow, 12px border-radius
- Sticky header with white background and shadow
- Dark navy footer with white text

## JSON-LD SCHEMAS
- Directory pages: LocalBusiness per listing, ItemList, FAQPage, BreadcrumbList
- Individual listing pages: Niche schema (fallback LocalBusiness), Article, BreadcrumbList, geo coordinates
- Business pages: LocalBusiness, FAQPage, Article

## DATA INTEGRITY & SEO (V1.9.2)
- **URL/Data Sync Rule:** When changing a Firestore document ID, you MUST also update the internal `directory` field inside the document data to match the new ID.
- **Ghost Documents:** Any directory with an empty `listings` array is considered a "ghost" and is safely skipped by the build.
- **Trailing Slash Rule:** All URLs MUST end with a trailing slash (`/`).

## ALL FILES
src/lib/registry.ts — Regex patterns per niche
src/lib/firestore.ts — Firebase Admin, types, getRelatedDirectories(), loads nicheFieldDefs AND nicheLayout
src/lib/schema.ts — JSON-LD generators
src/layouts/BaseLayout.astro — HTML shell, Firebase SDK init
src/components/Header.astro — Sticky header
src/components/Footer.astro — Dynamic footer
src/components/LocationIntro.astro — Truncated location description
src/components/ChatWidget.astro — AI Assistant widget
src/components/GlobalFaq.astro — Directory-level FAQ accordion
src/components/ListingFaqs.astro — Listing-level FAQ accordion
src/components/BlogArticle.astro — Renders the Gemini-generated blog article
src/components/TableOfContents.astro — Collapsible "On this page" menu
src/components/MapFacade.astro — Lazy-loaded map facade
src/components/WrittenDirections.astro — Text directions block
src/components/PhoneButton.astro — Call button
src/components/WhatsAppButton.astro — WhatsApp button
src/pages/index.astro — Homepage with AI search bar
src/pages/[directory]/index.astro — Directory page with compact AI-driven cards
src/pages/[directory]/[slug].astro — Dynamic Listing page
src/pages/business/[business].astro — Business page
astro.config.mjs — site: kedirectory.co.ke
firebase.json — Hosting config (no-cache HTML)
.github/workflows/deploy.yml — CI/CD

## KEY RULES
- Only published directories and businesses rendered
- URLs never change
- Images direct upload, client-side compression
- Markdown parsed at data fetch time
- Geo meta tags on all pages
- HTML cache no-cache, no-store, must-revalidate

## GITHUB SECRETS
FIREBASE_SERVICE_ACCOUNT_BASE64
FIREBASE_TOKEN

## CONTACT
WhatsApp: 0741 986 556
Email: stevehungi356@gmail.com