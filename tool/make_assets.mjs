// Off-site asset generator for the Khatwa website.
//
// Node built-ins only (zlib, fs, path): it decodes the app icon PNG, resizes it
// with a box filter, and writes every icon/OG asset the site needs. It is run
// once and its output is committed, so the site itself stays a pure static
// build with no toolchain at all.
//
//   node tool/make_assets.mjs
//
// Source: assets/icon/app_icon.png from the app repo (copied to
// tool/source/app_icon.png, read-only provenance). The artwork is only scaled,
// never redrawn or cropped — the brand tokens come from the app's
// lib/core/theme/design_tokens.dart.

import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const SRC = path.join(HERE, 'source', 'app_icon.png');
const OUT = path.join(ROOT, 'assets', 'img');

// ---- brand tokens (verbatim from design_tokens.dart) ------------------------
const T = {
  hero: '#0E4F45',
  heroDeep: '#0A3A33',
  gold: '#C08A2E',
  gold2: '#E7C26E',
  card: '#FFFFFF',
  bg: '#F1F5F3',
  ink: '#12211F',
};

// ============================================================================
// PNG decode (8-bit, non-interlaced; colour types 0/2/4/6)
// ============================================================================
function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  let off = 8;
  let ihdr = null;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.slice(off + 4, off + 8).toString('ascii');
    const data = buf.slice(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      ihdr = {
        w: data.readUInt32BE(0),
        h: data.readUInt32BE(4),
        bit: data[8],
        ct: data[9],
        il: data[12],
      };
    } else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (!ihdr) throw new Error('no IHDR');
  if (ihdr.bit !== 8) throw new Error(`unsupported bit depth ${ihdr.bit}`);
  if (ihdr.il !== 0) throw new Error('interlaced PNG unsupported');
  const ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[ihdr.ct];
  if (!ch) throw new Error(`unsupported colour type ${ihdr.ct}`);

  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = ihdr.w * ch;
  const out = Buffer.alloc(ihdr.h * stride);
  let p = 0;
  for (let y = 0; y < ihdr.h; y++) {
    const f = raw[p++];
    const row = raw.slice(p, p + stride);
    p += stride;
    const o = y * stride;
    const prev = y > 0 ? (y - 1) * stride : -1;
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? out[o + x - ch] : 0;
      const b = prev >= 0 ? out[prev + x] : 0;
      const c = x >= ch && prev >= 0 ? out[prev + x - ch] : 0;
      let v = row[x];
      switch (f) {
        case 0: break;
        case 1: v = (v + a) & 255; break;
        case 2: v = (v + b) & 255; break;
        case 3: v = (v + ((a + b) >> 1)) & 255; break;
        case 4: {
          const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
          const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
          v = (v + pr) & 255;
          break;
        }
        default: throw new Error(`filter ${f}`);
      }
      out[o + x] = v;
    }
  }
  const rgba = Buffer.alloc(ihdr.w * ihdr.h * 4);
  for (let i = 0, j = 0; i < ihdr.w * ihdr.h; i++, j += ch) {
    const o = i * 4;
    if (ch === 3 || ch === 4) {
      // RGB / RGBA: keep every channel (this is the colour case).
      rgba[o] = out[j]; rgba[o + 1] = out[j + 1]; rgba[o + 2] = out[j + 2];
      rgba[o + 3] = ch === 4 ? out[j + 3] : 255;
    } else if (ch === 2) {
      // Grey + alpha.
      rgba[o] = rgba[o + 1] = rgba[o + 2] = out[j]; rgba[o + 3] = out[j + 1];
    } else {
      // Single-channel grey.
      rgba[o] = rgba[o + 1] = rgba[o + 2] = out[j]; rgba[o + 3] = 255;
    }
  }
  return { w: ihdr.w, h: ihdr.h, rgba };
}

