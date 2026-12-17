// Off-site optimizer for the landing page's App-tour showcase art.
//
// The six portrait cards and the wide banner are finished marketing pieces
// (each already carries its own background, heading and phone mock-up), so this
// script only *scales* them — it never crops, redraws or re-frames them. It
// writes a WebP (primary) + JPEG (fallback) pair per image into
// `assets/img/showcase/`, resized once and committed, exactly like
// `make_assets.mjs`: the site itself stays a pure static build with no
// toolchain.
//
//   npm i --no-save jpeg-js @jsquash/webp wasm-feature-detect
//   node tool/optimize_showcase.mjs [srcDir] [outDir]
//
// srcDir defaults to the owner's shared folder (/storage/emulated/0/Download/
// img); outDir defaults to assets/img/showcase. Node 18+ (this was run on
// Node 26 on Termux/arm64, where no native image toolchain is installable —
// hence pure JS: jpeg-js decodes/encodes JPEG and @jsquash/webp is the libwebp
// WASM encoder). The three packages are dev-only and are not part of the site
// or CI.
//
// Slugs follow the order the gallery presents them in: Today → groups →
// create → mushaf library → mushaf reader → ranking, then the wide brand
// banner. Cards are 810×1440 (from 1080×1920, never upscaled); the banner is the
// owner's 1024×500 feature graphic, kept at its own size (a 1600×900 target
// would upscale it, which the never-upscale clamp below refuses).

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import jpeg from "jpeg-js";
import { simd } from "wasm-feature-detect";
import encodeWebp, { init as initWebp } from "@jsquash/webp/encode.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SRC = process.argv[2] || "/storage/emulated/0/Download/img";
const OUT = process.argv[3] || path.join(ROOT, "assets", "img", "showcase");

// source file, slug, target width, target height, WebP quality, JPEG quality
const JOBS = [
  ["IMG-20261214-WA4649.jpg", "showcase-01", 810, 1440, 82, 76], // Today
  ["IMG-20261214-WA7160.jpg", "showcase-02", 810, 1440, 82, 76], // groups
  ["IMG-20261214-WA5261.jpg", "showcase-03", 810, 1440, 82, 76], // create
  ["IMG-20261214-WA4597.jpg", "showcase-04", 810, 1440, 82, 76], // mushaf library
  ["IMG-20261217-WA0348.jpg", "showcase-05", 810, 1440, 82, 76], // mushaf reader (tafsir / selection)
  ["IMG-20261214-WA7606.jpg", "showcase-06", 810, 1440, 82, 76], // ranking
  ["IMG-20261217-WA1899.jpg", "showcase-wide", 1600, 900, 82, 78] // wide banner (1024×500 source, kept)
];

/* ------------------------------- resize ---------------------------------- */
// Lanczos3, separable (horizontal pass then vertical), clamped at the edges so
// a scale-down of the whole frame stays free of ringing at the borders.
function lanczos(x, a = 3) {
  if (x === 0) return 1;
  const ax = Math.abs(x);
  if (ax >= a) return 0;
  const px = Math.PI * x;
  return (a * Math.sin(px) * Math.sin(px / a)) / (px * px);
}

function weightsFor(srcLen, dstLen, a = 3) {
  const scale = srcLen / dstLen;
  const fscale = scale > 1 ? scale : 1;
  const support = a * fscale;
  const rows = [];
  for (let i = 0; i < dstLen; i++) {
    const center = (i + 0.5) * scale - 0.5;
    const left = Math.ceil(center - support);
    const right = Math.floor(center + support);
    const taps = [];
    let sum = 0;
    for (let j = left; j <= right; j++) {
      const jj = Math.min(srcLen - 1, Math.max(0, j));
      const w = lanczos((j - center) / fscale, a);
      if (w === 0) continue;
      taps.push([jj, w]);
      sum += w;
    }
    for (const t of taps) t[1] /= sum;
    rows.push(taps);
  }
  return rows;
}

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

function resize(rgba, sw, sh, dw, dh) {
  const hw = weightsFor(sw, dw);
  const vw = weightsFor(sh, dh);
  const tmp = new Float32Array(dw * sh * 4);
  for (let y = 0; y < sh; y++) {
    const rowOff = y * sw * 4;
    for (let x = 0; x < dw; x++) {
      const taps = hw[x];
      let r = 0, g = 0, b = 0, a = 0;
      for (let k = 0; k < taps.length; k++) {
        const o = rowOff + taps[k][0] * 4;
        const w = taps[k][1];
        r += rgba[o] * w; g += rgba[o + 1] * w; b += rgba[o + 2] * w; a += rgba[o + 3] * w;
      }
      const o2 = (y * dw + x) * 4;
      tmp[o2] = r; tmp[o2 + 1] = g; tmp[o2 + 2] = b; tmp[o2 + 3] = a;
    }
  }
  const out = new Uint8Array(dw * dh * 4);
  for (let x = 0; x < dw; x++) {
    for (let y = 0; y < dh; y++) {
      const taps = vw[y];
      let r = 0, g = 0, b = 0, a = 0;
      for (let k = 0; k < taps.length; k++) {
        const o = (taps[k][0] * dw + x) * 4;
        const w = taps[k][1];
        r += tmp[o] * w; g += tmp[o + 1] * w; b += tmp[o + 2] * w; a += tmp[o + 3] * w;
      }
      const o2 = (y * dw + x) * 4;
      out[o2] = clamp(r); out[o2 + 1] = clamp(g); out[o2 + 2] = clamp(b); out[o2 + 3] = clamp(a);
    }
  }
  return out;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });

  // Wire the WASM encoder for Node: its own init would try to fetch a file://
  // URL, so hand it a compiled module instead.
  const require = createRequire(import.meta.url);
  const webpDir = path.dirname(require.resolve("@jsquash/webp/package.json"));
  const wasmFile =
    webpDir + ((await simd()) ? "/codec/enc/webp_enc_simd.wasm" : "/codec/enc/webp_enc.wasm");
  await initWebp(new WebAssembly.Module(fs.readFileSync(wasmFile)));

  for (const [file, slug, tw, th, q, jq] of JOBS) {
    const src = jpeg.decode(fs.readFileSync(path.join(SRC, file)), {
      formatAsRGBA: true,
      useTArray: true
    });
    // Never upscale: clamp the target to the source and keep the aspect ratio.
    let w = Math.min(tw, src.width);
    let h = Math.round((w / src.width) * src.height);
    if (h > th) {
      h = Math.min(th, src.height);
      w = Math.round((h / src.height) * src.width);
    }
    const rgba =
      w === src.width && h === src.height ? src.data : resize(src.data, src.width, src.height, w, h);

    const webp = Buffer.from(await encodeWebp({ data: rgba, width: w, height: h }, { quality: q, method: 6 }));
    const jpg = jpeg.encode({ data: rgba, width: w, height: h }, jq).data;
    fs.writeFileSync(path.join(OUT, slug + ".webp"), webp);
    fs.writeFileSync(path.join(OUT, slug + ".jpg"), jpg);
    console.log(
      `${slug.padEnd(14)} ${src.width}x${src.height} -> ${w}x${h}  ` +
        `webp ${(webp.length / 1024).toFixed(1)}KB  jpg ${(jpg.length / 1024).toFixed(1)}KB`
    );
  }
}

main();
