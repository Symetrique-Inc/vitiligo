# PROJECT_MAP — OneVitiligo (onevitiligo.com)

Permanent briefing for future sessions. Written 2026-12-12 from a read of the source at commit `0b1349f` (branch `master`, remote `Symetrique-Inc/vitiligo`). Updated the same day for SEO fixes 1–4: www redirect, `lib/seo.ts`, permanent redirects, biology page move, git-based sitemap.
Everything here was checked in the files unless marked **(unverified)**. Secrets are never recorded; env vars are listed by name only.

Related docs in the repo: `README.md` and `PLACEHOLDERS.md` (older, still use the "Vitiligo Hub" name and are partly out of date), `PROJECT_GUIDE.md` (untracked, a Next.js primer for this repo), `AGENTS.md` (auto-written by `next dev`).

---

## 1. Purpose

- **What**: OneVitiligo is a patient-education site about vitiligo, "an initiative by Symetrique" (`app/about/layout.tsx`). The JSON-LD calls the publisher "Symetrique Inc." (`components/JsonLd.tsx`).
- **Audience**: people with vitiligo, parents of children with vitiligo, and family or partners. The six "journey" guides each target one of these groups. India is the main market: the home title is "…Support in India", and the site has 7 Indian languages and DPDP Act notes.
- **Goals** (from page copy and metadata): give plain-language, medically reviewed information (understanding, treatment, daily living, stigma, research news); point people to dermatologists; collect patient experiences and expert questions later (forms are still front-end only); build trust (advisory board, editorial policy, review stamps).
- **Secondary system**: a password-protected **translation CMS** at `/admin` for editing, approving and publishing translations for 7 languages, stored in MySQL.

## 2. Tech stack

| Area | What | Version (from `package.json` / `node_modules`) |
|---|---|---|
| Framework | Next.js App Router | `next` 16.4.6. Per `AGENTS.md` this version has breaking changes, so read `node_modules/next/dist/docs/` before using Next APIs |
| UI | React | 19.3.0 |
| Language | TypeScript (strict), plus a few JS scripts | `typescript` ^5 |
| Styling | Tailwind CSS v4 via `@tailwindcss/postcss`, plus `app/globals.css` | `tailwindcss` ^4, `@tailwindcss/postcss` ^4.3.5 |
| Animation / icons | `framer-motion` ^14.1.0, `lucide-react` ^1.55.0 | |
| Analytics | `@next/third-parties` (GoogleTagManager), loaded only after cookie consent | ^16.5.1 |
| Database | Prisma ORM to **MySQL** | `prisma` / `@prisma/client` ^5.22.0 |
| Fonts | `next/font/google`: Inter (body), Playfair Display (headings), Caveat (script) | |
| Lint | ESLint 9 flat config + `eslint-config-next` (core-web-vitals + typescript) | |
| Build | `prisma generate && next build --webpack` (Webpack is selected explicitly). `app/sitemap.ts` runs `git log` at build time for `lastmod`; it still builds without git, just with no dates | |
| Hosting | **Hostinger** Node hosting (commit messages, comments in `next.config.ts`, `start:hostinger` script running `server.js`) **(Hostinger setup itself unverified)**. A Docker setup also exists (`Dockerfile`, node:20-alpine, port 3000; `docker-compose.yml` maps 3004 to 3000). `CNAME` = `www.onevitiligo.com`, probably left over from GitHub Pages, since the app needs a Node server **(unverified)** | |
| Tests | None (no test framework). `prisma/test-system.js` is a DB smoke script | |

npm scripts: `dev`, `build`, `start`, `start:hostinger` (custom `server.js`), `lint`, `db:push`, `db:seed`, `db:test`.

## 3. Folder structure

