/* Progressive enhancement only — the page is fully readable without JS. */
(function () {
  "use strict";

  // Sticky nav shadow
  var nav = document.getElementById("nav");
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 20);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu toggle
  var toggle = document.getElementById("navToggle");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll(".navlink").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Reveal on scroll (single elements + cascading groups).
  // Belt-and-suspenders: IntersectionObserver for the nice early trigger,
  // plus a scroll/resize failsafe so NO scroll method (wheel, keyboard,
  // Page Down, deep-link jump, programmatic) can ever leave content hidden.
  var els = [].slice.call(document.querySelectorAll(".reveal, .reveal-group"));
  function revealVisible() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    for (var i = els.length - 1; i >= 0; i--) {
      var el = els[i];
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0 || r.bottom <= 0) {
        el.classList.add("in");
        els.splice(i, 1); // reveal once, then stop tracking
      }
    }
  }
  var ticking = false;
  function onReveal() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { revealVisible(); ticking = false; });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });
    els.forEach(function (el) { io.observe(el); });
  }
  window.addEventListener("scroll", onReveal, { passive: true });
  window.addEventListener("resize", onReveal, { passive: true });
  onReveal(); // initial pass covers anything already in/above the viewport

  // Current year
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
