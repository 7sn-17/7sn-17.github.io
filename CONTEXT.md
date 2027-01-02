# Khatwa website — build brief (read me first)

This is the shared context for the site build. It is **not** shipped; it is the
contract for every workstream so the pages stay consistent.

- **Repo / working dir:** `/data/data/com.termux/files/home/7sn-17.github.io`
- **Live base (canonical):** `https://7sn-17.github.io`
- **Read-only source of truth:** the `7sn-17/khatwa` app repo. **Never write to it.**
- **Stack:** hand-written HTML5 + CSS (`assets/css/site.css`) + a tiny
  `assets/js/site.js`. **No frameworks, no build step, no bundler.** Everything
  static.

## Hard rules (a violation is a failure)
1. **Self-contained static pages.** No external JS/CSS except Google Fonts.
2. **Relative paths only** for every internal link and asset, so the site works
   as a user site (`/`) *and* a project site (`/repo/`):
   - from the root pages: `assets/...`, `privacy`, `terms`, `en/`
   - from the `/en/` pages: `../assets/...`, `../privacy`, `../terms`, `../`
3. **`<html lang>` and `dir` are correct per language:** Arabic at the root is
   `lang="ar" dir="rtl"`; English under `/en/` is `lang="en" dir="ltr"`.
4. **Bilingual parity.** Every section that exists in Arabic must exist in
   English, in the same order, saying the same thing.
5. **Accessibility:** exactly one `<h1>` per page, no skipped heading levels,
   landmarks (`header`/`nav`/`main`/`footer`), labelled controls, `alt` on every
   image, logical properties for spacing (never `left`/`right` for layout).
6. **No placeholder text.** Real, verified facts only (see the inventory).
7. **No emoji as icons.** Use the inline SVG icons from the set below.
8. Keep the class vocabulary below — do not invent new component classes.

## Verified facts (use these; never invent others)

- App id: `com.hasan.khatwa` · Name: **خطوة / Khatwa** · Tagline: **«خطوة نحو رضا الله» / "Khatwa — Step towards Allah's pleasure"**
- Platform: **Android 7.0+** (armeabi-v7a and arm64-v8a). Language: Arabic-first.
  **Free — no ads, no in-app purchases, no selling of data.**
- Source: `https://github.com/7sn-17/khatwa` · Latest release:
  `https://github.com/7sn-17/khatwa/releases/latest`
- Direct APK: `https://github.com/7sn-17/khatwa/releases/latest/download/Khatwa.apk`
- Download channel (fallback): **Telegram `https://t.me/khatwa_a`** — the APK is
  posted to the channel for networks where `github.com` itself is blocked (Syria
  among them). A **different** address from the owner's contact below.
- Contact: **email `hasantaha5689@gmail.com`** (primary, used for privacy
  requests and account-deletion requests) · WhatsApp
  `https://wa.me/963984623461` (+963 984 623 461) · Telegram `https://t.me/DOVx3`
- Owner / copyright: **Hasan (@7sn-17)**, © 2026. Proprietary, free & non-commercial.
- Effective date for legal pages: **14 December 2026**.

### Verified data & subprocessors (for the legal text)
- **On Supabase** (Postgres, EU `eu-central-1`, Row Level Security): Google
  account identity + email; profile (display name, avatar URL, invitation code);
  groups (name, code, pages/day, status); membership & reading activity
  (assignments, completions with idempotency key, bids/mazayada, points, streaks,
  freezes, leaderboards, khatmah records); the saved reading position; in-group
  reports/warnings/announcements; notifications log (kept 10 days) and
  preferences; device token (Firebase Installation ID) plus the IP captured at
  registration; an insert-only admin audit trail.
- **On the device only (never on the server):** the downloaded mushaf page
  images, theme, reading direction, reminder times, and offline queues.
- **Subprocessors:** Supabase (database/auth/realtime/functions, EU); Google
  Sign-In (the only login method); Google Firebase Cloud Messaging (push),
  Firebase Analytics (usage) and Crashlytics (crashes); ImageKit (avatar/group
  image hosting, signed uploads); GitHub (APK/patch downloads, update catalogs
  and the mushaf page images) with jsDelivr as a catalog mirror.
- **Account deletion:** in-app, or by email request. It transfers any group the
  member owns to the oldest remaining member (or ends the group if no one is
  left), removes the profile and all memberships/activity, and deletes the login.
- **Mushaf attribution:** the 604 printed page images are the Maknoon Hafs pages,
  downloaded from their public source as published. Non-monetary: points,
  streaks, rankings, invitations and mazayada have **no cash value**.
- **Anti-abuse:** one referral per account, no self-referral; only a referred
  friend who finishes their first wird counts on the invitations board; wrong
  invite codes are rate-limited.

## Design tokens (already in `assets/css/site.css` — just use the classes)
Emerald/mint light + deep dark + gold, exactly the app's palette. Fonts:
**IBM Plex Sans Arabic** (UI) and **Amiri** (display/Arabic headings), loaded
from Google Fonts. Radii 12/14/18/20/26, page gutter 20px.

## CSS class vocabulary (use these; nothing else)
Layout: `.wrap` · `section` · `.section-head` (+ `.eyebrow`, `h2`, `p`)
Header: `.site-header` `.header-inner` `.brand` (`.brand-icon` + `.brand-mark`, `.brand-word` → `.brand-ar` / `.brand-en`) `.nav` `.header-actions` `.header-cta` `.lang-toggle`
Theme/lang: `.icon-btn` (ids `theme-toggle`, `menu-toggle`; nav id `primary-nav`; lang link class `.lang-toggle`)
Stores: `.stores` `.stores-head` `.stores-grid` `.store-card` `.store-logo` `.store-info` `.store-soon` `.store-link` `.stores-note`
Hero: `.hero` (`.hero-inner` `.hero-icon` `.hero-tagline` `.hero-lead`
`.hero-cta` `.hero-meta`)
Buttons: `.btn` + `.btn-gold` / `.btn-ghost` / `.btn-outline`
Cards: `.grid` `.grid-3` `.grid-4` `.card` `.tile` (`.tile-gold`)
Steps: `.steps` `.step`
Safety: `.safety` `.safety-head` `.safety-grid` `.safety-item`
FAQ: `.faq` (`details`/`summary`)
Footer: `.site-footer` `.footer-grid` `.footer-brand` `.footer-col` `.footer-bottom` `.footer-verse`
Legal: `.doc-hero` `.doc-meta` `.doc-layout` `.toc` `.doc` `.callout` `.table-wrap` `.compliance`
404: `.error-page` (`.code` `.links`)
Helpers: `.visually-hidden` `.skip-link`

## Exact `<head>` (adapt the marked fields per page)

```html
<!DOCTYPE html>
<html lang="ar" dir="rtl">            <!-- /en/ pages: lang="en" dir="ltr" -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>…</title>
<meta name="description" content="…">
<link rel="canonical" href="https://7sn-17.github.io/PATH">
<link rel="alternate" hreflang="ar" href="https://7sn-17.github.io/…">
<link rel="alternate" hreflang="en" href="https://7sn-17.github.io/en/…">
<link rel="alternate" hreflang="x-default" href="https://7sn-17.github.io/…">
<meta name="theme-color" content="#0E4F45">
<!-- Open Graph + Twitter -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="Khatwa · خطوة">
<meta property="og:title" content="…">
<meta property="og:description" content="…">
<meta property="og:url" content="https://7sn-17.github.io/PATH">
<meta property="og:image" content="https://7sn-17.github.io/assets/img/og-image.jpg?v=20261214b">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:secure_url" content="https://7sn-17.github.io/assets/img/og-image.jpg?v=20261214b">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="…">       <!-- one line per language -->
<meta property="og:locale" content="ar_SY">      <!-- /en/ pages: en_US -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="…">
<meta name="twitter:description" content="…">
<meta name="twitter:image" content="https://7sn-17.github.io/assets/img/og-image.jpg?v=20261214b">
<meta name="twitter:image:alt" content="…">       <!-- one line per language -->
<link rel="icon" href="/assets/img/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="assets/css/site.css">   <!-- /en/: ../assets/css/site.css -->
<script>/* no-FOUC theme boot — paste verbatim */
(function(){try{var t=localStorage.getItem('khatwa-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();
</script>
</head>
```

