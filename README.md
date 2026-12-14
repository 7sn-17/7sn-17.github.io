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
│   ├── js/site.js        # theme + language toggles
│   └── img/              # coloured icon set (96–512), favicon, 1200×630 OG
└── tool/
    ├── make_assets.mjs   # regenerates the icons/OG (Node built-ins only)
    └── check_site.mjs    # link / structure / accessibility sanity check
```

## Landing highlights

- Premium emerald hero card with the real **coloured** app icon, dual downloads
  (64-bit `Khatwa.apk` / 32-bit `Khatwa-armeabi-v7a.apk`) and an honest stats
  strip: latest version, APK size, total downloads and Android compatibility.
- The stats are **progressive enhancement**: read once from the GitHub Releases
  API and cached for 6 hours, with static fallbacks (v1.0.4 · 29.7 MB · —) and
  no invented numbers when the API is unavailable or rate-limited.
- Glass sticky header with scroll-shrink, active-section underline, and a
  mobile drawer (focus trap, Escape to close, body scroll lock, 44px targets).
- Scroll-reveal animations that respect `prefers-reduced-motion` and are
  **visible without JavaScript** (the hidden state is gated on a `.js` class).
- Zero tap-highlight on mobile (`-webkit-tap-highlight-color: transparent` +
  `touch-action: manipulation`).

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
node tool/make_assets.mjs   # icons + favicon + 1200×630 OG image
```

The design tokens in `assets/css/site.css` are transcribed from the app's
`lib/core/theme/design_tokens.dart`, so the site and the app share one palette,
radius scale and type family.

## Contact

- Email: **hasantaha5689@gmail.com**
- WhatsApp: +963 984 623 461 · Telegram: [@DOVx3](https://t.me/DOVx3)

---

© 2026 Hasan ([@7sn-17](https://github.com/7sn-17)). Khatwa is proprietary and
free to use.