// ============================================================================
// PNG encode (RGBA, 8-bit)
// ============================================================================
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}
function encodePng(w, h, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const stride = w * 4;
  const raw = Buffer.alloc(h * (stride + 1));
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ============================================================================
// resize (box filter; down- and up-scaling)
// ============================================================================
function resize(src, dw, dh) {
  const { w: sw, h: sh, rgba } = src;
  const out = Buffer.alloc(dw * dh * 4);
  for (let y = 0; y < dh; y++) {
    const sy0 = Math.floor((y * sh) / dh);
    const sy1 = Math.max(sy0 + 1, Math.floor(((y + 1) * sh) / dh));
    for (let x = 0; x < dw; x++) {
      const sx0 = Math.floor((x * sw) / dw);
      const sx1 = Math.max(sx0 + 1, Math.floor(((x + 1) * sw) / dw));
      let r = 0, g = 0, b = 0;
      let n = 0;
      for (let sy = sy0; sy < sy1; sy++) {
        for (let sx = sx0; sx < sx1; sx++) {
          const o = (sy * sw + sx) * 4;
          r += rgba[o]; g += rgba[o + 1]; b += rgba[o + 2]; n++;
        }
      }
      const o = (y * dw + x) * 4;
      out[o] = Math.round(r / n); out[o + 1] = Math.round(g / n); out[o + 2] = Math.round(b / n); out[o + 3] = 255;
    }
  }
  return { w: dw, h: dh, rgba: out };
}

// ============================================================================
// tiny raster canvas
// ============================================================================
function hex(h) {
  const s = h.replace('#', '');
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
function canvas(w, h) {
  return { w, h, px: Buffer.alloc(w * h * 4) };
}
function blend(c, x, y, [r, g, b], a = 1) {
  if (x < 0 || y < 0 || x >= c.w || y >= c.h || a <= 0) return;
  const o = (y * c.w + x) * 4;
  const ia = 1 - a;
  c.px[o] = Math.round(r * a + c.px[o] * ia);
  c.px[o + 1] = Math.round(g * a + c.px[o + 1] * ia);
  c.px[o + 2] = Math.round(b * a + c.px[o + 2] * ia);
  c.px[o + 3] = Math.min(255, Math.round(255 * a + c.px[o + 3] * ia));
}
function gradient(c, top, bottom) {
  const [r1, g1, b1] = hex(top), [r2, g2, b2] = hex(bottom);
  for (let y = 0; y < c.h; y++) {
    const t = y / (c.h - 1);
    for (let x = 0; x < c.w; x++) blend(c, x, y, [r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t], 1);
  }
}
// Supersampled rounded-rect mask fill.
function roundRect(c, x0, y0, w, h, radius, colour, alpha = 1) {
  const S = 4;
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      let inside = 0;
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          const px = x + (sx + 0.5) / S, py = y + (sy + 0.5) / S;
          const dx = Math.max(x0 + radius - px, 0, px - (x0 + w - radius));
          const dy = Math.max(y0 + radius - py, 0, py - (y0 + h - radius));
          if (dx * dx + dy * dy <= radius * radius) inside++;
        }
      }
      if (inside) blend(c, x, y, hex(colour), alpha * (inside / (S * S)));
    }
  }
}
// Ring (arc stroke) rasterised by distance field, with supersampled edges.
function ring(c, cx, cy, r, thick, colour, alpha = 1) {
  const [R, G, B] = hex(colour);
  const outer = r + thick / 2, inner = r - thick / 2;
  const y0 = Math.max(0, Math.floor(cy - outer - 1)), y1 = Math.min(c.h - 1, Math.ceil(cy + outer + 1));
  const x0 = Math.max(0, Math.floor(cx - outer - 1)), x1 = Math.min(c.w - 1, Math.ceil(cx + outer + 1));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      let cov = Math.min(outer - d, d - inner) + 0.5;
      cov = Math.max(0, Math.min(1, cov));
      if (cov > 0) blend(c, x, y, [R, G, B], alpha * cov);
    }
  }
}
// Paste an icon (RGBA image) onto the canvas, clipped to a rounded rect.
function pasteRound(c, img, x0, y0, size, radius) {
  const S = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5, py = y + 0.5;
      const dx = Math.max(radius - px, 0, px - (size - radius));
      const dy = Math.max(radius - py, 0, py - (size - radius));
      if (dx * dx + dy * dy > radius * radius) continue;
      const so = (y * img.w + x) * 4; // img is already `size`
      const [r, g, b] = [img.rgba[so], img.rgba[so + 1], img.rgba[so + 2]];
      blend(c, x0 + x, y0 + y, [r, g, b], 1);
    }
  }
}

