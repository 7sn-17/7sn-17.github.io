// Builds `updates/download-stats.json` — the small, same-origin mirror of the
// public download counters for the Khatwa Android releases.
//
//   node tool/build_download_stats.mjs                     # live (needs gh + GH_TOKEN)
//   node tool/build_download_stats.mjs --in releases.json  # use a fixture
//   node tool/build_download_stats.mjs --stdout            # print, do not write
//   node tool/build_download_stats.mjs --no-version-code   # skip the extra fetch
//
// Only the two installable APKs are ever counted:
//
//   Khatwa.apk             → arm64-v8a
//   Khatwa-armeabi-v7a.apk → armeabi-v7a
//
// Everything else a release can carry (update.json, *.fptc hotfixes,
// patch.json, baselines.tar.gz, GitHub's source archives) is deliberately
// ignored: the figure is app *installs*, not hotfixes. Draft releases are
// skipped, and the newest non-prerelease release supplies the "latest" block.
//
// `updated_at` only moves when the numbers actually change, so a run that
// finds nothing new leaves the file byte-identical and the workflow commits
// nothing — no three-hourly commit noise.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SOURCE = "7sn-17/khatwa";
const DEFAULT_OUT = path.join(ROOT, "updates", "download-stats.json");

const APKS = {
  "Khatwa.apk": "arm64-v8a",
  "Khatwa-armeabi-v7a.apk": "armeabi-v7a"
};

const has = (flag) => process.argv.includes(flag);
const arg = (flag) => {
  const i = process.argv.indexOf(flag);
  if (i === -1) return null;
  const next = process.argv[i + 1];
  return next && !next.startsWith("--") ? next : true;
};

function loadReleases() {
  const inFile = arg("--in");
  if (inFile && inFile !== true) {
    return JSON.parse(fs.readFileSync(inFile, "utf8"));
  }
  // `gh api --paginate --jq '.[]'` streams one release object per line, so the
  // whole (paginated) history arrives without a Link-header dance. In CI the
  // CLI is authenticated with GITHUB_TOKEN.
  const raw = execFileSync(
    "gh",
    ["api", `repos/${SOURCE}/releases?per_page=100`, "--paginate", "--jq", ".[]"],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: process.env }
  );
  return raw
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line));
}

async function readVersionCode(release) {
  const asset = (release.assets || []).find((a) => a.name === "update.json");
  if (!asset || !asset.browser_download_url) return null;
  try {
    const res = await fetch(asset.browser_download_url, { redirect: "follow" });
    if (!res.ok) return null;
    const body = await res.json();
    return typeof body.versionCode === "number" ? body.versionCode : null;
  } catch {
    return null;
  }
}

function totals(releases) {
  const live = releases.filter((r) => !r.draft);
  const byAbi = { "arm64-v8a": 0, "armeabi-v7a": 0 };
  let total = 0;
  for (const rel of live) {
    for (const asset of rel.assets || []) {
      const abi = APKS[asset.name];
      if (!abi) continue;
      const count = Number(asset.download_count) || 0;
      byAbi[abi] += count;
      total += count;
    }
  }
  const latest =
    live
      .filter((r) => !r.prerelease)
      .sort((a, b) => String(b.published_at || "").localeCompare(String(a.published_at || "")))[0] ||
    null;
  return { total, byAbi, count: live.length, latest };
}

function sameStats(a, b) {
  if (!a || a.schema !== b.schema || a.source !== b.source) return false;
  if (a.total_downloads !== b.total_downloads || a.releases !== b.releases) return false;
  if (JSON.stringify(a.by_abi) !== JSON.stringify(b.by_abi)) return false;
  return JSON.stringify(a.latest) === JSON.stringify(b.latest);
}

async function main() {
  const releases = loadReleases();
  if (!Array.isArray(releases) || releases.length === 0) {
    throw new Error("no releases returned — refusing to write a stats file");
  }

  const { total, byAbi, count, latest } = totals(releases);

  const latestBlock = {};
  if (latest) {
    latestBlock.tag_name = latest.tag_name || "";
    latestBlock.version = String(latest.tag_name || "").replace(/^v/, "");
    if (!has("--no-version-code")) {
      const code = await readVersionCode(latest);
      if (typeof code === "number") latestBlock.version_code = code;
    }
    latestBlock.published_at = latest.published_at || "";
    const assets = {};
    // Fixed order, so the file never churns just because the API listed the
    // assets differently.
    for (const abi of ["arm64-v8a", "armeabi-v7a"]) {
      const asset = (latest.assets || []).find((a) => APKS[a.name] === abi);
      if (asset) assets[abi] = { name: asset.name, size: Number(asset.size) || 0 };
    }
    latestBlock.assets = assets;
  }

  // Insertion order is the file's key order — keep it stable.
  const stats = {};
  stats.schema = 1;
  stats.source = `github:${SOURCE}`;
  stats.updated_at = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  stats.total_downloads = total;
  stats.by_abi = byAbi;
  stats.releases = count;
  stats.latest = latestBlock;

  const outArg = arg("--out");
  const out = outArg && outArg !== true ? outArg : DEFAULT_OUT;

  let previous = null;
  try {
    previous = JSON.parse(fs.readFileSync(out, "utf8"));
  } catch {
    /* no previous file, or unreadable: treat as changed */
  }
  // Nothing moved → keep the old timestamp so the file stays byte-identical and
  // the workflow's `git diff` is empty.
  if (sameStats(previous, stats)) stats.updated_at = previous.updated_at;

  const json = JSON.stringify(stats, null, 2) + "\n";
  if (has("--stdout")) {
    process.stdout.write(json);
    return;
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, json);
  console.log(
    `total=${stats.total_downloads} ` +
      `(arm64-v8a=${byAbi["arm64-v8a"]}, armeabi-v7a=${byAbi["armeabi-v7a"]}) ` +
      `releases=${count} latest=${latestBlock.version || "—"} → ${path.relative(ROOT, out)}`
  );
}

await main();
