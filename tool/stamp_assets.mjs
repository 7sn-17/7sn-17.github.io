// Stamp a content hash onto the site's CSS/JS references so a browser can never
// pair new HTML with a stale stylesheet. GitHub Pages serves assets with
// `cache-control: max-age=600`; without a changing URL a phone that still holds
// the previous sheet renders the new markup unstyled (the mobile-header and
// stores regression). Run this after editing site.css or site.js:
//
//   node tool/stamp_assets.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const hash = (rel) =>
  crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, rel))).digest("hex").slice(0, 10);

const cssV = hash("assets/css/site.css");
const jsV = hash("assets/js/site.js");
const anV = hash("assets/js/analytics.js");
const clV = hash("assets/js/clarity-tags.js");

const PAGES = [
  "index.html",
  "privacy.html",
  "terms.html",
  "delete-account.html",
  "404.html",
  "en/index.html",
  "en/privacy.html",
  "en/terms.html",
  "en/delete-account.html",
];

// Match `assets/css/site.css`, `../assets/css/site.css` and `/assets/css/site.css`,
// with or without an existing `?v=…` token, and keep the leading prefix.
const cssRe = /((?:\.\.\/|\/)?)assets\/css\/site\.css(?:\?v=[0-9a-f]+)?/g;
const jsRe = /((?:\.\.\/|\/)?)assets\/js\/site\.js(?:\?v=[0-9a-f]+)?/g;
const anRe = /((?:\.\.\/|\/)?)assets\/js\/analytics\.js(?:\?v=[0-9a-f]+)?/g;
const clRe = /((?:\.\.\/|\/)?)assets\/js\/clarity-tags\.js(?:\?v=[0-9a-f]+)?/g;

let changed = 0;
for (const rel of PAGES) {
  const p = path.join(ROOT, rel);
  const before = fs.readFileSync(p, "utf8");
  const after = before
    .replace(cssRe, (_, pre) => `${pre}assets/css/site.css?v=${cssV}`)
    .replace(jsRe, (_, pre) => `${pre}assets/js/site.js?v=${jsV}`)
    .replace(anRe, (_, pre) => `${pre}assets/js/analytics.js?v=${anV}`)
    .replace(clRe, (_, pre) => `${pre}assets/js/clarity-tags.js?v=${clV}`);
  if (after !== before) {
    fs.writeFileSync(p, after);
    changed++;
  }
}

console.log(`css ?v=${cssV}  js ?v=${jsV}  analytics ?v=${anV}  clarity ?v=${clV}  (${changed} page(s) updated)`);