# Khatwa — official website · موقع «خطوة»

The official, bilingual (Arabic-first + English) static website for **Khatwa
(خطوة)** — a free daily *group* Quran wird app for Android.

It hosts the landing page, the Privacy Policy and the Terms of Service, and is
published with **GitHub Pages** straight from this repository (no build step).

## Live URLs

| Page | Arabic | English |
| --- | --- | --- |
| Landing | https://7sn-17.github.io/ | https://7sn-17.github.io/en/ |
| Privacy | https://7sn-17.github.io/privacy | https://7sn-17.github.io/en/privacy |
| Terms | https://7sn-17.github.io/terms | https://7sn-17.github.io/en/terms |

## Structure

```
.
├── index.html            # Arabic landing (root, RTL)
├── privacy.html          # Arabic privacy policy   → /privacy
├── terms.html            # Arabic terms            → /terms
├── 404.html              # bilingual not-found page
├── robots.txt
├── sitemap.xml
├── en/                   # English mirror (LTR)
│   ├── index.html
│   ├── privacy.html
│   └── terms.html
├── data/
│   └── download-stats.json # mirrored release counters (read by the hero, no API)
├── assets/
│   ├── css/site.css      # the design system (tokens from the app)
│   ├── js/site.js        # theme + language toggles, stats mirror, store links
│   ├── js/analytics.js   # Umami Cloud events (cookieless, no-throw)
│   ├── js/clarity-tags.js # Microsoft Clarity tags + mirrored events (safe)
│   └── img/              # coloured icon set (96–512), favicon, og-image.jpg (1200×630)
│       ├── stores/       # official APKPure & Uptodown logos (self-hosted)
│       └── showcase/     # App-tour gallery: 6 cards + wide banner (WebP + JPG)
├── .github/workflows/
│   └── update-download-stats.yml # rebuilds data/download-stats.json every 10 min
└── tool/
    ├── make_assets.mjs   # regenerates the icons/favicon (not the OG image)
    ├── optimize_showcase.mjs # resizes the App-tour art (WebP + JPG, dev-only deps)
    ├── build_download_stats.mjs # sums the release counters into the mirror above
    ├── stamp_assets.mjs  # content-hashes the CSS/JS links (cache-busting)
    └── check_site.mjs    # link / structure / accessibility sanity check
```

## Landing highlights

- Premium emerald hero card with the real **coloured** app icon, dual downloads
  (64-bit `Khatwa.apk` / 32-bit `Khatwa-armeabi-v7a.apk`) and an honest stats
  strip: latest version, APK size, total downloads and Android compatibility.
- The stats (latest version, APK sizes, total downloads) come from a
  **same-origin mirror** — `data/download-stats.json`, rebuilt every 30
  minutes by a GitHub Actions workflow — never from the GitHub API in the browser.
  See *Download statistics mirror* below.
- Glass sticky header with scroll-shrink and a **centred pill nav** on desktop.
  The brand is an icon tile + the Arabic wordmark over a small Latin one; the
  action group is three compact 38px glass controls — language (`EN` / `ع`), the
  theme toggle and the hamburger. **There is no download text link in the
  header**: on mobile the hamburger opens a drawer with large nav targets and a
  prominent full-width gold **«تحميل التطبيق»** CTA plus the 32-bit secondary
  link (the drawer is the only place a mobile visitor needs to reach the APK).
  Focus trap, Escape to close and body scroll lock are handled in `site.js`.
- A «قريبًا على» / "Coming soon to" strip under the hero announcing the
  **APKPure** and **Uptodown** builds (see *Store badges* below).
- An interactive **App tour** — a wide brand banner plus a carousel of seven real
  app screens, with arrows, dots, a caption lightbox and a gentle auto-advance
  (see *App tour (showcase gallery)* below).
- Scroll-reveal animations that respect `prefers-reduced-motion` and are
  **visible without JavaScript** (the hidden state is gated on a `.js` class).
- Zero tap-highlight on mobile (`-webkit-tap-highlight-color: transparent` +
  `touch-action: manipulation`).

## App tour (showcase gallery)

Below the hero and the «قريبًا على» strip the landing page carries a generated
**App tour**: a wide brand banner and a **carousel of six app screens**,
presented as the finished marketing cards they are — each already carries its own
background, heading and phone mock-up, so each is framed **once** (never nested
inside a second phone bezel).

