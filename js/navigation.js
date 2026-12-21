/**
 * navigation.js
 * ─────────────────────────────────────────────────────────────
 * Handles:
 *   • Nav bar background on scroll (transparent → frosted-glass)
 *   • Hamburger toggle + mobile drawer open/close
 *   • Closing the drawer when any mobile link is tapped
 * ─────────────────────────────────────────────────────────────
 */

'use strict';

(function () {

  /* ── Element references ─────────────────────────────────── */
  const navEl     = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (!navEl || !hamburger || !mobileNav) return; // safety guard

  /* ── Scroll: add / remove .scrolled class ───────────────── */
  function onScroll () {
    if (window.scrollY > 60) {
      navEl.classList.add('scrolled');
    } else {
      navEl.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on page load in case page is reloaded mid-scroll

  /* ── Hamburger toggle ───────────────────────────────────── */
  function openMobileNav () {
    mobileNav.classList.add('open');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // prevent background scroll
  }

  function closeMobileNav () {
    mobileNav.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    const isOpen = mobileNav.classList.contains('open');
    isOpen ? closeMobileNav() : openMobileNav();
  });

  /* ── Close drawer when a mobile link is tapped ──────────── */
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMobileNav);
  });

  /* ── Close drawer on Escape key ────────────────────────── */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
      closeMobileNav();
      hamburger.focus();
    }
  });

})();