> Note: favicon/apple-touch/OG URLs are absolute (`/assets/...`) so they resolve
> from any path depth; `href` links and the main stylesheet are relative.

## Exact header (translate the labels)

The header is a stacked **brand lockup** (icon tile + Arabic wordmark over a
small Latin one), a **centred pill nav**, a gold **`.header-cta`** download
button, a **`.lang-toggle`** and the theme toggle. At ≤860px the nav becomes the
drawer (`.menu-toggle`) and `.header-cta` is hidden.

```html
<a class="skip-link" href="#main">تخطَّ إلى المحتوى</a>   <!-- /en/: Skip to content -->
<header class="site-header" id="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="./" aria-label="خطوة — الرئيسية">
      <span class="brand-icon"><img class="brand-mark" src="assets/img/icon-96.png" alt="" width="34" height="34" decoding="async"></span>
      <span class="brand-word">
        <span class="brand-ar" lang="ar">خطوة</span>
        <span class="brand-en" lang="en">Khatwa</span>
      </span>
    </a>
    <button type="button" class="icon-btn menu-toggle" id="menu-toggle" aria-expanded="false"
            aria-controls="primary-nav" aria-label="القائمة">
      <svg …>{{ menu icon }}</svg>
    </button>
    <nav class="nav" id="primary-nav" aria-label="التنقل الرئيسي">
      <a href="#features">المزايا</a>
      <a href="#how">كيف يعمل</a>
      <a href="privacy" aria-current="page">الخصوصية</a>
      <a href="terms">الشروط</a>
    </nav>
    <div class="header-actions">
      <a class="header-cta" href="https://github.com/7sn-17/khatwa/releases/latest/download/Khatwa.apk">تحميل</a>
      <a class="icon-btn lang-toggle" href="en/" hreflang="en" data-lang="en" aria-label="Switch to English"><span lang="en">EN</span></a>
      <button type="button" class="icon-btn" id="theme-toggle" aria-pressed="false"
              data-label-light="التبديل إلى الوضع الليلي" data-label-dark="التبديل إلى الوضع النهاري"
              aria-label="التبديل إلى الوضع الليلي">
        <svg class="icon-sun" …>{{ sun }}</svg>
        <svg class="icon-moon" …>{{ moon }}</svg>
      </button>
    </div>
  </div>
</header>
```

**Link rules:** on the root (AR) pages use `href="privacy"`, `href="terms"`,
`href="en/"`, and section anchors `href="#features"`. On `/en/` pages use
`href="../privacy"`, `href="../terms"`, `href="../"`, and `href="#features"`.

## Exact stores strip (translate the labels)

A disabled "coming soon" strip sits directly **under the hero and above
`#features`** on the two landing pages. No `<a>` has an `href` until a store URL
is set (see the site README → *Store badges*), so nothing is ever a dead link.

```html
<section class="stores" aria-labelledby="stores-title">
  <div class="wrap">
    <div class="stores-head reveal">
      <h2 id="stores-title">قريبًا على</h2>       <!-- /en/: Coming soon to -->
      <p>ستجد «خطوة» قريبًا في متاجر أندرويد المستقلة أيضاً.</p>
    </div>
    <div class="stores-grid">
      <article class="store-card reveal" data-store="apkpure" data-store-url="" data-disabled="true">
        <span class="store-logo"><img src="assets/img/stores/apkpure.png" alt="APKPure" width="56" height="56" loading="lazy" decoding="async"></span>
        <div class="store-info"><h3>APKPure</h3><p>متجر أندرويد بديل</p></div>
        <span class="store-soon">قريبًا</span>       <!-- /en/: Soon -->
        <a class="store-link" hidden></a>
      </article>
      <article class="store-card reveal" data-store="uptodown" data-store-url="" data-disabled="true">
        <span class="store-logo"><img src="assets/img/stores/uptodown.png" alt="Uptodown" width="56" height="56" loading="lazy" decoding="async"></span>
        <div class="store-info"><h3>Uptodown</h3><p>متجر عالمي للتطبيقات</p></div>
        <span class="store-soon">قريبًا</span>
        <a class="store-link" hidden></a>
      </article>
    </div>
  </div>
</section>
```

> The disabled card is unmistakable on purpose: a desaturated tinted surface, a
> dashed edge, a greyscale icon tile, muted text, `cursor: not-allowed` and no
> hover lift — with the gold «قريبًا» pill left at full strength. `data-disabled`
> is the CSS hook (never `aria-disabled`: ARIA 1.2 deprecates it on a plain
> `<article>`, and the pill already states the state). There is **no footnote**
> under the cards, and `site.js` removes the hook the moment a store URL exists.

> **«قريبًا» spelling:** the tanween (U+064B) goes on the **ب** (U+0628), *before*
> the alif — `ق ر ي ب ً ا`, never «قريباً» with the tanween over the alif.


## Exact footer (translate the labels)

Group headings are gold, small-caps, **non-clickable** labels; the links under
them are normal-weight ink with a hover/focus underline. Each group is a
`<nav aria-labelledby>` (the contact group is a plain `<div>`). Contact is a row
of identical circular icon buttons — never raw text.

```html
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <img src="assets/img/icon-96.png" alt="" width="46" height="46">
        <div>
          <strong>خطوة</strong>
          <p>رفيقك في ورد القرآن اليومي — مجّاناً، بلا إعلانات، وبياناتك لك.</p>
        </div>
      </div>
      <nav class="footer-col" aria-labelledby="footer-app">
        <h2 id="footer-app">التطبيق</h2>          <!-- /en/: App -->
        <ul>
          <li><a href="https://github.com/7sn-17/khatwa/releases/latest/download/Khatwa.apk">تحميل التطبيق (64-بت)</a></li>
          <li><a href="https://github.com/7sn-17/khatwa/releases/latest/download/Khatwa-armeabi-v7a.apk">للأجهزة القديمة (32-بت)</a></li>
        </ul>
      </nav>
      <nav class="footer-col" aria-labelledby="footer-legal">
        <h2 id="footer-legal">القانوني</h2>       <!-- /en/: Legal -->
        <ul>
          <li><a href="privacy">سياسة الخصوصية</a></li>
          <li><a href="terms">شروط الاستخدام</a></li>
        </ul>
      </nav>
      <div class="footer-col">
        <h2 id="footer-contact">تواصل</h2>        <!-- /en/: Contact -->
        <div class="contact-icons">
          <!-- icon-only row: 44px circles, Font Awesome Free glyphs, aria-label + title -->
          <a class="contact-icon contact-icon--email" href="mailto:hasantaha5689@gmail.com" aria-label="البريد الإلكتروني" title="البريد الإلكتروني">…fa envelope…</a>
          <a class="contact-icon contact-icon--whatsapp" href="https://wa.me/963984623461" target="_blank" rel="noopener noreferrer" aria-label="تواصل عبر واتساب" title="واتساب">…fa whatsapp…</a>
          <a class="contact-icon contact-icon--telegram" href="https://t.me/DOVx3" target="_blank" rel="noopener noreferrer" aria-label="تيليجرام" title="تيليجرام">…fa telegram…</a>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span id="year">2026</span> Khatwa · <code>com.hasan.khatwa</code></span>
      <span class="footer-verse">﴿ وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا ﴾</span>
    </div>
  </div>
</footer>
<script src="assets/js/site.js" defer></script>   <!-- /en/: ../assets/js/site.js -->
```

