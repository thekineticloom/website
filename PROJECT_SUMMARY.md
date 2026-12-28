# The Kinetic Loom website: project summary

**What it is.** The portfolio site for The Kinetic Loom (TKL), a video production and photography studio in Bengaluru. Every section sits on a photo or looping video. A password-protected editor at `/admin` changes all text, photos and videos live, keeps version history and holds the contact-form Inbox. Built with React 19, Vite, TypeScript, Tailwind CSS v4, Motion and React Router.

**Where it's hosted.** GitHub repo `thekineticloom/website` → Cloudflare Pages project `tkl-website` (builds `npm run build` into `dist/` on every push to `main`, so **main is live**). Domain `thekineticloom.com` (Cloudflare Registrar + DNS; www redirects to the apex). The backend is Cloudflare Pages Functions (`functions/`), with uploads and inbox stored in R2 bucket `tkl-media`. Secrets `ADMIN_PASSWORD` and `SESSION_SECRET` are set in the Cloudflare dashboard. A weekly OWASP ZAP scan runs from GitHub Actions. Never touch `team.thekineticloom.com` or the Studio app.

## File map (paths are under `src/` unless noted)
- `main.tsx`: routes (pages load on demand) · `pages/*.tsx`: one thin file per page that stacks its sections
- `sections/home/`: `HeroSection` full-screen video hero · `ServicesIntro` "What we do" + buttons · `WorkIntro` "What we've done" + View work button · `GalleryReel` looping clips block + View gallery button · `CaseStudies` (hidden until one is complete)
- `sections/shared/`: `CtaBand` "Ready to work with us?" · `Testimonials` reviews · `Footer` reach us, TKL monogram, copyright
- `sections/about/AboutHero` · `sections/what-we-do/`: `ServicesShowcase`, `ServiceText`, `ServiceSlides`, `useServiceCarousel` (slide state, auto-advance, swipe)
- `sections/gallery/`: `GalleryGrid` portrait tiles (2/3/4 across); a piece with a full film opens `components/ui/FilmPlayer` · `GalleryMore` "Have a project in mind?" WhatsApp/Contact + form buttons · page `pages/Gallery.tsx` at `/gallery` (Industries pages removed Dec 2026; `/industries*` 301-redirects to `/gallery` in `functions/_middleware.ts`)
- `sections/process/`: `ProcessStageBar` sticky icons · `ProcessSteps` · `sections/contact/`: `ContactHero`, `ContactFormSection`, `ContactForm`, `FormField`, `ReachUsLinks`, `contactForm.ts` (checks + sending)
- `components/backgrounds/`: `MediaView` photo/video player (autoplay rules, posters, pause offscreen) · `MediaSection` · `PageBackdrop` · `PhotoCarousel` · `scrims.ts`
- `components/motion/`: `Reveal` fade-up on scroll · `useHeroParallax` hero scroll fade · `ease.ts` the one easing curve
- `components/layout/`: `Layout` · `Header` · `MenuButton` · `SiteMenu` (one list, wide titles) · `DesktopNav` · `menuLinks.ts` (menu order: Home, About Us, What We Do, Gallery, Our Process, Contact) · `LoadingCurtain`
- `components/ui/`: `TextLink` underlined links over films (no boxes) · `RunLine` running light in the menu · `SmartLink` · `PageIntro` · `DisplayTitle` · `Icons` · `Logo` + `logoPaths.ts`
- `lib/`: `hooks.ts` screen size, reduced motion, data saver · `mediaGuard.ts` blocks right-click/long-press save and drag on photos and videos (not in /admin; text stays copyable; `.media-shield` clear layer in `MediaView`, `PhotoCarousel`, `ClientLogos`) · `scroll.ts` hide-bar-on-scroll, scroll spy, #hash jump · `links.ts` safe links · `seo.ts` + `pageMeta.ts` titles/descriptions · `theme.ts` day/night
- `styles/`: `index.css` imports the rest · `tokens.css` fonts, colours, themes · `base.css` · `components.css` pills, glass · `scrims.css` · `typography.css` · `utilities.css` · `running-light.css` · `effects.css` (also gallery block scrim + film player) · `admin.css`
- `content/`: `types.ts` content shape · `merge.ts` published over defaults · `ContentProvider.tsx` · `config/site.config.ts` default text (Our Process background = the home hero video; `merge.ts` swaps the old published coffee-foam loop for the hero video) · `data/media.ts` default media (gallery clips in `public/media/gallery/` as desktop 720×1280 + phone 540×960, no audio; CTA photos in `public/media/cta/`). `merge.ts` `upgradeToGallery` drops old published industries content and repoints old links
- `admin/`: `siteMedia.ts` finds every photo/video in the content (with where it shows) · `builtInMedia.ts` every file shipped in `public/media` · `AdminApp` editor (Media library lists everything on the site now with Replace / Open section, spare built-in files, then uploads marked "On the site"; the Library picker offers "On the site now" and "Your uploads") (live preview with Phone / Tablet / Desktop switch, remembered; full-screen Preview button on phones; fills missing alt text on Publish) · `FieldEditor` · `MediaField` (drop → optimise → upload; alt field with counter) · `api.ts` · `labels.ts` · `path.ts`
- `admin/optimise/`: in-browser, free optimisation of every dropped file. `image.ts` photos → WebP (JPG/PNG fallback), max 2400 px + 1280 px phone copy, strips GPS/camera data, reads iPhone HEIC in Safari · `video.ts` videos → H.264 MP4 1920 px max, ≤30 fps, no sound, + 960 px phone copy, via WebCodecs + Mediabunny (MPL-2.0, lazy-loaded only in the editor; falls back to uploading as-is with free HandBrake tips) · `pipeline.ts` optimise + upload + auto poster · `alt.ts` SEO alt text and file names from the file name or the section (e.g. "… by The Kinetic Loom, Bengaluru")
- `functions/`: `_middleware.ts` security headers, per-page SEO, 404s · `sitemap.xml.ts` (pages + lastmod from last Publish + every photo/video poster per page, from `pageImages()` in `lib/pageMeta.ts`) · `api/content.ts` · `api/contact.ts` · `api/admin/*` login, content, history, inbox, media, upload · `cdn/[[path]].ts` (refuses other websites embedding uploads; no-Referer requests like Google still allowed) · `_lib/util.ts`
- Root: `public/` media, favicon, `boot.js` (theme + reload guard), `_headers`, `_routes.json` · `.github/workflows/zap-scan.yml` · `README.md`, `READ-ME-FIRST.md` setup guides

