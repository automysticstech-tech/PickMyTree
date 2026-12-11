# Pick My Tree cinematic experience

## Application

The application root is `PickMyTree-main/`. Its React and Vite frontend uses Wouter routes and a generated TanStack Query client. Express serves the existing catalogue, account, enquiry, and checkout APIs. PostgreSQL and Drizzle hold catalogue and customer records. Auth0 provides mobile OTP, and Razorpay handles payment.

The homepage now uses a single sticky, full-viewport film followed by the existing footer. Scrolling maps to exact frame ranges in either direction. One decoder feeds a native-size canvas. The canvas retains the last displayed picture while the browser seeks the latest requested frame. Stale frames from a different chapter or the wrong scroll direction are discarded, and the typography follows the displayed chapter. The opening poster remains visible until a positive-time seek completes because Chromium can expose a black frame on its initial loadeddata event. The video uses metadata preload and HTTP byte ranges. A single rendition stays mounted across viewport changes. Reduced motion, data saving, or a media error switches the experience to matching stills.

Tamil and English headings animate whole words and have an unfragmented screen-reader equivalent. A chapter rail, mobile chapter menu, and skip link preserve direct access. CTA destinations use the existing public catalogue, Tree Passport, portal, contact form, and visit enquiry. Optional WhatsApp enquiries use `VITE_PUBLIC_WHATSAPP_NUMBER` only when a public E.164 business number has been configured.

Public branding and illustrative images now draw from supplied footage. The public catalogue displays the existing written tree records, and authenticated evidence and image-management workflows retain their record data. The old icon and favicon were removed from active branding. The supplied logo is visible as a conversation image and had no downloadable file in this task. Until the exact file is available, the shared brand renders the plain-text business name. Add the original as one file named `artifacts/pick-a-tree/src/lib/brand-logo.svg`, `brand-logo.png`, or `brand-logo.webp`. The shared configuration then supplies the navigation, authentication screens, customer and administrative shells, footer, cinematic titles, and browser icon.

## Automatic storytelling and interaction

On a fresh homepage visit, the opening source poster covers decoder startup. The first valid orchard frame then starts muted native playback through `HTMLVideoElement.play()`. The browser's video frame callback updates the canvas and picks the active title and chapter. A single animation-frame loop maps the decoded media clock to scroll position, pins the displayed title and fades it near the next cue. Buffering holds the last decoded frame and scroll position. A play request rejected by browser policy leaves the frame visible and enables an explicit play gesture. If video frame callbacks are unavailable or stop arriving while the film plays, the canvas uses the same media element clock.

Manual input pauses that clock and makes scroll position the input to the same timeline. The decoder handles one in-flight seek at a time and services the latest scroll target after it finishes. Automatic playback only seeks to position the opening, a replay or a mode handoff. The decoder states are loading, automatic playback, manual scrolling, paused, buffering and completed.

Wheel or swipe input switches to manual scrubbing. Clicking, touching, keyboard interaction, or hiding the tab pauses automatic movement immediately. The pause preserves the most recently displayed frame and freezes title animations. Native focus movement remains available for keyboard users. Chapter links intentionally switch back to manual control and jump to the requested section. Pressing Resume starts automatic movement from the current position. Refreshing near the opening starts the film again. A refresh deeper in the story, a return from an application route in the same tab, or browser history preserves manual exploration. If the decoder makes no progress for 10 seconds while loading, playing or seeking, the page switches to stills and offers Retry film. Reduced motion, data saving and decode errors use the existing stills, with no automatic scroll. The finale holds its last frame and offers a deliberate Replay action.

The source is 56.83 seconds long. Each cue specifies a target reading time. The player derives a native playback rate per cue and keeps a 0.25× minimum to limit how far short shots can be stretched. The first 4.5-second beat is reserved for the moving drone shot. In an unattended Chromium capture, the full run lasted 139.88 seconds, crossed every cue, made zero seeks after startup, and held the final frame. The company introduction lasted 27.72 seconds, the delivery chapter lasted 21.96 seconds and the finale lasted 14.51 seconds. The browser loaded only the current release of the film. An HTTP byte-stall check held the displayed picture and scroll position until delivery resumed. A simulated autoplay policy rejection left the opening frame visible and accepted the user’s play gesture.

Bilingual titles follow the delivery source cuts from orchard to packing, transport, doorstep, and family tasting. On narrow portrait displays, the packing, doorstep, and tasting scenes use wider framing across the full viewport width so the centred cover crop does not lose important subjects. The backdrop uses the corresponding source poster. The existing film edit and media revision are unchanged.