> There is deliberately **no link to the GitHub repository** anywhere in the
> site chrome, and no raw email / number / handle outside the legal prose. The
> bottom bar carries no duplicate links — privacy and terms live once, in the
> Legal column.

## Inline SVG icons (24×24, stroke-based, `stroke="currentColor"` `fill="none"`
`stroke-width="1.8"` `stroke-linecap="round"` `stroke-linejoin="round"`,
`aria-hidden="true"`, `focusable="false"` unless the parent already labels it)

- **menu** `<path d="M4 7h16M4 12h16M4 17h16"/>`
- **globe** `<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18"/>`
- **sun** `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`
- **moon** `<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>`
- **download** `<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>`
- **book-open** `<path d="M12 6.5C10 5 7 4.5 3 4.5v13c4 0 7 .5 9 2 2-1.5 5-2 9-2v-13c-4 0-7 .5-9 2z"/><path d="M12 6.5v13"/>`
- **users** `<path d="M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1"/><circle cx="9" cy="8" r="3.2"/><path d="M22 19v-1a4 4 0 0 0-3-3.9M15.5 5.2a3.2 3.2 0 0 1 0 5.6"/>`
- **flame** `<path d="M12 22c4 0 6-2.7 6-6 0-4-3-6-3-10-2 1-3 2.5-3 4.5C10 8 8 6 8 6c-1 6-2 7-2 10 0 3.3 2 6 6 6z"/>`
- **trophy** `<path d="M7 4h10v4a5 5 0 0 1-10 0V4z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M9 20h6M12 13v7"/>`
- **book-plus / mazayada** `<path d="M12 6.5C10 5 7 4.5 3 4.5v13c4 0 7 .5 9 2 2-1.5 5-2 9-2v-13c-4 0-7 .5-9 2z"/><path d="M12 9v6M9 12h6"/>`
- **shield-check** `<path d="M12 3l7 3v6c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6z"/><path d="M9 12l2 2 4-4"/>`
- **lock** `<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>`
- **eye-off / minimisation** `<path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.1A9.5 9.5 0 0 1 21 12a9.6 9.6 0 0 1-2.2 3M6.6 6.6A9.6 9.6 0 0 0 3 12c1.5 3 4.9 5 9 5a9.5 9.5 0 0 0 3.4-.6"/>`
- **trash / delete** `<path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/>`
- **server / cloud** `<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>`
- **bell** `<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>`
- **smartphone** `<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18.5h2"/>`
- **check** `<path d="M4 12l5 5L20 6"/>`
- **mail / whatsapp / telegram (contact icons)** — **not hand-drawn**. These are
  the official **Font Awesome Free 7.3.1** glyphs, inlined from
  `@fortawesome/fontawesome-free` (`svgs/solid/envelope.svg`,
  `svgs/brands/whatsapp.svg`, `svgs/brands/telegram.svg`), with their own
  `viewBox` (`0 0 512 512` and `0 0 448 512`), `fill="currentColor"` and no
  wrapper circle. Icons: CC BY 4.0 (Fonticons, Inc.) — attribution in the README.
  > Give every glyph the **same fixed 20px box** and let the SVG's own
  > `preserveAspectRatio` (`xMidYMid meet`) scale and centre it inside that box:
  > the 448-wide WhatsApp canvas is fitted by height and centred rather than
  > stretched, so all three keep one optical height, dead centre in the tile.
  > Never use `width: auto` here — an inline SVG with no `width`/`height`
  > attributes has no reliable intrinsic width in every engine, and the glyph
  > drifts off centre (or reads as if it were outside the tile). The **button**
  > carries the brand colour (email emerald `#0e5a4f`, WhatsApp `#25D366`,
  > Telegram `#2AABEE`), with the glyph literal white via `color: #fff` +
  > `fill: currentColor`.
- **refresh-cw** `<path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/>` (the stats refresh control)
- **arrow** (use `→`; in RTL it mirrors automatically) — prefer an SVG `<path d="M5 12h14M13 6l6 6-6 6"/>` for the CTA.

## Page ownership & requirements

### Workstream A — landing + 404 (`index.html`, `en/index.html`, `404.html`)
Landing sections, in order (AR and EN identical):
1. **Hero** — `.hero-icon` (app icon), `h1` = «خطوة» (AR) / "Khatwa" (EN),
   `.hero-tagline`, a one-sentence `.hero-lead`, a gold primary `.btn-gold` →
   `…/releases/latest/download/Khatwa.apk` (64-bit) and a quieter
   `.btn-soft.btn-stack` → `…/Khatwa-armeabi-v7a.apk` (32-bit, with a BiDi-safe
   `.btn-hint`), then a third, always-visible `.btn-ghost` → the Telegram channel
   `https://t.me/khatwa_a` (the fallback for networks where `github.com` is
   blocked; never presented as an error), then the `.hero-stats` grid (2×2 mobile
   / 4-up desktop, every value BiDi-isolated in `<bdi dir="ltr">`), the
   `.hero-stats-note` freshness line and the `.hero-trust` pills.
   **No link to the source repo — anywhere in the site chrome.**
2. **Features** (`#features`) — 6 `.card`s with `.tile` icons (book-open, users,
   flame, trophy, book-plus, shield-check): mushaf reader · group wird · streaks
   · points & leaderboard · mazayada · private & free.
3. **How it works** (`#how`) — 4 `.step`s.
4. **Data safety** (`.safety`) — 4 `.safety-item`s (no ads/no data selling ·
   data minimisation · Row Level Security · delete your account anytime), with a
   link to the privacy policy.
5. **FAQ** (`#faq`) — 6 `<details>` (is it free? · which phones? · is it only
   Arabic? · how is my data handled? · what is a mazayada? · how do I delete my
   account?).
6. Header + footer per the templates above.
`404.html` uses `.error-page` with links home / privacy / terms; bilingual
(match the requested path language with a tiny inline script if you like, or
show both languages in one page).

### Workstream B — legal (`privacy.html`, `terms.html`, `en/privacy.html`, `en/terms.html`)
Use `.doc-hero` (eyebrow, `h1`, intro, `.doc-meta` with the effective date) and
`.doc-layout` (sticky `.toc` + `.doc`). Numbered `<section id="...">` with
`<h2><span class="n">1.</span> …</h2>`. AR and EN must be legally equivalent.
- **Privacy (14 sections):** 1 who we are & contact · 2 what data we process ·
  3 why & legal bases · 4 subprocessors (table) · 5 retention & automatic
  cleanup · 6 security (TLS, RLS, least privilege) · 7 your rights · 8 account
  deletion (steps + email) · 9 children · 10 international transfers · 11 no
  sale, no ads, no tracking-for-ads · 12 changes to the policy · 13 offline &
  device-only data · 14 contact.
