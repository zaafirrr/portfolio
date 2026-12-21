/* =====================================================================
   hud.js — the "systems" layer (see css/hud.css)
   · Status bar with live section, scroll progress, London time, language
   · Cursor-reactive blueprint grid and coordinate readout in the hero
   · Spotlight glow that follows the pointer on cards and project rows
   · Corner brackets on the terminal panels
   · Wordmark decodes in once on load
   Purely additive and progressive: with JS off or reduced motion on, the
   page works exactly as before.
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ── 1. Status bar ──────────────────────────────────────────────── */
  function initStatusBar() {
    if (!window.matchMedia('(min-width: 901px)').matches && !window.matchMedia('print').matches) { /* still built, CSS hides it on small screens */ }
    var bar = document.createElement('div');
    bar.className = 'sbar';
    bar.setAttribute('role', 'contentinfo');
    bar.setAttribute('aria-label', 'Status');
    bar.innerHTML =
      '<div>' +
        '<span class="sb sb-live"><i aria-hidden="true"></i><span id="sbLive">Online</span></span>' +
        '<span class="sb sb-path" aria-live="off">~/portfolio/<b id="sbSec">top</b></span>' +
      '</div>' +
      '<div>' +
        '<a class="sb sb-opt sb-gh" id="sbGh" href="https://github.com/zaafirrr" target="_blank" rel="noopener" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 8.5v7M18 10.5c0 4-6 3-11 6"/></svg><span id="sbGhTxt"></span></a>' +
        '<button type="button" class="sb sb-opt" id="sbPal" data-pal aria-label="Open command palette"><kbd id="sbPalKey">Ctrl K</kbd><span id="sbPalTxt">search</span></button>' +
        '<button type="button" class="sb sb-opt" id="sbTerm" data-term aria-label="Open terminal"><kbd>/</kbd><span>terminal</span></button>' +
        '<span class="sb sb-opt sb-num" id="sbLang">EN</span>' +
        '<span class="sb sb-num"><span class="sb-bar" aria-hidden="true"><i></i></span><span id="sbPct">0%</span></span>' +
        '<span class="sb sb-num" id="sbClock">--:--:--</span>' +
      '</div>';
    document.body.appendChild(bar);
    document.body.classList.add('has-sbar');

    var secEl = $('#sbSec', bar), pctEl = $('#sbPct', bar), clockEl = $('#sbClock', bar),
        langEl = $('#sbLang', bar), liveEl = $('#sbLive', bar), palTxt = $('#sbPalTxt', bar);
    if (window.PALETTE_KEY) $('#sbPalKey', bar).textContent = window.PALETTE_KEY;
    var barFill = $('.sb-bar', bar);

    var sections = $$('main > section[id], header#top').map(function (s) { return s; });
    var navText = {};
    $$('.dock a[href^="#"]').forEach(function (a) { navText[a.getAttribute('href').slice(1)] = a; });

    function label(id) {
      if (!sections.length) return (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
      if (id === 'top') return 'home';
      var a = navText[id];
      var txt = a ? a.textContent.trim().toLowerCase() : id;
      return txt.replace(/\s+/g, '-');
    }

    function current() {
      var y = window.innerHeight * 0.4, best = 'top';
      for (var i = 0; i < sections.length; i++) {
        var r = sections[i].getBoundingClientRect();
        if (r.top <= y) best = sections[i].id || 'top';
      }
      return best;
    }

    var lastSec = '', ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      barFill.style.setProperty('--p', p.toFixed(3));
      pctEl.textContent = Math.round(p * 100) + '%';
      var id = current();
      if (id !== lastSec) { lastSec = id; secEl.textContent = label(id); }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

    var fmt;
    try { fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Europe/London' }); } catch (e) { fmt = null; }
    function tick() {
      clockEl.textContent = (fmt ? fmt.format(new Date()) : new Date().toTimeString().slice(0, 8)) + ' LON';
      var fr = document.documentElement.lang === 'fr';
      langEl.textContent = fr ? 'FR' : 'EN';
      palTxt.textContent = fr ? 'rechercher' : 'search';
      var badge = $('.badge.live [data-i18n="hero.status"]');
      liveEl.textContent = badge ? badge.textContent.trim() : (fr ? 'Ouvert aux opportunités' : 'Open to opportunities');
      // section labels follow the language too
      if (lastSec) secEl.textContent = label(lastSec);
      var gh = $('#sbGh'); if (gh && gh._render) gh._render();
    }
    tick(); setInterval(tick, 1000);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    githubChip($('#sbGh', bar), $('#sbGhTxt', bar));
  }

  /* Latest public push on GitHub (cached for 15 minutes; hidden if the API is unavailable) */
  function ago(ms) {
    var m = Math.max(1, Math.round(ms / 60000));
    if (m < 60) return m + 'm';
    var h = Math.round(m / 60); if (h < 48) return h + 'h';
    return Math.round(h / 24) + 'd';
  }
  function githubChip(a, txt) {
    if (!a || !window.fetch) return;
    var KEY = 'zs.gh.push.v1', cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
    function render() {
      var d = a._d; if (!d) return;
      var fr = document.documentElement.lang === 'fr', t = ago(Date.now() - d.at);
      txt.textContent = d.repo + ' · ' + (fr ? 'il y a ' + t : t + ' ago');
    }
    a._render = render;
    function show(d) {
      a._d = d; render();
      a.href = 'https://github.com/zaafirrr/' + d.repo; a.hidden = false;
    }
    if (cached && Date.now() - cached.t < 900000) { if (cached.d) show(cached.d); return; }
    fetch('https://api.github.com/users/zaafirrr/events/public?per_page=30', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (ev) {
        var e = ev.filter(function (x) { return x.type === 'PushEvent' && x.repo && x.public !== false; })[0];
        var d = e ? { repo: e.repo.name.split('/')[1], at: new Date(e.created_at).getTime() } : null;
        try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (x) {}
        if (d) show(d);
      }).catch(function () {});
  }

  /* ── 2. Hero grid and cursor readout ────────────────────────────── */
  function initHeroGrid() {
    var hero = $('.hero');
    if (!hero || !finePointer) return;
    var grid = document.createElement('div'); grid.className = 'hero-grid'; grid.setAttribute('aria-hidden', 'true');
    var xy = document.createElement('div'); xy.className = 'hero-xy'; xy.setAttribute('aria-hidden', 'true'); xy.textContent = 'x 0000 · y 0000';
    hero.insertBefore(grid, hero.firstChild);
    hero.appendChild(xy);
    var raf = 0, px = 0, py = 0;
    function paint() {
      raf = 0;
      hero.style.setProperty('--hx', px + 'px');
      hero.style.setProperty('--hy', py + 'px');
      xy.textContent = 'x ' + String(Math.round(px)).padStart(4, '0') + ' · y ' + String(Math.round(py)).padStart(4, '0');
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      hero.classList.add('hot');
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { hero.classList.remove('hot'); });
  }


  /* ── 2b. Cursor blobs: three soft shapes that trail the pointer ──── */
  function initBlobs() {
    var hero = $('.hero');
    if (!hero || !finePointer || reduce) return;
    var wrap = document.createElement('div'); wrap.className = 'hero-blobs'; wrap.setAttribute('aria-hidden', 'true');
    var B = [0.14, 0.085, 0.05].map(function (k) {
      var el = document.createElement('i'); wrap.appendChild(el);
      return { el: el, k: k, x: -400, y: -400, init: false };
    });
    hero.insertBefore(wrap, hero.firstChild);
    var tx = 0, ty = 0, raf = 0, visible = true;
    function step() {
      raf = 0;
      var moving = false;
      B.forEach(function (b) {
        if (!b.init) { b.x = tx; b.y = ty; b.init = true; }
        var dx = tx - b.x, dy = ty - b.y;
        b.x += dx * b.k; b.y += dy * b.k;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d > 0.6) moving = true;
        var s = 1 + Math.min(d / 260, 0.55), a = Math.atan2(dy, dx) * 57.2958;
        b.el.style.transform = 'translate3d(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) + 'px,0) rotate(' + a.toFixed(0) + 'deg) scale(' + s.toFixed(3) + ',' + (1 / Math.sqrt(s)).toFixed(3) + ')';
      });
      if (moving && visible) raf = requestAnimationFrame(step);
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!raf && visible) raf = requestAnimationFrame(step);
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { B.forEach(function (b) { b.init = false; }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(step); }).observe(hero);
    }
  }

  /* ── 2c. Ticker only runs while it is on screen ───────────────────── */
  function initTicker() {
    var t = $('.ticker');
    if (!t || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (en) { t.classList.toggle('off', !en[0].isIntersecting); }).observe(t);
  }

  /* ── 2d. Pause endless animations while they are off screen ──────── */
  function initAnimGate() {
    if (!('IntersectionObserver' in window) || !document.getAnimations) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { x.target.style.animationPlayState = x.isIntersecting ? '' : 'paused'; });
    }, { rootMargin: '80px' });
    var seen = new Set();
    function scan() {
      document.getAnimations().forEach(function (a) {
        var t = a.effect && a.effect.target, tm = a.effect && a.effect.getComputedTiming && a.effect.getComputedTiming();
        if (!t || !t.style || !tm || tm.iterations !== Infinity || a.transitionProperty || seen.has(t)) return;
        seen.add(t); io.observe(t);
      });
    }
    setTimeout(scan, 2500);
    setTimeout(scan, 7000);
  }

  /* ── 3. Spotlight surfaces ──────────────────────────────────────── */
  var SPOT = '.pcard, .cert-card, .card, .tk-grid, .pb-card, .rm-lane';
  function markSpots(root) {
    $$(SPOT, root).forEach(function (el) {
      if (el.classList.contains('spot')) return;
      el.classList.add('spot');
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    });
  }
  function initSpotlight() {
    if (!finePointer) return;
    markSpots(document);
    // projects, certificates and skill cards are rendered by JS, so watch for new ones
    if ('MutationObserver' in window) {
      var pending = false;
      new MutationObserver(function () {
        if (pending) return; pending = true;
        requestAnimationFrame(function () { pending = false; markSpots(document); });
      }).observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('.spot');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ── 4. Corner brackets and scan line on the terminal panels ────── */
  function initBrackets() {
    $$('.t-log').forEach(function (el) { el.classList.add('brk'); if (!reduce) el.classList.add('scan'); });
  }

  /* ── 5. Wordmark decode ─────────────────────────────────────────── */
  function initDecode() {
    if (reduce) return;
    var spans = $$('.wordmark span');
    if (!spans.length) return;
    var glyphs = '01<>/\\{}[]#$%&*+=?';
    var real = spans.map(function (s) { return s.textContent; });
    var widths = spans.map(function (s) { return s.getBoundingClientRect().width; });
    spans.forEach(function (s, i) { s.style.minWidth = widths[i] + 'px'; s.classList.add('dec'); });
    var start = performance.now(), dur = 520, stagger = 130;
    function frame(now) {
      var done = true;
      spans.forEach(function (s, i) {
        var t = now - start - i * stagger;
        if (t < 0) { s.textContent = glyphs[(Math.random() * glyphs.length) | 0]; done = false; }
        else if (t < dur) { s.textContent = glyphs[(Math.random() * glyphs.length) | 0]; done = false; }
        else if (s.classList.contains('dec')) { s.textContent = real[i]; s.classList.remove('dec'); s.style.minWidth = ''; }
      });
      if (!done) setTimeout(function () { requestAnimationFrame(frame); }, 45);
    }
    requestAnimationFrame(frame);
  }

  function init() {
    initStatusBar();
    initHeroGrid();
    initBlobs();
    initTicker();
    initAnimGate();
    initSpotlight();
    initBrackets();
    initDecode();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
