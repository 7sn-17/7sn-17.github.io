# Khatwa — official website · موقع «خطوة»

The official, bilingual (Arabic-first + English) static website for **Khatwa
(خطوة)** — a free daily *group* Quran wird app for Android.

It hosts the landing page, the Privacy Policy, the Terms of Service and the
account-deletion page, and is published with **GitHub Pages** straight from this
repository (no build step).

## Live URLs

| Page | Arabic | English |
| --- | --- | --- |
| Landing | https://7sn-17.github.io/ | https://7sn-17.github.io/en/ |
| Privacy | https://7sn-17.github.io/privacy | https://7sn-17.github.io/en/privacy |
| Terms | https://7sn-17.github.io/terms | https://7sn-17.github.io/en/terms |
| Delete account | https://7sn-17.github.io/delete-account | https://7sn-17.github.io/en/delete-account |

## Structure

```
.
├── index.html            # Arabic landing (root, RTL)
├── privacy.html          # Arabic privacy policy   → /privacy
├── terms.html            # Arabic terms            → /terms
├── delete-account.html   # Arabic account deletion → /delete-account
├── 404.html              # bilingual not-found page
├── robots.txt
├── sitemap.xml
├── en/                   # English mirror (LTR)
│   ├── index.html
│   ├── privacy.html
│   ├── terms.html
│   └── delete-account.html
├── data/
│   └── download-stats.json # mirrored release counters (read by the stats band, no API)
├── assets/
│   ├── css/site.css      # the whole design system: moss/lime/paper tokens + every component
│   ├── js/site.js        # hero fan, reveal, rail, khatma calculator, stats mirror
│   ├── js/analytics.js   # Umami Cloud events (cookieless, no-throw)
│   ├── js/clarity-tags.js # Microsoft Clarity tags + mirrored events (safe)
│   └── img/              # icons (96–512), favicon, og-image.jpg (1200×630), logo.webp (96×96)
│       ├── screens/      # 8 app posters (540×960 WebP) + wide hero (960×540 WebP)
│       └── stores/       # official APKPure logo (self-hosted)
├── .github/workflows/
│   └── update-download-stats.yml # rebuilds data/download-stats.json every 10 min
└── tool/
    ├── make_assets.mjs   # regenerates the icons/favicon (not the OG image)
    ├── build_download_stats.mjs # sums the release counters into the mirror above
    ├── stamp_assets.mjs  # content-hashes the CSS/JS links (cache-busting)
    └── check_site.mjs    # link / heading / sprite / base64 sanity check
```

## The design (Dec 2026)

Every page — the landing (AR + EN), Privacy, Terms and 404 — wears one design,
the owner's `Download/خطوة/index.html`, made into a real site: its sixteen
base64 pictures became files, its Font Awesome CDN became an inline sprite, and
its in-page language switch became the site's two real pages.

### Tokens (`assets/css/site.css` → `:root`)

| Token | Value | Role |
| --- | --- | --- |
| `--moss` | `#0b2e24` | dark bands, the footer, the ink of the light theme |
| `--lime` | `#b7ee6b` | accent: H1, buttons, icon tiles, pills, the khatma band |
| `--paper` | `#f2f7ee` | the page ground |
| `--focus` | `#e8a93a` | the keyboard focus ring |

`--muted`, `--line`, `--card`, `--on-dark` and the `--pad` page gutter derive
from those. There is **no dark-mode switch** any more: the design is a fixed
light page with deep-green bands, exactly as the owner drew it.

### Type

**Zain** (400 / 700 / 800 / 900) for everything, and **Amiri** (400 / 700) for
Qur'anic text (the footer's ﴿ وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا ﴾). Both come from
Google Fonts in `<head>` (`preconnect` + one stylesheet) with a system stack as
fallback.

### Icons

**Font Awesome Free 7.3.1** as inline `<symbol>`s: one hidden
`<svg class="sprite">` at the top of each page carries the 20 glyphs a page can
use, and the markup calls one with
`<svg class="ico" aria-hidden="true"><use href="#i-globe"></use></svg>`. So
there is **no icon stylesheet, no icon webfont and no third-party CSS** — the
sprite ships with the document and works offline and from `file://` too.
`svg.ico` is `1em × 1em` so a glyph behaves like the `<i>` the owner's file
used; the bigger tiles (`.stats .ico`, `.feats .ic`) are sized boxes. The adhkar
card keeps the owner's own beads drawing, and the contact circles use the same
sprite. `tool/check_site.mjs` fails a page if a `<use href="#i-…">` names a
symbol the page does not carry.

