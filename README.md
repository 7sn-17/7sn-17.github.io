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
├── assets/
│   ├── css/site.css      # the design system (tokens from the app)
│   ├── js/site.js        # theme + language toggles, live stats, store links
│   └── img/              # coloured icon set (96–512), favicon, og-image.jpg (1200×630)
│       └── stores/       # official APKPure & Uptodown logos (self-hosted)
└── tool/
    ├── make_assets.mjs   # regenerates the icons/favicon (not the OG image)
    ├── stamp_assets.mjs  # content-hashes the CSS/JS links (cache-busting)
    └── check_site.mjs    # link / structure / accessibility sanity check
```

## Landing highlights

- Premium emerald hero card with the real **coloured** app icon, dual downloads
  (64-bit `Khatwa.apk` / 32-bit `Khatwa-armeabi-v7a.apk`) and an honest stats
  strip: latest version, APK size, total downloads and Android compatibility.
- The stats are **progressive enhancement**: read once from the GitHub Releases
  API and cached for 6 hours, with static fallbacks (v1.0.4 · 29.7 MB · —) and
  no invented numbers when the API is unavailable or rate-limited.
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
- Scroll-reveal animations that respect `prefers-reduced-motion` and are
  **visible without JavaScript** (the hidden state is gated on a `.js` class).
- Zero tap-highlight on mobile (`-webkit-tap-highlight-color: transparent` +
  `touch-action: manipulation`).

## Store badges (coming soon)

The landing page carries a small «قريبًا على» / **"Coming soon to"** strip under
the hero announcing that Khatwa is **coming soon to APKPure and Uptodown**. Until
the store listings exist, each card is deliberately **disabled**: it is not a
link, it cannot be focused, it carries `aria-disabled="true"` and a gold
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
`aria-disabled`, hides the «قريبًا» pill and enables the hover/focus styles.
An empty URL keeps the disabled card exactly as designed.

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
