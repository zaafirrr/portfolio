/* =====================================================================
   sections.js — Who I Am, Where I've Worked, Contact
   · Profile card: live London time, and the "currently" facts
   · Experience: an interactive career timeline. It reads the text from
     the original experience markup (which stays in the page, hidden, so
     English and French both keep working) and draws a time-scaled strip
     plus a detail panel for the selected role.
   · Contact: Ctrl+Enter (or Cmd+Enter) sends from the message box.
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LOC = function () { return document.documentElement.lang === 'fr' ? 'fr-FR' : 'en-GB'; };

  /* ── Who I Am: profile card ─────────────────────────────────────── */
  function initProfile() {
    var clock = $('#idcClock');
    if (!clock) return;
    function tick() {
      try { clock.textContent = new Intl.DateTimeFormat(LOC(), { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Europe/London' }).format(new Date()); } catch (e) {}
    }
    tick(); setInterval(tick, 1000);
    function facts() {
      // the hero "Currently" strip is built from the learning and project data, so reuse it
      var items = $$('#nowStrip .cur-i b').map(function (b) { return b.textContent; });
      var set = function (id, v) { var el = $(id); if (el && v) el.textContent = v; };
      set('#idcStudy', items[0]); set('#idcNext', items[1]); set('#idcBuild', items[3]);
    }
    facts();
    document.addEventListener('langchange', function () { tick(); facts(); });
  }

  /* ── Where I've Worked: interactive timeline ────────────────────── */
  var XP = { roles: [], sel: 0, start: null, end: null, built: false };

  var DATES = { // start and end of each role, in order of appearance in the source markup
    jobs: [['2024-04', null], ['2022-04', '2024-04']],
    placements: [['2026-08', '2026-09'], ['2024-11', '2024-12'], ['2024-09', '2024-10']]
  };
  function ym(v) { var p = v.split('-'); return new Date(+p[0], +p[1] - 1, 1); }
  function monthsBetween(a, b) { return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()); }
  function plural(unit, n) {
    try { return new Intl.NumberFormat(LOC(), { style: 'unit', unit: unit, unitDisplay: 'long' }).format(n); } catch (e) { return n + ' ' + unit; }
  }
  function duration(a, b) {
    var m = monthsBetween(a, b), y = Math.floor(m / 12), r = m % 12, out = [];
    if (y) out.push(plural('year', y));
    if (r) out.push(plural('month', r));
    return out.join(' ');
  }
  function monthShort(d) { try { return new Intl.DateTimeFormat(LOC(), { month: 'short' }).format(d).replace('.', ''); } catch (e) { return ''; } }
  var text = function (el) { return el ? el.textContent.trim() : ''; };
  var html = function (el) { return el ? el.innerHTML : ''; };

  function readSource() {
    var src = $('#timeline'); if (!src) return [];
    var roles = [];
    var emp = $('.entry:not(.entry--minor)', src);
    if (emp) {
      var org = text($('h3', emp)), sub = html($('.sub', emp)), meta = $$('.meta > span', emp).slice(0, 2).map(html);
      var logo = $('.logo', emp) ? $('.logo', emp).getAttribute('data-logo') : '';
      $$('.role', emp).forEach(function (r, i) {
        var d = DATES.jobs[i] || DATES.jobs[0];
        roles.push({
          kind: 'job', org: org, orgSub: sub, meta: meta, logo: logo, logoTxt: (emp.querySelector('.logo') ? emp.querySelector('.logo').getAttribute('data-logo') : '').slice(0, 2).toUpperCase(),
          title: html($('h4', r)), when: html($('.when', r)), sum: html($('p', r)),
          groups: $$('.groups > div', r).map(function (g) { return { h: html($('h5', g)), li: $$('li', g).map(html) }; }),
          skills: $$('.meta > span', r).map(html),
          start: ym(d[0]), end: d[1] ? ym(d[1]) : null
        });
      });
    }
    $$('.entry--minor', src).forEach(function (e, i) {
      var d = DATES.placements[i]; if (!d) return;
      roles.push({
        kind: 'place', org: 'Springpod', orgSub: '', meta: $$('.meta > span', e).map(html),
        logo: $('.logo', e) ? $('.logo', e).getAttribute('data-logo') : '', logoTxt: (e.querySelector('.logo') ? e.querySelector('.logo').getAttribute('data-logo') : '').slice(0, 2).toUpperCase(),
        title: html($('h3', e)), when: html($('.when', e)), sum: html($('.desc', e)), groups: [], skills: [],
        start: ym(d[0]), end: ym(d[1])
      });
    });
    return roles;
  }

  function pct(date) { return ((date - XP.start) / (XP.end - XP.start) * 100); }

  function buildExperience() {
    var sec = $('#experience'), src = $('#timeline');
    if (!sec || !src) return;
    var host = $('#xp');
    if (!host) { host = document.createElement('div'); host.id = 'xp'; host.className = 'xp'; src.parentNode.insertBefore(host, src); }
    sec.classList.add('exp-on');

    var now = new Date(); now = new Date(now.getFullYear(), now.getMonth() + 1, 1);   // end of this month
    var roles = readSource();
    roles.forEach(function (r) {
      r.open = !r.end;
      // a job ends where the next one starts; a placement covers its last month too
      r.endD = !r.end ? now : (r.kind === 'job' ? r.end : new Date(r.end.getFullYear(), r.end.getMonth() + 1, 1));
    });
    XP.start = new Date(2022, 3, 1); XP.end = now;
    // newest first: the current role, then by end date
    roles.sort(function (a, b) { return (b.open - a.open) || (b.endD - a.endD); });
    XP.roles = roles; if (XP.sel >= roles.length) XP.sel = 0;

    // year ticks
    var ticks = '';
    var thisYear = new Date().getFullYear();
    for (var y = 2023; y <= thisYear; y++) ticks += '<span class="xp-tick" style="--x:' + pct(new Date(y, 0, 1)).toFixed(2) + '%"><b>' + y + '</b></span>';
    var nowLbl = (typeof t === 'function') ? t('js.lnToday') : 'Today';

    function lane(kind, label) {
      var segs = roles.map(function (r, i) { return { r: r, i: i }; }).filter(function (o) { return o.r.kind === kind; }).map(function (o) {
        var left = pct(o.r.start), width = Math.max(pct(o.r.endD) - left, 1.1);
        var tiny = width < 9;
        return '<button type="button" class="xp-seg ' + kind + (tiny ? ' tiny' : '') + (o.i === XP.sel ? ' on' : '') + '" data-i="' + o.i + '" style="--l:' + left.toFixed(2) + '%;--w:' + width.toFixed(2) + '%" aria-label="' + esc(o.r.title.replace(/<[^>]+>/g, '') + ', ' + o.r.when.replace(/<[^>]+>/g, '')) + '" title="' + esc(o.r.title.replace(/<[^>]+>/g, '')) + '"><span>' + (tiny ? esc(monthShort(o.r.start)) : o.r.title) + '</span></button>';
      }).join('');
      return '<div class="xp-lane"><span class="xp-lane-l">' + label + '</span><div class="xp-lane-t">' + segs + '</div></div>';
    }
    var empLabel = roles.filter(function (r) { return r.kind === 'job'; })[0];
    var plLabel = $('.tl-label', src);

    var list = roles.map(function (r, i) {
      return '<li><button type="button" class="xp-item' + (i === XP.sel ? ' on' : '') + ' ' + r.kind + '" data-i="' + i + '" aria-pressed="' + (i === XP.sel) + '">' +
        '<i aria-hidden="true"></i><span class="xp-it"><b>' + r.title + '</b><small>' + (r.kind === 'job' ? esc(r.org) : 'Springpod') + '</small></span>' +
        '<em>' + r.when + '</em></button></li>';
    }).join('');

    host.innerHTML =
      '<div class="xp-gantt" role="group" aria-label="Career timeline">' +
        '<div class="xp-axis" aria-hidden="true">' + ticks + '<span class="xp-now" style="--x:' + pct(new Date()).toFixed(2) + '%"><b>' + esc(nowLbl) + '</b></span></div>' +
        lane('job', empLabel ? esc(empLabel.org) : '') + lane('place', plLabel ? html(plLabel) : 'Springpod') +
      '</div>' +
      '<div class="xp-body"><ul class="xp-list">' + list + '</ul><article class="xp-detail" id="xpDetail" aria-live="polite"></article></div>';

    host.onclick = function (e) {
      var b = e.target.closest('[data-i]'); if (!b) return;
      select(+b.dataset.i, true);
    };
    host.onkeydown = function (e) {
      var item = e.target.closest('.xp-item'); if (!item) return;
      var d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return;
      e.preventDefault();
      var n = (XP.sel + d + XP.roles.length) % XP.roles.length; select(n, false);
      var nb = $('.xp-item[data-i="' + n + '"]', host); if (nb) nb.focus();
    };
    XP.built = true;
    select(XP.sel, false);
  }

  function select(i, scroll) {
    XP.sel = i;
    var host = $('#xp'); if (!host) return;
    $$('[data-i]', host).forEach(function (el) {
      var on = +el.dataset.i === i;
      el.classList.toggle('on', on);
      if (el.classList.contains('xp-item')) el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var r = XP.roles[i], d = $('#xpDetail', host);
    var dur = r.kind === 'job' ? duration(r.start, r.endD) : '';
    d.innerHTML =
      '<header class="xp-dh"><span class="logo" data-logo="' + esc(r.logo) + '" aria-hidden="true">' + esc(r.logoTxt) + '</span>' +
      '<div><h3>' + r.title + '</h3><p class="xp-org">' + (r.kind === 'job' ? esc(r.org) : 'Springpod') + '</p></div></header>' +
      '<p class="xp-when"><span>' + r.when + '</span>' + (dur ? '<em>' + esc(dur) + '</em>' : '') + '</p>' +
      '<p class="xp-sum">' + r.sum + '</p>' +
      (r.groups.length ? '<div class="xp-groups">' + r.groups.map(function (g) { return '<div><h4>' + g.h + '</h4><ul>' + g.li.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>' : '') +
      ((r.meta.length || r.skills.length) ? '<div class="xp-chips">' + r.meta.concat(r.skills).map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>' : '');
    d.classList.remove('swap'); void d.offsetWidth; d.classList.add('swap');
    if (typeof loadLogos === 'function') loadLogos(d);
    if (scroll && window.matchMedia('(max-width: 900px)').matches) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ── Contact: Ctrl+Enter sends ──────────────────────────────────── */
  function initContact() {
    var msg = $('#f-msg'), form = $('#cform');
    if (!msg || !form) return;
    msg.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', { cancelable: true })); }
    });
  }

  function init() {
    initProfile();
    buildExperience();
    initContact();
    document.addEventListener('langchange', function () { buildExperience(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();


  /* ── Countries by year (years only, no exact dates) ───────────────── */
  var TRIPS = {
    2022: ['ae'],
    2023: ['in', 'om', 'de', 'fr', 'qa'],
    2024: ['us', 'ae', 'fr', 'my', 'sg'],
    2025: ['in', 'ae', 'qa'],
    2026: ['gb', 'in', 'my', 'ae', 'fr', 'us']
  };
  var CN = {
    ae: { en: 'UAE', fr: 'EAU' }, in: { en: 'India', fr: 'Inde' }, om: { en: 'Oman', fr: 'Oman' },
    de: { en: 'Germany', fr: 'Allemagne' }, fr: { en: 'France', fr: 'France' }, qa: { en: 'Qatar', fr: 'Qatar' },
    us: { en: 'USA', fr: 'États-Unis' }, gb: { en: 'UK', fr: 'Royaume-Uni' }, my: { en: 'Malaysia', fr: 'Malaisie' }, sg: { en: 'Singapore', fr: 'Singapour' }
  };
  function buildTrips() {
    var el = document.getElementById('trips');
    if (!el || typeof FLAGS === 'undefined') return;
    var fr = document.documentElement.lang === 'fr', L = fr ? 'fr' : 'en';
    var all = {}; Object.keys(TRIPS).forEach(function (y) { TRIPS[y].forEach(function (c) { all[c] = 1; }); });
    var n = Object.keys(all).length;
    el.innerHTML = '<div class="trips-h"><h3>' + (fr ? 'Pays depuis 2022' : 'Countries since 2022') + '</h3><span>' + n + (fr ? ' pays' : ' countries') + '</span></div>' +
      '<div class="trips-grid">' + Object.keys(TRIPS).map(function (y) {
        return '<div class="trip-y"><b>' + y + '</b><ul>' + TRIPS[y].map(function (c) {
          return '<li><span class="flag" aria-hidden="true">' + FLAGS[c] + '</span>' + CN[c][L] + '</li>';
        }).join('') + '</ul></div>';
      }).join('') + '</div>';
  }
  buildTrips();
  document.addEventListener('langchange', buildTrips);
})();