> **Attribution:** Font Awesome Free by Fonticons, Inc. (<https://fontawesome.com>)
> — icons **CC BY 4.0**, fonts SIL OFL 1.1, code MIT. The WhatsApp and Telegram
> marks are their owners' trademarks, used only to identify those services.

### The landing page (`index.html` / `en/index.html`)

The owner's markup was kept as drawn — same order, same headings, same copy —
and only the plumbing changed:

1. **Hero** (`<header class="dark">`): brand + language pill, H1 «خطوة كل يوم» /
   "A step every day", one paragraph, the lime «احصل على التطبيق» button, and
   the **fan** of three app posters (Mushaf, Groups, Today) that spreads a
   beat after paint — and is already spread with JavaScript off.
2. **Stats band** (`.stats`): four cards — version, size (MiB), total downloads,
   Android 7+ — filled from the mirror (see *Download statistics mirror*).
3. **Screenshots** (`.rail`, a native scroll-snap row): the eight app posters
   (Today, Groups, Create, Mushaf, Ranking, Prayer, Adhkar, Badges) then the wide
   hero banner (`class="wide"`, 16:9) — all under `assets/img/screens/`;
   whichever card is nearest the rail's centre is the bright one.
4. **Features** (`#features`, `.feats`): four cards — المصحف (dark, spans the
   row), ورد المجموعة, الأذكار, مواقيت الصلاة — each with its tag pills.
5. **Why Khatwa** (`.why`, dark): five reasons with lime icons.
6. **Khatma calculator** (`section.khatma`): page chips 1 / 2 / 3 / 5 / 10 and
   the big number of days to finish the 604-page khatmah (5 pages → **121
   days**), counting to the new figure on each tap.
7. **Install** (`#get`): the 64-bit button (`#a64`, «تحميل الآن» / “Download now”), the 32-bit line button
   and «أو من تيليجرام أو APKPure» (self-hosted APKPure mark,
   `assets/img/stores/apkpure.png`) come first, right under the heading — so
   the hero CTA «احصل على التطبيق» lands on them without scrolling — followed
   by the four numbered steps.
8. **Footer** (`<footer class="dark">`): brand + tagline (no download button —
   the hero CTA is the one way to `#get`), the App column (الميزات, APKPure,
   قناة التطبيق), the Legal column (الخصوصية, الشروط), the ayah, and the three
   contact circles (WhatsApp · Telegram · Email).
9. **Download dock** (`.dock`, both landings, before the footer): a fixed
   bottom pill whose whole card is a direct 64-bit APK link (`#a64s`, event
   `download-64bit`, `placement="dock"`) with the app logo, «خطوة» and a lime
   «تحميل الآن» pill, plus a `×` that dismisses it for the session
   (`sessionStorage` `khatwa-dock-off`). `site.js` shows it once the hero
   CTA has scrolled out of the viewport and hides it while `#get` is on
   screen; after a download click it stays away for the session
   (`khatwa-downloaded`). If a visitor clicks anything non-interactive (a
   "dead click" on the hero, a stat card, a screenshot…) or dwells 18 s on the
   hero without downloading, the dock pops up once per session
   (`khatwa-dock-hint`) with a lime «اضغط هنا للتحميل» / "Tap here to download"
   hint for 7 s — and the hint is itself a direct 64-bit APK link (same
   `download-64bit` event, `placement="dock"`), so tapping the bubble downloads
   too. `.dock ~ footer` adds 112 px bottom padding so the pill never
   covers the footer bar, and the whole block is hidden in print.

Reveals are gated on `.js` (the inline probe in `<head>` adds it and removes it
again if `site.js` never lands), so without JavaScript every section is simply
visible.

### Legal pages and 404

`privacy.html` / `terms.html` and their `/en/` twins are **short and plain on
purpose** (owner, Dec 2026): a dark `page-head` hero with just the H1, one
sentence and `.doc-meta` pills (last update, app id) — no eyebrow, no TOC, no
compliance table — then a centred column of white cards (`.doc`, max-width
760px), each a lime `n` medallion, a heading and calm body copy. Privacy (12
cards, last updated 2 January 2027, Google Play–ready) covers: overview,
location (on-device prayer times, optional permission, manual city, local
storage), everything collected (account, uploaded content, activity, device
token/IP, Firebase usage & crash data), how it is used, Firebase by name
(Cloud Messaging / Analytics / Crashlytics, no ads/ad tracking), sharing &
service providers by name (Supabase, Google, ImageKit, Quran Foundation /
QuranCDN, MP3Quran), the Google Play Data Safety mapping, security & retention
(7-day notifications, ≤30-day logs/backups), rights, account deletion (in-app
plus the standalone page `https://7sn-17.github.io/delete-account` /
`/en/delete-account`, what is deleted, what remains, oldest-member group
transfer, ≤30 days), children & changes, and contact. Terms (9 cards, same
date) covers acceptance & 13+, the free no-ads/no-purchases app, account &
Google sign-in, acceptable use (no gaming points/invitations/mazayada,
suspension), content & ownership, points with no cash value, the mushaf &
religious-content sources (printed mushaf is the reference; Al-Muyassar by
King Fahd Complex; Al-Mukhtasar by Tafsir Center; Athkari 4.0.10 adhkar +
Muhannad font; Quran Foundation/QuranCDN and MP3Quran recitation) plus updates
from the store/official source, liability, and changes & contact. The policy
deliberately does **not** name the website's own analytics (Umami / Clarity)
and has no QuranEnc attribution. The last card ends with the `.contact-row` —
three moss circles (WhatsApp · Telegram · Email, the same inline sprite glyphs,
`aria-label` + `title`, no visible text). Section ids match between AR and EN
(`check_site` asserts the parity).

`delete-account.html` / `en/delete-account.html`
(`/delete-account`, `/en/delete-account`) are the standalone Google Play
account-deletion page in the same design (hero + six cards: permanent deletion
warning, in-app Settings → Delete account, a web `mailto:` button to support
with the ready subject «طلب حذف حساب خطوة» / "Request to delete Khatwa account"
and an explicit same-account-email warning, ownership verification (confirmation
sent to the registered email on doubt), what is deleted/remains plus the ≤30-day
web/backup timings, and links to privacy/terms/support with the update date).
They open with no login, are in `sitemap.xml`, and `check_site` checks their
bilingual parity; the privacy deletion card links to this page instead of only
`#deletion`.

`404.html` is a dark hero with the big lime `404`, an Arabic explanation and
three buttons, the English block below on paper, and the same footer.

### Language

The two pages stay two real pages (`/` Arabic RTL, `/en/` English LTR). The
header pill is a plain `<a hreflang>` link between them, so canonical URLs,
hreflang pairs, the sitemap and shared deep links keep working; the owner's
`data-en` strings are the English text of the EN page. Clicking the pill still
remembers the choice (`khatwa-lang`), and the bare root forwards a returning
English visitor to `en/`.

### Why the owner's file was 471 KB (and where the size went)

`Download/خطوة/index.html` was one file of **471.4 KB**, and **95.7 % of it
(451 KB) was 16 base64 `data:image/webp` payloads** — the favicon, the logo,
the three fan screenshots, the six rail screenshots and the four photos,
inlined. Base64 inflates a bitmap by a third (338 KB of image → 451 KB of
text). **No font was embedded**: Zain and Font Awesome were already `<link>`s.
Splitting the pictures into `assets/img/…` WebP files and the icons into one
15.7 KB inline sprite (reused by all seven pages) shrank the landing from
471 KB to **~30 KB** of HTML, made the images cacheable and lazy-loadable, and
removed the duplicates (the owner's file carried several bitmaps three or four
times).

`tool/check_site.mjs` now fails any page that reintroduces a `data:image/` URI.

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
  (`khatwa-stats-v4`) so a repeat visit **paints instantly**;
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
- it fills the four cards of the stats band: `#ver` (latest version), `#size`
  (the arm64 APK in **MiB**, `size / 1048576`), `#count` (total downloads, with
  thousands separators) and the fixed `7+` / «أندرويد». When the latest release
  carries no arm64 build, `#a64` is pointed at the releases page instead and
  the label reads «ميغا (32-بت)» / "MB (32-bit)" — a 64-bit phone is never
  handed a 32-bit APK;
- if **neither** source can be read and there is no cache, the static values in
  the HTML stand (`#ver` 1.3.6, `#count` 512, `#size` «—») — a number is never
  invented.

> **If GitHub's scheduler ever starts working**, the API fallback simply stops
> triggering and the mirror becomes the only source again. To drop the fallback
> entirely, delete `loadFromApi` / `fromReleases` and the `mirrorIsStale` branch
> in `loadStats` — nothing else depends on them.

## Contact row

The footer of all seven pages ends with three icon-only circles — WhatsApp,
Telegram, Email — in one row beside the copyright line:

```html
<div class="soc">
  <a href="https://wa.me/963984623461" target="_blank" rel="noopener noreferrer"
     data-umami-event="contact-whatsapp" aria-label="واتساب" title="واتساب">
    <svg class="ico" aria-hidden="true"><use href="#i-whatsapp"></use></svg></a>
  …
</div>
```

- **46×46 circles** (`border-radius: 50%`, `display: grid; place-items: center`)
  with a `1px` `rgba(242,247,238,.26)` rim on the footer's moss ground. The
  glyph is the page's own inline Font Awesome symbol (`#i-whatsapp`,
  `#i-telegram`, `#i-envelope`) at 20 px in `currentColor`, so it reads cream
  on moss and turns lime on hover. Same gap, same weight, nothing written on
  screen.
