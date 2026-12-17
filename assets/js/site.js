/* Khatwa website — the few interactive bits. No framework, no dependencies. */
(function () {
  "use strict";

  window.__khatwaReady = true;

  var root = document.documentElement;
  var LANG_KEY = "khatwa-lang";
  var THEME_KEY = "khatwa-theme";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------- store links (fill these in later) ---------------- */
  // The one place to paste the published store URLs. Empty string = the card
  // stays a disabled «قريبًا» card and no link is ever rendered; a non-empty
  // URL turns the whole card into an accessible link to that store. A card's
  // own data-store-url attribute is also honoured, so either place works.
  var STORES = {
    apkpure: "",
    uptodown: ""
  };

  /* ------------------------------- theme -------------------------------- */
  var toggle = document.getElementById("theme-toggle");
  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function syncToggle() {
    if (!toggle) return;
    var dark = currentTheme() === "dark";
    toggle.setAttribute("aria-pressed", dark ? "true" : "false");
    var label = toggle.getAttribute(dark ? "data-label-dark" : "data-label-light");
    if (label) toggle.setAttribute("aria-label", label);
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      if (!reduced) {
        root.classList.add("theme-transition");
        window.setTimeout(function () { root.classList.remove("theme-transition"); }, 320);
      }
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      syncToggle();
    });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function () {
        if (!root.hasAttribute("data-theme")) return;
        try { if (localStorage.getItem(THEME_KEY)) return; } catch (e) {}
        root.setAttribute("data-theme", mq.matches ? "dark" : "light");
        syncToggle();
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
    syncToggle();
  }

  /* ---------------------------- header state ---------------------------- */
  var header = document.getElementById("site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", (window.scrollY || window.pageYOffset) > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ------------------------------ drawer -------------------------------- */
  var menuBtn = document.getElementById("menu-toggle");
  var nav = document.getElementById("primary-nav");
  if (menuBtn && nav) {
    var setOpen = function (open) {
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    };
    var focusables = function () {
      return [menuBtn].concat(Array.prototype.slice.call(nav.querySelectorAll("a, button")))
        .filter(function (el) { return el.offsetParent !== null; });
    };
    menuBtn.addEventListener("click", function () {
      setOpen(!nav.classList.contains("open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") setOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (!nav.classList.contains("open")) return;
      if (!nav.contains(e.target) && e.target !== menuBtn && !menuBtn.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (!nav.classList.contains("open")) return;
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.focus();
        return;
      }
      if (e.key === "Tab") {
        var list = focusables();
        if (!list.length) return;
        var first = list[0], last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* -------------------------- language memory --------------------------- */
  document.querySelectorAll("[data-lang]").forEach(function (el) {
    el.addEventListener("click", function () {
      try { localStorage.setItem(LANG_KEY, el.getAttribute("data-lang")); } catch (e) {}
    });
  });

  /* ---------------------------- store strip ----------------------------- */
  // Progressive enhancement for the «قريبًا على» cards: with no URL they stay
  // exactly as authored (disabled, no link). With a URL they become real,
  // keyboard-focusable links and the «قريبًا» pill is hidden.
  document.querySelectorAll("[data-store]").forEach(function (card) {
    var key = card.getAttribute("data-store");
    var url = (card.getAttribute("data-store-url") || STORES[key] || "").trim();
    if (!url) return;
    var link = card.querySelector(".store-link");
    if (!link) return;
    var name = card.querySelector("h3");
    var label = name ? name.textContent.replace(/\s+/g, " ").trim() : key;
    link.setAttribute("href", url);
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
    link.setAttribute("aria-label", label + (root.lang === "ar" ? " — فتح في المتجر" : " — open store"));
    link.hidden = false;
    var soon = card.querySelector(".store-soon");
    if (soon) soon.hidden = true;
    card.removeAttribute("data-disabled");
  });

  /* ----------------------------- scroll reveal -------------------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (revealEls.length) {
    document.querySelectorAll("section").forEach(function (sec) {
      var i = 0;
      sec.querySelectorAll(".reveal").forEach(function (el) {
        el.style.setProperty("--reveal-delay", Math.min(i, 5) * 60 + "ms");
        i++;
      });
    });
    if ("IntersectionObserver" in window && !reduced) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* --------------------------- scroll-spy nav --------------------------- */
  // Underline the section the reader is actually in (landing pages only).
  var sectionLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (sectionLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    sectionLinks.forEach(function (a) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      if (el) byId[el.id] = a;
    });
    if (Object.keys(byId).length) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var active = byId[en.target.id];
          if (!active) return;
          sectionLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
          active.setAttribute("aria-current", "true");
        });
      }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
      Object.keys(byId).forEach(function (id) { spy.observe(document.getElementById(id)); });
    }
  }

  /* ----------------------- release statistics mirror -------------------- */
  // Two sources, in order:
  //
  //  1. `data/download-stats.json` — a 285-byte same-origin mirror rebuilt by
  //     .github/workflows/update-download-stats.yml. It is the fast path.
  //  2. The public GitHub releases API — used ONLY when that mirror is plainly
  //     stale, because GitHub's cron scheduler does not fire for this repository
  //     (0 scheduled runs across every 10-minute boundary for many hours), so the
  //     mirror only moves on a push or a manual run. The call is ~9 KB gzipped
  //     and is hard-throttled to once per browser per 20 minutes; if it fails the
  //     mirror's value stands. The moment the mirror starts moving again this
  //     path stops being taken, and it can be deleted without touching anything
  //     else.
  //
  // Freshness beats saving one conditional request: the cached copy paints
  // immediately, then the mirror is ALWAYS revalidated — on load, whenever the
  // tab regains focus, and every few minutes while the page stays open. A value
  // neither source carries is never invented; the static HTML fallback stands.
  var STATS_URL = "/data/download-stats.json";
  var STATS_API = "https://api.github.com/repos/7sn-17/khatwa/releases?per_page=100";
  var STATS_KEY = "khatwa-stats-v3";
  var STATS_POLL_MS = 5 * 60 * 1000; // while the page is open and visible
  var STATS_STALE_MS = 20 * 60 * 1000; // mirror older than this → use the API
  var STATS_THROTTLE_MS = 20 * 60 * 1000; // at most one API call per browser…
  var STATS_THROTTLE_KEY = "khatwa-stats-api-at";
  var LOCALE = root.lang === "ar" ? "ar-u-nu-latn" : "en-GB";
  // The figure is GitHub's own download_count, summed over every release for
  // the two installers only (Khatwa.apk, Khatwa-armeabi-v7a.apk). OTA .fptc
  // patches and update.json are deliberately excluded: it counts app installs,
  // not hotfixes.
  var APK_ABI = { "Khatwa.apk": "arm64-v8a", "Khatwa-armeabi-v7a.apk": "armeabi-v7a" };
  try {
    localStorage.removeItem("khatwa-gh-stats-v3");
    localStorage.removeItem("khatwa-stats-v1");
    localStorage.removeItem("khatwa-stats-v2");
  } catch (e) {}

  // Cache shape: { at, data, mirrorAt } — `data` is what to display (the mirror,
  // or an API read when the mirror was stale) and `mirrorAt` is the mirror
  // document's own updated_at, which is what staleness is judged on.
  function readStatsCache() {
    try {
      var raw = localStorage.getItem(STATS_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.at !== "number" || !parsed.data) return null;
      return parsed;
    } catch (e) { return null; }
  }
  function writeStatsCache(data, mirrorAt) {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify({ at: Date.now(), data: data, mirrorAt: mirrorAt || null }));
    } catch (e) {}
  }
  function mb(bytes) {
    // Decimal MB, to match how the release sizes are quoted (29.7 / 27.5).
    return (Number(bytes) / 1e6).toFixed(1) + " MB";
  }
  function formatStamp(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    try {
      return d.toLocaleString(LOCALE, { dateStyle: "medium", timeStyle: "short" });
    } catch (e) {
      return d.toISOString().slice(0, 16).replace("T", " ");
    }
  }
  function applyStats(data) {
    if (!data) return;
    var latest = data.latest || {};
    var assets = latest.assets || {};
    var v = document.querySelector('[data-stat="version"]');
    if (v && latest.version) v.textContent = "v" + latest.version;
    var s = document.querySelector('[data-stat="size"]');
    if (s && assets["arm64-v8a"]) s.textContent = mb(assets["arm64-v8a"].size);
    var s32 = document.querySelector('[data-stat="size32"]');
    if (s32 && assets["armeabi-v7a"]) s32.textContent = mb(assets["armeabi-v7a"].size);
    var d = document.querySelector('[data-stat="downloads"]');
    if (d && typeof data.total_downloads === "number" && data.total_downloads > 0) {
      d.textContent = data.total_downloads.toLocaleString("en-US");
    }
    var u = document.querySelector("[data-stat-updated]");
    if (u && data.updated_at) {
      var when = formatStamp(data.updated_at);
      if (when) u.textContent = when;
    }
  }
  // Shape the releases API response exactly like the mirror, so both go through
  // the same applyStats path.
  function fromReleases(releases) {
    if (!Array.isArray(releases) || !releases.length) return null;
    var live = releases.filter(function (r) { return !r.draft; });
    var out = { total_downloads: 0, latest: {} };
    for (var i = 0; i < live.length; i++) {
      var assets = live[i].assets || [];
      for (var j = 0; j < assets.length; j++) {
        if (APK_ABI[assets[j].name]) out.total_downloads += Number(assets[j].download_count) || 0;
      }
    }
    var latest = live
      .filter(function (r) { return !r.prerelease; })
      .sort(function (a, b) {
        return String(b.published_at || "").localeCompare(String(a.published_at || ""));
      })[0];
    if (latest) {
      out.latest.version = String(latest.tag_name || "").replace(/^v/, "");
      out.latest.assets = {};
      for (var name in APK_ABI) {
        if (!Object.prototype.hasOwnProperty.call(APK_ABI, name)) continue;
        var found = (latest.assets || []).filter(function (a) { return a.name === name; })[0];
        if (found) out.latest.assets[APK_ABI[name]] = { name: found.name, size: Number(found.size) || 0 };
      }
    }
    return out;
  }

  function mirrorStamp(mirror) {
    var t = mirror && mirror.updated_at ? new Date(mirror.updated_at).getTime() : 0;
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

  // The stale-mirror fallback. Bounded: one call per browser per 20 minutes,
  // only on the landing pages, only when the mirror is provably old.
  function loadFromApi(done, force) {
    if (!window.fetch || (!force && !apiAllowed())) {
      if (done) done(false);
      return;
    }
    try { sessionStorage.setItem(STATS_THROTTLE_KEY, String(Date.now())); } catch (e) {}
    fetch(STATS_API, { headers: { Accept: "application/vnd.github+json" }, cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        return res.json();
      })
      .then(function (releases) {
        var next = fromReleases(releases);
        if (!next) throw new Error("bad payload");
        // These numbers were read just now, so the freshness line should say so
        // rather than keep showing the stale mirror's build time.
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
    if (cached) applyStats(cached.data); // instant paint; the file revalidates below
    if (!window.fetch) {
      if (done) done(false);
      return;
    }
    fetch(STATS_URL, { cache: "no-cache" })
      .then(function (res) {
        // 304: the mirror has not moved; the cached copy still describes it.
        if (res.status === 304) return null;
        if (!res.ok) throw new Error("http " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data) {
          if (typeof data.total_downloads !== "number") throw new Error("bad payload");
          writeStatsCache(data, data.updated_at);
          applyStats(data);
        }
        var stamp = data ? mirrorStamp(data) : cached ? mirrorStamp({ updated_at: cached.mirrorAt }) : 0;
        if (mirrorIsStale(stamp)) {
          // The mirror is not moving (GitHub's scheduler is not firing for this
          // repo): read the live counters instead of showing a frozen number.
          loadFromApi(done, force);
          return;
        }
        if (done) done(true);
      })
      .catch(function () {
        // Offline or blocked: the cached copy, or the static fallback, stands.
        if (done) done(false);
      });
  }

  if (document.querySelector("[data-stat]")) {
    loadStats();
    // Keep the counter live while the tab stays open — the mirror is one tiny
    // file, and a number that silently freezes is exactly what this replaces.
    window.setInterval(function () {
      if (!document.hidden) loadStats();
    }, STATS_POLL_MS);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) loadStats();
    });
  }

  // A small manual refresh: pull the number forward without waiting for the next
  // scheduled rebuild.
  var refreshBtn = document.querySelector("[data-stat-refresh]");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", function () {
      if (refreshBtn.disabled) return;
      refreshBtn.disabled = true;
      refreshBtn.classList.add("is-busy");
      refreshBtn.classList.remove("is-error");
      loadStats(function (ok) {
        refreshBtn.classList.remove("is-busy");
        refreshBtn.disabled = false;
        if (ok) return;
        // Say "couldn't" without a word of copy: a brief warm tint.
        refreshBtn.classList.add("is-error");
        window.setTimeout(function () { refreshBtn.classList.remove("is-error"); }, 1400);
      }, true); // manual → ignore the API throttle
    });
  }

  /* --------------------------- app tour (showcase) ---------------------- */
  // Every card is a plain link to the full-size artwork, so the gallery works
  // with no JS at all: a swipeable row that opens the picture. With JS the
  // arrows and dots drive the row and the cards open an accessible lightbox.
  var tour = document.querySelector("[data-tour]");
  if (tour) {
    var track = tour.querySelector("[data-tour-track]");
    var cards = Array.prototype.slice.call(tour.querySelectorAll("[data-tour-open]"));
    var dots = Array.prototype.slice.call(tour.querySelectorAll("[data-tour-dot]"));
    var prevBtn = tour.querySelector("[data-tour-prev]");
    var nextBtn = tour.querySelector("[data-tour-next]");
    var box = document.querySelector("[data-lightbox]");
    var lbImg = box ? box.querySelector("[data-lb-img]") : null;
    var lbSub = box ? box.querySelector("[data-lb-sub]") : null;
    var lbCount = box ? box.querySelector("[data-lb-count]") : null;
    var lbClose = box ? box.querySelector(".lightbox-close") : null;

    var current = 0;
    var lbIndex = 0;
    var lbOpen = false;
    var lbTrigger = null;
    var userDriven = false;   // auto-advance stops for good once the visitor takes over
    var hovering = false;
    var focusInside = false;
    var tourVisible = true;
    var autoTimer = null;

    // The lightbox reuses each card's own alt text as the caption, so the two
    // languages can never drift apart.
    var shots = cards.map(function (card) {
      var img = card.querySelector("img");
      var webp = card.querySelector('source[type="image/webp"]');
      return {
        src: img ? img.getAttribute("src") : "",
        webp: webp ? webp.getAttribute("srcset") : "",
        caption: img ? (img.getAttribute("alt") || "") : ""
      };
    });

    var clampIndex = function (i) {
      return Math.max(0, Math.min(cards.length - 1, i));
    };

    var syncDots = function () {
      dots.forEach(function (d, k) {
        if (k === current) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
      
      
    };

    tour.classList.add("coverflow");
    var layout = function () {
      cards.forEach(function (card, i) {
        var item = card.closest(".tour-item") || card;
        var off = i - current;
        var abs = Math.abs(off);
        var dir = document.documentElement.dir === "rtl" ? -1 : 1;
        item.style.transform = "translateX(" + (off * 62 * dir) + "%) rotateY(" + (off === 0 ? 0 : (off < 0 ? 38 : -38) * dir) + "deg) scale(" + (off === 0 ? 1 : 0.86) + ")";
        item.style.zIndex = String(20 - abs);
        item.style.opacity = abs > 2 ? "0" : (abs === 2 ? "0.45" : "1");
        item.style.pointerEvents = abs > 2 ? "none" : "auto";
      });
    };
    var goTo = function (i, smooth) {
      current = ((i % cards.length) + cards.length) % cards.length;
      syncDots(); layout();
      return;
      var card = cards[current];
      // scrollIntoView — not a hand-rolled scrollLeft — so RTL is the browser's
      // own business; block:nearest keeps the page itself from moving.
      if (card && card.scrollIntoView) {
        card.scrollIntoView({
          behavior: (smooth && !reduced) ? "smooth" : "auto",
          inline: "start",
          block: "nearest"
        });
      }
    };

    var nearestIndex = function () {
      var base = track.getBoundingClientRect().left;
      var best = 0;
      var bestD = Infinity;
      cards.forEach(function (c, i) {
        var d = Math.abs(c.getBoundingClientRect().left - base);
        if (d < bestD) { bestD = d; best = i; }
      });
      return best;
    };

    var step = function (delta) { goTo(current + delta, true); };

    /* gentle auto-advance: pausable, and it only ever runs while the gallery is
       on screen in a visible tab, on a wide layout, with motion allowed. */
    var canAuto = function () {
      return !reduced && !userDriven && !lbOpen && !document.hidden && tourVisible &&
        !hovering && !focusInside && window.matchMedia &&
        window.matchMedia("(min-width: 620px)").matches;
    };
    var stopAuto = function () {
      if (autoTimer) { window.clearInterval(autoTimer); autoTimer = null; }
    };
    var startAuto = function () {
      if (autoTimer || !canAuto()) return;
      autoTimer = window.setInterval(function () {
        if (!canAuto() || current >= cards.length - 1) { stopAuto(); return; }
        goTo(current + 1, true);
      }, 6000);
    };
    var markUser = function () {
      userDriven = true;
      stopAuto();
    };

    if (cards.length) {
      if (track) {
        var rafPending = false;
        track.addEventListener("scroll", function () {
          if (rafPending) return;
          rafPending = true;
          window.requestAnimationFrame(function () {
            rafPending = false;
            var i = nearestIndex();
            if (i !== current) { current = i; syncDots(); }
          });
        }, { passive: true });
      }

      if (prevBtn) prevBtn.addEventListener("click", function () { markUser(); step(-1); });
      if (nextBtn) nextBtn.addEventListener("click", function () { markUser(); step(1); });
      dots.forEach(function (d, i) {
        d.addEventListener("click", function () { markUser(); goTo(i, true); });
      });
      if (track) {
        var swipeX=null;
        track.addEventListener("pointerdown", function(e){markUser();swipeX=e.clientX;}, { passive: true });
        track.addEventListener("pointerup", function(e){if(swipeX===null)return;var dx=e.clientX-swipeX;swipeX=null;if(Math.abs(dx)>40){var rtl=document.documentElement.dir==="rtl";step((dx<0?1:-1)*(rtl?-1:1));}}, { passive: true });
        track.addEventListener("wheel", markUser, { passive: true });
        track.addEventListener("keydown", markUser);
      }
      tour.addEventListener("pointerenter", function () { hovering = true; stopAuto(); });
      tour.addEventListener("pointerleave", function () { hovering = false; startAuto(); });
      tour.addEventListener("focusin", function () { focusInside = true; stopAuto(); });
      tour.addEventListener("focusout", function (e) {
        if (tour.contains(e.relatedTarget)) return;
        focusInside = false;
        startAuto();
      });
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stopAuto(); else startAuto();
      });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          tourVisible = entries[0].isIntersecting;
          if (tourVisible) startAuto(); else stopAuto();
        }, { threshold: 0.2 }).observe(tour);
      }
      syncDots(); layout();
      startAuto();
    }

    var renderLb = function () {
      var s = shots[lbIndex];
      if (!s) return;
      if (lbImg) {
        var pic = lbImg.parentNode;
        if (pic && pic.tagName === "PICTURE") {
          var src = pic.querySelector('source[type="image/webp"]');
          if (src && s.webp) src.setAttribute("srcset", s.webp);
        }
        lbImg.setAttribute("src", s.src);
      }
      if (lbSub) lbSub.textContent = s.caption;
      if (lbCount) lbCount.textContent = (lbIndex + 1) + " / " + shots.length;
    };

    var closeLb = function () {
      if (!box || !lbOpen) return;
      lbOpen = false;
      box.hidden = true;
      document.body.classList.remove("lb-open");
      if (lbTrigger && lbTrigger.focus) lbTrigger.focus();
      lbTrigger = null;
      startAuto();
    };

    var openLb = function (i, trigger) {
      if (!box || !shots.length) return;
      lbIndex = clampIndex(i);
      lbTrigger = trigger || null;
      renderLb();
      box.hidden = false;
      lbOpen = true;
      document.body.classList.add("lb-open");
      stopAuto();
      if (lbClose) lbClose.focus();
    };

    var lbStep = function (delta) {
      if (!shots.length) return;
      lbIndex = (lbIndex + delta + shots.length) % shots.length;
      renderLb();
    };

    cards.forEach(function (card, i) {
      card.addEventListener("click", function (e) {
        // Let a modified click (new tab, download) behave like a normal link.
        if (!box || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openLb(i, card);
      });
    });

    if (box) {
      box.addEventListener("click", function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest("[data-lb-close]")) { closeLb(); return; }
        if (t.closest("[data-lb-prev]")) { lbStep(-1); return; }
        if (t.closest("[data-lb-next]")) { lbStep(1); return; }
      });

      // Swipe on touch; the side buttons and arrow keys carry the rest.
      var sx = 0, sy = 0, swiping = false;
      box.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse") return;
        swiping = true; sx = e.clientX; sy = e.clientY;
      });
      box.addEventListener("pointerup", function (e) {
        if (!swiping) return;
        swiping = false;
        var dx = e.clientX - sx;
        var dy = e.clientY - sy;
        if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
        var rtl = root.getAttribute("dir") === "rtl";
        var forward = rtl ? dx > 0 : dx < 0;
        lbStep(forward ? 1 : -1);
      });
      box.addEventListener("pointercancel", function () { swiping = false; });

      document.addEventListener("keydown", function (e) {
        if (!lbOpen) return;
        if (e.key === "Escape") { e.preventDefault(); closeLb(); return; }
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          var rtl = root.getAttribute("dir") === "rtl";
          var forward = rtl ? e.key === "ArrowLeft" : e.key === "ArrowRight";
          lbStep(forward ? 1 : -1);
          return;
        }
        if (e.key === "Tab") {
          var f = box.querySelectorAll("button:not([disabled])");
          if (!f.length) return;
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
    }
  }

  /* -------------------------------- year -------------------------------- */
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();