| # | File (`assets/img/showcase/`) | Screen | Baked heading (Arabic) |
| --- | --- | --- | --- |
| 1 | `showcase-01` | Today / wird | وردك اليومي.. مو لحالك بعد اليوم |
| 2 | `showcase-02` | Groups | اقرأ مع رفقاتك وكملوا سوا |
| 3 | `showcase-03` | Create group | أنشئ مجموعتك بخطوات بسيطة |
| 4 | `showcase-04` | Mushaf tab | تابع من حيث وقفت |
| 5 | `showcase-05` | Mushaf reader (tafsir & reading tools) | مصحف يفهمك ويسمّعك |
| 6 | `showcase-06` | Ranking | منافسة حلوة بتشجّعك تكمّل |
| — | `showcase-wide` | Wide brand banner (feature graphic) | خطوة صغيرة… تبني عادة عظيمة |

Every image ships as **WebP (primary) + JPEG (fallback)** through one `<picture>`,
with `loading="lazy" decoding="async"` and explicit `width`/`height`, so the
gallery adds **no layout shift**. The six cards are `810×1440` (downscaled from
1080×1920 — never upscaled) and the banner is the owner's own `1024×500` feature
graphic, kept at its own size (a larger target would upscale it, which the
optimizer refuses). WebP is **48–61 KB** per image and the JPEG fallback
**82–117 KB**; the whole folder is ~1.1 MB.

### How it behaves