- **Accessibility:** with no visible text each circle carries an `aria-label`
  **and** a `title` (AR / EN per page), the glyph is `aria-hidden`, and
  `mailto:` for email / `target="_blank" rel="noopener noreferrer"` for the
  messengers are unchanged.
- `contact-email` / `contact-whatsapp` / `contact-telegram` still fire in Umami
  and mirror to Clarity.

> **Attribution:** icons are **Font Awesome Free** by Fonticons, Inc.
> (<https://fontawesome.com>, free licence: icons **CC BY 4.0**, fonts SIL OFL
> 1.1, code MIT). The WhatsApp and Telegram marks are trademarks of their
> owners and are used only to identify those services (nominative use), exactly
> like the self-hosted APKPure logo.

To seed the file by hand (e.g. after adding a release), run the tool locally and
commit `data/download-stats.json`, or trigger the workflow from
**Actions → Download stats → Run workflow**.

## Store & channel links

The owner's Dec 2026 design links **APKPure** (live) and the **Telegram
channel** beside the two APK buttons, and again in the footer's App column:

- **APKPure** → `https://apkpure.com/p/com.hasan.khatwa`, with the store's own
  **green "A" mark** self-hosted at `assets/img/stores/apkpure.png` (512×512
  PNG, taken from APKPure's CDN and never hotlinked at runtime). It is shown
  **unmodified** (no recolour, no mask) on a white tile, only to identify the
  store; APKPure is a trademark of its owner and this repo claims no affiliation
  beyond listing the app.
- **Telegram channel** → `https://t.me/khatwa_a` («قناة التطبيق» / "App channel").
- **Uptodown** is not linked in this design (the old «قريبًا على» strip and its
  badge were dropped with the previous landing, and `uptodown.png` was removed
  with the sweep); adding a link back is one `<a>` in the footer's App column
  plus the mark under `assets/img/stores/` if wanted.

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
  sets three tags — `lang`, `theme` (the day/night switch is gone with the new
  design, so it stays `light`), `page_type` (`landing` / `privacy` / `terms` /
  `404`) — and mirrors only the meaningful conversions with
  `clarity("event", …)`: `download-64bit`, `download-32bit`,
  `lang-switch-ar-en`/`lang-switch-en-ar`, `contact-email`,
  `contact-whatsapp`, `contact-telegram`, `page-404`. Clarity already
  auto-captures raw clicks for heatmaps, so navigation / scroll are deliberately
  **not** mirrored, and each mirrored event fires **once per click** (one
  delegated listener). If Clarity is blocked, every call is a silent no-op with
  zero console errors.
- **Privacy:** Clarity may use cookies and collect aggregate / session data; it
  is never used for advertising and no data is sold. Kept out of the legal pages
  on purpose (owner request: no website-analytics vendor names there); the app's
  Firebase analytics/crash services are named in the Privacy Policy.

### Free plan

100k events/month · 1 website · 6 months retention. Keep properties to short
names/values, and favour few, meaningful events over high-frequency ones.

### Event taxonomy

| Event | Where | Properties |
| --- | --- | --- |
| `download-64bit` | the 64-bit APK button in `#get` and the dock (`#a64s`) | `lang`, `placement` (`get` \| `dock`) |
| `download-32bit` | the 32-bit APK button in `#get` | `lang`, `placement` (`get`) |
| `download-telegram` | the Telegram link in `#get` | `lang`, `placement` (`get`) |
| `store-apkpure` | both APKPure links (`#get` and the footer App column) | `lang`, `placement` (`get` \| `footer`) |
| `hero-get` | the hero CTA (in-page jump to `#get`) | `lang` |
| `lang-switch-ar-en`, `lang-switch-en-ar` | the header language pill | `lang` |
| `nav-features`, `footer-telegram` | the footer App column (Features, App channel) | `lang` |
| `footer-privacy`, `footer-terms` | the footer Legal column | `lang` |
| `contact-email`, `contact-whatsapp`, `contact-telegram` | mailto / wa.me / t.me links | `lang` |
| `delete-account-email` | the ready-subject mailto button on the delete-account pages | `lang` |
| `scroll-50`, `scroll-90` | once each per page load | `lang` |
| `engaged-30s`, `engaged-120s` | 30 s / 120 s of visible time, once each | `lang` |
| `page-404` | the 404 page | `path`, `lang` |
| `outbound` | any untagged external http(s) link | `host`, `lang` |

`placement` is emitted for the **direct APK / store links** only — `get` for
the install section, `dock` for the download dock, `footer` for the footer. Every download link on the site
points straight at an APK; nothing routes through the GitHub releases page, so
no download is reported as a generic `outbound`. (The old `theme-toggle`,
`tour-open`, `faq-open`, `nav-how`, `nav-privacy`, `nav-terms` and store-card
events went with the previous design; `analytics.js` still guards the theme
button and the `<details>` listeners harmlessly, and the legal TOC stays
excluded via `details.toc`.)

### Goals, funnels and segments (dashboard setup)

- **Goals** (a conversion per event): `download-64bit`, `download-32bit`,
  `contact-whatsapp`, `contact-email`.
- **Funnels**: (1) `/` → `hero-get` → `download-64bit`; (2) `/` →
  `store-apkpure`; (3) `/` → `download-telegram`.
- **Segments**: `lang = ar` vs `lang = en`; `placement = get` vs `dock` vs `footer`.
- **Reports to watch**: Pages, Referrers, UTM, Countries, Devices, Events, Event
  Properties, Funnels, Retention.

### Store links

APKPure is live in the design: both links carry `data-umami-event="store-apkpure"`
with `data-umami-event-lang` and a `placement` (`get` | `footer`), so the
conversion is already measured. Uptodown is not linked in this design; if it is
added back, give it `store-uptodown` the same way.

### Ignoring your own visits

Umami Cloud counts every visit. To keep your own traffic out, use the dashboard
**Settings → Exclude / filters**, or browse in a profile that blocks
`cloud.umami.is`.

### Privacy

Umami sets no cookies and stores no IP addresses or personal data — only
aggregate counts (page, referrer, browser/OS, country). Microsoft Clarity uses
cookies and may collect aggregate interaction data and session recordings.
Neither is used for advertising and no data is sold. This applies to the
**website only**, not the Android app, and the legal pages intentionally carry
no website-analytics vendor names (owner request); the app's Firebase services
are disclosed by name in the Privacy Policy.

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

The design tokens in `assets/css/site.css` (`--moss`, `--lime`, `--paper`, …)
are the owner's Dec 2026 design; the app itself has its own palette, so the two
are no longer transcribed from one another.

### The Open Graph image

The link-preview card is a 1200×630 centre crop of the owner's wide hero
app banner (`00-v5-wide-hero-1920x1080.jpg`), committed at
`assets/img/og-image.jpg` (JPEG, ~120 KB). `tool/make_assets.mjs` deliberately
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