- **Terms (15 sections):** 1 acceptance & eligibility · 2 the service · 3
  accounts & security · 4 acceptable use (incl. referral/mazayada anti-abuse) ·
  5 your content & licence · 6 Quran / mushaf attribution & accuracy disclaimer ·
  7 gamification disclaimer (non-monetary, no cash value, no wagering) ·
  8 updates & availability (APK + OTA, no SLA) · 9 intellectual property &
  open-source notices · 10 termination & deletion · 11 disclaimer of warranties ·
  12 limitation of liability · 13 indemnification · 14 governing law (neutral) ·
  15 changes & contact.
- End both pages with the bilingual **`.compliance` "Store Compliance Summary"**
  block (a `<dl>` of key facts: app id, category, price, data collected,
  subprocessors, deletion path, contact, target audience, no ads).

### Workstream C — platform (`robots.txt`, `sitemap.xml`) + QA
`robots.txt`: allow all, `Sitemap: https://7sn-17.github.io/sitemap.xml`.
`sitemap.xml`: the 6 canonical URLs, each with `xhtml:link` alternate `ar`/`en`
entries; correct absolute URLs, no trailing-slash surprises.

## Verification (Phase 4) — every page must pass
- `/` `/privacy` `/terms` `/en/` `/en/privacy` `/en/terms` all HTTP 200.
- Every internal link resolves; AR↔EN switcher lands on the **same** page.
- One `<h1>`, ordered headings, all images have `alt`, all controls labelled.
- No `http://` asset (mixed content), no console errors, no leftover `TODO`.

## Iteration 2 — UI/UX refinement (applied)

- **Tap highlight removed** globally (`-webkit-tap-highlight-color: transparent`,
  `touch-action: manipulation`); keyboard `:focus-visible` outline kept in gold.
- **Real coloured icon**: the asset generator had an RGB→grayscale bug (the
  3-channel case fell through to the grey branch); fixed, so every icon is
  full colour. Sizes: 96 (header/footer), 192, 512, 180 apple-touch, 32/16
  favicon, ICO; hero uses a 256 px `app-icon.png` with `decoding="async"`.
- **Hero card**: dual downloads (64/32-bit) + version/size/downloads/
  compatibility stats + trust chips. Stats are fetched once from the GitHub
  API, cached 6 h, with static fallbacks (never invented).
- **Header**: glass, 64/56 px, scroll-shrink, active underline, dual wordmark,
  icon-only toggles on phones, hamburger drawer (focus trap, Escape, scroll lock).
- **Landing polish**: scroll-reveal (IntersectionObserver, 60 ms stagger, gated
  on `.js`, reduced-motion safe, no-JS visible), hero entrance, section rhythm.
- **Legal pages**: 72ch measure, collapsible TOC (`<details open>`), print kept.
- Docs (`README.md`) updated to match.

## Iteration 3 — stores strip, mobile header, curated OG (applied)

- **Header**: the download text link is gone. The action group is three 38 px
  glass controls — language `EN`/`ع` text pill, theme toggle, hamburger — at the
  far corner. The hamburger opens a drawer under the header with large nav
  targets and a full-width gold «تحميل التطبيق» CTA plus the 32-bit secondary
  link. Nav link styling is scoped to `.nav > a`, so the drawer CTA is never
  caught by it. `scroll-padding-top: 88px` keeps anchor targets clear.
- **Stores strip**: «قريبًا على» / "Coming soon to" under the hero — two premium
  cards (APKPure, Uptodown) with the official logos in white 56 px tiles, a gold
  «قريبًا»/"Soon" pill, `aria-disabled` and **no link** until a URL is set (the
  `STORES` object in `site.js`, or a `data-store-url` attribute).
- **Cache-busting**: `tool/stamp_assets.mjs` hashes `site.css`/`site.js` into
  `?v=` on every page. GitHub Pages serves assets `max-age=600`, and without a
  token a phone could pair new HTML with the old sheet (that is what made the
  header controls blank and the stores unstyled). Run it after editing CSS/JS.
- **OG card**: replaced with a curated 1200×630 `assets/img/og-image.jpg` (a
  centre crop of the 1920×1080 source — 36 px off the top and bottom, both pure
  background — area-averaged and JPEG q85). Added `og:image:secure_url`,
  `og:image:type`, `og:image:alt` and `twitter:image:alt`, with a `?v=` token on
  the image URL. `make_assets.mjs` no longer generates the OG image.
- Docs (`README.md`, `CONTEXT.md`) updated to match.

## Iteration 4 — analytics on Umami Cloud (applied)

- **Account**: website id `656e3f40-df70-45b8-b2e8-3d13e5a94e90`, dashboard
  https://cloud.umami.is. The snippet
  (`defer src="https://cloud.umami.is/script.js"`) sits once, before
  `</body>`, **ahead of** the deferred `assets/js/analytics.js`.
- **Static events** use `data-umami-event` (+ the short props
  `data-umami-event-lang`, `data-umami-event-placement`); **dynamic events**
  use `umami.track(name, props)` in `analytics.js`: `theme-toggle`,
  `faq-open`, `scroll-50/90`, `engaged-30s/120s`, `page-404`, `outbound`.
  Umami's own script records pageviews and the `[data-umami-event]` clicks, so
  nothing is counted twice (the outbound listener skips tagged elements).
- **Resilience**: `umami.track()` is wrapped in try/catch and queued (poll
  ≤ 5 s) until the library appears — a blocked tracker is a silent no-op with
  zero console errors.
- **Legal**: privacy §12 is «تحليلات الموقع (Umami)» / "Website analytics
  (Umami)". Effective date stays 14 December 2026; the last-updated line reads
  15 December 2026.
- **Microsoft Clarity** (project `zt5mhdv3zp`) is additive: the exact snippet
  sits once **inside `<head>`** on all seven pages, and
  `assets/js/clarity-tags.js` (deferred) sets `lang`/`theme`/`page_type` tags and
  mirrors the meaningful conversions (`download-64bit`/`download-32bit`,
  `lang-switch-*`, `theme-toggle`, `contact-*`, `page-404`) —
  once per click, never duplicating Clarity's own click capture. Umami is
  untouched.
- **No CSP / referrer meta exist**, so nothing was added there. If a CSP is ever
  introduced, allow `script-src https://cloud.umami.is https://www.clarity.ms`
  and `connect-src https://gateway.umami.is https://*.clarity.ms https://c.bing.com`
  (the Umami endpoint is `https://gateway.umami.is/api/send`).

## Iteration 5 — App tour showcase (applied)

- **Placement**: a new `#tour` section on `index.html` / `en/index.html`, between
  the «قريبًا على» stores strip and `#features`.
- **The art**: the eight source images are **finished marketing cards** (seven
  1080×1920 portraits + one 1920×1080 wide banner), each with its own background,
  baked heading and phone mock-up. They are shown as **framed pictures**, never
  nested inside a second phone bezel, and only **scaled** — never cropped or
  redrawn. Output: `assets/img/showcase/showcase-01…07.{webp,jpg}` at 810×1440
  and `showcase-wide.{webp,jpg}` at 1600×900, WebP primary + JPEG fallback,
  generated by `tool/optimize_showcase.mjs` (Lanczos3, dev-only npm deps).
- **UX**: mobile is a native scroll-snap row; ≥ 620 px adds arrows + dots and a
  hover/focus-pausable auto-advance that stops for good on first interaction and
  is off under `prefers-reduced-motion`. Cards are plain `<a>`s to the full-size
  artwork (the no-JS fallback); with JS they open an accessible lightbox
  (Esc/backdrop/button close, direction-aware arrows, swipe, counter, caption
  from the card's own `alt`, focus trap, scroll lock).
- **Analytics**: card clicks fire Umami `tour-open` with `shot` (1–7);
  `analytics.js` and Clarity are untouched.
- **Also fixed here**: the store cards' `aria-disabled` (deprecated on
  `<article>` in ARIA 1.2) became a `data-disabled` CSS hook — same look and
  behaviour, and `html-validate` is back to **0 errors** on all seven pages.

