/* Where I've been: compact card on the page, full map and list in a pop-up.
   Years only, no exact dates. Counts are trips (one entry = one trip). */
(function () {
  'use strict';
  /* c = country, cities = places visited on that trip, booked = not travelled yet (not counted) */
  var TRIPS = [
    { y: 2022, m: [2], c: 'ae', cities: ['dxb'] }, { y: 2022, m: [8], c: 'ae', cities: ['dxb'] },
    { y: 2023, m: [7, 8], c: 'in', cities: ['pdy', 'blr'] }, { y: 2023, m: [8], c: 'om', cities: ['mct'] },
    { y: 2023, m: [10], c: 'de', cities: ['muc'] }, { y: 2023, m: [10], c: 'fr', cities: ['par'] }, { y: 2023, m: [12], c: 'qa', cities: ['doh'] },
    { y: 2024, m: [2], c: 'us', cities: ['nyc', 'wdc'] }, { y: 2024, m: [4], c: 'ae', cities: ['dxb'] }, { y: 2024, m: [5], c: 'fr', cities: ['par'] },
    { y: 2024, m: [8], c: 'my', cities: ['lgk'] }, { y: 2024, m: [8], c: 'sg', cities: ['sin'] }, { y: 2024, m: [8], c: 'ae', cities: ['dxb'] },
    { y: 2025, m: [7], c: 'in', cities: ['pdy'] }, { y: 2025, m: [7], c: 'ae', cities: ['dxb'] }, { y: 2025, m: [8], c: 'qa', cities: ['doh'] }, { y: 2025, m: [12], c: 'ae', cities: ['dxb'] },
    { y: 2026, m: [1], c: 'gb', cities: ['lak'] }, { y: 2026, m: [3, 4], c: 'in', cities: ['pdy'] }, { y: 2026, m: [3], c: 'my', cities: ['kul', 'pjy'] },
    { y: 2026, m: [4], c: 'ae', cities: ['dxb'] }, { y: 2026, m: [5], c: 'fr', cities: ['par'] }, { y: 2026, m: [8], c: 'fr', cities: ['par'] },
    { y: 2026, m: [9], c: 'gb', cities: ['lak'] }, { y: 2026, m: [11], c: 'us', cities: ['sfo', 'dal', 'aus', 'hou'] },
    { y: 2026, m: [12], c: 'fr', cities: ['par'], booked: true }
  ];
  var CN = {
    ae: { en: 'UAE', fr: 'EAU' }, in: { en: 'India', fr: 'Inde' }, om: { en: 'Oman', fr: 'Oman' },
    de: { en: 'Germany', fr: 'Allemagne' }, fr: { en: 'France', fr: 'France' }, qa: { en: 'Qatar', fr: 'Qatar' },
    us: { en: 'USA', fr: 'États-Unis' }, gb: { en: 'UK', fr: 'Royaume-Uni' }, my: { en: 'Malaysia', fr: 'Malaisie' }, sg: { en: 'Singapore', fr: 'Singapour' }
  };
  var CT = {
    dxb: { en: 'Dubai', fr: 'Dubaï' }, pdy: { en: 'Pondichéry', fr: 'Pondichéry' }, blr: { en: 'Bangalore', fr: 'Bangalore' },
    mct: { en: 'Muscat', fr: 'Mascate' }, muc: { en: 'Munich', fr: 'Munich' }, par: { en: 'Paris', fr: 'Paris' }, doh: { en: 'Doha', fr: 'Doha' },
    nyc: { en: 'New York', fr: 'New York' }, wdc: { en: 'Washington DC', fr: 'Washington DC' }, lgk: { en: 'Langkawi', fr: 'Langkawi' },
    sin: { en: 'Singapore', fr: 'Singapour' }, lak: { en: 'Lake District', fr: 'Lake District' }, sfo: { en: 'San Francisco', fr: 'San Francisco' }, dal: { en: 'Dallas', fr: 'Dallas' }, aus: { en: 'Austin', fr: 'Austin' }, hou: { en: 'Houston', fr: 'Houston' }, kul: { en: 'Kuala Lumpur', fr: 'Kuala Lumpur' }, pjy: { en: 'Putrajaya', fr: 'Putrajaya' }
  };
  /* Places visited that are not tied to a trip yet. Shown in the country list when All years is selected. */
  var EXTRA = { ae: ['auh', 'shj', 'ajm', 'rak', 'fuj'], in: ['maa'], fr: ['vrs', 'lad', 'std', 'nce'] };
  CT.auh = { en: 'Abu Dhabi', fr: 'Abou Dabi' }; CT.shj = { en: 'Sharjah', fr: 'Charjah' }; CT.ajm = { en: 'Ajman', fr: 'Ajman' };
  CT.rak = { en: 'Ras Al Khaimah', fr: 'Ras el Khaïma' }; CT.fuj = { en: 'Fujairah', fr: 'Foujaïrah' }; CT.maa = { en: 'Chennai', fr: 'Chennai' };
  CT.vrs = { en: 'Versailles', fr: 'Versailles' }; CT.lad = { en: 'La Défense', fr: 'La Défense' }; CT.std = { en: 'Saint-Denis', fr: 'Saint-Denis' }; CT.nce = { en: 'Nice', fr: 'Nice' };
  var TXT = {
    en: { title: "Where I've been", open: 'Open map', countries: 'countries', trip: 'trip', trips: 'trips', all: 'All', since: 'Since 2022',
      booked: 'booked', timeline: 'Timeline by month', less: 'Fewer trips', more: 'More trips', close: 'Close', none: 'No trips', list: 'Countries', map: 'World map showing visited countries', times: 'trips' },
    fr: { title: 'Où je suis allé', open: 'Ouvrir la carte', countries: 'pays', trip: 'voyage', trips: 'voyages', all: 'Tous', since: 'Depuis 2022',
      booked: 'réservé', timeline: 'Chronologie par mois', less: 'Moins de voyages', more: 'Plus de voyages', close: 'Fermer', none: 'Aucun voyage', list: 'Pays', map: 'Carte du monde avec les pays visités', times: 'voyages' }
  };
  var YEARS = [2022, 2023, 2024, 2025, 2026];
  var sel = 0; /* 0 = all */

  function L() { return document.documentElement.lang === 'fr' ? 'fr' : 'en'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function done() { return TRIPS.filter(function (x) { return !x.booked; }); }
  function counts(list) { var m = {}; list.forEach(function (x) { m[x.c] = (m[x.c] || 0) + 1; }); return m; }
  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }
  function flag(c) { return '<span class="flag" aria-hidden="true">' + FLAGS[c] + '</span>'; }
  function sup(n) { return n > 1 ? '<sup class="tr-n" aria-label="' + n + ' ' + TXT[L()].times + '">' + n + '</sup>' : ''; }
  function step(n) { return n >= 5 ? 4 : n >= 3 ? 3 : n >= 2 ? 2 : 1; }

  /* ── Compact card on the page ───────────────────────────────────── */
  function buildCard() {
    var el = document.getElementById('trips');
    if (!el || typeof FLAGS === 'undefined') return;
    var T = TXT[L()], n = counts(done()), order = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; });
    el.innerHTML = '<button type="button" class="trips-card" aria-haspopup="dialog">' +
      '<span class="trips-h"><b>' + T.title + '</b><span>' + order.length + ' ' + T.countries + ' · ' + T.since + '</span></span>' +
      '<span class="trips-flags">' + order.map(function (c) { return '<span class="tf" title="' + esc(CN[c][L()]) + '">' + flag(c) + sup(n[c]) + '</span>'; }).join('') + '</span>' +
      '<span class="trips-open">' + T.open + '</span></button>';
  }

  /* ── Pop-up ─────────────────────────────────────────────────────── */
  var dlg, loading;
  function ensureDialog() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.className = 'pmodal tripmodal';
    dlg.setAttribute('aria-label', TXT[L()].title);
    document.body.appendChild(dlg);
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('.pm-close')) { dlg.close(); return; }
      var y = e.target.closest('[data-y]'); if (y) { sel = +y.dataset.y; render(); var b = dlg.querySelector('[data-y="' + sel + '"]'); if (b) b.focus(); }
    });
    dlg.addEventListener('mouseover', function (e) { var n = e.target.closest('[data-c]'); hl(n ? n.dataset.c : null); });
    dlg.addEventListener('mouseout', function (e) { if (e.target.closest('[data-c]')) hl(null); });
    dlg.addEventListener('focusin', function (e) { var n = e.target.closest('[data-c]'); if (n) hl(n.dataset.c); });
    dlg.addEventListener('focusout', function () { hl(null); });
    return dlg;
  }
  function loadMap(cb) {
    if (window.WORLD) return cb();
    if (loading) { loading.push(cb); return; }
    loading = [cb];
    var s = document.createElement('script'); s.src = 'js/worldmap.js';
    s.onload = function () { var q = loading; loading = null; q.forEach(function (f) { f(); }); };
    s.onerror = function () { var q = loading; loading = null; window.WORLD = { vb: '0 0 10 5', bg: '', c: {}, dots: {} }; q.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }

  function mon(m, l, w) { return new Intl.DateTimeFormat(l === 'fr' ? 'fr-FR' : 'en-GB', { month: w || 'short' }).format(new Date(2000, m - 1, 1)); }
  function span(x, l) { return x.m.length > 1 ? mon(x.m[0], l) + (l === 'fr' ? ' à ' : ' to ') + mon(x.m[1], l) : mon(x.m[0], l); }
  function months(x) { var a = []; for (var i = x.m[0]; i <= x.m[x.m.length - 1]; i++) a.push(i); return a; }

  function render() {
    if (!dlg || !window.WORLD) return;
    var l = L(), T = TXT[l], all = done(), allN = counts(all);
    var pick = sel ? all.filter(function (x) { return x.y === sel; }) : all, pickN = counts(pick);
    var bookedList = TRIPS.filter(function (x) { return x.booked && (!sel || x.y === sel); });

    /* map */
    var paths = Object.keys(allN).map(function (c) {
      var on = sel ? !!pickN[c] : true, s = step(sel ? pickN[c] || allN[c] : allN[c]);
      return '<path d="' + WORLD.c[c] + '" class="vc c-' + c + ' ' + (on ? 's' + s : 'dim') + '"><title>' + esc(CN[c][l]) + (allN[c] > 1 ? ' (' + allN[c] + ')' : '') + '</title></path>';
    }).join('');
    var sg = (WORLD.dots.sin || [0, 0]);
    var dots = '', seen = {};
    pick.concat(bookedList).forEach(function (x) { x.cities.forEach(function (k) { if (seen[k] || !WORLD.dots[k]) return; seen[k] = 1; dots += '<circle cx="' + WORLD.dots[k][0] + '" cy="' + WORLD.dots[k][1] + '" r="3" class="cd c-' + x.c + '"><title>' + esc(CT[k][l]) + '</title></circle>'; }); });
    var sgc = allN.sg ? '<circle cx="' + sg[0] + '" cy="' + sg[1] + '" r="4.5" class="vc c-sg ' + (sel && !pickN.sg ? 'dim' : 's1') + '"><title>' + esc(CN.sg[l]) + '</title></circle>' : '';
    var rings = ['ae:dxb', 'qa:doh', 'om:mct', 'sg:sin'].map(function (s) { var p = s.split(':'); if (!pickN[p[0]] || !WORLD.dots[p[1]]) return ''; return '<circle class="ring" cx="' + WORLD.dots[p[1]][0] + '" cy="' + WORLD.dots[p[1]][1] + '" r="7"/>'; }).join('');
    var svg = '<svg class="tr-map" viewBox="' + WORLD.vb + '" role="img" aria-label="' + esc(T.map) + '"><path d="' + WORLD.bg + '" class="bgc"/>' + paths + sgc + rings + dots + '</svg>';

    /* month matrix: one row per year, one column per month */
    var head = '<span></span>';
    for (var m = 1; m <= 12; m++) head += '<span class="mx-h" aria-hidden="true">' + mon(m, l, 'narrow') + '</span>';
    var mx = '<div class="tr-mx" role="group" aria-label="' + esc(T.timeline) + '">' + head;
    YEARS.forEach(function (y) {
      mx += '<button type="button" class="mx-y' + (sel === y ? ' on' : '') + '" data-y="' + y + '" tabindex="-1" aria-hidden="true">' + y + '</button>';
      for (var m2 = 1; m2 <= 12; m2++) {
        var here = TRIPS.filter(function (x) { return x.y === y && months(x).indexOf(m2) > -1; });
        var lab = here.map(function (x) { return CN[x.c][l] + (x.cities.length ? ' (' + x.cities.map(function (k) { return CT[k][l]; }).join(', ') + ')' : '') + (x.booked ? ', ' + T.booked : ''); }).join('; ');
        mx += '<div class="mx-c' + (here.length ? ' has' : '') + (sel && sel !== y ? ' off' : '') + '"' + (here.length ? ' role="img" aria-label="' + esc(mon(m2, l, 'long') + ' ' + y + ': ' + lab) + '" title="' + esc(mon(m2, l, 'long') + ' ' + y + '\n' + lab.replace(/; /g, '\n')) + '"' : '') + '>' +
          here.map(function (x) { return '<span class="mf' + (x.booked ? ' bk' : '') + '" data-c="' + x.c + '">' + flag(x.c) + '</span>'; }).join('') + '</div>';
      }
    });
    mx += '</div>';

    /* list */
    var order = Object.keys(pickN).sort(function (a, b) { return (sel ? pickN[b] - pickN[a] : allN[b] - allN[a]) || CN[a][l].localeCompare(CN[b][l]); });
    var rows = order.map(function (c) {
      var mine = pick.filter(function (x) { return x.c === c; });
      var cities = uniq([].concat.apply([], mine.map(function (x) { return x.cities; })).concat(sel ? [] : (EXTRA[c] || []))).map(function (k) { return CT[k][l]; });
      var cnt = sel ? pickN[c] : allN[c];
      var chips = mine.map(function (x) { return '<i>' + (sel ? '' : x.y + ' ') + span(x, l) + '</i>'; }).concat(bookedList.filter(function (x) { return x.c === c; }).map(function (x) { return '<i class="bk">' + span(x, l) + ' ' + esc(T.booked) + '</i>'; })).join('');
      return '<li data-c="' + c + '" tabindex="0"><span class="tr-c">' + flag(c) + '<b>' + esc(CN[c][l]) + '</b>' + sup(cnt) + '</span><span class="tr-ct">' + esc(cities.join(', ')) + '</span><span class="tr-chips">' + chips + '</span></li>';
    }).join('');

    var yrs = ['<button type="button" data-y="0" aria-pressed="' + (sel === 0) + '">' + T.all + '</button>'].concat(YEARS.map(function (y) {
      return '<button type="button" data-y="' + y + '" aria-pressed="' + (sel === y) + '">' + y + '</button>'; })).join('');
    var legend = '<div class="tr-leg" aria-hidden="true"><span>' + T.less + '</span><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i><span>' + T.more + '</span></div>';
    var total = Object.keys(sel ? pickN : allN).length;

    dlg.innerHTML = '<div class="pm-head tk-head"><span class="issuer"><span>' + T.title + '</span></span><span class="pm-right"><button class="pm-close" type="button" aria-label="' + T.close + '">✕</button></span></div>' +
      '<div class="tr-years" role="group">' + yrs + '</div>' +
      '<div class="tr-body"><div class="tr-mapw">' + svg + legend + '</div>' +
      '<div class="tr-tl"><h4>' + T.timeline + '</h4>' + mx + '</div>' +
      '<div class="tr-list"><h4>' + T.list + ' <i>' + total + '</i></h4><ul>' + (rows || '<li>' + T.none + '</li>') + '</ul></div></div>';
  }

  /* hover or focus a flag or country row: light up that country on the map */
  function hl(c) {
    if (!dlg) return;
    var svg = dlg.querySelector('.tr-map'); if (!svg) return;
    svg.classList.toggle('has-hl', !!c);
    svg.querySelectorAll('.hl').forEach(function (n) { n.classList.remove('hl'); });
    if (c) svg.querySelectorAll('.c-' + c).forEach(function (n) { n.classList.add('hl'); });
  }

  function open() {
    ensureDialog();
    loadMap(function () { render(); if (!dlg.open) dlg.showModal(); var c = dlg.querySelector('.pm-close'); if (c) c.focus(); });
  }

  document.addEventListener('click', function (e) { if (e.target.closest('#trips .trips-card')) open(); });
  document.addEventListener('langchange', function () { buildCard(); if (dlg && dlg.open) render(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildCard); else buildCard();
})();
