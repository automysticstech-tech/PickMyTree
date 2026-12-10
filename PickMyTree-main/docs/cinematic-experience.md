# Pick My Tree cinematic experience

## Application

The application root is `PickMyTree-main/`. Its React and Vite frontend uses Wouter routes and a generated TanStack Query client. Express serves the existing catalogue, account, enquiry, and checkout APIs. PostgreSQL and Drizzle hold catalogue and customer records. Auth0 provides mobile OTP, and Razorpay handles payment.

The homepage now uses a single sticky, full-viewport film followed by the existing footer. Scrolling maps to exact frame ranges in either direction. One video element keeps its decoded frame while the next seek completes. The opening poster is preloaded, and the video uses metadata preload and HTTP byte ranges. Desktop and mobile use separate encodes of the same edit. Reduced motion, data saving, a media error, or pausing motion switches the experience to matching stills.

Tamil and English headings animate whole words and have an unfragmented screen-reader equivalent. A chapter rail, mobile chapter menu, and skip link preserve direct access. CTA destinations use the existing public catalogue, Tree Passport, portal, contact form, and visit enquiry. Optional WhatsApp enquiries use `VITE_PUBLIC_WHATSAPP_NUMBER` only when a public E.164 business number has been configured.

Public branding and illustrative images now draw from supplied footage. The public catalogue displays the existing written tree records, and authenticated evidence and image-management workflows retain their record data. The old icon and favicon were removed from active branding. The supplied logo is visible as a conversation image and had no downloadable file in this task. Until the exact file is available, the shared brand renders the plain-text business name. Add the original as one file named `artifacts/pick-a-tree/src/lib/brand-logo.svg`, `brand-logo.png`, or `brand-logo.webp`. The shared configuration then supplies the navigation, authentication screens, customer and administrative shells, footer, cinematic titles, and browser icon.

## Supplied footage and edit

This edition was rebuilt from the five clips uploaded with the refinement brief. Each latest upload has the same SHA-256 as its previously supplied counterpart. There is no separate master in the latest upload. The originals remain in the attachments, and the sequence was assembled from those originals. The 640 × 360 selection source is conformed to the timeline canvas without claiming recovered detail. The master and both web derivatives are 24 fps with 1,364 frames and a duration of 56.833 seconds.

| Visual | Supporting clip | Source time in seconds | Timeline time in seconds |
| --- | --- | --- | --- |
| Drone opening | Family selecting | 0.000–3.500 | 0.000–3.500 |
| Company introduction | Family selecting | 3.500–10.958 | 3.500–10.958 |
| Customer selection and subscription | Customer selecting | 0.000–6.000 | 10.958–16.958 |
| Wooden QR tag | Family selecting | 10.958–14.958 | 16.958–20.958 |
| Seed, roots, shoot and canopy | Growth and maintenance | 1.167–4.917 | 20.958–24.708 |
| Flowering and fruit | Growth and maintenance | 7.417–10.500, with a slower hold from 9.958 | 24.708–28.875 |
| Professional care | Growth and maintenance | 4.917–7.417 | 28.875–31.375 |
| Digital tracking | Growth and maintenance | 10.500–11.958 | 31.375–32.833 |
| Orchard visit | Family visiting and harvesting | 2.958–6.792 | 32.833–36.667 |
| Seasonal harvest | Family visiting and harvesting | 6.792–12.000 | 36.667–41.875 |
| Harvest basket, packaging and transport | Harvesting and delivering fresh | 0.000–4.958 | 41.875–46.833 |
| Doorstep delivery | Harvesting and delivering fresh | 4.958–6.417 | 46.833–48.292 |
| Family tasting and orchard transition | Harvesting and delivering fresh | 6.417–12.500 | 48.292–54.375 |
| Sunset brand finale | Harvesting and delivering fresh | 12.500–14.958 | 54.375–56.833 |

End points are exclusive and displayed in rounded seconds. Frame offsets and bilingual copy are defined in `artifacts/pick-a-tree/src/components/cinema/timeline.ts`. The cut preserves the supplied transitions where they fit the story. The delivery footage shows a family receiving and sharing fruit. The footage illustrates the service, while delivery availability and seasonal quantities follow the selected plan.

FFmpeg applies a modest luma, saturation, and warm highlight adjustment before encoding. The grader preserves luma during the highlight balance step. Frame comparisons include foliage, faces, and indoor delivery footage. The web encodes are H.264 BT.709, 960 × 540 and 640 × 360, with fast-start metadata and a maximum eight-frame keyframe interval. They are roughly 12.5 MB and 6.1 MB respectively. Frame seeking is silent. A separate continuous ambience track can be supplied if desired.

