// Site sanity check — run with: node tool/check_site.mjs
//
// No dependencies. Checks, for every HTML page:
//   · exactly one <h1>, ordered headings (no skipped levels)
//   · <html lang> + dir, <title>, meta description, canonical, hreflang
//   · every <img> has an alt attribute
//   · every internal link / asset resolves to a real file
//   · no mixed-content http:// URLs, no leftover TODO/lorem/placeholder text
// and cross-checks that the Arabic and English legal pages hold the same
// section ids (bilingual parity).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = [
  'index.html',
  'privacy.html',
  'terms.html',
  'delete-account.html',
  '404.html',
  'en/index.html',
  'en/privacy.html',
  'en/terms.html',
  'en/delete-account.html',
];

let errors = 0;
const fail = (page, msg) => { errors++; console.log(`  ✗ ${page}: ${msg}`); };
const ok = (msg) => console.log(`  ✓ ${msg}`);

function read(p) {
  return fs.readFileSync(path.join(ROOT, p), 'utf8');
}

function exists(p) {
  const rel = p.replace(/^\/+/, '');
  const abs = path.join(ROOT, rel);
  if (fs.existsSync(abs)) return true;
  // GitHub Pages extensionless resolution
  if (!path.extname(abs)) {
    if (fs.existsSync(abs + '.html')) return true;
    if (fs.existsSync(path.join(abs, 'index.html'))) return true;
  }
  if (abs.endsWith('/') && fs.existsSync(path.join(abs, 'index.html'))) return true;
  return false;
}

function stripQuery(u) {
  return u.split('#')[0].split('?')[0];
}

for (const page of PAGES) {
  console.log(`\n${page}`);
  if (!fs.existsSync(path.join(ROOT, page))) {
    fail(page, 'file is missing');
    continue;
  }
  const html = read(page);

  // RTL/LTR + meta
  const htmlTag = html.match(/<html\b[^>]*>/i);
  if (!htmlTag) fail(page, 'no <html> tag');
  else {
    if (!/\blang="[a-z-]+"/i.test(htmlTag[0])) fail(page, '<html> has no lang');
    if (!/\bdir="(rtl|ltr)"/i.test(htmlTag[0])) fail(page, '<html> has no dir');
  }
  if (!/<title>[^<]+<\/title>/i.test(html)) fail(page, 'missing/empty <title>');
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html)) fail(page, 'missing meta description');
  if (!/<link[^>]+rel="canonical"[^>]+href="https:\/\/7sn-17\.github\.io/i.test(html)) fail(page, 'missing/incorrect canonical');
  for (const h of ['ar', 'en', 'x-default']) {
    if (!new RegExp(`<link[^>]+hreflang="${h}"`, 'i').test(html)) fail(page, `missing hreflang="${h}"`);
  }

  // headings
  const h1 = (html.match(/<h1(?:\s|>)/gi) || []).length;
  if (h1 !== 1) fail(page, `expected exactly 1 <h1>, found ${h1}`);
  const levels = [...html.matchAll(/<h([1-6])(?:\s|>)/gi)].map((m) => +m[1]);
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] - levels[i - 1] > 1) {
      fail(page, `heading jumps h${levels[i - 1]} → h${levels[i]}`);
      break;
    }
  }

  // images
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt=/i.test(m[0])) fail(page, `<img> without alt: ${m[0].slice(0, 70)}`);
  }

  // No base64 bitmaps. The owner's single-file design carried 16 data-URI
  // screenshots — 95.7% of its 471 KB — and that is exactly what the split
  // into assets/img (one file per picture) exists to prevent coming back.
  if (/data:image\//i.test(html)) {
    fail(page, 'contains a data:image URI — move the picture to assets/img');
  }

  // The inline icon sprite: every <use href="#i-…"> must resolve to a
  // <symbol id="i-…"> on the same page (there is no icon stylesheet to fall
  // back on, so a missing symbol is a silently blank icon).
  const symbols = new Set([...html.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/<use href="#([^"]+)"/g)) {
    if (!symbols.has(m[1])) fail(page, `<use href="#${m[1]}"> has no matching <symbol> on the page`);
  }

  // links + assets
  const dir = path.dirname(page) === '.' ? '' : path.dirname(page);
  const urls = [...html.matchAll(/\b(?:href|src)="([^"]+)"/gi)].map((m) => m[1]);
  const seen = new Set();
  for (const raw of urls) {
    if (seen.has(raw)) continue;
    seen.add(raw);
    if (/^(https?:|mailto:|tel:|data:|#)/i.test(raw)) {
      if (/^http:\/\//i.test(raw)) fail(page, `mixed-content URL: ${raw}`);
      continue;
    }
    const clean = stripQuery(raw);
    if (clean === '') continue;
    const target = clean.startsWith('/')
      ? clean.replace(/^\/+/, '')
      : path.posix.normalize(path.posix.join(dir, clean));
    if (!exists(target)) fail(page, `broken internal link: ${raw}`);
  }

  // leftovers
  if (/\b(TODO|FIXME|lorem ipsum|placeholder)\b/i.test(html)) fail(page, 'contains TODO/lorem/placeholder text');

  if (!errors) ok('structure ok');
}

// bilingual parity: same section ids on both sides
function sectionIds(file) {
  return [...read(file).matchAll(/<section\b[^>]*\bid="([^"]+)"/gi)].map((m) => m[1]).sort();
}
for (const [ar, en] of [
  ['privacy.html', 'en/privacy.html'],
  ['terms.html', 'en/terms.html'],
  ['delete-account.html', 'en/delete-account.html'],
]) {
  console.log(`\nparity ${ar} ↔ ${en}`);
  const a = sectionIds(ar);
  const b = sectionIds(en);
  if (a.length === 0 || b.length === 0) { fail(ar, 'no <section id> found for parity check'); continue; }
  if (a.length !== b.length) fail(ar, `section count differs: ${a.length} vs ${b.length}`);
  for (const id of a) if (!b.includes(id)) fail(ar, `section "${id}" missing on the English side`);
  for (const id of b) if (!a.includes(id)) fail(ar, `extra section "${id}" on the English side`);
  if (a.length === b.length && a.every((x, i) => x === b[i])) ok(`${a.length} sections match`);
}

console.log(`\n${errors === 0 ? '✓ all checks passed' : `✗ ${errors} problem(s) found`}`);
process.exit(errors === 0 ? 0 : 1);
