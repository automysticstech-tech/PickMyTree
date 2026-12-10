# Pick My Tree cinematic experience

## Application and scope

The repository's main branch carries an application ZIP. The feature branch first tracks its extracted contents under `PickMyTree-main/`, then applies the cinematic changes in a separate commit. Use that directory as the application root.

The public site is a React and Vite single-page app with Wouter routes and a generated TanStack Query client. Express handles the catalogue, enquiries, checkout and account APIs. Drizzle uses PostgreSQL for catalogue records, plan terms, adoption orders, customer activity, role grants and consent records. Auth0 mobile OTP and server-side role and MFA checks control account and staff access. Razorpay handles payment, and Replit object storage is used for uploaded catalogue media and certificates. The managed deployment routes `/api` to Express and serves the built frontend with a history fallback.

The homepage and public navigation now use the forest, ivory and gold palette, the existing repository wordmark, and local Cormorant Garamond and Noto Sans Tamil subsets. The homepage, navigation and contact enquiry support English and Tamil. Language preference is stored locally. Other existing pages retain their current content language and workflows. Public chapters link to the existing catalogue, Tree Passport, portal and contact routes. The site requests orchard visits through the validated enquiry API, with availability confirmed separately by the team. The tree profile preview uses actual catalogue records when present. The care preview is marked as a demonstration and links to authenticated updates.

The work uses the existing checkout, account, dashboard and staff routes. It adds no database migration. Page-level code splitting defers checkout, staff and other route code until needed.

## Media and scene times

Both uploaded full-film files exceeded the Cloud attachment transfer limit of 32 MiB. The available clips were inspected with FFprobe, scene detection and sampled frames. All four are H.264 MP4 at 24 fps with AAC audio. The vision reference supplied the palette and creative direction. This build retains the repository logo.

| Source | Resolution | Duration | Original size |
| --- | --- | --- | --- |
| `Family_selecting_mango_tree_subs…_1078352d.mp4` | 1280×720 | 15.04 s | 18.53 MB |
| `Customer_selecting_tree_at_orchard_48afdf59.mp4` | 640×360 | 10.03 s | 3.92 MB |
| `Mango_tree_growth_and_maintenance_678c1688.mp4` | 1280×720 | 15.04 s | 18.13 MB |
| `Family_visiting_and_harvesting_m…_2a6aa074.mp4` | 1280×720 | 15.04 s | 16.28 MB |

The times below are offsets in the supplied supporting clips. End times are exclusive. Selection and care include brief original in-camera transitions.

| Chapter | Source | Source timestamps |
| --- | --- | --- |
| Aerial opening | Family selection | 0.000–3.500 s |
| Enter the orchard and choose a tree | Customer selection | 0.000–6.000 s |
| Wooden identity tag | Family selection | 10.958–14.958 s |
| Seed, shoot and canopy | Growth and care | 1.167–4.917 s |
| Flowering | Growth and care | 7.417–9.958 s |
| Fruit on the branch | Growth and care | 9.958–10.500 s, held at one-third speed in the edit |
| Farm care | Growth and care | 4.900–7.417 s |
| Family visit | Family visit and harvest | 2.950–6.792 s |
| Fruit picking | Family visit and harvest | 6.792–11.958 s |
| Orchard to home | Family visit and harvest | Basket poster at 13.000 s |
| Closing orchard view | Growth and care | Orchard poster at 13.400 s |

The growth edit is 190 frames at 24 fps. Its bilingual cues start at 0.000, 0.500, 1.250, 1.830, 2.750, 3.750, 6.290 and 6.830 seconds. The footage shows a short flowering-to-fruit transition. The edit labels fruit development and leaves harvest readiness to the separate harvest chapter. Packaging, doorstep delivery, family-at-home and sunset footage can be integrated after the complete film is available in a transferable format. The wooden tag appears as part of the film. The public profile preview links to the real catalogue, and private records require sign-in.

Web assets are generated with FFmpeg. H.264 MP4 uses fast-start metadata, short keyframe intervals, capped bitrates and 960px and 640px widths where the source permits. The selection clip is shared at its native 640px width. Audio stays muted unless a customer opts in, and the growth edit is silent. Only the opening poster is preloaded on the homepage. Other clips are discovered near the viewport, and playback pauses when offscreen or when the tab is hidden. Reduced-motion and data-saving preferences use posters, with manual play available on the opening. Desktop scroll scrubs the growth clip in both directions. On smaller screens, the keyboard-accessible slider exposes the same timeline without pinning the page.

Regenerate the media from the original supporting clips with FFmpeg.

```bash
scripts/prepare-cinema.sh FAMILY_SELECTION.mp4 CUSTOMER_SELECTION.mp4 GROWTH_CARE.mp4 FAMILY_HARVEST.mp4
```

