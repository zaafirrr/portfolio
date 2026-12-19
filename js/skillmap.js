/* =====================================================================
   skillmap.js — interactive skills map
   A radial map: Zaafir at the centre, nine skill areas around him, every
   skill as a dot on the outer ring. Hover or focus a dot to see where it
   comes from and which projects used it; click to pin it. Ringed dots
   are skills with at least one linked project.
   Works with the existing source filter and search box, and sits next to
   the original list (toggle at the top). Uses the globals from main.js:
   SKILLS, PROJECTS, skillProjects, esc, fmtDate.
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var STR = {
    en: {
      map: 'Map', list: 'List', aria: 'Skills map. Each dot is a skill, grouped by area.',
      hint: 'Hover a dot to explore, click to pin. Ringed dots were used in a project.',
      all: 'skills', areas: 'areas', linked: 'used in projects',
      w: 'At work', s: 'From study', l: 'Learning now',
      used: function (n) { return 'Used in ' + n + (n === 1 ? ' project' : ' projects'); },
      none: 'No linked project yet', skillsIn: function (n) { return n + ' skills'; },
      pinned: 'Pinned. Click the dot again or press Esc to release.'
    },
    fr: {
      map: 'Carte', list: 'Liste', aria: 'Carte des compétences. Chaque point est une compétence, regroupée par domaine.',
      hint: 'Survolez un point pour explorer, cliquez pour épingler. Les points cerclés ont servi dans un projet.',
      all: 'compétences', areas: 'domaines', linked: 'utilisées dans des projets',
      w: 'En poste', s: 'Études', l: 'En cours',
      used: function (n) { return 'Utilisée dans ' + n + (n === 1 ? ' projet' : ' projets'); },
      none: 'Aucun projet lié pour le moment', skillsIn: function (n) { return n + ' compétences'; },
      pinned: 'Épinglée. Cliquez à nouveau sur le point ou appuyez sur Échap pour libérer.'
    }
  };
  var L = function () { return document.documentElement.lang === 'fr' ? 'fr' : 'en'; };
  var S = function (k) { return STR[L()][k]; };

  var W = 1000, H = 760, CX = 500, CY = 380;
  var R_HUB = 150, R_IN = 240, R_OUT = 278, R_LAB = 326;

  var root, svg, panel, nodes = [], hubs = [], pinned = null, hover = null, built = false;

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function pol(r, a) { return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
  function f(n) { return n.toFixed(1); }

  /* ── Build the SVG once ─────────────────────────────────────────── */
  function build() {
    var total = SKILLS.reduce(function (n, g) { return n + g.items.length; }, 0);
    var gap = 0.07, avail = Math.PI * 2 - gap * SKILLS.length, a0 = -Math.PI / 2;

    svg = el('svg', { viewBox: '-80 40 ' + (W + 160) + ' ' + (H - 80), class: 'sm-svg', role: 'group', 'aria-label': S('aria') });
    var guides = el('g', { class: 'sm-guides', 'aria-hidden': 'true' }, svg);
    [R_HUB, R_IN - 14, R_OUT + 16].forEach(function (r, i) { el('circle', { cx: CX, cy: CY, r: r, class: 'sm-ring' + (i === 2 ? ' sm-ring-out' : '') }, guides); });
    var spokes = el('g', { class: 'sm-spokes', 'aria-hidden': 'true' }, svg);
    var hubLayer = el('g', { class: 'sm-hubs' }, svg);
    var dotLayer = el('g', { class: 'sm-dots' }, svg);
    var labLayer = el('g', { class: 'sm-labs', 'aria-hidden': 'true' }, svg);

    SKILLS.forEach(function (g, gi) {
      var span = avail * g.items.length / total, start = a0, mid = start + span / 2;
      a0 += span + gap;
      var hp = pol(R_HUB, mid);
      var hub = { gi: gi, a: mid, x: hp[0], y: hp[1], g: g, nodes: [] };
      hubs.push(hub);
      el('line', { x1: CX, y1: CY, x2: f(hp[0]), y2: f(hp[1]), class: 'sm-spoke sm-spoke-c', 'data-g': gi }, spokes);

      g.items.forEach(function (it, k) {
        var a = start + span * (k + .5) / g.items.length;
        var r = g.items.length > 5 && k % 2 ? R_OUT : (g.items.length > 5 ? R_IN : (R_IN + R_OUT) / 2);
        var p = pol(r, a), n = skillProjects(it[0]).length;
        var node = { gi: gi, it: it, a: a, r: r, x: p[0], y: p[1], n: n, src: it[2] };
        el('line', { x1: f(hp[0]), y1: f(hp[1]), x2: f(p[0]), y2: f(p[1]), class: 'sm-spoke', 'data-g': gi }, spokes);
        var c = el('circle', { cx: f(p[0]), cy: f(p[1]), r: n ? 6.5 : 5, class: 'sm-dot ' + it[2] + (n ? ' has' : ''), tabindex: 0, role: 'button', 'data-g': gi }, dotLayer);
        if (n) el('circle', { cx: f(p[0]), cy: f(p[1]), r: 10.5, class: 'sm-halo ' + it[2], 'data-g': gi }, dotLayer);
        node.c = c; nodes.push(node); hub.nodes.push(node);
        c.addEventListener('pointerenter', function () { hover = node; paint(); });
        c.addEventListener('pointerleave', function () { hover = null; paint(); });
        c.addEventListener('focus', function () { hover = node; paint(); });
        c.addEventListener('blur', function () { hover = null; paint(); });
        c.addEventListener('click', function (e) { e.stopPropagation(); pinned = pinned === node ? null : node; paint(); });
        c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pinned = pinned === node ? null : node; paint(); } });
      });

      var hg = el('g', { class: 'sm-hub', tabindex: 0, role: 'button', 'data-g': gi }, hubLayer);
      el('circle', { cx: f(hp[0]), cy: f(hp[1]), r: 8, class: 'sm-hub-dot' }, hg);
      hub.hit = el('circle', { cx: f(hp[0]), cy: f(hp[1]), r: 22, class: 'sm-hub-hit' }, hg);
      var lp = pol(R_LAB, mid), cos = Math.cos(mid);
      hub.label = el('text', { x: f(lp[0]), y: f(lp[1]), class: 'sm-hub-label', 'text-anchor': cos > .2 ? 'start' : cos < -.2 ? 'end' : 'middle', 'dominant-baseline': 'middle' }, labLayer);
      hub.g_el = hg;
      hg.addEventListener('pointerenter', function () { hover = hub; paint(); });
      hg.addEventListener('pointerleave', function () { hover = null; paint(); });
      hg.addEventListener('focus', function () { hover = hub; paint(); });
      hg.addEventListener('blur', function () { hover = null; paint(); });
      hg.addEventListener('click', function (e) { e.stopPropagation(); pinned = pinned === hub ? null : hub; paint(); });
      hg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pinned = pinned === hub ? null : hub; paint(); } });
    });

    // centre
    var cg = el('g', { class: 'sm-core', 'aria-hidden': 'true' }, svg);
    el('circle', { cx: CX, cy: CY, r: 46, class: 'sm-core-c' }, cg);
    var ct = el('text', { x: CX, y: CY + 1, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'sm-core-t' }, cg);
    ct.textContent = 'Zaafir';

    // floating label for the active skill
    var tag = el('text', { class: 'sm-tag', 'dominant-baseline': 'middle' }, svg);
    tag.setAttribute('aria-hidden', 'true'); svg._tag = tag;
    svg.addEventListener('click', function () { if (pinned) { pinned = null; paint(); } });
  }

  /* ── State to DOM ───────────────────────────────────────────────── */
  function filterState() {
    var grid = $('#skillGrid'), src = grid ? grid.getAttribute('data-filter') : null;
    var q = ($('#skSearch') && $('#skSearch').value || '').trim().toLowerCase();
    return { src: src, q: q };
  }
  function name(it) { return L() === 'fr' ? it[1] : it[0]; }
  function groupName(g) { return L() === 'fr' ? g.fr : g.en; }

  function paint() {
    var fs = filterState(), focus = hover || pinned, fg = null;
    if (focus) fg = focus.gi;
    root.classList.toggle('has-focus', !!focus);
    nodes.forEach(function (n) {
      var miss = (fs.src && n.src !== fs.src) || (fs.q && (n.it[0] + ' ' + n.it[1]).toLowerCase().indexOf(fs.q) === -1);
      n.c.classList.toggle('miss', !!miss);
      n.c.classList.toggle('in-g', fg === n.gi);
      n.c.classList.toggle('on', focus === n);
      n.c.classList.toggle('pin', pinned === n);
      n.c.setAttribute('aria-label', name(n.it) + ', ' + S(n.src) + (n.n ? ', ' + S('used')(n.n) : ''));
      n.c.setAttribute('aria-pressed', pinned === n ? 'true' : 'false');
    });
    $$('.sm-halo', svg).forEach(function (h) { h.classList.toggle('in-g', fg === +h.getAttribute('data-g')); });
    $$('.sm-spoke', svg).forEach(function (s) { s.classList.toggle('in-g', fg === +s.getAttribute('data-g')); });
    hubs.forEach(function (h) {
      var on = focus === h || (focus && focus.gi === h.gi);
      h.g_el.classList.toggle('in-g', !!on);
      h.label.classList.toggle('in-g', !!on);
      h.label.textContent = groupName(h.g);
      h.g_el.setAttribute('aria-label', groupName(h.g) + ', ' + S('skillsIn')(h.nodes.length));
      h.g_el.setAttribute('aria-pressed', pinned === h ? 'true' : 'false');
    });
    // floating tag on the active skill
    var tag = svg._tag;
    if (focus && focus.it) {
      var cos = Math.cos(focus.a), lp = pol(focus.r + 18, focus.a);
      tag.setAttribute('x', f(lp[0])); tag.setAttribute('y', f(lp[1]));
      tag.setAttribute('text-anchor', cos > .15 ? 'start' : cos < -.15 ? 'end' : 'middle');
      tag.textContent = name(focus.it); tag.classList.add('show');
    } else tag.classList.remove('show');
    panelHTML(focus);
  }

  function srcChip(s) { return '<span class="sm-chip ' + s + '"><i></i>' + esc(S(s)) + '</span>'; }

  function panelHTML(focus) {
    var h;
    if (!focus) {
      var total = nodes.length, linked = nodes.filter(function (n) { return n.n; }).length;
      var cnt = { w: 0, s: 0, l: 0 }; nodes.forEach(function (n) { cnt[n.src]++; });
      h = '<div class="sm-big"><b>' + total + '</b><span>' + esc(S('all')) + '</span></div>' +
        '<div class="sm-big"><b>' + hubs.length + '</b><span>' + esc(S('areas')) + '</span></div>' +
        '<div class="sm-big"><b>' + linked + '</b><span>' + esc(S('linked')) + '</span></div>' +
        '<ul class="sm-legend">' + ['w', 's', 'l'].map(function (s) { return '<li>' + srcChip(s) + '<b>' + cnt[s] + '</b></li>'; }).join('') + '</ul>' +
        '<p class="sm-hint">' + esc(S('hint')) + '</p>';
    } else if (focus.it) {
      var projs = skillProjects(focus.it[0]);
      h = '<p class="sm-kick">' + esc(groupName(SKILLS[focus.gi])) + '</p><h3>' + esc(name(focus.it)) + '</h3>' + srcChip(focus.src) +
        '<p class="sm-sub">' + esc(projs.length ? S('used')(projs.length) : S('none')) + '</p>' +
        (projs.length ? '<ul class="sm-proj">' + projs.map(function (i) {
          var p = PROJECTS[i];
          return '<li><button type="button" data-open="' + i + '"><span>' + esc(p.title[L()]) + '</span><em>' + esc(fmtDate(p.date)) + '</em></button></li>';
        }).join('') + '</ul>' : '') +
        (pinned === focus ? '<p class="sm-hint">' + esc(S('pinned')) + '</p>' : '');
    } else {
      h = '<p class="sm-kick">' + esc(S('skillsIn')(focus.nodes.length)) + '</p><h3>' + esc(groupName(focus.g)) + '</h3>' +
        '<ul class="sm-items">' + focus.nodes.map(function (n) { return '<li class="' + n.src + (n.n ? ' has' : '') + '"><i></i>' + esc(name(n.it)) + '</li>'; }).join('') + '</ul>';
    }
    if (panel._h !== h) { panel.innerHTML = h; panel._h = h; }
  }

  /* ── Mount: toggle, container, wiring ───────────────────────────── */
  function mount() {
    var grid = $('#skillGrid'), tools = $('.sk-tools'), sec = $('#skills');
    if (!grid || !sec || typeof SKILLS === 'undefined') return;

    var bar = document.createElement('div');
    bar.className = 'sm-toggle'; bar.setAttribute('role', 'group');
    bar.innerHTML = '<button type="button" data-v="map"></button><button type="button" data-v="list"></button>';
    tools.parentNode.insertBefore(bar, tools.nextSibling);

    root = document.createElement('div'); root.className = 'smap'; root.id = 'skMap';
    root.innerHTML = '<div class="sm-stage"></div><aside class="sm-panel" aria-live="polite"></aside>';
    grid.parentNode.insertBefore(root, grid);
    panel = $('.sm-panel', root);

    build(); built = true;
    $('.sm-stage', root).appendChild(svg);

    function setView(v) {
      sec.classList.toggle('sk-map-on', v === 'map');
      $$('button', bar).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); b.classList.toggle('active', b.dataset.v === v); });
      root.hidden = v !== 'map'; grid.hidden = v === 'map';
      if (v === 'map') paint();
    }
    function labels() {
      $('[data-v="map"]', bar).textContent = S('map'); $('[data-v="list"]', bar).textContent = S('list');
      bar.setAttribute('aria-label', 'View');
      svg.setAttribute('aria-label', S('aria'));
    }
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setView(b.dataset.v); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pinned && !document.querySelector('dialog[open], .pal:not([hidden])')) { pinned = null; paint(); } });

    // follow the source filter and the search box
    new MutationObserver(function () { paint(); }).observe(grid, { attributes: true, attributeFilter: ['data-filter'] });
    var inp = $('#skSearch'); if (inp) inp.addEventListener('input', function () { paint(); });
    document.addEventListener('langchange', function () { labels(); panel._h = null; paint(); });

    labels();
    setView(window.matchMedia('(min-width: 900px)').matches ? 'map' : 'list');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