Regenerate from the application root with FFmpeg.

```bash
CINEMA_MASTER_PATH=/path/outside/repository/graded-master.mp4 \
  scripts/prepare-cinema.sh FAMILY_SELECTION.mp4 CUSTOMER_SELECTION.mp4 \
    GROWTH_CARE.mp4 FAMILY_HARVEST.mp4 DELIVERY.mp4
```

Omit `CINEMA_MASTER_PATH` to keep only the web encodes and extracted WebP stills. The production master remains outside Git.

## Build and review

From the application root, use Node.js 24 and pnpm 10.

```bash
pnpm install --frozen-lockfile
PORT=3000 BASE_PATH=/ pnpm run build
```

Serve `artifacts/pick-a-tree/dist/public` with an SPA fallback and route `/api` to Express. Serve `/cinema/` as static assets with HTTP byte ranges enabled. Compress text assets over HTTP and serve HTML and the service entry point with revalidation. Media under a revision directory can be cached immutably. Set `VITE_PUBLIC_ORIGIN` to the approved HTTPS origin for canonical and social metadata. Continue using the existing service and database configuration.

```bash
CINEMA_URL=http://127.0.0.1:3002 \
PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs \
CHROMIUM_PATH=/path/to/chromium \
CINEMA_SCREENSHOTS=/path/to/captures \
node --test scripts/verify-cinema.mjs
```

Use a locally served browser preview with the same-origin API proxy. The visit form browser test intercepts its response to avoid creating a record. Live OTP, payments, and physical-device tests require the corresponding environment or devices.

## Replaced media and cache behavior

The media release is `ffd6b8ee63eed644`. Its revision is derived from the checksums of both films and every poster. The generated manifest drives the HTML preload, runtime media selector, reduced-motion posters, shared brand imagery, and social preview. The production build contains the two MP4s under `artifacts/pick-a-tree/dist/public/cinema/ffd6b8ee63eed644/`.

| Retired URL | Current URL |
| --- | --- |
| `/cinema/journey-desktop.mp4` | `/cinema/ffd6b8ee63eed644/journey-desktop.mp4` |
| `/cinema/journey-mobile.mp4` | `/cinema/ffd6b8ee63eed644/journey-mobile.mp4` |
| `/cinema/opening.webp` and `/cinema/opening-mobile.webp` | The corresponding names under `/cinema/ffd6b8ee63eed644/` |
| Every other flat `/cinema/*.webp` fallback and supporting still | The corresponding name under `/cinema/ffd6b8ee63eed644/` |

An HTTP byte-range request at a nonzero offset returned 206. Browser requests verified the release path and the appropriate desktop or mobile encode. The local app has no service-worker registration. Public CDN behavior is outside the local preview.

### Source verification

SHA-256 values below are abbreviated for readability. The comparison used complete hashes.

| Source clip | Source duration | Source dimensions | SHA-256 prefix |
| --- | --- | --- | --- |
| Family selecting | 15.040 s | 1280 × 720 | `80ee0b84d35f` |
| Customer selecting | 10.027 s | 640 × 360 | `8601acdb3e5a` |
| Growth and maintenance | 15.040 s | 1280 × 720 | `7e2dc53df112` |
| Family visiting and harvesting | 15.040 s | 1280 × 720 | `a30450449bc7` |
| Harvesting and delivering fresh | 15.040 s | 1280 × 720 | `37ab78e23f65` |

## Validation

The workspace typecheck and production build passed. Seven Chromium scenarios passed against the production preview. They covered desktop and mobile media requests, cached reloads, frame seeking in both directions, the flowering cut, Tamil typography, chapter navigation, media failure and reduced-motion fallbacks, private-route entry, the visit enquiry contract, and the authenticated mobile drawer using a session fixture. Seventeen database-backed verification groups passed for scheme management, owner access, and customer service. All versioned media files returned successful responses from the preview.

Three local Chromium lab runs per profile yielded median LCP of 0.36 seconds on desktop and 2.19 seconds on simulated mobile with 150 ms latency, 1.6 Mbps downstream and 4× CPU slowdown. Maximum observed CLS was 0 on desktop and 0.019 on mobile. Safari, Edge, live OTP, live payments, and production CDN behavior remain outside this verification.