The optimized clips and posters are committed under `artifacts/pick-a-tree/public/cinema/`. Keep the full-resolution originals externally. Bilingual content and cue times live in `src/components/cinema/timeline.ts` within the frontend.

## Build and deployment

From the application root, use Node.js 24 and pnpm 10.

```bash
pnpm install --frozen-lockfile
PORT=3000 BASE_PATH=/ pnpm run build
```

Use the existing API and static-host deployment. Serve `artifacts/pick-a-tree/dist/public` with an SPA fallback for application paths. Route `/api` to Express and serve `/cinema/` as static files with HTTP range support and an MP4 content type. Enable Brotli or gzip on text assets. Cache hashed `/assets/` files long-term and let stable `/cinema/` filenames revalidate between releases. Set the build-time `VITE_PUBLIC_ORIGIN` to the approved HTTPS origin to add the home canonical URL, social image and structured website data. Preserve the existing deployment's database, Auth0, Razorpay, and object storage configuration.

For local validation, use the configured development API on 3001 and the Vite web service on 3000, with a same-origin `/api` proxy. The Cloud onboarding helpers under `/workspace/.pickmytree-cloud` supply these startup settings. Use a development database for any write tests.

The browser checks use Playwright and Chromium. Install Playwright in a tooling directory or use the environment's existing installation. Run against the locally served frontend with its API proxy.

```bash
CINEMA_URL=http://127.0.0.1:3000 \
PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs \
CHROMIUM_PATH=/path/to/chromium \
node --test scripts/verify-cinema.mjs
```

Set `CINEMA_SCREENSHOTS` to save the checked views. The browser form test intercepts the enquiry response so it can run without creating test records. Separately, the local PostgreSQL-backed API was checked for consent validation and enquiry persistence. An authenticated sign-in, real payment, public deployment and testing on physical mobile devices require the corresponding environment or device.

## Changed files

Paths in this table are relative to the application root.

| Path | Change |
| --- | --- |
| `artifacts/pick-a-tree/src/pages/home.tsx` | Cinematic chapters, live tree listings, identity and care previews, delivery journey and existing CTAs |
| `artifacts/pick-a-tree/src/components/cinema/timeline.ts` | Bilingual scene content, media source trims and edited growth cue times |
| `artifacts/pick-a-tree/src/components/cinema/playback.tsx` | Viewport-aware film playback, controls, poster fallback and bidirectional growth seeking |
| `artifacts/pick-a-tree/src/components/cinema/language.tsx` | Persistent English and Tamil selection |
| `artifacts/pick-a-tree/src/components/cinema/seo.ts` | Homepage metadata and optional production canonical and structured website data |
| `artifacts/pick-a-tree/src/components/cinema/cinema.css` and `fonts/` | Responsive cinematic theme, font subsets and their licenses |
| `artifacts/pick-a-tree/src/components/site/site-shell.tsx` | Public header, translations, mobile navigation and skip link |
| `artifacts/pick-a-tree/src/components/site/enquiry-form.tsx` and `src/pages/info.tsx` within the frontend | Bilingual contact form and preselected visit enquiries |
| `artifacts/pick-a-tree/src/App.tsx` | Language provider and route-level lazy loading |
| `artifacts/pick-a-tree/index.html` | Homepage poster preload, public metadata and zoom-enabled viewport |
| `artifacts/pick-a-tree/public/cinema/` | Optimized MP4s and WebP posters |
| `scripts/prepare-cinema.sh` | Repeatable FFmpeg asset production |
| `scripts/verify-cinema.mjs` | Browser regression checks and screenshot capture |
| `docs/cinematic-experience.md` | Architecture, timestamps, validation and deployment |

## Validation results

The workspace typecheck and production build passed. Five Chromium browser scenarios passed, including forward and reverse scrubbing, mobile and Tamil navigation, keyboard seeking, poster fallbacks, visit form validation and existing route guards. The catalogue and browser enquiry tests used isolated fixtures. Seventeen existing database-backed verification groups passed across scheme management, owner access and customer service. The local visit API rejected missing consent, persisted a valid visit enquiry, and returned an enquiry acknowledgement. The test record and its consent event were removed afterward. The static preview returned HTTP 206 for an MP4 range request.

These are local Chromium laboratory results against the production build on Vite preview. Each device used three fresh browser contexts. The mobile profile used a 390 × 844 viewport, 150 ms latency, 1.6 Mbps download throughput and 4× CPU slowdown.

| Profile | Median LCP | Maximum CLS across runs |
| --- | --- | --- |
| Desktop | 0.31 s | 0.063 |
| Throttled mobile | 2.15 s | 0.0013 |

The opening was the only MP4 fetched in the initial viewport. The homepage's main JavaScript bundle is 469 kB uncompressed and 143 kB gzip, compared with 1,069 kB and 312 kB in the original app build. Field Core Web Vitals and INP await measurements from deployed traffic.
