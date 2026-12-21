/**
 * animations.js
 * ─────────────────────────────────────────────────────────────
 * Handles:
 *   • Hero image pan-zoom on load
 *   • Scroll-reveal (IntersectionObserver) for .reveal,
 *     .reveal-left, .reveal-right elements
 *   • Menu tab switching with re-triggered reveal animations
 *   • Subtle parallax on .parallax-img elements
 * ─────────────────────────────────────────────────────────────
 */

'use strict';

(function () {

  /* ============================================================
     1. HERO IMAGE — pan-zoom handled per slide in slideshow
  ============================================================ */

  /* ============================================================
     2. SCROLL REVEAL — IntersectionObserver
     Adds .visible to .reveal / .reveal-left / .reveal-right
     elements as they enter the viewport.
  ============================================================ */
  const revealSelectors = '.reveal, .reveal-left, .reveal-right';
  const revealEls = document.querySelectorAll(revealSelectors);

  if ('IntersectionObserver' in window && revealEls.length) {

    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target); // fire once
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealEls.forEach(function (el) { revealObserver.observe(el); });

  } else {
    // Fallback: show everything for older browsers
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ============================================================
     3. MENU TABS
     Switches active panel and re-triggers reveal animations on
     items that were hidden while the observer already fired.
  ============================================================ */
  const tabs   = document.querySelectorAll('.menu-tab');
  const panels = document.querySelectorAll('.menu-panel');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {

      // Deactivate all tabs and panels
      tabs.forEach(function (t) {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(function (p) { p.classList.remove('active'); });

      // Activate clicked tab
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      // Show matching panel
      var panelId = 'tab-' + tab.dataset.tab;
      var target  = document.getElementById(panelId);

      if (target) {
        target.classList.add('active');

        // Re-trigger reveals for items newly visible in this panel
        target.querySelectorAll('.reveal, .reveal-left, .reveal-right')
          .forEach(function (el) {
            el.classList.remove('visible');
            // Small delay lets the browser paint the panel before animating
            setTimeout(function () { el.classList.add('visible'); }, 60);
          });
      }
    });
  });

  /* ============================================================
     4. PARALLAX — subtle vertical shift on .parallax-img
     Only active above 768 px to avoid jank on mobile.
  ============================================================ */
  var parallaxImgs = document.querySelectorAll('.parallax-img');

  function runParallax () {
    if (window.innerWidth < 768 || !parallaxImgs.length) return;

    var scrollY = window.scrollY;

    parallaxImgs.forEach(function (img) {
      var container = img.closest('.parallax-container');
      if (!container) return;

      var rect  = container.getBoundingClientRect();
      var viewH = window.innerHeight;

      // Skip elements fully outside the viewport
      if (rect.bottom < 0 || rect.top > viewH) return;

      var progress = (scrollY + viewH - container.offsetTop) /
                     (viewH + container.offsetHeight);
      var shift = (progress - 0.5) * 60; // ±30 px range

      img.style.transform = 'translateY(' + shift + 'px) scale(1.08)';
    });
  }

  window.addEventListener('scroll', runParallax, { passive: true });
  runParallax(); // initial call

})();


/* ============================================================
   5. HERO SLIDESHOW
   Auto-advances every 5 seconds with crossfade.
   Supports prev/next arrows and dot navigation.
============================================================ */
(function () {

  var slides    = document.querySelectorAll('.hero-slide');
  var dotsContainer = document.getElementById('heroSlideDots');
  var prevBtn   = document.querySelector('.hero-prev');
  var nextBtn   = document.querySelector('.hero-next');

  if (!slides.length) return;

  var current   = 0;
  var total     = slides.length;
  var timer     = null;
  var INTERVAL  = 5000;

  // Create navigation dots automatically for every menu slide.
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    slides.forEach(function (_slide, index) {
      var dot = document.createElement('button');
      dot.className = 'slide-dot' + (index === 0 ? ' active' : '');
      dot.dataset.slide = String(index);
      dot.setAttribute('aria-label', 'Slide ' + (index + 1));
      dotsContainer.appendChild(dot);
    });
  }

  var dots = document.querySelectorAll('.hero-slide-dots .slide-dot');

  /* ── Activate a specific slide ─────────────────────────── */
  function goTo (index) {
    // Wrap around
    if (index < 0)      index = total - 1;
    if (index >= total) index = 0;

    // Deactivate current
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');

    // Activate new
    current = index;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }

  /* ── Auto-play ──────────────────────────────────────────── */
  function startTimer () {
    clearInterval(timer);
    timer = setInterval(function () { goTo(current + 1); }, INTERVAL);
  }

  /* ── Arrow buttons ──────────────────────────────────────── */
  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      goTo(current - 1);
      startTimer(); // reset timer on manual interaction
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      goTo(current + 1);
      startTimer();
    });
  }

  /* ── Dot navigation ─────────────────────────────────────── */
  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      goTo(parseInt(dot.dataset.slide, 10));
      startTimer();
    });
  });

  /* ── Touch/swipe support ────────────────────────────────── */
  var touchStartX = 0;
  var slideshow   = document.getElementById('heroSlideshow');
  if (slideshow) {
    slideshow.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    slideshow.addEventListener('touchend', function (e) {
      var diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) {
        goTo(diff > 0 ? current + 1 : current - 1);
        startTimer();
      }
    }, { passive: true });
  }

  /* ── Pause on hover ─────────────────────────────────────── */
  var heroSection = document.getElementById('hero');
  if (heroSection) {
    heroSection.addEventListener('mouseenter', function () { clearInterval(timer); });
    heroSection.addEventListener('mouseleave', startTimer);
  }

  /* ── Kick off ───────────────────────────────────────────── */
  startTimer();

})();
