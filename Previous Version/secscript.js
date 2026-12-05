/* ==========================================================================
   Dhahab Holdings Limited — behaviour (vanilla JS, no dependencies)
   Every feature is independent and degrades gracefully: if this file fails,
   the pages stay fully readable.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---- Split headlines into masked words ------------------------------- */
  function splitWords(el) {
    var text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(' ').forEach(function (w, i, arr) {
      var outer = document.createElement('span');
      outer.className = 'dh-word';
      outer.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span');
      inner.textContent = w;
      inner.style.setProperty('--i', i);
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }
  $$('[data-dh-words]').forEach(splitWords);

  /* ---- Reveal on scroll ------------------------------------------------ */
  var revealTargets = $$('[data-dh-words], .dh-fade, .dh-unveil');
  var inHero = function (el) { return el.closest('.dh-hero, .dh-pagehero'); };
  var heroTargets = revealTargets.filter(inHero);
  var io = null;
  function reveal(el) { el.classList.add('is-in'); }

  if ('IntersectionObserver' in window && !reduce) {
    // Clipped elements can report as non-intersecting, so "unveil" images are
    // watched through their parent and revealed together.
    var watch = new Map();
    revealTargets.forEach(function (el) {
      if (inHero(el)) return;
      var host = el.classList.contains('dh-unveil') ? el.parentElement : el;
      if (!watch.has(host)) watch.set(host, []);
      watch.get(host).push(el);
    });
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        (watch.get(e.target) || []).forEach(reveal);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    watch.forEach(function (_, host) { io.observe(host); });
  } else {
    revealTargets.forEach(reveal);
  }

  /* ---- Preloader (first page of a visit) and page-ready sequence ------- */
  var pre = $('.dh-preloader');
  var started = Date.now();
  var MIN_MS = 1700;

  function ready() {
    root.classList.add('dh-ready');
    document.body.classList.remove('dh-is-loading');
    setTimeout(function () { heroTargets.forEach(reveal); }, skipIntro ? 120 : 500);
  }

  var skipIntro = reduce || root.classList.contains('dh-no-pre') || !pre;
  if (!skipIntro) {
    document.body.classList.add('dh-is-loading');
    requestAnimationFrame(function () { pre.classList.add('is-loading'); });
    var finished = false;
    var finish = function () {
      if (finished) return;
      finished = true;
      try { sessionStorage.setItem('dhIntro', '1'); } catch (e) {}
      var wait = Math.max(0, MIN_MS - (Date.now() - started));
      setTimeout(function () { pre.classList.add('is-done'); ready(); }, wait);
    };
    // Wait for every image so nothing pops in after the curtain lifts
    var pending = $$('img').map(function (img) {
      if (img.complete && img.naturalWidth) return Promise.resolve();
      return new Promise(function (res) {
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
      });
    });
    Promise.all(pending).then(finish);
    setTimeout(finish, 15000); // safety net: never trap the visitor behind the loader
  } else {
    try { sessionStorage.setItem('dhIntro', '1'); } catch (e) {}
    ready();
  }

  /* ---- Header: stuck state (header is always fixed and visible) -------- */
  var header = $('#dh-header');
  var menuOpen = false;
  function onHeaderScroll() { header.classList.toggle('is-stuck', window.scrollY > 40); }
  window.addEventListener('scroll', onHeaderScroll, { passive: true });
  onHeaderScroll();

  /* ---- Mobile menu ----------------------------------------------------- */
  var burger = $('.dh-burger');
  var nav = $('#dh-nav');
  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!menuOpen); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { if (menuOpen) setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); }
  });
  window.matchMedia('(min-width: 1361px)').addEventListener('change', function (m) { if (m.matches && menuOpen) setMenu(false); });
  // Restore scrolling if the page is restored from the back/forward cache with the menu open
  window.addEventListener('pageshow', function () { if (menuOpen) setMenu(false); });

  /* ---- Image parallax -------------------------------------------------- */
  var pxEls = $$('[data-dh-parallax]');
  var ticking = false;
  function parallax() {
    var vh = window.innerHeight;
    pxEls.forEach(function (el) {
      var host = el.parentElement;
      var r = host.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var strength = parseFloat(el.getAttribute('data-dh-parallax')) || 0.1;
      var progress = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      var shift = Math.max(-1, Math.min(1, progress)) * strength * r.height * 0.5;
      el.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0)';
    });
    ticking = false;
  }
  if (!reduce && pxEls.length) {
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    parallax();
  }

  /* ---- FAQ accordion (buttons + aria-expanded; arrow keys move between questions) --- */
  $$('.dh-faq').forEach(function (list) {
    var btns = $$('.dh-faq__q', list);
    btns.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        btn.closest('.dh-faq__item').classList.toggle('is-open', !open);
      });
      btn.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown') next = btns[(i + 1) % btns.length];
        else if (e.key === 'ArrowUp') next = btns[(i - 1 + btns.length) % btns.length];
        else if (e.key === 'Home') next = btns[0];
        else if (e.key === 'End') next = btns[btns.length - 1];
        if (next) { e.preventDefault(); next.focus(); }
      });
    });
  });

  /* ---- Contact enquiry form (DEMO: validates, then shows a thank-you) --- */
  var form = $('#dh-enquiry-form');
  if (form) {
    var done = $('#dh-form-done');
    var type = $('#f-type');
    var qs = new URLSearchParams(window.location.search).get('enquiry');
    if (qs && type) { var opt = $('option[value="' + qs.replace(/[^a-z]/g, '') + '"]', type); if (opt) type.value = opt.value; }

    var messages = { name: 'Please enter your name.', email: 'Please enter a valid email address.', type: 'Please choose an option.', message: 'Please enter a message.', consent: 'Please confirm to continue.' };
    function check(field) {
      var wrap = field.closest('.dh-field');
      var err = $('[data-error-for="' + field.id + '"]', form);
      var ok = field.checkValidity();
      if (wrap) wrap.classList.toggle('is-invalid', !ok);
      field.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (err) err.textContent = ok ? '' : (messages[field.id.replace('f-', '')] || 'This field is required.');
      return ok;
    }
    $$('[required]', form).forEach(function (f) {
      f.addEventListener('blur', function () { check(f); });
      f.addEventListener('input', function () { if (f.closest('.dh-field').classList.contains('is-invalid')) check(f); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); // DEMO ONLY: replace with a real submission handler / form plugin
      var firstBad = null;
      $$('[required]', form).forEach(function (f) { if (!check(f) && !firstBad) firstBad = f; });
      if (firstBad) { firstBad.focus(); return; }
      form.hidden = true;
      done.hidden = false;
      done.focus();
    });
  }
})();
