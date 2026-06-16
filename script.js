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

  /* ---- Case study: scroll-spy for the "On this page" rail --------------
     Highlights the rail link whose section is currently in view. Falls back
     gracefully — if there are no rail links, nothing runs.
  ---------------------------------------------------------------------- */
  var railLinks = Array.prototype.slice.call(
    document.querySelectorAll(".onthispage__link")
  );

  if (railLinks.length && "IntersectionObserver" in window) {
    var linkById = {};
    var sections = [];

    railLinks.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var section = document.getElementById(id);
      if (section) {
        linkById[id] = link;
        sections.push(section);
      }
    });

    var setActive = function (id) {
      railLinks.forEach(function (link) {
        var on = link.getAttribute("href") === "#" + id;
        link.classList.toggle("is-active", on);
        if (on) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    };

    // Track which sections are intersecting; activate the topmost one.
    var visible = {};
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting;
        });

        var current = null;
        for (var i = 0; i < sections.length; i++) {
          if (visible[sections[i].id]) {
            current = sections[i].id;
            break;
          }
        }
        if (current) setActive(current);
      },
      {
        // Bias the active band to the upper third of the viewport.
        rootMargin: "-20% 0px -70% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });

    setActive(sections[0].id);
  }

  /* ---- Case study: mobile reading-progress bar ------------------------- */
  var progressFill = document.querySelector(".cs-progress__fill");
  var article = document.querySelector(".cs-reading");

  if (progressFill && article) {
    var updateProgress = function () {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var scrolled = -rect.top;
      var ratio = total > 0 ? scrolled / total : 0;
      ratio = Math.min(1, Math.max(0, ratio));
      progressFill.style.width = (ratio * 100).toFixed(1) + "%";
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
  }
})();
