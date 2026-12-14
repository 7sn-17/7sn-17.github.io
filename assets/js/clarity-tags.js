/* Khatwa website · Microsoft Clarity tags + mirrored conversion events.
   ---------------------------------------------------------------------------
   Clarity is additive to Umami: it records heatmaps and session recordings, and
   its own script already auto-captures raw clicks. This file therefore does NOT
   re-record navigation — it only sets a few custom *tags* and mirrors the
   meaningful *conversion* events (downloads, contacts, language switch, theme,
   404) so they are readable as named events in the Clarity dashboard.

   Progressive enhancement only: every call goes through cl(), which is wrapped
   in try/catch and silently does nothing when Clarity is blocked or the snippet
   never ran. The page is identical with JavaScript disabled, and nothing here
   throws or blocks rendering. */
(function () {
  "use strict";

  function cl() {
    try {
      if (typeof window.clarity === "function") window.clarity.apply(null, arguments);
    } catch (e) { /* blocked / not ready: ignore */ }
  }
  function event(name) { cl("event", name); }

  var LANG = (document.documentElement.lang || "ar").toLowerCase().indexOf("en") === 0 ? "en" : "ar";
  function theme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function pageType() {
    if (document.querySelector(".error-page")) return "404";
    var p = (location.pathname || "").toLowerCase();
    if (/(^|\/)terms(\.html)?$/.test(p)) return "terms";
    if (/(^|\/)privacy(\.html)?$/.test(p)) return "privacy";
    return "landing";
  }

  /* ------------------------------- tags ------------------------------- */
  // Clarity's stub queues these until the script loads; set once each.
  cl("set", "lang", LANG);
  cl("set", "theme", theme());
  cl("set", "page_type", pageType());

  /* -------------------- mirrored conversion events --------------------- */
  // Only the meaningful conversions. Clarity already records raw clicks for
  // heatmaps, so nav/scroll/faq are deliberately NOT mirrored (no duplicates).
  var MIRROR = {
    "download-64bit": 1,
    "download-32bit": 1,
    "lang-switch-ar-en": 1,
    "lang-switch-en-ar": 1,
    "contact-email": 1,
    "contact-whatsapp": 1,
    "contact-telegram": 1,
    "github-source": 1
  };

  // One delegated listener → one Clarity event per click (never twice).
  document.addEventListener("click", function (e) {
    try {
      var n = e.target;
      if (!n || !n.closest) return;
      var el = n.closest("[data-umami-event]");
      if (!el) return;
      var name = el.getAttribute("data-umami-event");
      if (MIRROR[name]) event(name);
    } catch (err) { /* never throw */ }
  }, false);

  /* ---------------------------- theme toggle --------------------------- */
  // The button has no data-umami-event, so it is handled once, here only.
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      window.setTimeout(function () {
        cl("set", "theme", theme());
        event("theme-toggle");
      }, 0);
    });
  }

  /* -------------------------------- 404 -------------------------------- */
  if (document.querySelector(".error-page")) event("page-404");
})();