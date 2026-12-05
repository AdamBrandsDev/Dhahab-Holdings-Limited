/* ==========================================================================
   Dhahab Holdings Limited: policy tabs (Compliance & Policies page only)
   Highlights the tab for the policy currently in view and keeps the active
   tab visible in the mobile tab bar. Vanilla JS. Without it, the tabs still
   work as normal anchor links.
   ========================================================================== */
(function () {
  'use strict';
  var wrap = document.querySelector('[data-dh-poltabs]');
  if (!wrap) return;

  var links = Array.prototype.slice.call(wrap.querySelectorAll('.dh-poltabs__link'));
  var list = wrap.querySelector('.dh-poltabs__list');
  var nav = wrap.querySelector('.dh-poltabs__nav');
  var items = links.map(function (a) {
    return { link: a, panel: document.getElementById(a.getAttribute('href').slice(1)) };
  }).filter(function (i) { return i.panel; });
  if (!items.length) return;

  var current = null;

  function setActive(item) {
    if (item === current) return;
    current = item;
    items.forEach(function (i) {
      var on = i === item;
      i.link.classList.toggle('is-active', on);
      if (on) i.link.setAttribute('aria-current', 'true'); else i.link.removeAttribute('aria-current');
    });
    // Mobile tab bar scrolls sideways: keep the active tab in view (never moves the page)
    if (list.scrollWidth > list.clientWidth) {
      var l = item.link;
      list.scrollTo({ left: l.offsetLeft - (list.clientWidth - l.offsetWidth) / 2, behavior: 'smooth' });
    }
  }

  // The policy "in view" is the last one whose top has scrolled to (or past) the place
  // where a tab click lands it: the page's scroll-padding plus the panel's scroll-margin.
  function update() {
    var pad = parseFloat(window.getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    var active = items[0];
    items.forEach(function (i) {
      var line = pad + (parseFloat(window.getComputedStyle(i.panel).scrollMarginTop) || 0) + 40;
      if (i.panel.getBoundingClientRect().top <= line) active = i;
    });
    // Bottom of the page: the last policy cannot always reach the line, so pick it
    var last = items[items.length - 1].panel.getBoundingClientRect();
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2 && last.bottom > 0) active = items[items.length - 1];
    setActive(active);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', onScroll);

  // Clicking a tab highlights it straight away; the browser handles the smooth scroll
  links.forEach(function (a) {
    a.addEventListener('click', function () {
      var hit = items.filter(function (i) { return i.link === a; })[0];
      if (hit) setActive(hit);
    });
  });

  update();
})();