- **Mobile** is a native **scroll-snap** row (the platform's own gesture); from
  **620 px** up the **arrows and dots** drive it. A **gentle auto-advance** runs
  only while the gallery is on screen in a visible tab, **pauses** on hover and on
  keyboard focus, and **stops for good** the moment the visitor scrolls, taps a
  dot/arrow or otherwise takes over; it is **disabled** under
  `prefers-reduced-motion`.
- **Without JavaScript** the row is still a swipeable row and every card is an
  ordinary `<a>` to the full-size artwork — the arrows and dots are simply not
  shown (they are gated on the `.js` class).
- **Lightbox:** opening a card opens an accessible modal — close on Esc, backdrop
  or the button; `←`/`→` (direction-aware) and prev/next buttons; **swipe** on
  touch; a `n / 6` counter and a caption taken from the card's own `alt`. It traps
  focus, returns focus to the card on close and locks the page scroll.
- **Accessibility:** every image carries a real Arabic/English `alt`, every
  control is a labelled native `<button>`, focus rings stay visible, and the
  lightbox is a labelled `role="dialog" aria-modal="true"`.
- **Analytics:** opening a card fires Umami **`tour-open`** with a `shot`
  property (`1`–`6`). Additive only — Umami, Clarity and `analytics.js` are
  untouched.

### Replacing or adding art

The images are **generated once and committed**; the site itself has no build
step.

```bash
npm i --no-save jpeg-js @jsquash/webp wasm-feature-detect   # dev-only, not in CI
node tool/optimize_showcase.mjs [srcDir] [outDir]           # Lanczos3 → WebP + JPG
node tool/stamp_assets.mjs                                  # re-hash the CSS/JS links
```

`tool/optimize_showcase.mjs` only **scales** the source cards (no crop, no
redraw), writing `showcase-01…06.{webp,jpg}` and `showcase-wide.{webp,jpg}`. To
add or reorder a card, edit the `JOBS` table at the top of that file, re-run it,
then add/update the matching `<li class="tour-item">` in `index.html` **and**
`en/index.html` — each needs its own `alt` text, and the **dots count must match
the cards** (one `data-tour-dot` per card; the lightbox counter follows the DOM
order).

## Download statistics mirror

The hero's stats — latest version, both APK sizes and «إجمالي التحميلات» /
"Total downloads" — are **never read from the GitHub API in the visitor's
browser**. GitHub's API is rate-limited (60 requests/hour per IP) and adds a slow
extra round trip; the numbers instead live in one small, committed,
same-origin file: **`data/download-stats.json`**.

### How it is rebuilt (GitHub Actions)

`.github/workflows/update-download-stats.yml` runs **every 10 minutes**
(`*/10 * * * *`), on every human push to `main`, on demand
(`workflow_dispatch`), and — optionally — on a `release` `repository_dispatch`
the app repo can fire after publishing, so the counters move within seconds
rather than up to ten minutes.

> **Two deliberate choices.** The job carries
> `if: github.event_name != 'push' || github.actor != 'github-actions[bot]'` so
> the bot's own commit can never re-trigger it — that is what makes the `push`
> trigger safe rather than a loop. And the commit message is **not** marked
> `[skip ci]`: the repository's Pages deployment runs as a workflow
> (`pages-build-deployment`), so `[skip ci]` can suppress the very deploy that
> publishes the new numbers.
>
> **Observed:** after the `push:` trigger is first introduced, GitHub's event
> index can take a push or two before it starts firing for this workflow. If a
> commit does not refresh the counters, run it once by hand
> (**Actions → Download stats → Run workflow**) — after that it fires on every
> push to `main`, verified by a real bot commit (`fb3330f`).

```bash
node tool/build_download_stats.mjs            # what CI runs (needs gh + GH_TOKEN)
node tool/build_download_stats.mjs --stdout   # print instead of writing
node tool/build_download_stats.mjs --in releases.json   # offline, from a fixture
```

`tool/build_download_stats.mjs` paginates the releases with
`gh api repos/7sn-17/khatwa/releases?per_page=100 --paginate` and sums
`download_count` for **only the two installers**:

| Asset | Counted as |
| --- | --- |
| `Khatwa.apk` | `arm64-v8a` |
| `Khatwa-armeabi-v7a.apk` | `armeabi-v7a` |

Everything else a release can carry — `update.json`, `*.fptc` OTA hotfixes,
`patch.json`, `baselines.tar.gz` and GitHub's own source archives — is
**deliberately excluded**: the figure is app *installs*, not hotfixes. Drafts are
skipped, and the newest non-prerelease release supplies the `latest` block
(plus `version_code`, read from that release's `update.json` when it is
available).

`updated_at` only moves when the numbers actually change, so a run that finds
nothing new leaves the file **byte-identical** and the commit step is skipped —
no three-hourly commit noise.

### Schema

```json
{
  "schema": 1,
  "source": "github:7sn-17/khatwa",
  "updated_at": "2026-12-15T00:15:30Z",
  "total_downloads": 199,
  "by_abi": { "arm64-v8a": 183, "armeabi-v7a": 16 },
  "releases": 6,
  "latest": {
    "tag_name": "v1.0.4",
    "version": "1.0.4",
    "version_code": 11,
    "published_at": "2026-12-13T22:22:47Z",
    "assets": {
      "arm64-v8a": { "name": "Khatwa.apk", "size": 29731642 },
      "armeabi-v7a": { "name": "Khatwa-armeabi-v7a.apk", "size": 27466480 }
    }
  }
}
```

### How the page reads it

In `assets/js/site.js`:

- **source 1, the mirror:** `fetch("/data/download-stats.json", { cache: "no-cache" })`
  — the absolute path works from `/` **and** `/en/` (Pages answers `304` when
  the file has not changed), and the document is kept in `localStorage`
  (`khatwa-stats-v3`) so a repeat visit **paints instantly**;
- **source 2, the live API — only when the mirror is stale.** GitHub's cron
  scheduler does **not** fire for this repository (verified: zero `schedule`
  runs across every 10-minute boundary for many hours, while `push`,
  `workflow_dispatch` and `repository_dispatch` all work), so the mirror only
  moves on a push or a manual run. If the mirror's `updated_at` is more than
  **20 minutes** old, the page reads the same public releases API the workflow
  reads — one request, **~9 KB gzipped**, hard-throttled to **once per browser
  per 20 minutes** via `sessionStorage`. The moment the mirror starts moving
  again this path stops being taken, and it can be deleted on its own;
- the mirror is **always** revalidated — on load, every **5 minutes** while the
  page stays open, and whenever the tab regains focus. There is deliberately no
  stale-cache gate: freshness beats saving one conditional request on a 285-byte
  file;
- if **neither** source can be read and there is no cache, the static values in
  the HTML stand and downloads stays an honest **«—»** — a number is never
  invented;
- a muted line under the stats reads «آخر تحديث للعداد: …» / "Counter last
  updated: …", localized (`ar-u-nu-latn` / `en-GB`) from the mirror's
  `updated_at`, with a `title` noting it refreshes automatically. Its height is
  reserved, so filling it in costs **zero layout shift**;
- **a small refresh control** sits at the end of that line. Pressing it forces
  an immediate mirror check **and bypasses the API throttle**, spins while it
  works and re-enables after — a brief warm tint means the fetch failed. It is
  hidden without JavaScript, so it is never a dead control.

> **If GitHub's scheduler ever starts working**, the API fallback simply stops
> triggering and the mirror becomes the only source again. To drop the fallback
> entirely, delete `loadFromApi` / `fromReleases` and the `mirrorIsStale` branch
> in `loadStats` — nothing else depends on them.

## Contact icons

The footer (all seven pages) and the landing FAQ render contact as **three
icon-only buttons in one row** — no labels, nothing written on screen, and never
a raw identifier:

| Service | Button | Glyph |
| --- | --- | --- |
| Email | brand emerald `#0e5a4f` | Font Awesome `envelope` |
| WhatsApp | `#25D366` | Font Awesome brand `whatsapp` |
| Telegram | `#2AABEE` | Font Awesome brand `telegram` |

```html
<div class="contact-icons">
  <a class="contact-icon contact-icon--email" href="mailto:…"
     aria-label="البريد الإلكتروني" title="البريد الإلكتروني"><svg …/></a>
  …
</div>
```

All three are identical **44×44 circles** (`border-radius: 50%`,
`overflow: hidden`, flex-centred), same gap, same glyph weight — the only thing
that differs is the brand colour. Hover lifts a button onto a gold ring; focus
draws the emerald ring. `.section-head .contact-icons` centres the row in the FAQ.

**Glyphs are inline Font Awesome Free 7.3.1 SVGs** (`viewBox` `0 0 512 512` /
`0 0 448 512`), so the official artwork ships with the page: no extra stylesheet,
no webfont, no third-party request, nothing render-blocking. Each one sits in a
**fixed 20px box** and the SVG's own `preserveAspectRatio` (`xMidYMid meet`)
scales and centres it — so the 448-wide WhatsApp canvas is fitted by height and
centred, not stretched, and all three keep the same optical height dead centre
in their tile. (`width: auto` is avoided on purpose: an inline SVG without
`width`/`height` attributes has no reliable intrinsic width in every engine,
which is how a glyph ends up off-centre inside its tile.)

**Accessibility:** with no visible text, each button carries a real
`aria-label` **and** a `title` tooltip (AR/EN per page), and the glyph is inside
an `aria-hidden` span so it is never announced. `mailto:` for email,
`target="_blank" rel="noopener noreferrer"` for the two messengers, and
`contact-email` / `contact-whatsapp` / `contact-telegram` still fire in Umami and
mirror to Clarity.

> **Attribution:** icons are **Font Awesome Free** by Fonticons, Inc.
> (<https://fontawesome.com>, free licence: icons **CC BY 4.0**, fonts SIL OFL
> 1.1, code MIT). The WhatsApp and Telegram marks are trademarks of their
> owners and are used only to identify those services (nominative use), exactly
> like the self-hosted APKPure / Uptodown logos.

To seed the file by hand (e.g. after adding a release), run the tool locally and
commit `data/download-stats.json`, or trigger the workflow from
**Actions → Download stats → Run workflow**.

## Store badges (coming soon)

The landing page carries a small «قريبًا على» / **"Coming soon to"** strip under
the hero announcing that Khatwa is **coming soon to APKPure and Uptodown**. Until
the store listings exist, each card is deliberately **disabled**: it is not a
link, it is not focusable, it carries `data-disabled="true"` (the CSS hook — not
`aria-disabled`, which ARIA 1.2 deprecates on a plain `<article>`) and a gold
«قريبًا» / "Soon" pill — so the page never shows a broken or dead store link.

### Official store logos (self-hosted)

Both files live in `assets/img/stores/` and are **never hotlinked** at runtime.

| File | Store | Source (exact URL) | Format |
| --- | --- | --- | --- |
| `apkpure.png` | APKPure | `https://image.winudf.com/v2/image/YWRtaW5fU2xpY2UgMS5wbmdfMTUzOTE1MjYwNTY0MQ/icon.png?w=512&fakeurl=1&type=.png` (APKPure's own CDN) | 512×512 PNG |
| `uptodown.png` | Uptodown | `https://stc.utdstc.com/favicon.png` (Uptodown's own CDN) | 192×192 PNG, transparent |

- These are the stores' **real, coloured marks**, used **unmodified** (no
  recolour, no greyscale, no mask) under each store's own name only **to
  identify the store** the app will be published on (nominative use). APKPure and
  Uptodown are trademarks of their respective owners; this repo claims no
  affiliation beyond listing the app.
- APKPure's current mark is the **green** "A" (its own wordmark paints ".com" in
  green); Uptodown's is the **teal** chevron (`#00AAD5`). Each logo sits on a
  white rounded tile, so both read correctly on the light **and** dark themes
  without touching the artwork.

### Adding the two links later (one line)

Paste the published URLs in **one** place — the `STORES` object at the top of
`assets/js/site.js`:

```js
var STORES = {
  apkpure: "https://apkpure.com/…",   // ← paste the APKPure listing URL
  uptodown: "https://uptodown.com/…"  // ← paste the Uptodown listing URL
};
```

Alternatively set `data-store-url="https://…"` on the matching
`<article class="store-card">` in `index.html` and `en/index.html` (either place
works). The moment a URL is non-empty, `site.js` turns that card into a real,
keyboard-focusable link (`target="_blank" rel="noopener noreferrer"`), removes
`data-disabled`, hides the «قريبًا» pill and enables the hover/focus styles.
An empty URL keeps the disabled card exactly as designed.

## Analytics (Umami Cloud + Microsoft Clarity)

The website uses two privacy-conscious tools: **[Umami Cloud](https://umami.is/)**
for cookie-less, aggregate traffic analytics, and **Microsoft Clarity** for
heatmaps and session recordings.

**Umami Cloud** — dashboard **https://cloud.umami.is** → website
**"Khatwa — خطوة"**, website id **`656e3f40-df70-45b8-b2e8-3d13e5a94e90`**.

- The tracker lives **once, right before `</body>` on every page**, ahead of
  `assets/js/analytics.js`:
  `<script defer src="https://cloud.umami.is/script.js" data-website-id="656e3f40-df70-45b8-b2e8-3d13e5a94e90"></script>`.
  Pageviews, referrers, UTM, devices, countries, sessions and bounce/visit
  metrics are **automatic**.
- **Static clicks** use `data-umami-event="name"` with short properties
  (`data-umami-event-lang`, `data-umami-event-placement`); **dynamic events**
  use `umami.track(name, props)` in `analytics.js`.
- **One click is never counted twice**: Umami tracks `[data-umami-event]`
  itself, `analytics.js` never re-tracks those, and its outbound listener skips
  them.
- It is **progressive enhancement**: if `cloud.umami.is` is blocked, every call
  is a silent no-op (a ≤ 5 s queue flushes once `umami` appears) — no console
  errors, and the page is identical with JavaScript disabled.

### Microsoft Clarity (heatmaps + session recordings)

- **Project:** `zt5mhdv3zp` · dashboard **https://clarity.microsoft.com** →
  project **"Khatwa — خطوة"**.
- **Snippet:** the exact tag, once, **inside `<head>` before `</head>`** on all
  seven pages. It is `async`, so it never blocks rendering.
- **Cookies: ON.** Clarity uses cookies and may record aggregate interaction
  data and session recordings. The audience is Arabic and no EU consent modal is
  required at present; there is **no consent banner**.
- **Additive, never conflicting:** Clarity is independent of Umami — the Umami
  script, the `data-umami-event` attributes and `analytics.js` are untouched.
- **Enrichment** lives in `assets/js/clarity-tags.js` (deferred, no-throw). It
  sets three tags — `lang`, `theme`, `page_type` (`landing` / `privacy` /
  `terms` / `404`) — and mirrors only the meaningful conversions with
  `clarity("event", …)`: `download-64bit`, `download-32bit`,
  `lang-switch-ar-en`/`lang-switch-en-ar`, `theme-toggle`, `contact-email`,
  `contact-whatsapp`, `contact-telegram`, `page-404`. Clarity
  already auto-captures raw clicks for heatmaps, so navigation / scroll / FAQ are
  deliberately **not** mirrored, and each mirrored event fires **once per click**
  (one delegated listener; the theme button is handled once). If Clarity is
  blocked, every call is a silent no-op with zero console errors.
- **Privacy:** Clarity may use cookies and collect aggregate / session data; it
  is never used for advertising and no data is sold. Disclosed in the privacy
  policy §12 alongside Umami.

### Free plan

100k events/month · 1 website · 6 months retention. Keep properties to short
names/values, and favour few, meaningful events over high-frequency ones.

### Event taxonomy

| Event | Where | Properties |
| --- | --- | --- |
| `download-64bit` | every `Khatwa.apk` link | `lang`, `placement` (hero \| drawer \| footer) |
| `download-32bit` | every `Khatwa-armeabi-v7a.apk` link | `lang`, `placement` (hero \| drawer \| footer) |
| `store-apkpure`, `store-uptodown` | the store cards **once live** | `lang` |
| `lang-switch-ar-en`, `lang-switch-en-ar` | the header language control | `lang` |
| `nav-features`, `nav-how`, `nav-privacy`, `nav-terms` | header + drawer nav | `lang` |
| `footer-privacy`, `footer-terms` | footer links | `lang` |
| `contact-email`, `contact-whatsapp`, `contact-telegram` | mailto / wa.me / t.me links | `lang` |
| `theme-toggle` | the day/night switch | `theme` (light \| dark), `lang` |
| `tour-open` | opening an App-tour card in the lightbox | `shot` (1–7) |
| `faq-open` | opening an FAQ `<details>` (the legal TOC is excluded) | `lang`, `index` |
| `scroll-50`, `scroll-90` | once each per page load | `lang` |
| `engaged-30s`, `engaged-120s` | 30 s / 120 s of visible time, once each | `lang` |
| `page-404` | the 404 page | `path`, `lang` |
| `outbound` | any untagged external http(s) link | `host`, `lang` |

`placement` is emitted for the **direct APK links** only — hero, the mobile
drawer, and the footer's App column. Every download link on the site points
straight at an APK; nothing routes through the GitHub releases page any more, so
no download is reported as a generic `outbound`.

### Goals, funnels and segments (dashboard setup)

- **Goals** (a conversion per event): `download-64bit`, `download-32bit`,
  `contact-whatsapp`, `contact-email`.
- **Funnels**: (1) `/` → `download-64bit`; (2) `/` →
  `store-apkpure`/`store-uptodown` (once activated); (3) `/` → `tour-open`
  (showcase engagement).
- **Segments**: `lang = ar` vs `lang = en`; `placement = hero` vs
  `drawer` vs `footer`; `theme = light` vs `dark`.
- **Reports to watch**: Pages, Referrers, UTM, Countries, Devices, Events, Event
  Properties, Funnels, Retention.

### Store cards (coming soon)

The APKPure and Uptodown cards are **disabled** today and carry no
`data-umami-event`, so nothing fires. When a real store URL is set (see *Store
badges* → the `STORES` object in `site.js`), the activation code must **also**
add `data-umami-event="store-apkpure"` (or `store-uptodown`) and
`data-umami-event-lang="ar|en"` to that card's link.

### Ignoring your own visits

Umami Cloud counts every visit. To keep your own traffic out, use the dashboard
**Settings → Exclude / filters**, or browse in a profile that blocks
`cloud.umami.is`.

### Privacy

Umami sets no cookies and stores no IP addresses or personal data — only
aggregate counts (page, referrer, browser/OS, country). Microsoft Clarity uses
cookies and may collect aggregate interaction data and session recordings.
Neither is used for advertising and no data is sold. This is described in the
privacy policy §12 (*Website analytics (Umami and Clarity)* / «تحليلات الموقع
(Umami وClarity)») and applies to the **website only**, not the Android app.

## App

- Package id: `com.hasan.khatwa`
- Source code: https://github.com/7sn-17/khatwa
- Latest release: https://github.com/7sn-17/khatwa/releases/latest
- Free — no ads, no in-app purchases.

The site is **pure static HTML/CSS/JS**: no framework, no bundler, no runtime
dependency. To preview locally, serve the folder over HTTP
(`python3 -m http.server`, `npx serve`, …); opening `file://` works too.

## Regenerating assets

```bash
node tool/make_assets.mjs   # icons + favicon (the OG image is NOT generated)
node tool/stamp_assets.mjs  # re-hash the CSS/JS cache-busters
node tool/build_download_stats.mjs  # rebuild data/download-stats.json
```

The design tokens in `assets/css/site.css` are transcribed from the app's
`lib/core/theme/design_tokens.dart`, so the site and the app share one palette,
radius scale and type family.

### The Open Graph image

The link-preview card is a **curated** 1200×630 image committed at
`assets/img/og-image.jpg` (JPEG, ~127 KB). `tool/make_assets.mjs` deliberately
does **not** generate it — a synthetic card would overwrite the real artwork — so
it is safe to run at any time.

To change it: replace `assets/img/og-image.jpg` (keep it 1200×630), then bump the
`?v=` token on the `og:image` / `og:image:secure_url` / `twitter:image` meta in
all seven pages. The token exists because WhatsApp and Telegram cache previews
aggressively; a new URL is what forces them to re-fetch.

## Contact

- Email: **hasantaha5689@gmail.com**
- WhatsApp: +963 984 623 461 · Telegram: [@DOVx3](https://t.me/DOVx3)

---

© 2026 Hasan ([@7sn-17](https://github.com/7sn-17)). Khatwa is proprietary and
free to use.
