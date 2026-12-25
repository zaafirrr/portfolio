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

  /* ── Where I've Worked: vertical career story ───────────────────── */
  var DATES = { // start and end of each role, in order of appearance in the source markup
    jobs: [['2024-04', null], ['2022-04', '2024-04']]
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
  var text = function (el) { return el ? el.textContent.trim() : ''; };
  var html = function (el) { return el ? el.innerHTML : ''; };

  function buildExperience() {
    var sec = $('#experience'), src = $('#timeline');
    if (!sec || !src) return;
    var host = $('#xp');
    if (!host) { host = document.createElement('div'); host.id = 'xp'; host.className = 'xs'; src.parentNode.insertBefore(host, src); }
    sec.classList.add('exp-on');

    var emp = $('.entry:not(.entry--minor)', src), now = new Date(); now = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    var logo = function (e) { var l = $('.logo', e); return '<span class="logo" data-logo="' + esc(l ? l.getAttribute('data-logo') : '') + '" aria-hidden="true">' + esc((l ? l.getAttribute('data-logo') : '').slice(0, 2).toUpperCase()) + '</span>'; };
    var moreLbl = html($('.more summary', src));

    /* employer: current role first */
    var jobs = $$('.role', emp).map(function (r, i) {
      var d = DATES.jobs[i] || DATES.jobs[0], start = ym(d[0]), end = d[1] ? ym(d[1]) : now;
      return { title: html($('h4', r)), when: html($('.when', r)), sum: html($('p', r)), open: !d[1], dur: duration(start, end),
        groups: $$('.groups > div', r).map(function (g) { return { h: html($('h5', g)), li: $$('li', g).map(html) }; }), skills: $$('.meta > span', r).map(html) };
    });
    jobs.sort(function (a, b) { return b.open - a.open; });
    var tags = $$('.meta > span', emp).slice(0, 2).map(html);

    var jobRows = jobs.map(function (j, k) {
      var last = k === jobs.length - 1;
      return '<div class="xs-row' + (j.open ? ' xnow' : '') + (last ? ' end' : '') + '">' +
        '<div class="xs-when"><b>' + j.when + '</b><small>' + esc(j.dur) + '</small></div>' +
        '<div class="xs-rail" aria-hidden="true"><i></i></div>' +
        '<div class="xs-body"><article class="xs-card"><h4>' + j.title + '</h4><p class="xs-sum">' + j.sum + '</p>' +
        (j.groups.length ? '<details class="xs-more"><summary>' + moreLbl + '</summary><div class="xs-groups">' + j.groups.map(function (g) { return '<div><h5>' + g.h + '</h5><ul>' + g.li.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div></details>' : '') +
        (j.skills.length ? '<div class="xs-skills">' + j.skills.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div>' : '') +
        '</article></div></div>';
    }).join('');

    var empHead = '<div class="xs-row head"><div class="xs-when"></div><div class="xs-rail" aria-hidden="true"></div>' +
      '<div class="xs-body"><div class="xs-org">' + logo(emp) + '<div><h3>' + esc(text($('h3', emp))) + '</h3><p>' + html($('.sub', emp)) + '</p></div></div>' +
      '<div class="xs-tags">' + tags.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div></div></div>';

    /* placements: newest first */
    var places = $$('.entry--minor', src).map(function (e) {
      var w = html($('.when', e)), m = $$('.meta > span', e).map(html);
      return { title: html($('h3', e)), when: w, by: m.join(' · '), sum: html($('.desc', e)), key: w };
    });
    var order = [['2026-08'], ['2024-11'], ['2024-09']]; // source order is Aug 2026, Nov 2024, Sep 2024: already newest first
    var placeHead = '<div class="xs-row head"><div class="xs-when"></div><div class="xs-rail" aria-hidden="true"></div>' +
      '<div class="xs-body"><p class="xs-sub">' + html($('.tl-label', src)) + '</p></div></div>';
    var placeRows = places.map(function (p, k) {
      var last = k === places.length - 1;
      return '<div class="xs-row sm' + (last ? ' end' : '') + '">' +
        '<div class="xs-when"><b>' + p.when + '</b></div>' +
        '<div class="xs-rail" aria-hidden="true"><i></i></div>' +
        '<div class="xs-body xs-mini"><h4>' + p.title + '</h4><p class="xs-by">' + p.by + '</p><p class="xs-sum">' + p.sum + '</p></div></div>';
    }).join('');

    host.innerHTML =
      '<div class="xs-group">' + empHead + jobRows + '</div>' +
      '<div class="xs-group">' + placeHead + placeRows + '</div>';
    if (typeof loadLogos === 'function') loadLogos(host);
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
})();
