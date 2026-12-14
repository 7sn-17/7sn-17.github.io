// Off-site asset generator for the Khatwa website.
//
// Node built-ins only (zlib, fs, path): it decodes the app icon PNG, resizes it
// with a box filter, and writes every sized icon the site needs. It is run once
// and its output is committed, so the site itself stays a pure static build
// with no toolchain at all.
//
//   node tool/make_assets.mjs
//
// Source: assets/icon/app_icon.png from the app repo (copied to
// tool/source/app_icon.png, read-only provenance). The artwork is only scaled,
// never redrawn or cropped — the brand tokens come from the app's
// lib/core/theme/design_tokens.dart.
//
// The Open Graph / Twitter card is NOT generated here. It is a curated,
// hand-finished brand image committed at `assets/img/og-image.jpg` (1200×630);
// a synthetic card would overwrite the real artwork. To change it, replace that
// file by hand and bump the `?v=` cache-buster on the `og:image` / `twitter:image`
// meta in every page (WhatsApp caches previews aggressively).

import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const SRC = path.join(HERE, 'source', 'app_icon.png');
const OUT = path.join(ROOT, 'assets', 'img');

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

  // The OG card is intentionally not generated — see the note at the top.
  console.log('done.');
}

main();