## December 2026 update
- Opening video: `moto-wide.mp4` (desktop) and `phone-opening.mp4` (phone). Swap it in /admin → Home hero → Background.
- `lib/links.ts`: the link `whatsapp` becomes a wa.me link once Site → WhatsApp number is set; until then the button is "Contact us" → `/contact`. An empty label hides a home button.
- `lib/complete.ts`: case studies (home), packages (What We Do) and their menu links stay hidden until fully filled in. Reviews show a role only. No client names, logos or prices anywhere.
- Gallery pieces (`GalleryPiece`): silent preview + optional full film. `admin/FilmField.tsx` uploads the MP4 untouched, so it keeps its sound (95 MB limit, stored in R2).
- `content/merge.ts` `upgradeForNiche` replaces old published defaults and retired files; `/api/content` serves the upgraded copy.

## Wording rule
- Write as two partners talking to one owner: plain words, facts someone could check, contractions. Skip studio clichés (cinematic, obsessive, story, scroll-stopping). When a default text changes, add the old one to `src/content/oldWording.ts` and raise `RULES` in `functions/api/content.ts`.
- The studio works with brands of every kind. Don't limit headlines, titles or descriptions to particular industries. Gallery categories only describe a piece.

## Design rules
- **Layout:** the owner likes the current page structure, section order and placement. Don't change them unless asked.
- **Fonts:** the brand kit's Inter Tight Bold for titles (`font-title`, `h-display`, `.statement`) and Inter for text, variable and self-hosted. Titles are in sentence case.
- **Colours:** brand kit "Blackened Steel", tokens in `styles/tokens.css`: Black steel `#0E0F10` backgrounds, Panel black `#17191B`, Plate `#2A2D30`, Line steel `#383D42` second button, Raw steel `#5C6268` edges, Soft grey `#A3AAB0`, Brushed `#C6CBD0` main button, Cold white `#E9ECED` text. Square corners only. On the site the logo is a small one-colour Cold white silhouette with no box behind it (owner's choice); the share card and icons keep the original on Cold white. Pattern: angled plates with one lit edge (`.plates` in the footer, `.threads` in the opening).
- **Theme:** follows the device setting (no toggle). One look for both: a nearly neutral dark shade over media, only as strong as the text needs. No colour tint or filter on footage.
- **Motion:** one easing curve, `cubic-bezier(0.22, 1, 0.36, 1)`. The home film opens through angled steel plates that slide apart (`.threads`). Sections fade up 28 px over 0.9 s once; big pictures open from the bottom (`Unveil`). Hero words rise one by one. A thin running light circles the current menu item and home/CTA buttons (9 s per lap). CTA photos cross-fade every 5 s. No hero slide on phones. Reduced-motion users get still posters and no animation.
- **Phone first:** 44 px tap targets, safe-area padding, top bar hides on scroll down. Phone changes must leave desktop as it is unless asked.

## Open issues
- Placeholder content: photos cropped from mockups (unknown origin), push-in loop videos, no full films yet. Replace with real work in `/admin`.
- The desktop opening film (`pitch-opening`) is real footage in its original colour. Keep clips with recognisable people out of the repo until they are cleared.
- Phone number unknown; PIN code unconfirmed (560003?). Google Business Profile verification postponed.
- Web3Forms key: check it is pasted in `/admin` → Site & contact details, so form messages also arrive by email.
- Optional hardening: Cloudflare Access email-code gate on `/admin`, 2FA on Cloudflare and GitHub.
- No trademark registered for the name yet.