## Iteration 6 — UI polish + a download-stats mirror (applied)

- **Stores strip**: the footnote is gone (AR/EN); the subtitles are now
  «متجر أندرويد بديل»/"Alternative Android store" and «متجر عالمي للتطبيقات»/
  "Global app store"; the disabled card is unmistakable (desaturated tinted
  surface, dashed edge, greyed icon tile, muted text, `cursor: not-allowed`, no
  hover lift) while the gold «قريبًا»/"Soon" pill stays at full strength.
- **Header wordmark**: «خطوة» is now the display face at `clamp(21.4px → 26.2px)`,
  weight 700, with the Latin lockup balanced beneath; it still fits at 320px
  (`.brand-en` is hidden ≤420px).
- **Footer**: rebuilt for hierarchy — gold small-caps **non-clickable** headings
  (App / Legal / Contact) versus normal-weight ink links with hover/focus
  underline; a tinted surface; a divider before a compact small-print bottom bar.
  The GitHub source link is **gone** (and with it the `github-source` Umami
  event and its Clarity mirror), and the bottom bar no longer duplicates the
  legal links. Spacing is tight (28px between groups, 10px between links) so it
  reads as one cohesive block.
- **Contact**: raw identifiers are gone from every non-legal context. A shared
  `.contact-icons` row (envelope + official WhatsApp/Telegram glyphs, 44px
  circles, AR/EN `aria-label` + `title`) is used in the footer of all seven
  pages and in the landing FAQ; the FAQ prose now says «بطلب عبر البريد» /
  "by an email request". Legal prose keeps its required details, unchanged.
- **Hero & stats**: the RTL bugs are fixed — every Latin/numeric value and the
  32-bit specs line are BiDi-isolated (`<bdi dir="ltr">` on the AR pages), so
  nothing renders as "MB 29.7" or "+Android 7.0". Tightened rhythm, refined icon
  frame (100px, gold ring + soft glow), a soft top glow and a faint dot lattice
  for depth, distinct stat cards (2×2 mobile / 4-up desktop) with BiDi-safe
  values, and a quieter ghost-outline 32-bit CTA (44px) so gold clearly leads.
- **Download mirror**: the hero no longer calls the GitHub API. A new
  `.github/workflows/update-download-stats.yml` (every 10 min + manual + optional
  `repository_dispatch`) runs `tool/build_download_stats.mjs`, which sums
  `download_count` for `Khatwa.apk` + `Khatwa-armeabi-v7a.apk` across non-draft
  releases (excluding `update.json`, `*.fptc`, `patch.json`, `baselines.tar.gz`)
  into `data/download-stats.json`. `updated_at` only moves when the numbers
  change, so a no-op run commits nothing. `site.js` fetches that file with
  `cache: "no-cache"`, paints from `localStorage` first and revalidates at most
  every 5 min while the page is open, falling back to the static values — never
  an invented number.

## Iteration 7 — official contact marks + a counter that keeps up (applied)

- **Contact marks are official again.** The outline set of iteration 6 lost the
  brand signal, so the three buttons now carry the marks the services actually
  use: a solid white glyph on the brand's own circle — email emerald `#0e5a4f`,
  WhatsApp `#25D366`, Telegram `#2AABEE`. All three come from one **filled**
  24×24 family at 22px inside identical 48px (mobile) / 44px (desktop) circles
  (`border-radius: 50%`, `overflow: hidden`, flex-centred), so nothing can touch
  or exceed the circle — the WhatsApp overflow is gone with it. Hover lifts the
  button onto a gold ring; focus draws the emerald ring; `aria-label`/`title`,
  `mailto:`, `_blank` + `noopener noreferrer` and the Umami/Clarity events are
  unchanged.
- **The counter keeps up.** The workflow now runs **every 10 minutes**
  (`*/10 * * * *`) instead of every three hours, also on a human push to `main`
  (a job-level `if` skips the bot's own commit, so a push trigger can never
  loop) and on the optional `release` dispatch. `[skip ci]` is deliberately
  **not** used: it can suppress the Pages deployment for the very commit that
  publishes the new numbers.
- **GitHub's cron does not fire for this repo.** Verified hard: the workflow is
  active and on the default branch, yet **zero `schedule` runs** appeared across
  every 10-minute and 30-minute boundary for hours, while `push`,
  `workflow_dispatch` and `repository_dispatch` all worked. The mirror therefore
  only moves on a push or a manual run — which is why the page gained a bounded
  **live-API fallback**: when the mirror's `updated_at` is over 20 minutes old it
  reads the same public releases endpoint (once per browser per 20 minutes, ~9 KB
  gzipped via `sessionStorage` throttling) and shows the true number; if that
  fails the mirror's value stands and nothing is invented. The manual refresh
  bypasses the throttle. If the scheduler ever starts working, the fallback goes
  quiet on its own and can be deleted in isolation.
- **The client no longer gates on a TTL.** The cached copy paints instantly, then
  the mirror revalidates on load, every 5 minutes while open, and on tab focus —
  the old 15-minute cache window was why a returning visitor saw a frozen number.
- **The file moved to `data/download-stats.json`** (was `updates/`), and the
  page adds a **manual refresh control** at the end of the
  «آخر تحديث للعداد» / "Counter last updated" line — it forces a fetch past the
  TTL, spins while it works, re-enables after, and tints warm if the fetch
  failed. The cache key is `khatwa-stats-v2`; the cached copy paints instantly
  but the mirror is **always** revalidated (on load, on tab focus, and every
  5 minutes while open), and a `304` counts as success. The control is hidden
  without JS, so it is never dead.

## Iteration 8 — Font Awesome contact icons, icon-only (applied)

