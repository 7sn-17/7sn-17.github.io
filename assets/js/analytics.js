/* Khatwa website · GoatCounter events (cookieless, no cookies, no personal data).
   ------------------------------------------------------------------------------
   Progressive enhancement only. If count.js is missing, slow or blocked
   (ad-blockers, offline), every call is a silent no-op: nothing on the page
   changes, nothing throws, and the console stays clean.

   Pageviews are recorded automatically by GoatCounter's own count.js. This file
   adds *events* only, each sent with { event: true }.

   Event names are lowercase ASCII with hyphens; the taxonomy is documented in
   README.md → "Analytics (GoatCounter)". Explicit [data-gc-event] always wins,
   so a click can never be counted twice. */
(function () {
  "use strict";

  var queue = [];
  var flushing = false;

  function lib() {
    return window.goatcounter && typeof window.goatcounter.count === "function";
  }

  function send(path, title) {
    try {
      window.goatcounter.count({ path: path, title: title, event: true });
    } catch (e) { /* blocked or bad state: ignore */ }
  }

  function flush() {
    if (flushing || !lib()) return;
    flushing = true;
    var q = queue;
    queue = [];
    for (var i = 0; i < q.length; i++) send(q[i].path, q[i].title);
  }

  /* Queue if the library is not ready yet (it is `async`), then flush. */
  function gcEvent(path, title) {
    try {
      if (!path) return;
      if (lib()) send(path, title);
      else if (queue.length < 50) queue.push({ path: String(path), title: String(title == null ? "" : title) });
    } catch (e) { /* never throw */ }
  }

  // Poll for up to ~5s so events queued during a slow load still land.
  (function wait(n) {
    if (lib()) { flush(); return; }
    if (n <= 0) return;
    window.setTimeout(function () { wait(n - 1); }, 100);
  })(50);

  /* --------------------------- tiny helpers --------------------------- */
  function lang() {
    return (document.documentElement.getAttribute("lang") || "ar").toLowerCase().indexOf("en") === 0 ? "en" : "ar";
  }
  function L(ar, en) { return lang() === "ar" ? ar : en; }
  function trunc(s, n) {
    s = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    return s.length > n ? s.slice(0, n - 1) + "\u2026" : s;
  }
  function here() { return trunc(location.pathname || "/", 120) + " \u00b7 " + (lang() === "ar" ? "AR" : "EN"); }

  /* ------------------------------ clicks ------------------------------ */
  document.addEventListener("click", function (e) {
    try {
      var node = e.target;
      if (!node || !node.closest) return;

      // 1) Explicit event — wins outright, never falls through to outbound.
      var marked = node.closest("[data-gc-event]");
      if (marked) {
        var ev = marked.getAttribute("data-gc-event");
        var title = marked.getAttribute("data-gc-title") || marked.getAttribute("aria-label") || marked.textContent || "";
        gcEvent(ev, trunc(title, 120));
        return;
      }

      var a = node.closest("a[href]");
      if (!a) return;
      var href = a.getAttribute("href") || "";
      var text = a.textContent || href;

      // 2) Contact links without an explicit event.
      if (/^mailto:/i.test(href)) { gcEvent("contact-email", trunc(text, 120)); return; }
      if (/^tel:/i.test(href)) { gcEvent("contact-phone", trunc(text, 120)); return; }
      if (/(^|\.)wa\.me\//i.test(href) || /api\.whatsapp\.com/i.test(href) || /^whatsapp:/i.test(href)) {
        gcEvent("contact-whatsapp", trunc(text, 120)); return;
      }
      if (/(^|\.)t\.me\//i.test(href) || /^(telegram|tg):/i.test(href)) {
        gcEvent("contact-telegram", trunc(text, 120)); return;
      }

      // 3) Any other external link.
      if (/^https?:/i.test(href)) {
        var u;
        try { u = new URL(href, location.href); } catch (err) { return; }
        var host = (u.hostname || "").toLowerCase();
        if (host && host !== location.hostname.toLowerCase() && host !== "7sn-17.github.io") {
          gcEvent("outbound-" + host.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""), trunc(text, 120));
        }
      }
    } catch (err) { /* never throw */ }
  }, false);

  /* ---------------------------- theme toggle -------------------------- */
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      // Read the theme after site.js has written it.
      window.setTimeout(function () {
        var dark = document.documentElement.getAttribute("data-theme") === "dark";
        gcEvent("theme-toggle", trunc((dark ? L("ليلي", "dark") : L("نهاري", "light")) + " \u00b7 " + (lang() === "ar" ? "AR" : "EN"), 80));
      }, 0);
    });
  }

  /* -------------------------------- FAQ ------------------------------- */
  var details = document.querySelectorAll("details");
  Array.prototype.forEach.call(details, function (d) {
    // The legal pages' table of contents is a <details> too, but it is not an FAQ.
    if (d.className && d.className.indexOf("toc") !== -1) return;
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      var s = d.querySelector("summary");
      gcEvent("faq-open", trunc((s ? s.textContent : "") + " \u00b7 " + (lang() === "ar" ? "AR" : "EN"), 120));
    }, true);
  });

  /* ---------------------------- scroll depth -------------------------- */
  var marks = { 50: false, 90: false };
  var ticking = false;
  var raf = window.requestAnimationFrame
    ? function (f) { window.requestAnimationFrame(f); }
    : function (f) { window.setTimeout(f, 0); };

  function checkScroll() {
    try {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      var pct = ((window.pageYOffset || doc.scrollTop || 0) / max) * 100;
      [50, 90].forEach(function (m) {
        if (!marks[m] && pct >= m) {
          marks[m] = true;
          gcEvent("scroll-" + m, here());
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

  /* -------------------------------- 404 ------------------------------- */
  // The pageview for a missing URL is recorded by count.js; this event gives a
  // dedicated, human-readable list of broken/mistyped links.
  if (document.querySelector(".error-page")) gcEvent("page-404", here());
})();