// ============================================================================
// A geometric stroke font (uppercase), drawn as round-capped polylines so the
// wordmark is smooth and premium. Glyphs live on a 6-wide × 8-tall unit grid.
// ============================================================================
const STROKE = {
  A: [[[0, 8], [3, 0], [6, 8]], [[1.0, 5.3], [5.0, 5.3]]],
  D: [[[0, 0], [0, 8]], [[0, 0], [3.4, 0], [5.2, 1.7], [5.2, 6.3], [3.4, 8], [0, 8]]],
  G: [[[5.2, 1.3], [3.8, 0], [2.2, 0], [0.8, 1.5], [0.8, 6.5], [2.2, 8], [3.8, 8], [5.2, 6.5], [5.2, 4.5], [3.4, 4.5]]],
  H: [[[0, 0], [0, 8]], [[6, 0], [6, 8]], [[0, 4], [6, 4]]],
  I: [[[0.7, 0], [5.3, 0]], [[3, 0], [3, 8]], [[0.7, 8], [5.3, 8]]],
  K: [[[0, 0], [0, 8]], [[6, 0], [0.7, 4.6]], [[1.7, 3.9], [6, 8]]],
  L: [[[0, 0], [0, 8]], [[0, 8], [6, 8]]],
  N: [[[0, 8], [0, 0], [6, 8], [6, 0]]],
  O: [[[2.3, 0], [3.7, 0], [5.2, 1.6], [5.2, 6.4], [3.7, 8], [2.3, 8], [0.8, 6.4], [0.8, 1.6], [2.3, 0]]],
  P: [[[0, 8], [0, 0], [3.7, 0], [5.2, 1.4], [5.2, 3.1], [3.7, 4.4], [0, 4.4]]],
  Q: [[[2.3, 0], [3.7, 0], [5.2, 1.6], [5.2, 6.4], [3.7, 8], [2.3, 8], [0.8, 6.4], [0.8, 1.6], [2.3, 0]], [[3.6, 5.6], [6.3, 8.5]]],
  R: [[[0, 8], [0, 0], [3.7, 0], [5.2, 1.4], [5.2, 3.1], [3.7, 4.4], [0, 4.4]], [[3.2, 4.4], [6, 8]]],
  T: [[[0, 0], [6, 0]], [[3, 0], [3, 8]]],
  U: [[[0, 0], [0, 6.2], [1.6, 8], [4.4, 8], [6, 6.2], [6, 0]]],
  W: [[[0, 0], [1.5, 8], [3, 3.2], [4.5, 8], [6, 0]]],
  Y: [[[0, 0], [3, 4], [6, 0]], [[3, 4], [3, 8]]],
  ' ': [],
};
const TRACK = 1.5; // grid units of letter-spacing
function strokeWidthOf(text, unit) {
  return text.length * (6 + TRACK) * unit - TRACK * unit;
}
function line(c, x1, y1, x2, y2, halfw, [R, G, B], alpha = 1) {
  const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy;
  const pad = halfw + 1;
  const y0 = Math.max(0, Math.floor(Math.min(y1, y2) - pad));
  const y1b = Math.min(c.h - 1, Math.ceil(Math.max(y1, y2) + pad));
  const x0 = Math.max(0, Math.floor(Math.min(x1, x2) - pad));
  const x1b = Math.min(c.w - 1, Math.ceil(Math.max(x1, x2) + pad));
  for (let y = y0; y <= y1b; y++) {
    for (let x = x0; x <= x1b; x++) {
      const px = x + 0.5, py = y + 0.5;
      let t = L ? ((px - x1) * dx + (py - y1) * dy) / L : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const d = Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
      const cov = Math.max(0, Math.min(1, halfw + 0.5 - d));
      if (cov > 0) blend(c, x, y, [R, G, B], alpha * cov);
    }
  }
}
function strokeText(c, text, x, y, unit, thickness, colour, alpha = 1) {
  const [R, G, B] = hex(colour);
  const half = thickness / 2;
  let cx = x;
  for (const ch of text.toUpperCase()) {
    for (const poly of STROKE[ch] || []) {
      for (let i = 0; i < poly.length - 1; i++) {
        line(c, cx + poly[i][0] * unit, y + poly[i][1] * unit, cx + poly[i + 1][0] * unit, y + poly[i + 1][1] * unit, half, [R, G, B], alpha);
      }
    }
    cx += (6 + TRACK) * unit;
  }
}

// ============================================================================
// build
// ============================================================================
function write(rel, buf) {
  fs.mkdirSync(path.dirname(rel), { recursive: true });
  fs.writeFileSync(rel, buf);
  console.log('·', path.relative(ROOT, rel), `${(buf.length / 1024).toFixed(1)} KB`);
}