**Final state (owner's call): three icon-only buttons in one row, with Font
Awesome glyphs.** An intermediate version of this iteration rendered each one as
a card (icon tile + title + a line of copy); the owner asked for icons only, so
that layout was dropped the same day. Nothing is written on screen now — the
only text is the accessible name.

- **`.contact-icons` → three `.contact-icon` links**, identical **44×44
  circles** (`border-radius: 50%`, `overflow: hidden`, flex-centred), same gap,
  same glyph weight; only the brand colour differs (emerald `#0e5a4f` /
  `#25D366` / `#2AABEE`). Hover lifts onto a gold ring; focus draws the emerald
  ring. The old `.footer-note` line is gone with the cards.
  > **Cascade trap fixed here.** The buttons are `<a>` inside `.footer-col`, so
  > the footer's generic `.footer-col a { display: inline-block; color: var(--ink);
  > border-radius: 4px }` (specificity 0,1,1) outranked `.contact-icon` (0,1,0):
  > in the communication column the tiles became **squares** with the glyph in a
  > corner (no flex centring) and dark ink, while the FAQ row looked fine. The fix
  > is two-fold — the footer's link styling is now scoped to `.footer-col ul a`
  > (every footer text link lives in a `<ul>`; the icons do not), and the contact
  > rules are scoped under `.contact-icons` (0,2,0, brand modifiers declared after
  > so a colour still wins on the tie). The jsdom suite asserts the source stays
  > that way.
- **Official Font Awesome Free 7.3.1 glyphs**, inlined from the package's own
  SVGs (`solid/envelope`, `brands/whatsapp`, `brands/telegram`) with their real
  viewBoxes. Inline rather than the CDN stylesheet + webfont: the site has no
  build step, the artwork is three small paths, and shipping a font for three
  icons would add a render-blocking request for nothing. Each glyph sits in a
  **fixed 20×20 box** — `width`/`height` attributes on the `<svg>` **and** CSS
  (`width: 20px; height: 20px; flex: none`) — and the SVG's own
  `preserveAspectRatio` (`xMidYMid meet`) fits and centres it, so the 448-wide
  WhatsApp canvas is fitted by height and centred, never stretched.
  (`width: auto` is banned: an inline SVG with no `width`/`height` attributes has
  no reliable intrinsic width in every engine, which is how a glyph ends up
  off-centre inside its tile.)
- **Accessible name = `aria-label` + `title`.** With no visible text these are
  required (unlike the card version, which relied on its visible title). The
  glyph sits in an `aria-hidden` span so it is never announced. `mailto:`,
  `_blank` + `noopener noreferrer`, and the `contact-*` Umami/Clarity events are
  untouched.
- **Licence:** Font Awesome Free (Fonticons, Inc.) — icons CC BY 4.0; the
  WhatsApp/Telegram marks are their owners' trademarks, used only to identify
  the services. Attribution recorded in the README.

## Iteration 9 — the tour art replaced with the owner's final set (applied)

**The owner replaced the App-tour artwork outright.** The gallery keeps its shape
(a wide banner plus a carousel of finished marketing cards) but the source set is
now the owner's folder `/storage/emulated/0/Download/img`: **six 1080×1920
portraits + one 1024×500 feature graphic**, so the carousel went from seven cards
to **six**.

- **The new set** in narrative order: Today → groups → create → Mushaf tab →
  Mushaf reader → ranking, then the banner. The «Group look» card
  (`WA9729`) is gone; the plain mushaf-page card (`WA8038`, Surah Yūsuf) is
  replaced by the **reader-with-tools** card (`WA0348`, baked heading «مصحف يفهمك
  ويسمّعك» / «تفسير واستماع ونسخ ومشاركة وعلامة، من نفس الصفحة»); and the wide
  banner is now the owner's own **1024×500 feature graphic** (`WA1899`) instead of
  a 1920×1080 export. Slugs are re-assigned in narrative order, so `showcase-04`
  is now the Mushaf tab and `showcase-06` the ranking; `showcase-07` is gone, and
  `tool/optimize_showcase.mjs`'s `JOBS` table (and its default `srcDir`) follow.
- **Never upscale.** The banner's target stays `1600×900` in `JOBS`, but the
  optimizer's never-upscale clamp keeps the 1024×500 source at its own size — so
  the `<img width="1024" height="500">` in both pages matches the file exactly,
  and the tag still can never upscale. Cards are `810×1440` as before.
- **Everything that counted to seven now counts to six:** the dots row (one
  `data-tour-dot` per card), the lightbox's `n / 6` counter (it reads the DOM, so
  no JS changed), the Umami `shot` property (1–6), and the README's tables.
- **Alts rewritten with the art.** Every card keeps a real AR/EN `alt` describing
  what the picture shows; the new reader card names the selection bar
  (استماع / تفسير / نسخ / مشاركة / علامة) and the tafsir sheet.
- **The stray eighth card removed.** An earlier commit (`ce36979`) had added a
  `showcase-08` card for the reader-features artwork, and its two files were
  committed as **base64 text** rather than binary images — so no browser could
  ever decode them, and the artwork was the *same* card the new set carries as
  `showcase-05`. The card is gone from both pages and the two broken files are
  deleted, which also restores the invariant that the **dots row equals the card
  count** (it had been left at 6 dots against 7 cards). The suite now asserts
  both the count and that every referenced file really is a JPEG/WebP.

## Iteration 10 — the owner's Dec 2026 design becomes the site (applied)

**The owner dropped a single-file design at `Download/خطوة/index.html` and asked
for it to become the site, with Privacy, Terms and 404 rebuilt to match.** All
seven pages now wear it.

- **Why the file was 471 KB — not fonts.** **95.7 %** of it (451 KB of 471 KB)
  was sixteen base64 `data:image/webp` pictures — the favicon, the logo, the
  three fan screenshots, the six rail screenshots and the four photos, several of
  them duplicated three or four times. Base64 adds a third to a bitmap (338 KB
  of image → 451 KB of text). Zain was a Google Fonts `<link>` and Font Awesome
  a CDN `<link>`: neither was embedded.
- **The split.** Pictures → `assets/img/screens/*.webp` (6, 430×764),
  `assets/img/photos/*.webp` (4) and `logo.webp` (96×96); Font Awesome Free
  7.3.1 → one 15.7 KB inline `<svg class="sprite">` of 20 `<symbol>`s on each
  page, called as `<svg class="ico"><use href="#i-…">` — no icon stylesheet, no
  webfont, no third-party CSS (and it works from `file://`). The adhkar beads
  drawing stays the owner's inline SVG, and the contact circles use the same
  sprite. The landing HTML went from **471 KB → ~30 KB**.
  `tool/check_site.mjs` now fails a page that reintroduces a `data:image/` URI
  or a `<use>` whose symbol is missing on that page.
- **Design system** (`assets/css/site.css`, rewritten): `--moss #0b2e24`,
  `--lime #b7ee6b`, `--paper #f2f7ee`, `--ink`, `--focus #e8a93a` and the
  `--pad` gutter; **Zain** (400–900) for the UI and **Amiri** for Qur'anic text,
  both Google Fonts links with system fallbacks. There is **no dark-mode
  toggle**: the design is a fixed light page with deep-green bands. The old
  `assets/img/showcase/` art (1.1 MB) and `stores/uptodown.png` were deleted and
  `tool/optimize_showcase.mjs` went with them.
- **Landing** (`index.html`, `en/index.html`) keeps the owner's markup as drawn:
  hero + fan of three phones (already spread without JS; `.go` spreads them a
  beat after paint), the four-card stats band, the scroll-snap screenshots rail
  (`.mid` = the card nearest the centre), the four feature cards, «لماذا
  خطوة؟», the khatma calculator (chips 1/2/3/5/10 → days; 5 → 121), the install
  steps and the 64-bit (`#a64`) / 32-bit buttons + «أو من تيليجرام أو APKPure»,
  and the footer (brand CTA, App column, Legal column, ayah, contact circles).
  `assets/js/site.js` was rewritten for it: language memory, fan, one-shot
  reveal (`.r`), rail centres, khatma, and the same stats mirror + stale-API
  fallback logic (cache key `khatwa-stats-v4`, filling `#ver`, `#size` in MiB,
  `#count`, `#sl` and redirecting `#a64` when a release has no arm64 build).
- **Legal pages** kept their text **verbatim** and were rewrapped: dark
  `page-head` hero (`.eyebrow`, H1, lede, `.doc-meta` pills) → two-column
  `doc-layout` (sticky `.toc` card + `.doc` sections whose headings carry lime
  `n` medallions) → the `.compliance` card; tables, callouts and the `dl` are
  styled on paper. **404** is a dark hero with the big lime `404` and AR links,
  the English block (with its own links) on paper below, and the same footer.
  The header `<nav>` on every page carries an `aria-label` (the legal pages have
  a second landmark — the TOC's `<nav>`).
- **Language** stays two real pages (`/` RTL, `/en/` LTR): the header pill is an
  `<a hreflang>` link, not the design's in-page text swap, so canonical URLs,
  hreflang pairs, sitemap and deep links keep working; the `khatwa-lang` memory
  and the bare-root forward to `en/` remain.
- **Analytics wiring kept**: `download-64bit` / `download-32bit` /
  `download-telegram` / `store-apkpure` with `placement` (`get` | `footer`),
  `hero-get`, `footer-get`, `nav-features`, `footer-telegram`,
  `footer-privacy`, `footer-terms`, `lang-switch-*` and `contact-*`.
  `analytics.js` and `clarity-tags.js` were not changed (their theme/FAQ guards
  are inert now). `theme-toggle`, `tour-open`, `faq-open` and the Uptodown store
  card went with the old design; the README taxonomy was updated to match.
- **Carried over from the Dec 26 commits on the old design** (`80b2f41` SEO,
  `6aeaa59` stores): the SEO `<title>`/description and the
  `SoftwareApplication` JSON-LD entity (APKPure `downloadUrl`, Telegram/GitHub
  `sameAs`) live on both new landings; the sitemap keeps `lastmod 2026-12-29`.
  The Uptodown «soon» card and its PNG were not carried — the owner's Dec 29
  design supersedes them with APKPure live + Telegram.
- **Verified:** `check_site` pass (incl. sprite and no-base64 checks),
  `html-validate` 0 errors on all seven pages, `node --check site.js`, and a
  jsdom suite that boots the probe + `site.js` on both landings (chips, stats
  from a mocked mirror, reveal, rail, lang link, analytics hooks) — green.

## Iteration 11 — short legal pages + the fan selector fix (applied)

- **Privacy and Terms shortened and restyled** (owner, Dec 29): privacy is 7
  short cards, terms 7 short cards — centred 760px column, white cards with a
  lime `n` medallion, dark hero with H1 + one sentence + one «آخر تحديث» pill.
  Removed: the «قانوني» eyebrow, the TOC, the store-compliance block, the
  analytics section (Umami/Clarity), every backend/monitoring provider name
  (Supabase, Firebase, Crashlytics, ImageKit, GitHub, jsDelivr), the duplicated
  rights/deletion lists and the boilerplate. Text was rewritten from the owner's
  instruction; AR and EN share the same 7 section ids.
- **Contact is icons only** now: the last card ends with `.contact-row` — three
  moss circles (WhatsApp, Telegram, Email) using the same inline sprite glyphs,
  `aria-label` + `title`, no visible address or handle text.
- **Hero fan bug fixed.** The spread rule was written `.js.go .fan img…` but
  `js` sits on `<html>` and `go` on `<body>`, so the selector matched nothing
  and the three phones stayed stacked (looked like one image). It is now
  `.js .go .fan img…` — the fan collapses to centre with `.js`, then spreads
  with `.go` a beat later; without JavaScript the base rules already spread
  them.
- README «Legal pages and 404» rewritten to match.

## Iteration 12 — legal pages given back a little substance (applied)

Owner feedback: the 7-card version felt a bit too thin. Kept the exact same
short card design, but grew each document to **9 cards** covering the bases a
real app policy needs while staying a sub-minute read and naming no providers
or analytics:

- **Privacy:** overview (who we are) · data used · how we use it (incl. misuse
  protection) · sharing & processors (generic — "trusted service providers",
  law) · security & retention · rights (access/correct/delete/object/copy) ·
  account deletion (group hand-over rule kept) · children & changes (13+,
  notice in app) · contact icons.
- **Terms:** acceptance & eligibility (13+, links the Privacy Policy) · the
  app · account (one per person, responsibility) · acceptable use · content &
  ownership · points & ranking · the mushaf & updates (source/printed-mushaf
  reference, official updates) · liability (as-is, limited, no uninterrupted
  guarantee) · changes & contact icons.
- Still no analytics section, no provider names, no TOC, no eyebrow, no
  compliance table; contact remains icons-only.


## Iteration 13 — the owner's new app images take over the site (applied)

The owner dropped nine fresh promo images in `Download/img/` (Dec 30) and asked
that they replace every app picture on the site — the app **logo stays** (and
with it the favicons/icons and the APKPure badge).

- **The set:** one 1920×1080 wide hero (logo + tagline + two phones) and eight
  1080×1920 portrait posters — Today wird, Groups, Create group, Mushaf,
  Ranking, Prayer times, Adhkar, Badges — each with a baked headline over a dark
  coloured ground (green/teal/purple/blue/brown) and a phone mockup.
- **Converted with Jimp + `@jsquash/webp` (WASM libwebp)** — no ImageMagick or
  Python on the phone: posters → `assets/img/screens/*.webp`, 540×960, q76
  (~24–37 KB each; old 430×764 files were 18–23 KB); the wide hero →
  `screens/wide.webp` 960×540 q80 (~53 KB).
- **What changed on the pages:** the hero fan's three cards now use the new
  Mushaf/Groups/Today posters (same `.fan` CSS, 540×960 attrs). The rail now
  holds all eight posters plus the wide hero as a 16:9 slide (new
  `.rail img.wide` rule, width `min(560px, 86vw)`; the old `.rail img.ph`
  portrait-crop rule and the whole `assets/img/photos/` folder are gone, as is
  `reader.webp`). Every `<img>` carries a `?v=20261230` token and fresh alt
  text describing its headline; AR and EN match.
- **OG card:** `assets/img/og-image.jpg` is now a 1200×630 centre crop of the
  wide hero (~120 KB, q85) and all seven pages carry `?v=20261230` on the
  `og:image` / `og:image:secure_url` / `twitter:image` metas.
- README tree + landing bullets + OG section updated.


## Iteration 14 — install buttons up front, footer CTA gone, shorter share text (applied)

Owner device feedback (Dec 30):

- **`#get` reordered**: the 64-bit button (`#a64`), the 32-bit line button and
  the «أو من تيليجرام أو APKPure» line now sit right under the heading and one
  sentence; the four numbered steps follow below. Tapping «احصل على التطبيق» in
  the hero lands on the buttons without a scroll. New CSS: `#get .row`
  (`margin-top: 26px`), `#get .also` (`margin-top: 16px`), `ol.steps`
  (`margin: 36px 0 0`). AR + EN.
- **Footer download button removed** from all seven pages (`.brand-col` keeps
  the logo and tagline only; its `p` bottom margin is now 0). The
  `footer-get` Umami event is retired; `hero-get` stays.
- **Share description shortened**: the landing `description` / `og:description`
  / `twitter:description` now end at «… أذكار وأدعية، مواقيت صلاة.» (EN: "…
  adhkar and duas, prayer times.") — the trailing «مجموعات ورد، ترتيب وشارات
  وسلسلة — بالعربية وبلا إعلانات» (EN: "wird groups, ranking, badges and
  streaks — Arabic-first and ad-free") is gone, so WhatsApp/Telegram previews
  stay short.
- README landing bullets + event table updated.

## Iteration 15 — clearer stats label + shorter download button (applied)

- Stats band's downloads card label changed from «تحميل» / "Downloads" to
  **«عدد التحميلات» / "Total downloads"** so it can never be mistaken for a
  download button next to the number.
- The 64-bit APK button (`#a64`) text shortened from «تحميل 64-بت» / "Download
  64-bit" to **«تحميل الآن» / "Download now"** (event stays `download-64bit`).
  The 32-bit line button keeps «للأجهزة القديمة 32-بت».


## Iteration 16 — sticky download dock + dead-click guidance (applied)

Some visitors tapped dead areas (hero artwork, stat cards, screenshots) expecting
the app to download. Two landings (AR + EN) now carry a fixed bottom pill:

- **`.dock`** (`<aside id="dock">` before the footer; whole card is an `<a
  id="a64s">` → direct 64-bit APK with `data-umami-event="download-64bit"` and
  `placement="dock"`; logo + «خطوة» + lime «تحميل الآن» / "Download now" pill +
  a `×` close button using the new `i-xmark` sprite symbol). Hidden with
  `visibility`/`opacity` only (no static `aria-hidden` — html-validate's
  `hidden-focusable` rule); `@media print` hides it; `.dock ~ footer` adds
  112 px bottom padding so it never covers the footer bar.
- **`site.js` logic:** shows when the hero CTA is above the viewport, hides while
  `#get` is on screen; `×` stores `khatwa-dock-off` and any download click
  stores `khatwa-downloaded` (session-scoped; the no-arm64 fallback now updates
  `#a64, #a64s` together). The `#a64s` link keeps the APK link intact.
- **Guidance:** a click on anything that is not a control (a "dead click" —
  `a, button, input, select, textarea, label, summary, [role='button'],
  [data-umami-event]` are exempt) or an 18 s dwell on the hero pops the dock up
  once per session (`khatwa-dock-hint`) with the lime «اضغط هنا للتحميل» /
  "Tap here to download" hint (`role="status"`, auto-hides after 7 s).
- Verified with a jsdom harness (install in `tmp/opencode/imgwork/test-dock.mjs`):
  hidden on load, shows past the hero CTA, hides on `#get`, dead click shows
  dock + hint, control clicks ignored, `×` persists, dock link is the APK with
  the right event/placement, download click hides it, EN copy present.
- README landing bullet 9 + event table/placement/segments updated.


## Iteration 17 — the «اضغط هنا للتحميل» hint is a download link too (applied)

Owner feedback: the bobbing hint bubble reads like a button, so tapping it must
download. `#dock-hint` changed from a `<p role="status">` to an `<a>` pointing
straight at `Khatwa.apk` with `data-umami-event="download-64bit"` +
`placement="dock"`, a download icon, `pointer-events: auto`, hover/active
spring, and an explicit `.dock-hint[hidden]{display:none}` rule (the new
`display:inline-flex` would otherwise beat the UA `[hidden]` rule). The
no-arm64 fallback selector now covers `#a64, #a64s, #dock-hint`. Clicking the
bubble runs the same download and `finishDock()` retires the dock for the
session. Behaviour unchanged otherwise: hint appears once per session (dead
click or 18 s hero dwell), auto-hides after 7 s.


## Iteration 18 — Google Play–ready Privacy Policy + Terms (AR/EN, applied)

Owner prompt: rewrite the four legal pages (same design, no new components) for
Google Play acceptance and literal Data Safety parity.

- **Privacy (12 cards, last updated 2 January 2027):** kept every old id
  (`overview, what-we-use, how-we-use, sharing, security, rights, deletion,
  children, contact`) and added `location`, `firebase`, `data-safety`.
  Location card: on-device prayer times only, optional permission, manual city,
  local storage, travel refresh stays local. Data card: account (name/email/
  photo), uploaded content, activity (groups, wird, pages, reading position,
  points/streaks/freeze, adhkar, nudges, badges, invitations, notifications),
  device token (Firebase installation ID) + IP at registration, Firebase usage/
  crash data; no location on servers, contacts, messages or financial data.
  Firebase by name: Cloud Messaging, Analytics, Crashlytics; never ads/ad
  tracking. Service providers by name: Supabase (database/account/groups/wird/
  sync/functions), Google (sign-in + Firebase), ImageKit (pictures), Quran
  Foundation / QuranCDN and MP3Quran (recitation audio/catalog/timings, no
  account data sent). Data Safety card maps Personal info, Photos, App activity,
  Device/other IDs, App info & performance, Location (device-only), no ads/sale.
  Retention: notifications 7 days, logs and backups ≤30 days. Deletion card:
  Settings → Delete account immediately, or the web link
  `https://7sn-17.github.io/privacy#deletion` (EN `/en/privacy#deletion`) via
  the email icon, ≤30 days; what is deleted (profile, memberships, wird/pages/
  points/streaks/freeze/reading position/adhkar/badges/invitations, device token,
  notifications, auth account); what remains (group not deleted, ownership to
  oldest remaining member or group removed if none, shared group content stays,
  needed security/admin records, backups ≤30 days).
- **Terms (9 cards, same date):** all old ids kept. Free app with no ads/no
  purchases, Google sign-in + 13+, acceptable use now names gaming points/
  streaks/invitation codes/mazayada/ranking and bug exploitation, suspension/
  banning without notice in serious cases; points no cash value and correctable;
  mushaf card renamed «المصحف والمحتوى الديني والتحديثات» and lists sources:
  printed mushaf is the reference, Madinah layout (QCF) with King Fahd Complex
  fonts, Al-Muyassar (King Fahd Complex, 1.0.0), Al-Mukhtasar (Tafsir Center),
  Athkari 4.0.10 adhkar/duas + Muhannad font (Apache 2.0), recitation from Quran
  Foundation (QuranCDN) and MP3Quran; **no QuranEnc attribution** (owner rule);
  updates from Google Play or the official source (site, Telegram channel,
  releases page); liability adds religious texts do not replace printed mushaf/
  scholars.
- **Unchanged:** page design/CSS, header/footer, analytics & clarity scripts,
  contact circles only, section-id parity AR↔EN (check_site green),
  html-validate 0 errors. App links verified in the app repo
  (`AppConstants.privacyPolicyUrl/termsOfUseUrl` → /privacy, /en/privacy,
  /terms, /en/terms used by About and Login; static pages need no sign-in).
- README legal section rewritten; stale «privacy §12 (Umami/Clarity)» notes in the
  analytics docs updated to say vendor names are kept out of the legal pages.


## Iteration 19 — standalone account-deletion page (AR/EN, applied)

Google Play needs a dedicated account-deletion page. Added `delete-account.html`
and `en/delete-account.html` (same design system: dark `page-head` hero + `.doc`
cards + footer) live at `/delete-account` and `/en/delete-account`, no login.

- **Six cards** (`overview, in-app, web, verify, what-happens, links`, numbering
  1–6, last updated 2 January 2027): permanent-deletion warning; in-app
  Settings → «حذف الحساب» → confirm (runs immediately); web path without the app
  via a `.btn` `mailto:` to `hasantaha5689@gmail.com` with ready subject
  «طلب حذف حساب خطوة» / "Request to delete Khatwa account" + body, the explicit
  same-account-email warning, and the support email link; ownership verification
  (never delete from an address written inside a message; confirm via the
  registered email on doubt); what is deleted / what remains (group admin to
  oldest remaining member or group removed, shared group content, security
  records) + web request ≤30 days after verification and backups ≤30 days;
  links to privacy/terms/support + date.
- **Privacy deletion card** now links to `delete-account` (AR) /
  `../delete-account` (EN) instead of only the `#deletion` code URL; the section
  id `deletion` stays.
- **CSS:** one scoped rule `.doc .btn` (compact lime button inside cards, no
  underline) — no design change elsewhere. `site.css?v` re-stamped site-wide.
- **Tooling/docs:** `stamp_assets.mjs` and `check_site.mjs` now include the two
  pages (bilingual section-id parity checked), `sitemap.xml` has both URLs with
  hreflang, README URLs/tree/legal/event table updated (`delete-account-email`
  Umami event on the mailto button; scripts untouched), CONTEXT updated.
- Verified: `check_site` green (6 delete-account sections match AR↔EN),
  `html-validate` 0 errors across all 9 pages, mailto subject/body decode
  correctly, all pages live over HTTP 200 without login.