```
/
├─ app/                          App Router: pages, layouts, API routes, metadata routes
│  ├─ layout.tsx                 ROOT: fonts, site-wide metadata, viewport, LanguageProvider, JsonLd, GTM, CookieBanner, skip link
│  ├─ page.tsx                   Home (server component; composes components/landing/*)
│  ├─ globals.css                Tailwind import, CSS vars (brand colours/fonts), polka-dot bg, .bullet-list, print CSS for guides
│  ├─ robots.ts / sitemap.ts     Generated /robots.txt and /sitemap.xml (route list in sitemap.ts; lastmod from git history)
│  ├─ favicon.ico, icon.png, apple-icon.png   App icons (file convention)
│  ├─ <route>/page.tsx           Public pages (see §5). Most are 'use client'
│  ├─ <route>/layout.tsx         Pass-through layouts that exist ONLY to export `metadata` (client pages can't)
│  ├─ admin/                     Translation CMS UI (noindex). login/, translations/{editor,history,import-export,keys,preview}
│  └─ api/
│     ├─ translations/route.ts   PUBLIC GET: published/draft translations for a locale
│     └─ admin/…/route.ts        Auth + translation CMS endpoints (see §4)
├─ components/                   Shared UI (flat), plus feature subfolders:
│  ├─ landing/                   Home sections: LandingHero, LandingFactBand, LandingJourneyCards, LandingSupportPanel, LandingAbout
│  ├─ guide/                     Long-form "guide" kit: GuideHero/TOC/Chapter/Table/Example/Sources/ReviewStamp/RelatedLinks/PrintButton/PigmentDiagram
│  │  ├─ JourneyPageTemplate.tsx Renders the 6 /journey-* pages from data
│  │  └─ journeyData.ts          Content of all 6 journey guides (~1.1k lines)
│  ├─ faq/                       FAQ Centre (FaqCentreClient + hero, nav, accordion, search UI)
│  └─ admin/                     AdminHeader, AdminSidebar, PublishModal, TranslationStatusBadge
├─ content/
│  ├─ siteContent.ts             Typed copy: review stamp, tenMyths, treatmentContent, expertInsightsContent, resourcesContent
│  └─ types.ts                   Content types
├─ data/
│  ├─ faqData.ts                 ACTIVE FAQ source (categories, 94 items, popular IDs)
│  ├─ vth_translations.json      Static translations keyed by block ID "VTH-#####" → {en,hi,mr,bn,ta,te,kn} (1147 IDs)
│  ├─ en_translations.json       Same data keyed by the English sentence → {id, hi, mr, …}
│  ├─ translations.json          LEGACY nested en/hi dictionary (t.nav.*, t.footer.* …)
│  ├─ stories.json, myths.json, topics.json, faqs.json, resources.json, clinical_assumptions.json   (see §9; several unused)
├─ lib/
│  ├─ auth.ts                    PBKDF2 password hashing, hand-rolled HS256 JWT, getAdminUserFromRequest()
│  ├─ prisma.ts                  Prisma singleton; builds DATABASE_URL from DB_* vars when it's absent
│  ├─ dbInit.ts                  Runtime raw-SQL CREATE TABLE IF NOT EXISTS + seeds super admin, languages, keys
│  ├─ translationService.ts      All translation CMS business logic (static class TranslationService)
│  ├─ faqSearch.ts               Client-side FAQ search (normalise, stems, synonyms, ranking)
│  ├─ rateLimit.ts               In-memory login rate limiting
│  ├─ seo.ts                     pageMetadata() helper: full title, canonical, Open Graph, Twitter for every page
│  └─ tokens.ts                  Design tokens object (unused)
├─ prisma/  schema.prisma (MySQL), seed.js, test-system.js, dev.db (SQLite file, tracked in git, not used by the schema)
├─ public/  images/ (heroes, cards, logos), llms.txt (AI-crawler summary), symetrique-logo*.png, leftover create-next-app SVGs
├─ middleware.ts                 Gate for /admin/* and /api/admin/* (checks only that a token exists)
├─ server.js                     Custom Node HTTP server for Hostinger
├─ next.config.ts                @ alias, permanent redirects, low-resource build settings, cacheComponents, partialPrefetching
├─ .claude/launch.json           Dev-server config for Claude's preview tool (`next dev --webpack -p 3000`)
├─ Dockerfile / docker-compose.yml / .dockerignore
└─ README.md, PLACEHOLDERS.md, PROJECT_GUIDE.md, AGENTS.md, CNAME
```

## 4. Architecture

**Rendering.** `app/layout.tsx` wraps every route with `<html lang="en">` → skip link → `LanguageProvider` (client context) → `JsonLd` + `GoogleTagManager` + `<div id="main-content">{page}</div>` + `CookieBanner`.
Each page renders its own `<Header />` and `<Footer />`. There is **no shared public layout**, so every new page must import both.

**Server vs client.** Only the home page and the 6 journey pages are server components. Almost every other page starts with `'use client'` because it calls `useLanguage()`. Metadata for those pages therefore lives in a sibling `layout.tsx`.

**Content sources** (no headless CMS for page copy):
- Mostly **hard-coded English JSX** inside each page, wrapped in `t('English sentence')`
- `components/guide/journeyData.ts` for the journey guides
- `content/siteContent.ts` for expert-insights, resources, the stigma carousel and the doctor checklist
- `data/faqData.ts` for the FAQ Centre and its FAQPage schema