function main() {
  const icon = decodePng(fs.readFileSync(SRC));

  // App icon in a square, at every raster size the web needs.
  const sizes = { 512: 512, 256: 256, 192: 192, 180: 180, 96: 96, 32: 32, 16: 16 };
  const bySize = {};
  for (const [name, s] of Object.entries(sizes)) bySize[name] = resize(icon, s, s);

  write(path.join(OUT, 'icon-512.png'), encodePng(512, 512, bySize['512'].rgba));
  write(path.join(OUT, 'icon-192.png'), encodePng(192, 192, bySize['192'].rgba));
  // 96px: the header/footer brand mark (2–3× its rendered size).
  write(path.join(OUT, 'icon-96.png'), encodePng(96, 96, bySize['96'].rgba));
  write(path.join(OUT, 'apple-touch-icon.png'), encodePng(180, 180, bySize['180'].rgba));
  write(path.join(OUT, 'favicon-32.png'), encodePng(32, 32, bySize['32'].rgba));
  write(path.join(OUT, 'favicon-16.png'), encodePng(16, 16, bySize['16'].rgba));
  // A 256px copy for the landing hero (eager, ~2× its rendered size).
  write(path.join(OUT, 'app-icon.png'), encodePng(256, 256, bySize['256'].rgba));

  // favicon.ico (a single 32×32 PNG payload inside an ICO container).
  const png32 = encodePng(32, 32, bySize['32'].rgba);
  const ico = Buffer.alloc(6 + 16);
  ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
  ico[6] = 32; ico[7] = 32; ico[8] = 0; ico[9] = 0;
  ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12);
  ico.writeUInt32LE(png32.length, 14); ico.writeUInt32LE(22, 18);
  write(path.join(OUT, 'favicon.ico'), Buffer.concat([ico, png32]));

  // ---- Open Graph / Twitter card: 1200×630 -------------------------------
  // Rendered at 2× and box-downsampled, so the wordmark and every shape are
  // antialiased.
  const W = 1200, H = 630, SS = 2;
  const og = canvas(W * SS, H * SS);
  const z = (n) => Math.round(n * SS);
  gradient(og, T.hero, T.heroDeep);
  // decorative concentric gold arcs (the app's own hero motif)
  ring(og, z(1090), z(30), z(250), z(26), '#FFFFFF', 0.05);
  ring(og, z(1090), z(30), z(330), z(1.5), T.gold2, 0.16);
  ring(og, z(80), z(610), z(210), z(22), '#FFFFFF', 0.045);

  // wordmark
  const title = 'KHATWA';
  const unit = z(13), thick = z(11.5);
  strokeText(og, title, Math.round((W * SS - strokeWidthOf(title, unit)) / 2), z(118), unit, thick, T.card);
  // gold rule
  const ruleY = z(250), ruleW = z(260);
  for (let y = ruleY; y < ruleY + z(5); y++)
    for (let x = Math.round((W * SS - ruleW) / 2); x < Math.round((W * SS + ruleW) / 2); x++)
      blend(og, x, y, hex(T.gold2), 0.92);

  // icon tile, centred
  const tile = z(190), radius = z(44), ix = Math.round((W * SS - tile) / 2), iy = z(302);
  for (let s = 0; s < 26; s++)
    roundRect(og, ix - s - z(6), iy - s - z(6) + z(2), tile + 2 * s + z(12), tile + 2 * s + z(12), radius + s, '#000000', 0.012);
  roundRect(og, ix - z(3), iy - z(3), tile + z(6), tile + z(6), radius + z(3), T.gold2, 0.9);
  roundRect(og, ix, iy, tile, tile, radius, T.bg, 1);
  pasteRound(og, resize(icon, tile, tile), ix, iy, tile, radius);

  // tagline
  const tag = 'DAILY GROUP QURAN WIRD';
  const tUnit = z(3.9), tThick = z(3.1);
  strokeText(og, tag, Math.round((W * SS - strokeWidthOf(tag, tUnit)) / 2), z(530), tUnit, tThick, T.gold2, 0.95);

  write(path.join(OUT, 'og-image.png'), encodePng(W, H, resize({ w: og.w, h: og.h, rgba: og.px }, W, H).rgba));
  console.log('done.');
}

main();
