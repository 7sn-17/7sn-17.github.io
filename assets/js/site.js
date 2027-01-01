/* Khatwa website · landing behaviour (vanilla JS, no dependencies).
   --------------------------------------------------------------------------
   Everything here is progressive enhancement: without JavaScript the fan is
   already spread, the screenshots rail is fully bright and every link works.
   The inline probe in <head> adds `.js`; this file sets `__khatwaReady`, and
   the probe takes `.js` back off if this file never lands. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var IS_EN = (root.lang || "ar").toLowerCase().indexOf("en") === 0;
  var all = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };

  window.__khatwaReady = true;

  /* --------------------------- language memory --------------------------- */
  // The EN/AR pill is a real link; remember the choice so the bare root can
  // honour it on a later visit (see the inline probe in <head>).
  all("[data-lang]").forEach(function (el) {
    el.addEventListener("click", function () {
      try {
        localStorage.setItem(
          "khatwa-lang",
          el.getAttribute("data-lang") === "en" ? "en" : "ar"
        );
      } catch (e) {}
    });
  });

  /* ------------------------------- hero fan ------------------------------ */
  // A beat after paint so the three phones fan out from one stack.
  window.setTimeout(function () {
    document.body.classList.add("go");
  }, 200);

  /* --------------------------- reveal on scroll -------------------------- */
  var reveal = all(".r");
  if (reveal.length) {
    if ("IntersectionObserver" in window && !reduced) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("on");
            io.unobserve(entry.target);
          });
        },
        { threshold: 0.08 }
      );
      reveal.forEach(function (el) {
        io.observe(el);
      });
    } else {
      reveal.forEach(function (el) {
        el.classList.add("on");
      });
    }
  }

  /* --------------------------- screenshots rail -------------------------- */
  // The card nearest the centre of the rail is the bright one.
  var rail = document.querySelector(".rail");
  if (rail) {
    var railImgs = all("img", rail);
    if ("IntersectionObserver" in window && !reduced) {
      var railIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            entry.target.classList.toggle(
              "mid",
              entry.intersectionRatio > 0.8
            );
          });
        },
        { root: rail, threshold: [0, 0.8, 1] }
      );
      railImgs.forEach(function (img) {
        railIO.observe(img);
      });
    } else {
      railImgs.forEach(function (img) {
        img.classList.add("mid");
      });
    }
  }

  /* --------------------------- khatma calculator ------------------------- */
  // How many days to finish the khatmah (604 pages) at N pages a day.
  var chips = document.getElementById("chips");
  var days = document.getElementById("days");
  if (chips && days) {
    [1, 2, 3, 5, 10].forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = p;
      b.setAttribute("aria-pressed", p === 5 ? "true" : "false");
      b.addEventListener("click", function () {
        all("button", chips).forEach(function (x) {
          x.setAttribute("aria-pressed", x === b ? "true" : "false");
        });
        var to = Math.ceil(604 / p);
        var from = Number(days.textContent) || to;
        if (reduced || !window.requestAnimationFrame) {
          days.textContent = to;
          return;
        }
        var t0 = performance.now();
        var step = function (t) {
          var k = Math.max(0, Math.min(1, (t - t0) / 500));
          days.textContent = Math.round(from + (to - from) * k);
          if (k < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
      });
      chips.appendChild(b);
    });
  }

  /* ---------------------------- download dock ---------------------------- */
  // A fixed pill whose whole card is a direct 64-bit download link. It appears
  // once the hero CTA has scrolled out of the viewport, hides while the real
  // download buttons in #get are on screen, and the × dismisses it for the
  // session. A click on anything non-interactive ("dead click") or a long dwell
  // on the hero nudges it up once per session with a short «اضغط هنا للتحميل»
  // hint — so a visitor who taps the wrong thing is pointed at the download.
  var dock = document.getElementById("dock");
  if (dock) {
    var dockHint = document.getElementById("dock-hint");
    var dockX = dock.querySelector(".dock-x");
    var heroCta = document.querySelector("header .cta .btn");
    var getSec = document.getElementById("get");
    var DOCK_OFF = "khatwa-dock-off";
    var DOCK_HINT = "khatwa-dock-hint";
    var DOCK_DONE = "khatwa-downloaded";
    var dockOff = false;
    var dockDone = false;
    var dockNudged = false;
    var hintTimer = 0;
    try {
      dockOff = sessionStorage.getItem(DOCK_OFF) === "1";
      dockDone = sessionStorage.getItem(DOCK_DONE) === "1";
    } catch (e) {}

    var dockShow = function () {
      dock.classList.add("show");
    };
    var dockHide = function () {
      dock.classList.remove("show");
      if (dockHint) dockHint.hidden = true;
    };
    var inGet = function () {
      if (!getSec) return false;
      var r = getSec.getBoundingClientRect();
      var vh = window.innerHeight || 0;
      return r.top < vh * 0.92 && r.bottom > 70;
    };
    var pastHero = function () {
      if (heroCta) return heroCta.getBoundingClientRect().bottom < 0;
      return (window.pageYOffset || 0) > (window.innerHeight || 0) * 0.7;
    };
    var dockUpdate = function () {
      if (dockOff || dockDone) {
        dockHide();
        return;
      }
      if (inGet()) {
        dockHide();
        return;
      }
      if (pastHero() || dockNudged) dockShow();
      else dockHide();
    };
    var dockNudge = function () {
      if (dockOff || dockDone) return;
      var seen = false;
      try {
        seen = sessionStorage.getItem(DOCK_HINT) === "1";
      } catch (e) {}
      if (seen) return;
      try {
        sessionStorage.setItem(DOCK_HINT, "1");
      } catch (e) {}
      dockNudged = true;
      dockShow();
      if (dockHint) {
        dockHint.hidden = false;
        window.clearTimeout(hintTimer);
        hintTimer = window.setTimeout(function () {
          dockHint.hidden = true;
        }, 7000);
      }
    };
    var finishDock = function () {
      dockDone = true;
      try {
        sessionStorage.setItem(DOCK_DONE, "1");
      } catch (e) {}
      if (dockHint) dockHint.hidden = true;
      dockHide();
    };
    var dockTick = false;
    window.addEventListener(
      "scroll",
      function () {
        if (dockTick) return;
        dockTick = true;
        var run = function () {
          dockTick = false;
          dockUpdate();
        };
        if (window.requestAnimationFrame) window.requestAnimationFrame(run);
        else window.setTimeout(run, 60);
      },
      { passive: true }
    );
    window.addEventListener("resize", dockUpdate, { passive: true });
    dockUpdate();

    if (dockX) {
      dockX.addEventListener("click", function () {
        dockOff = true;
        try {
          sessionStorage.setItem(DOCK_OFF, "1");
        } catch (e) {}
        dockHide();
      });
    }

    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (
        t.closest('[data-umami-event="download-64bit"]') ||
        t.closest('[data-umami-event="download-32bit"]') ||
        t.closest('[data-umami-event="store-apkpure"]')
      ) {
        finishDock();
        return;
      }
      if (
        t.closest(
          "a, button, input, select, textarea, label, summary, [role='button'], [data-umami-event]"
        )
      )
        return;
      dockNudge();
    });

    window.setTimeout(function () {
      if (document.hidden || dockOff || dockDone) return;
      if (!dock.classList.contains("show")) dockNudge();
    }, 18000);
  }

  /* ----------------------- release statistics mirror -------------------- */
  // Two sources, in order:
  //
  //  1. `data/download-stats.json` — the same-origin mirror rebuilt by
  //     .github/workflows/update-download-stats.yml (push + dispatch + every
  //     10 minutes). It is the fast path and the only one normally used.
  //  2. The public GitHub releases API — used ONLY when the mirror is provably
  //     stale (GitHub's scheduler does not fire for this repository), hard
  //     throttled to once per browser per 20 minutes; if it fails the mirror's
  //     value stands.
  //
  // Freshness beats saving one conditional request: the cached copy paints
  // immediately, then the mirror is ALWAYS revalidated — on load, when the tab
  // regains focus, and every few minutes while the page stays open. A value
  // neither source carries is never invented; the markup's own fallback stays.
  var STATS_URL = "/data/download-stats.json";
  var STATS_API =
    "https://api.github.com/repos/7sn-17/khatwa/releases?per_page=100";
  var STATS_KEY = "khatwa-stats-v4";
  var STATS_POLL_MS = 5 * 60 * 1000; // while the page is open and visible
  var STATS_STALE_MS = 20 * 60 * 1000; // mirror older than this → use the API
  var STATS_THROTTLE_MS = 20 * 60 * 1000; // at most one API call per browser…
  var STATS_THROTTLE_KEY = "khatwa-stats-api-at";
  // GitHub's own download_count, summed over every release for the two
  // installers only (Khatwa.apk, Khatwa-armeabi-v7a.apk). OTA .fptc patches and
  // update.json are deliberately excluded: it counts app installs, not hotfixes.
  var APK_ABI = {
    "Khatwa.apk": "arm64-v8a",
    "Khatwa-armeabi-v7a.apk": "armeabi-v7a"
  };
  try {
    localStorage.removeItem("khatwa-stats-v3");
    localStorage.removeItem("khatwa-stats-v2");
    localStorage.removeItem("khatwa-stats-v1");
  } catch (e) {}

  function readStatsCache() {
    try {
      var raw = localStorage.getItem(STATS_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.at !== "number" || !parsed.data) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }
  function writeStatsCache(data, mirrorAt) {
    try {
      localStorage.setItem(
        STATS_KEY,
        JSON.stringify({ at: Date.now(), data: data, mirrorAt: mirrorAt || null })
      );
    } catch (e) {}
  }
  function applyStats(data) {
    if (!data) return;
    var latest = data.latest || {};
    var assets = latest.assets || {};
    var ver = document.getElementById("ver");
    if (ver && latest.version) ver.textContent = latest.version;
    var size = document.getElementById("size");
    var sl = document.getElementById("sl");
    var a64 = assets["arm64-v8a"];
    var a32 = assets["armeabi-v7a"];
    var shown = a64 || a32;
    if (size && shown && shown.size) {
      size.textContent = (Number(shown.size) / 1048576).toFixed(1);
    }
    if (sl) {
      sl.textContent = a64
        ? IS_EN
          ? "MB"
          : "ميغابايت"
        : IS_EN
          ? "MB (32-bit)"
          : "ميغا (32-بت)";
    }
    if (!a64) {
      // No 64-bit build in the latest release: never hand a 64-bit phone a
      // 32-bit APK — send it to the releases page instead.
      var links64 = document.querySelectorAll("#a64, #a64s, #dock-hint");
      for (var li = 0; li < links64.length; li++) {
        links64[li].setAttribute(
          "href",
          "https://github.com/7sn-17/khatwa/releases/latest"
        );
      }
    }
    var count = document.getElementById("count");
    if (
      count &&
      typeof data.total_downloads === "number" &&
      data.total_downloads > 0
    ) {
      count.textContent = data.total_downloads.toLocaleString("en-US");
    }
  }
  // Shape the releases API response exactly like the mirror, so both go through
  // the same applyStats path.
  function fromReleases(releases) {
    if (!Array.isArray(releases) || !releases.length) return null;
    var live = releases.filter(function (r) {
      return !r.draft;
    });
    var out = { total_downloads: 0, latest: {} };
    for (var i = 0; i < live.length; i++) {
      var assets = live[i].assets || [];
      for (var j = 0; j < assets.length; j++) {
        if (APK_ABI[assets[j].name]) {
          out.total_downloads += Number(assets[j].download_count) || 0;
        }
      }
    }
    var latest = live
      .filter(function (r) {
        return !r.prerelease;
      })
      .sort(function (a, b) {
        return String(b.published_at || "").localeCompare(
          String(a.published_at || "")
        );
      })[0];
    if (latest) {
      out.latest.version = String(latest.tag_name || "").replace(/^v/, "");
      out.latest.assets = {};
      for (var name in APK_ABI) {
        if (!Object.prototype.hasOwnProperty.call(APK_ABI, name)) continue;
        var found = (latest.assets || []).filter(function (a) {
          return a.name === name;
        })[0];
        if (found) {
          out.latest.assets[APK_ABI[name]] = {
            name: found.name,
            size: Number(found.size) || 0
          };
        }
      }
    }
    return out;
  }

  function mirrorStamp(mirror) {
    var t =
      mirror && mirror.updated_at ? new Date(mirror.updated_at).getTime() : 0;
    return isNaN(t) ? 0 : t;
  }
  function mirrorIsStale(stamp) {
    return !stamp || Date.now() - stamp > STATS_STALE_MS;
  }
  function apiAllowed() {
    try {
      var at = Number(sessionStorage.getItem(STATS_THROTTLE_KEY)) || 0;
      return Date.now() - at > STATS_THROTTLE_MS;
    } catch (e) {
      return true;
    }
  }
  function loadFromApi(done, force) {
    if (!window.fetch || (!force && !apiAllowed())) {
      if (done) done(false);
      return;
    }
    try {
      sessionStorage.setItem(STATS_THROTTLE_KEY, String(Date.now()));
    } catch (e) {}
    fetch(STATS_API, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-cache"
    })
      .then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        return res.json();
      })
      .then(function (releases) {
        var next = fromReleases(releases);
        if (!next) throw new Error("bad payload");
        next.updated_at = new Date().toISOString();
        applyStats(next);
        if (done) done(true);
      })
      .catch(function () {
        if (done) done(false);
      });
  }
  function loadStats(done, force) {
    var cached = readStatsCache();
    if (cached) applyStats(cached.data); // instant paint; revalidated below
    if (!window.fetch) {
      if (done) done(false);
      return;
    }
    fetch(STATS_URL, { cache: "no-cache" })
      .then(function (res) {
        if (res.status === 304) return null;
        if (!res.ok) throw new Error("http " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data) {
          if (typeof data.total_downloads !== "number") {
            throw new Error("bad payload");
          }
          writeStatsCache(data, data.updated_at);
          applyStats(data);
        }
        var stamp = data
          ? mirrorStamp(data)
          : cached
            ? mirrorStamp({ updated_at: cached.mirrorAt })
            : 0;
        if (mirrorIsStale(stamp)) {
          loadFromApi(done, force);
          return;
        }
        if (done) done(true);
      })
      .catch(function () {
        if (done) done(false);
      });
  }

  if (document.getElementById("count") || document.getElementById("ver")) {
    loadStats();
    window.setInterval(function () {
      if (!document.hidden) loadStats();
    }, STATS_POLL_MS);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) loadStats();
    });
  }
})();