The full-screen film retains the existing 720p edition and artwork. This edition is silent, so the controls cover playback, chapters, progress and the catalogue shortcut. Confirmed source, asset hashes and delivery configuration are below.

## Supplied footage and edit

This edition was rebuilt from the five clips uploaded with the refinement brief. Each latest upload has the same SHA-256 as its previously supplied counterpart. There is no separate master in the latest upload. The originals remain in the attachments, and the sequence was assembled from those originals. The 640 × 360 selection source is conformed to the timeline canvas without claiming recovered detail. The edit and web rendition are 24 fps with 1,364 frames and a duration of 56.833 seconds.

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

End points are exclusive and displayed in rounded seconds. Frame offsets and bilingual copy are defined in `artifacts/pick-a-tree/src/components/cinema/timeline.ts`. The cut preserves the supplied transitions where they fit the story. The delivery footage shows a family receiving and sharing fruit. The footage illustrates the service, while delivery availability and seasonal quantities follow the selected plan. The uploaded delivery clip covers sorting and packing, aerial vehicle travel, a handoff to one adult, and unboxing and tasting with the father and two children. It also contains the orchard return and sunset. It does not contain box loading, the seven-person family from the supplied visual references, or the requested group pullback.

FFmpeg raises lower luma values by up to three code values and preserves source chroma and highlight levels. The H.264 output retains the clips’ limited range, BT.709 primaries, sRGB transfer, and SMPTE 170M matrix. Frame comparisons include the sky, foliage, faces, and delivery footage. The web rendition is 1280 × 720 H.264 with fast-start metadata and a maximum eight-frame keyframe interval. It is 50.4 MB at a measured 7.09 Mbps average. Lossless temporary segments feed a single lossy CRF 16 encode with a 7 Mbps VBV ceiling and a 14 Mb buffer. This preserves the 1280 × 720 framing and 24 fps of the four native HD sources. Frame seeking is silent. A separate continuous ambience track can be supplied if desired.

Regenerate from the application root with FFmpeg.

```bash
CINEMA_MASTER_PATH=/path/outside/repository/graded-master.mp4 \
  scripts/prepare-cinema.sh FAMILY_SELECTION.mp4 CUSTOMER_SELECTION.mp4 \
    GROWTH_CARE.mp4 FAMILY_HARVEST.mp4 DELIVERY.mp4
```

Omit `CINEMA_MASTER_PATH` to keep only the web encode and extracted WebP stills. The optional lossless graded edit is a separate working asset, outside Git. The five unchanged upload files are archived separately with their full SHA-256 checksums.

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

The media release is `d9f671f7a77b19ea`. Its revision is derived from the checksum of the film and every poster. The generated manifest drives the HTML preload, browser decoder, reduced-motion posters, shared brand imagery, and social preview. The production build serves one MP4 from `/cinema/d9f671f7a77b19ea/journey.mp4`. It removes the earlier `ffd6b8ee63eed644` desktop and mobile renditions from the build. A byte request at a nonzero offset returned HTTP 206 in Cloud. Hosting should revalidate the HTML, retain byte-range responses and cache the revision directory immutably.

### Source verification

SHA-256 values below are abbreviated for readability. The comparison used complete hashes.

| Source clip | Source duration | Source dimensions | SHA-256 prefix |
| --- | --- | --- | --- |
| Family selecting | 15.040 s | 1280 × 720 | `80ee0b84d35f` |
| Customer selecting | 10.027 s | 640 × 360 | `8601acdb3e5a` |
| Growth and maintenance | 15.040 s | 1280 × 720 | `7e2dc53df112` |
| Family visiting and harvesting | 15.040 s | 1280 × 720 | `a30450449bc7` |
| Harvesting and delivering fresh | 15.040 s | 1280 × 720 | `37ab78e23f65` |

## Quality and playback validation

SSIM against the lossless, source-colour graded edit was 0.987855 for the new release and 0.952636 for the previous 540p encode scaled to the same size. The luminance-only grade preserved an aerial sky sample exactly in the lossless intermediate, removing visible highlight contours introduced by the earlier colour treatment.

Representative native browser canvas copies were compared with the corresponding source frames for the aerial, flowering, orchard visit, and delivery shots. The original files and the graded edit are separate assets. The 640 × 360 selection clip remains limited by its source detail, and display scaling above the native resolution cannot add detail.

The browser tests cover the first rendered orchard frame, incremental wheel movement, rapid reversals, pause/resume, mobile interaction, viewport changes across the former rendition breakpoint, and refreshes. Very slow connections can delay a requested scene. The canvas retains the last available frame during that delay, then displays the latest decoded target. Intermediate requests can be coalesced during rapid scrolling. Safari, physical phones, and production CDN behavior were outside the Cloud browser checks.