**i18n flow** (`components/LanguageContext.tsx`):
```
t('English text') / tById('VTH-01067', fallback)
  1. dynamic map fetched from GET /api/translations?locale=xx&preview=bool   (DB, published or draft)
  2. static data/en_translations.json (by English text) / vth_translations.json (by VTH ID)
  3. whitespace- and quote-normalised retries
  4. fallback: the English text itself
t.nav.home etc. (legacy object, en/hi only) comes from data/translations.json
```
- The locale is stored in `localStorage['onevitiligo_locale']`. On change, the code sets `document.documentElement.lang`.
- Preview mode comes from `?preview=true` or `localStorage['onevitiligo_preview_mode']` and shows an amber banner.
- The English text is the lookup key: **editing English copy in JSX breaks the link to its translations** unless `data/*_translations.json` and the DB are updated too.

**Admin / DB flow.**
```
app/admin/**  ──fetch──▶ app/api/admin/**/route.ts ──▶ lib/auth.ts (getAdminUserFromRequest)
                                                   └─▶ lib/translationService.ts ─▶ lib/prisma.ts ─▶ MySQL
middleware.ts gates /admin/* (redirects to /admin/login) and /api/admin/* (401) when no cookie or Bearer token is present
lib/dbInit.ts runs on login, setup and editor calls: creates tables with raw SQL and seeds the super admin
```
- Prisma models: `AdminUser`, `SupportedLanguage`, `TranslationKey`, `Translation` (status DRAFT→IN_REVIEW→APPROVED→PUBLISHED, `publishedText` vs `translatedText`), `TranslationHistory`, `TranslationPublishLog`.
- Session cookie: `onevitiligo_admin_session` (7-day token).
- API endpoints: `auth/{login,logout,me}`, `setup` (GET, open until the first admin exists, then needs auth; `?reclassify=true` re-buckets keys), `translations/{editor,keys,approve,publish,revert,history,import,export,stats}`. Full table in `PROJECT_GUIDE.md` §5.

**Main dependency hubs:**
- `Header`, `Footer`, `LanguageContext`: imported by nearly every page.
- `guide/*`: used by understand-vitiligo, treatment-and-care, living-with-vitiligo, latest-developments and the journey template.
- `Breadcrumbs` and `PlaceholderTag`: used by most "classic" pages.

## 5. Page inventory

Canonical domain: `https://www.onevitiligo.com`. "Layout" means the metadata is in that route's `layout.tsx`.

| URL | Entry file | Type | Content source | Metadata |
|---|---|---|---|---|
| `/` | `app/page.tsx` | server | `components/landing/*` (inline JSX + t()) | page |
| `/about` | `app/about/page.tsx` | client | inline JSX; partner form (`#partner`, front-end only) | layout |
| `/understand-vitiligo` | `app/understand-vitiligo/page.tsx` | client | inline JSX + guide kit | layout |
| `/understand-vitiligo/stigma-and-misconceptions` | nested `page.tsx` | client | inline + `StigmaCarousel` (`siteContent.tenMyths`) | layout |
| `/understand-vitiligo/biology` | `app/understand-vitiligo/biology/page.tsx` | client | `BiologyInfographic` | layout |
| `/living-with-vitiligo` | `app/living-with-vitiligo/page.tsx` | client | inline + guide kit | layout |
| `/treatment-and-care` | `app/treatment-and-care/page.tsx` | client | inline + guide kit | layout |
| `/latest-developments` | `app/latest-developments/page.tsx` | client | inline + guide kit | layout |
| `/expert-insights` | `app/expert-insights/page.tsx` | client | `siteContent.expertInsightsContent`, `AskExpertForm` (front-end only) | layout |
| `/resources` | `app/resources/page.tsx` | client | `siteContent.resourcesContent` | layout |
| `/faqs` | `app/faqs/page.tsx` → `FaqCentreClient` | client | `data/faqData.ts` | layout + FAQPage JSON-LD (first 35 items) |
| `/journey-noticed`, `/journey-changing`, `/journey-steady`, `/journey-long-journey`, `/journey-for-my-child`, `/journey-for-loved-ones` | `app/journey-*/page.tsx` → `JourneyPageTemplate` | server page, client template | `guide/journeyData.ts` | page |
| `/medical-advisory-board` | own folder | client | inline | layout |
| `/editorial-policy` | own folder | client | inline | layout |
| `/share` | own folder | client | inline (DPDP placeholder) | layout |
| `/contact` | own folder | client | inline form (front-end only) | layout |
| `/privacy`, `/terms` | own folders | client | inline placeholders ("to be provided by legal") | layout |
| `/admin` → `/admin/translations` (+ `/editor`, `/history`, `/import-export`, `/keys`, `/preview`), `/admin/login` | `app/admin/**` | client | DB via API | noindex |

