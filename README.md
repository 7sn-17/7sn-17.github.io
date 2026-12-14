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
│   └── img/              # icons, favicons, OG image
└── tool/
    ├── make_assets.mjs   # regenerates the icons/OG (Node built-ins only)
    └── check_site.mjs    # link / structure / accessibility sanity check
```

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
