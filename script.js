/* =========================================================================
   Harshal B. Patel — portfolio prototype
   Smooth-scroll nav, sticky-nav state, and tasteful tile interactions.
   Progressive enhancement only: the site works with JS disabled.
   ========================================================================= */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---- Smooth-scroll for in-page nav links ----------------------------- */
  // CSS handles `scroll-behavior: smooth`, but we intercept to also offset
  // for the sticky nav height and move keyboard focus to the target.
  var nav = document.querySelector(".nav");

  function navHeight() {
    return nav ? nav.getBoundingClientRect().height : 0;
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (id === "#" || id.length < 2) return;

      var target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();

      var top =
        target.getBoundingClientRect().top +
        window.pageYOffset -
        navHeight() -
        12;

      window.scrollTo({
        top: Math.max(top, 0),
        behavior: prefersReduced ? "auto" : "smooth"
      });

      // Update the URL without a jump, and move focus for keyboard users.
      history.replaceState(null, "", id);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });

  /* ---- Sticky nav: hairline border once the page has scrolled ---------- */
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("is-scrolled", window.pageYOffset > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---- Tasteful tile interaction --------------------------------------
     Tiles already lift + reveal their metric on :hover and :focus-within
     via CSS. For pointer users we add a soft parallax-free tilt cue by
     toggling a class on pointer enter/leave so touch devices are unaffected.
  ---------------------------------------------------------------------- */
  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".tile").forEach(function (tile) {
      tile.addEventListener("pointerenter", function () {
        tile.classList.add("is-hover");
      });
      tile.addEventListener("pointerleave", function () {
        tile.classList.remove("is-hover");
      });
    });
  }
})();
