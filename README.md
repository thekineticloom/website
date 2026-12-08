# The Kinetic Loom — website + editing suite

Cinematic, media-first portfolio site for **The Kinetic Loom** (video production agency), plus a password-protected **editor at `/admin`** that changes text, photos and videos live.

**→ To put it online, follow [READ-ME-FIRST.md](READ-ME-FIRST.md)** (no Terminal needed).

**→ For a one-page overview and a map of every file, see [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md).**

## Stack (all free)
- **React 19 + Vite + TypeScript**: fast, simple, static output
- **Tailwind CSS v4**: styling; theme tokens in `src/styles/tokens.css`
- **Motion** (Framer Motion): logo reveal, dropdown menu, carousel, page and scroll animations
- **React Router**: real URLs for every page, with back/forward working
- **Cloudflare Pages + Pages Functions + R2**: hosting, editor backend, media storage ($0 egress)
- Fonts self-hosted via Fontsource: *Audiowide* (display, as in the mockups), *Michroma* (wide labels), *Manrope* (body, brand font)

## Run locally
```bash
npm install
cp .dev.vars.example .dev.vars   # local admin password
npm run dev:full                 # site http://localhost:5173 · editor http://localhost:5173/admin
```
`npm run dev` runs the site alone (no editor backend; it uses the built-in content).

| Command | What it does |
|---|---|
| `npm run dev:full` | Site + editor backend with local storage |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Build, then serve exactly as Cloudflare will (port 8788) |
| `npm run deploy` | Build and publish to Cloudflare Pages |
| `npm run typecheck` | TypeScript checks for site + functions |
| `npm run compress-video -- in.mov` | Make web-ready MP4/WebM/poster/mobile versions |

## Pages
| URL | What's there |
|---|---|
| `/` | Hero video + animated logo, pathways, industry strips, reviews, CTA |
| `/about` | Looping video + editorial text box + stats |
| `/what-we-do` | Video background + swipeable auto-advancing carousel with synced text |
| `/industries` | Fitness / Small Businesses / Motorsport cards + "Selected work" grid |
| `/industries/:slug` | Dedicated industry page: intro, highlights, Task/Solution/Result case studies, galleries |
| `/process` | Five stages with circular icons, sticky progress row, scroll-driven states |
| `/contact` | CONTACT hero, validated form (saved to Inbox, optional email), email + Instagram buttons |
| `/admin` | The editing suite |

## Where to change things
1. **Normally: `/admin`.** Every text, link, photo and video is editable there, with live preview. Publish makes it live instantly.
2. **In code** (defaults and templates):
   - `src/config/site.config.ts`: all default text, links, email, and which media each section uses
   - `src/data/media.ts`: all default photo/video URLs (`MEDIA_BASE` to point at your R2 domain)
   - `src/content/types.ts`: the content shape (add a field here, then in site.config, and it appears in /admin automatically)

Published content from /admin is deep-merged over these defaults, so new fields you add in code never come out blank.

## How the media rules are handled
- **No flat backgrounds:** every section uses `MediaSection` or `PageBackdrop` (photo or video + gradient scrim / frosted glass).
- **`MediaView`** sets `autoPlay muted loop playsInline` and the `muted` property (iOS needs it). The poster shows instantly underneath. Videos pause offscreen and in hidden tabs, and fall back to the poster on error, reduced motion or data saver. It uses WebM when available and swaps in an optional phone version below 768px.
- `100dvh` + `env(safe-area-inset-*)` keep heroes and menus clear of phone browser bars and notches. `overflow-x: clip` prevents sideways scroll. The carousel uses `touch-action: pan-y` and drag/swipe.
- Tap targets are ≥ 44×44 px. There's a skip link and keyboard-navigable menu (Esc, arrows). `prefers-reduced-motion` is respected throughout.

## Editor backend (Cloudflare Pages Functions in `functions/`)
| Route | Purpose |
|---|---|
| `GET /api/content` | Public: the published content (ETag + no-cache, so edits show instantly) |
| `POST /api/contact` | Public: stores a contact message in R2 `inbox/` |
| `/api/admin/login` | Password → signed HttpOnly session cookie (7 days) |
| `/api/admin/content` | Read / publish content (keeps the last 50 versions in `content/history/`) |
| `/api/admin/upload` | Streams a photo/video (≤ 95 MB) into R2 `uploads/` |
| `/api/admin/media`, `/history`, `/inbox` | Library, versions, messages |
| `GET /cdn/uploads/...` | Serves uploads with HTTP Range (video seeking) until a media domain is set |

Secrets: `ADMIN_PASSWORD`, `SESSION_SECRET`. Binding: R2 `MEDIA` → bucket `tkl-media`.

## Placeholder media
The bundled photos in `public/media/images` are cropped from your design mockups. The background videos in `public/media/videos` are slow push-in loops made from those photos. Swap them all for real footage in /admin.
