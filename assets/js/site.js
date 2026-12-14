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
    card.removeAttribute("aria-disabled");
    card.removeAttribute("tabindex");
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

  /* ------------------------ live release statistics --------------------- */
  // Progressive enhancement: the HTML already shows honest static fallbacks.
  // We only ever replace a value with a number the GitHub API actually gave us.
  var CACHE_KEY = "khatwa-gh-stats-v2";
  var TTL = 6 * 60 * 60 * 1000; // 6 hours
  var API = "https://api.github.com/repos/7sn-17/khatwa/releases?per_page=100";
  // The downloads figure is GitHub's own download_count summed over every
  // release for the two installers only (Khatwa.apk, Khatwa-armeabi-v7a.apk).
  // OTA .fptc patches and update.json are deliberately excluded: the number
  // counts app installs, not hotfixes. A value the API did not give us is
  // never invented — the static "—" stands.

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.at !== "number" || !parsed.data) return null;
      return parsed;
    } catch (e) { return null; }
  }
  function writeCache(data) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: data })); } catch (e) {}
  }
  function mb(bytes) {
    // Decimal MB, to match how the release sizes are quoted (29.7 / 27.5).
    return (bytes / 1e6).toFixed(1) + " MB";
  }
  function applyStats(data) {
    var v = document.querySelector('[data-stat="version"]');
    if (v && data.version) v.textContent = "v" + data.version;
    var s = document.querySelector('[data-stat="size"]');
    if (s && data.size64) s.textContent = mb(data.size64);
    var s32 = document.querySelector('[data-stat="size32"]');
    if (s32 && data.size32) s32.textContent = mb(data.size32);
    var d = document.querySelector('[data-stat="downloads"]');
    if (d && typeof data.downloads === "number" && data.downloads > 0) {
      d.textContent = data.downloads.toLocaleString("en-US");
    }
  }
  function loadStats() {
    var cached = readCache();
    if (cached) applyStats(cached.data);
    if (cached && Date.now() - cached.at < TTL) return;
    if (!window.fetch) return;
    fetch(API, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        return res.json();
      })
      .then(function (releases) {
        if (!Array.isArray(releases) || !releases.length) return;
        var published = releases.filter(function (r) { return !r.draft && !r.prerelease; });
        var latest = published[0] || releases[0];
        var apk = (latest.assets || []).filter(function (a) { return a.name === "Khatwa.apk"; })[0];
        var apk32 = (latest.assets || []).filter(function (a) { return a.name === "Khatwa-armeabi-v7a.apk"; })[0];
        var downloads = releases.reduce(function (sum, r) {
          return sum + (r.assets || []).reduce(function (s, a) {
            return s + ((a.name === "Khatwa.apk" || a.name === "Khatwa-armeabi-v7a.apk") ? (a.download_count || 0) : 0);
          }, 0);
        }, 0);
        var data = {
          version: latest.tag_name ? String(latest.tag_name).replace(/^v/, "") : null,
          size64: apk ? apk.size : null,
          size32: apk32 ? apk32.size : null,
          downloads: downloads
        };
        writeCache(data);
        applyStats(data);
      })
      .catch(function () {
        // Rate-limited or offline: keep the static fallbacks, downloads stays "—".
      });
  }
  if (document.querySelector("[data-stat]")) loadStats();

  /* -------------------------------- year -------------------------------- */
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();