**Redirects.** All in `next.config.ts`, all permanent (308). Verified on a dev server 2026-12-12.
- Host: `onevitiligo.com/*` → `https://www.onevitiligo.com/*` (keeps path and query). This relies on the host passing the original `Host` header to Node **(unverified on Hostinger)**.
- `/faq`→`/faqs`, `/find-a-doctor`→`/resources`, `/understand/biology`→`/understand-vitiligo/biology`, `/understand`→`/understand-vitiligo`, `/understand/stigma`→stigma page, `/my-life`→`/living-with-vitiligo`, `/treatment`→`/treatment-and-care`, `/global-data`→`/understand-vitiligo#p02-s06`, `/patient-journeys`→`/expert-insights`.
- There are no `redirect()` stub pages any more. The old `/global-data` and `/patient-journeys` pages were deleted.

## 6. Shared elements

- **Header** (`components/Header.tsx`, client):
  - Logo and 8 nav items: Home, About, Understand Vitiligo, My Life & Daily Living, Treatment & Care, Latest Developments, Resources, FAQ's. Labels are hard-coded for all 7 languages in `NAV_ITEMS`.
  - Search modal over a **hard-coded** list of links.
  - Language switcher and mobile menu.
- **Footer** (`components/Footer.tsx`): logo, an Explore column (7 links) and an About column (about, advisory board, editorial policy, partner, contact, privacy, terms). Text uses VTH IDs.
- **CookieBanner**: `localStorage['vitiligo_hub_cookie_consent']` = `all` | essential. It fires the `onevitiligo-cookie-consent` event, and `GoogleTagManager` listens for it.
- **JsonLd** (root): one `@graph` with MedicalOrganization, WebSite and MedicalCondition (Vitiligo, ICD-10 L80).
- **WebMcpTools** (home only): registers a WebMCP "find pages by topic" tool through `document/navigator.modelContext`, if the browser has it.
- **Guide kit**, **Breadcrumbs**, **PlaceholderTag** (visible "[PLACEHOLDER]" chips), **MedicalBadge**, **VideoModal**.
- **Global styles**: `app/globals.css`, with CSS variables `--navy #0B1F6B`, `--royal #1D5FE0`, `--violet #7C5CE0`, `--teal #1FA37A`, `--coral #F2884B`, `--rose #E8456B`, tints, and font variables. Components mostly use **raw hex arbitrary values** (`text-[#0B1F6B]`) rather than these variables.
- **Config**: `next.config.ts`, `tsconfig.json` (`@/*` → repo root), `postcss.config.mjs`, `eslint.config.mjs`, `middleware.ts`, `prisma/schema.prisma`.
- **Environment variables** (names only):
  - `DATABASE_URL`, or `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
  - `JWT_SECRET`, `NEXT_PUBLIC_GTM_ID`
  - `PORT`, `HOSTNAME`, `NODE_ENV`, `UV_THREADPOOL_SIZE`
  - No `.env` file is committed (`.env*` is gitignored).

## 7. SEO state

| Item | Status |
|---|---|
| Titles | ✅ Every indexable page has one, set through `pageMetadata()` as an absolute title "<title> \| OneVitiligo" (the brand isn't repeated if the title already names it). The root template doesn't reach pages nested two levels deep, which is why the helper sets the full title |
| Meta descriptions | ✅ On all indexable pages |
| Canonical | ✅ Absolute `alternates.canonical` on every indexable page (from `pageMetadata()`). Bare domain 301s to www |
| Open Graph | ✅ Every page has title, description, url, siteName, locale (`en_US`), type and image (default `hero-panoramic.jpg`). Next merges metadata shallowly, so pages must always use the helper. Verified in rendered HTML |
| Twitter | ✅ `summary_large_image` with each page's own title, description and image |
| Sitemap | ✅ `app/sitemap.ts`: 23 URLs. `lastmod` = latest git commit touching each route's source files; omitted when git is unavailable at build time (the Docker build excludes `.git`). No changefreq or priority (Google ignores them). New pages must be added to `ROUTES` by hand |
| robots.txt | ✅ `app/robots.ts`: allow `/`, disallow `/api/` and `/admin/`, points to the sitemap. Admin layouts are also `noindex` |
| Structured data | ✅ Site-wide MedicalOrganization, WebSite and MedicalCondition. ✅ FAQPage on `/faqs` (first 35 of 94). ❌ No BreadcrumbList, Article/MedicalWebPage, reviewedBy or dateModified on guides |
| Headings | One `<h1>` per page: inline in pages, or through `LandingHero`, `GuideHero`, `FaqHero` |
| Image alt | ✅ All 24 `next/image` uses have `alt`. No raw `<img>`. Hero images use `priority` |
| URL structure | Clean kebab-case slugs. Understand pages sit under `/understand-vitiligo/`; journeys are flat `/journey-*` |
| Multilingual SEO | ❌ Translation happens **client-side only**. The server HTML is always English with `lang="en"`. There are no per-locale URLs and no `hreflang`, so the 7 languages are not indexable. The WebSite JSON-LD still claims `inLanguage` for all 7 |
| Verification | Google Search Console verification meta in the root layout |
| Mobile / perf | ✅ viewport meta, `next/font` with `display: swap`, responsive Tailwind, WebP home hero, print CSS. ⚠️ Most pages are client components (bigger JS). Several large PNG heroes are in `public/images`. The fixed-attachment polka-dot background may cost paint time on mobile **(unverified)** |
| AI crawlers | `public/llms.txt` (static site summary) |
| Accessibility | Skip link, focus-visible styles, `prefers-reduced-motion`. ⚠️ Duplicate `id="main-content"` (root `div` plus a page `<main>` on home, guide pages and journeys) |

## 8. Conventions to follow

- **New public page**: create `app/<slug>/page.tsx` that renders `<Header/> … <Footer/>`.
  - If it needs `useLanguage()`, mark it `'use client'` and put `metadata` in a sibling pass-through `layout.tsx`, following an existing one.
  - Always set metadata with `export const metadata: Metadata = pageMetadata({ title, description, path })` from `@/lib/seo` (title without the "| OneVitiligo" suffix). Never write `openGraph`/`twitter` by hand: Next's shallow merge would drop the share image.
  - Then add it to `ROUTES` in `app/sitemap.ts` (with its source files), the Header `NAV_ITEMS`/search list or Footer if needed, and maybe `WebMcpTools.SITE_PAGES` and `public/llms.txt`.
- **Long-form guide**: compose `components/guide/*`. For a journey-style page, add a `JourneyPageData` export in `journeyData.ts` and a 20-line page using `JourneyPageTemplate`.
- **Text**: wrap every user-visible string in `t('English text')`, or `tById('VTH-xxxxx', 'English fallback')` for VTH-keyed blocks. Add the translations to `data/en_translations.json` and `data/vth_translations.json`, and add the key to the DB through the admin UI.
- **Imports**: use the `@/` alias from the repo root.
- **Site URL**: use `SITE_URL` / `SITE_NAME` from `@/lib/seo` instead of hard-coding the domain or brand.
- **Components**: PascalCase file names and **named exports** (`export const X: React.FC` or `export function X`). Feature groups go in subfolders.
- **Routes**: kebab-case. Moved or legacy routes get a permanent redirect in `next.config.ts`; don't create `redirect()` stub pages. Update internal links to the final URL.
- **Styling**:
  - Tailwind utilities with the brand hex values (`#0B1F6B` navy for headings, `#1D5FE0` links).
  - `font-serif` (Playfair) for headings, Inter for body.
  - Pastel tint backgrounds.
  - `.bullet-list` plus `.bullet-<colour>` for lists.
- **Icons**: `lucide-react`. **Images**: `next/image` from `/public/images` with descriptive `alt`.
- **API routes**: `route.ts` with named `GET`/`POST`/… exports. Admin routes must call `getAdminUserFromRequest` themselves, because middleware only checks that a token exists. Put logic in `lib/translationService.ts`.
- **Placeholders**: mark unconfirmed content with `<PlaceholderTag>` and log it in `PLACEHOLDERS.md`.
- **Next.js 16**: check `node_modules/next/dist/docs/` first (see `AGENTS.md`).

## 9. Risks and gotchas

1. **Secrets in source.** Hard-coded fallback values (DB user/name/password, JWT secret, a default super-admin password) are in `lib/prisma.ts`, `lib/auth.ts`, `lib/dbInit.ts` and the committed `docker-compose.yml`. The `setup` route also returns the DB host/name. Treat these credentials as exposed: rotate them and move them to env-only. The GTM ID fallback is public and harmless.
2. **Middleware is presence-only**: any cookie value passes it. Security depends on every admin route verifying the token. `/api/admin/setup` runs without auth until an admin exists.
3. **Translations are keyed by English text**: editing a sentence silently drops its translations. There are three overlapping stores (`translations.json` legacy en/hi, `en_translations.json`, `vth_translations.json`) plus the DB.
4. **Runtime schema management**: `lib/dbInit.ts` creates tables with raw SQL that must match `prisma/schema.prisma` by hand. Change both together.
5. **Low-resource build tuning** (`cpus: 1`, `workerThreads: false`, `UV_THREADPOOL_SIZE=2`, `--webpack`) exists for Hostinger thread limits (per comments). Removing it may break deploys.
6. **Next 16 experimental flags**: `cacheComponents`, `partialPrefetching`, `agentFeedback`, `agentUpgrade`. `middleware.ts` is reportedly deprecated in favour of `proxy` (per `PROJECT_GUIDE.md`, **unverified**).
7. **Dead code** (no importers found):
   - Components: AboutSymetrique, AskChatbot, AudienceCards, ContentReviewStamp, CulturalBeliefs, DermatologistSteps, DoctorChecklist, FindDoctorModal, FiveSectionCards, Hero, HomeBeginSection, HomeMythsSection, KeyNumbersLancet, MythsFactsCarousel, QuickHelpIcons, SkinBiologyComparison, SourcesBlock, StarterQuiz, StatBanner, TopicTiles, TreatmentJourneyCycle, TwoPerspectives, UnderstandAccordion, WalkInMySkinTimeline
   - `lib/tokens.ts`
   - Data: `data/clinical_assumptions.json`, plus `faqs.json`, `myths.json`, `topics.json` and `stories.json` (only used by dead components)
   - `StoryFilterGrid`, `WorldMap` (only used by the deleted `/patient-journeys` and `/global-data` pages)
   - Confirm before deleting: the earlier import search was grep-based.
8. **Duplication**: two FAQ datasets (`faqData.ts` is active). Myths exist both in `siteContent.tenMyths` and `myths.json`. Nav links are duplicated across Header `NAV_ITEMS`, the Header search list, Footer, `WebMcpTools`, `sitemap.ts` and `llms.txt`.
9. **Duplicate `id="main-content"`** (root layout and pages), and `<h1>` font sizes differ from page to page.
10. **`prisma/dev.db`** is a tracked SQLite file that does not match the MySQL datasource. It's misleading.
11. **Placeholders still live**: the review stamp in `siteContent.ts` (`[Reviewer name…]`), legal pages, source links, and forms (about partner, contact, ask-the-expert) that don't submit anywhere. The `README` says `/find-a-doctor` is a coming-soon directory, but it now redirects to `/resources`.
12. **Stale generated types**: after deleting or moving a route, `tsc` reports errors from `.next/dev/types/validator.ts` pointing at the old route. These are not source errors; running `next dev` again (or deleting `.next/`) regenerates them.
13. **Hard-coded links in unused components** (`FiveSectionCards`, `AudienceCards`, `StarterQuiz`, `StatBanner`, `QuickHelpIcons`, `data/topics.json`) still point at old URLs such as `/my-life` or `/global-data`. The redirects cover them, but update the links before reusing any of these components.
14. **The public `/api/translations` route** returns `error.message` on 500 and runs DB queries on every non-English page load, with no caching seen.

## 10. Open questions

- Production hosting: Hostinger Node app (via `server.js`) or the Docker container? What deploys on push? There are no CI files.
- Is `CNAME` still used?
- Does Hostinger pass the original `Host` header to Node, so the bare-domain → www redirect in `next.config.ts` fires? Check with `curl -sI https://onevitiligo.com/faqs` after deploy.
- Does the Hostinger build have `.git` available? If not, the sitemap ships without `lastmod`.
- Which branch is production: `master` (current) or `main` (both exist on origin)?
- Is the live DB seeded from `prisma/seed.js`, from `dbInit.ts`, or both? Is the default admin password still active in production?
- Are non-English pages meant to be indexed? If so, locale routes and hreflang are needed.
- Final brand name: "OneVitiligo" (code, metadata) or "Vitiligo Hub" (README, PLACEHOLDERS, cookie key)?
- Who is the medical reviewer, and what are the review dates (still placeholders)?
- Is `WebMcpTools` intentional, and is it used anywhere?
