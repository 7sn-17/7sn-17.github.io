/* Khatwa website — the few interactive bits. No framework, no dependencies. */
(function () {
  "use strict";

  var root = document.documentElement;
  var LANG_KEY = "khatwa-lang";

  /* ---- theme toggle (the boot script already set data-theme pre-paint) --- */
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
      try { localStorage.setItem("khatwa-theme", next); } catch (e) {}
      syncToggle();
    });
    // Keep the icon correct if the OS preference changes while open.
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function () {
        if (!root.hasAttribute("data-theme")) return;
        try {
          if (localStorage.getItem("khatwa-theme")) return; // explicit choice wins
        } catch (e) {}
        root.setAttribute("data-theme", mq.matches ? "dark" : "light");
        syncToggle();
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
    syncToggle();
  }

  /* ---- mobile menu ---- */
  var menuBtn = document.getElementById("menu-toggle");
  var nav = document.getElementById("primary-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- remember the language a visitor chooses ---- */
  document.querySelectorAll("[data-lang]").forEach(function (el) {
    el.addEventListener("click", function () {
      try { localStorage.setItem(LANG_KEY, el.getAttribute("data-lang")); } catch (e) {}
    });
  });

  /* ---- footer year ---- */
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
