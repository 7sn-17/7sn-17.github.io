/* Khatwa website · Umami Cloud events (cookieless, no personal data).
   --------------------------------------------------------------------------
   Umami's own script.js records pageviews, referrers, UTM, devices, countries,
   sessions and bounce/visit metrics automatically, and it tracks clicks on
   [data-umami-event] elements itself. This file adds only the *dynamic* events
   Umami cannot know about, via umami.track(name, props).

   Progressive enhancement: if script.js is missing, slow or blocked, every call
   is a silent no-op (a small in-memory queue flushes once umami appears). Nothing
   here throws, and the page is unaffected with JavaScript disabled.

   Event names are lowercase ASCII with hyphens; the taxonomy lives in
   README.md → "Analytics (Umami Cloud)". Umami tracks the static
   [data-umami-event] clicks on its own, so nothing here re-tracks them and a
   click is never counted twice. */
(function () {
  "use strict";

  var queue = [];
  var flushing = false;

  function lib() {
    return window.umami && typeof window.umami.track === "function";
  }
  function send(name, props) {
    try {
      window.umami.track(name, props || {});
    } catch (e) { /* blocked or bad state: ignore */ }
  }
  function flush() {
    if (flushing || !lib()) return;
    flushing = true;
    var q = queue;
    queue = [];
    for (var i = 0; i < q.length; i++) send(q[i].name, q[i].props);
  }
  function ev(name, props) {
    try {
      if (!name) return;
      if (lib()) send(name, props);
      else if (queue.length < 50) queue.push({ name: String(name), props: props || {} });
    } catch (e) { /* never throw */ }
  }

  // Poll for up to ~5s so events queued during a slow load still land.
  (function wait(n) {
    if (lib()) { flush(); return; }
    if (n <= 0) return;
    window.setTimeout(function () { wait(n - 1); }, 100);
  })(50);

  var LANG = (document.documentElement.getAttribute("lang") || "ar").toLowerCase().indexOf("en") === 0 ? "en" : "ar";

  /* ---------------------------- theme toggle --------------------------- */
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      // Read the theme after site.js has written it.
      window.setTimeout(function () {
        var theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        ev("theme-toggle", { theme: theme, lang: LANG });
      }, 0);
    });
  }

  /* -------------------------------- FAQ -------------------------------- */
  // The legal pages' table of contents is a <details> too, but it is not an FAQ.
  var faqs = document.querySelectorAll("details:not(.toc)");
  Array.prototype.forEach.call(faqs, function (d, i) {
    d.addEventListener("toggle", function () {
      if (d.open) ev("faq-open", { lang: LANG, index: i });
    }, true);
  });

  /* ---------------------------- scroll depth --------------------------- */
  var raf = window.requestAnimationFrame
    ? function (f) { window.requestAnimationFrame(f); }
    : function (f) { window.setTimeout(f, 0); };
  var marks = { 50: false, 90: false };
  var ticking = false;

  function checkScroll() {
    try {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      var pct = ((window.pageYOffset || doc.scrollTop || 0) / max) * 100;
      [50, 90].forEach(function (m) {
        if (!marks[m] && pct >= m) {
          marks[m] = true;
          ev("scroll-" + m, { lang: LANG });
        }
      });
    } catch (e) { /* never throw */ }
  }

  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    raf(function () { ticking = false; checkScroll(); });
  }, { passive: true });
  window.setTimeout(checkScroll, 0);
  window.addEventListener("load", checkScroll);

  /* ---------------------------- engaged time --------------------------- */
  // 30s and 120s of *visible* time, once each (visibilitychange-aware).
  var engaged = { 30: false, 120: false };
  var visibleMs = 0;
  var since = document.visibilityState === "visible" ? Date.now() : 0;

  function visibleTotal() {
    return visibleMs + (since ? Date.now() - since : 0);
  }
  function checkEngaged() {
    try {
      var ms = visibleTotal();
      [30, 120].forEach(function (s) {
        if (!engaged[s] && ms >= s * 1000) {
          engaged[s] = true;
          ev("engaged-" + s + "s", { lang: LANG });
        }
      });
      return engaged[30] && engaged[120];
    } catch (e) { return false; }
  }

  document.addEventListener("visibilitychange", function () {
    try {
      if (document.visibilityState === "visible") {
        since = Date.now();
      } else if (since) {
        visibleMs += Date.now() - since;
        since = 0;
      }
      checkEngaged();
    } catch (e) { /* never throw */ }
  });
  var timer = window.setInterval(function () {
    if (checkEngaged()) window.clearInterval(timer);
  }, 5000);
  window.setTimeout(checkEngaged, 0);

  /* -------------------------------- 404 -------------------------------- */
  // The pageview for a missing URL is recorded automatically; this event gives a
  // dedicated, human-readable list of broken/mistyped links.
  if (document.querySelector(".error-page")) ev("page-404", { path: location.pathname, lang: LANG });

  /* ----------------------------- outbound ------------------------------ */
  // Umami's script tracks pageviews and [data-umami-event] clicks only — it does
  // NOT auto-track outbound links (verified against the shipped script). So add
  // ONE delegated listener for external http(s) links that carry no explicit
  // event. No preventDefault: navigation always proceeds.
  document.addEventListener("click", function (e) {
    try {
      var node = e.target;
      if (!node || !node.closest) return;
      if (node.closest("[data-umami-event]")) return; // Umami already handles this click
      var a = node.closest("a[href]");
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (!/^https?:/i.test(href)) return;
      var u;
      try { u = new URL(href, location.href); } catch (err) { return; }
      var host = (u.hostname || "").toLowerCase();
      if (host && host !== location.hostname.toLowerCase() && host !== "7sn-17.github.io") {
        ev("outbound", { host: host, lang: LANG });
      }
    } catch (err) { /* never throw */ }
  }, false);
})();