/* =====================================================================
   palette.js — command palette (Ctrl+K or Cmd+K)
   Fuzzy search across sections, projects, skills, certificates and
   quick actions. Arrow keys to move, Enter to run, Esc to close.
   The terminal keeps its own shortcut: press /.
   Uses the globals from main.js: PROJECTS, SKILLS, CERTS, lang, esc,
   openProject, openSkill, skillProjects, fmtDate.
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  var STR = {
    en: {
      ph: 'Search projects, skills, sections or actions',
      sugg: 'Suggested', none: 'Nothing matches that. Try a tool, a project or a section.',
      nav: 'move', run: 'open', close: 'close',
      Section: 'Section', Project: 'Project', Skill: 'Skill', Certificate: 'Certificate', Action: 'Action',
      terminal: 'Open the terminal', theme: 'Switch light or dark theme', language: 'Switch to French',
      cv: 'Download CV', allProjects: 'View all projects', email: 'Get in touch', linkedin: 'Open LinkedIn', github: 'Open GitHub',
      inProj: function (n) { return 'Used in ' + n + (n === 1 ? ' project' : ' projects'); },
      aria: 'Command palette'
    },
    fr: {
      ph: 'Rechercher projets, compétences, sections ou actions',
      sugg: 'Suggestions', none: 'Aucun résultat. Essayez un outil, un projet ou une section.',
      nav: 'naviguer', run: 'ouvrir', close: 'fermer',
      Section: 'Section', Project: 'Projet', Skill: 'Compétence', Certificate: 'Certificat', Action: 'Action',
      terminal: 'Ouvrir le terminal', theme: 'Changer le thème clair ou sombre', language: 'Passer en anglais',
      cv: 'Télécharger le CV', allProjects: 'Voir tous les projets', email: 'Me contacter', linkedin: 'Ouvrir LinkedIn', github: 'Ouvrir GitHub',
      inProj: function (n) { return 'Utilisée dans ' + n + (n === 1 ? ' projet' : ' projets'); },
      aria: 'Palette de commandes'
    }
  };
  var L = function () { return document.documentElement.lang === 'fr' ? 'fr' : 'en'; };
  var S = function (k) { return STR[L()][k]; };

  var ICON = { Section: '§', Project: '◆', Skill: '#', Certificate: '✓', Action: '>' };

  /* ── Matching: every word must match, as a substring or in order ── */
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/\p{Mn}/gu, ''); }
  function matchWord(text, w) {
    var i = text.indexOf(w);
    if (i > -1) return { score: 100 - Math.min(i, 40) + (i === 0 || /\W/.test(text[i - 1]) ? 30 : 0), idx: range(i, w.length) };
    var pos = [], j = 0;
    for (var k = 0; k < text.length && j < w.length; k++) if (text[k] === w[j]) { pos.push(k); j++; }
    if (j < w.length) return null;
    var gaps = pos[pos.length - 1] - pos[0] - w.length + 1;
    if (w.length < 3 || gaps > w.length) return null;
    return { score: Math.max(5, 40 - gaps), idx: pos };
  }
  function range(a, n) { var r = []; for (var i = 0; i < n; i++) r.push(a + i); return r; }
  function score(item, words) {
    var title = norm(item.title), hay = norm(item.keys || ''), total = 0, idx = [];
    for (var i = 0; i < words.length; i++) {
      var m = matchWord(title, words[i]);
      if (m) { total += m.score + 20; idx = idx.concat(m.idx); continue; }
      m = matchWord(hay, words[i]);
      if (!m) return null;
      total += m.score * 0.4;
    }
    return { score: total + (item.boost || 0), idx: idx };
  }
  function highlight(title, idx) {
    if (!idx || !idx.length) return esc(title);
    var set = {}; idx.forEach(function (i) { set[i] = 1; });
    // indices refer to the normalised string; accents are 1:1 in length for NFD-stripped text only when no
    // decomposition occurs, so fall back to plain text if lengths differ
    if (norm(title).length !== title.length) return esc(title);
    var out = '', on = false;
    for (var i = 0; i < title.length; i++) {
      var h = !!set[i];
      if (h && !on) { out += '<mark>'; on = true; }
      if (!h && on) { out += '</mark>'; on = false; }
      out += esc(title[i]);
    }
    return out + (on ? '</mark>' : '');
  }

  /* ── Items ─────────────────────────────────────────────────────── */
  var onHome = function () { return !!document.querySelector('#about'); };
  function goSection(id) {
    return function () {
      if (onHome()) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', '#' + id); }
      else location.href = 'index.html#' + id;
    };
  }
  function click(sel) { return function () { var el = $(sel); if (el) el.click(); }; }

  function build() {
    var fr = L() === 'fr', items = [];
    var secs = [['experience', fr ? 'Expérience' : 'Experience'], ['skills', fr ? 'Compétences' : 'Skills'], ['credentials', fr ? 'Diplômes' : 'Credentials'],
      ['projects', fr ? 'Projets' : 'Projects'], ['lab', fr ? 'Labo' : 'Lab'], ['learning', fr ? 'Formation' : 'Learning'], ['contact', 'Contact'], ['about', fr ? 'À propos' : 'About']];
    secs.forEach(function (s) { items.push({ type: 'Section', title: s[1], keys: s[0], run: goSection(s[0]), sugg: s[0] !== 'about' }); });

    var acts = [
      ['terminal', S('terminal'), 'terminal shell cli', click('[data-term]')],
      ['theme', S('theme'), 'dark light mode', function () { var b = $('#themeBtn') || $('#themeBtn2'); if (b) b.click(); }],
      ['language', S('language'), 'langue language english french francais', function () { var b = $('#langBtn') || $('#langBtn2'); if (b) b.click(); }],
      ['cv', S('cv'), 'resume curriculum pdf', click('.cv-dl')],
      ['allProjects', S('allProjects'), 'portfolio work', function () { location.href = 'projects.html'; }],
      ['email', S('email'), 'contact message hire', goSection('contact')],
      ['linkedin', S('linkedin'), 'social', function () { window.open('https://www.linkedin.com/in/zaafir-exe/', '_blank', 'noopener'); }],
      ['github', S('github'), 'code repositories', function () { window.open('https://github.com/zaafirrr', '_blank', 'noopener'); }]
    ];
    acts.forEach(function (a) { items.push({ type: 'Action', title: a[1], keys: a[2], run: a[3], sugg: true }); });

    if (typeof PROJECTS !== 'undefined') PROJECTS.forEach(function (p, i) {
      items.push({ type: 'Project', title: p.title[lang === 'fr' ? 'fr' : 'en'], keys: (p.tags || []).join(' ') + ' ' + p.title.en + ' ' + (p.label ? p.label.en : '') + ' ' + CATS[p.cat].en,
        meta: fmtDate(p.date), run: function () { openProject(i); }, sugg: i < 3 });
    });
    if (typeof SKILLS !== 'undefined') SKILLS.forEach(function (g) {
      g.items.forEach(function (it) {
        var n = skillProjects(it[0]).length;
        items.push({ type: 'Skill', title: fr ? it[1] : it[0], keys: it[0] + ' ' + it[1] + ' ' + g.en, meta: n ? S('inProj')(n) : g[fr ? 'fr' : 'en'],
          boost: n ? 6 : 0,
          run: function () {
            if (n) { openSkill(it[0]); return; }
            if (!onHome()) { location.href = 'index.html#skills'; return; }
            var inp = $('#skSearch'); document.getElementById('skills').scrollIntoView({ behavior: 'smooth' });
            if (inp) { inp.value = fr ? it[1] : it[0]; inp.dispatchEvent(new Event('input', { bubbles: true })); }
          } });
      });
    });
    if (typeof CERTS !== 'undefined') CERTS.forEach(function (c) {
      items.push({ type: 'Certificate', title: c.title[fr ? 'fr' : 'en'], keys: c.title.en + ' ' + (c.issuer || ''), meta: c.issuer || '', run: goSection('credentials') });
    });
    return items;
  }

  /* ── UI ────────────────────────────────────────────────────────── */
  var root, input, list, items = [], shown = [], sel = 0, lastFocus = null, isOpen = false;

  function make() {
    root = document.createElement('div');
    root.className = 'pal'; root.hidden = true;
    root.innerHTML = '<div class="pal-box" role="dialog" aria-modal="true">' +
      '<div class="pal-in"><span class="pal-ico" aria-hidden="true">⌕</span><input class="pal-input" type="text" role="combobox" aria-expanded="true" aria-controls="palList" autocomplete="off" spellcheck="false">' +
      '<kbd>esc</kbd></div><ul class="pal-list" id="palList" role="listbox"></ul>' +
      '<div class="pal-foot"><span><kbd>↑</kbd><kbd>↓</kbd> <i data-k="nav"></i></span><span><kbd>↵</kbd> <i data-k="run"></i></span><span><kbd>esc</kbd> <i data-k="close"></i></span></div></div>';
    document.body.appendChild(root);
    input = $('.pal-input', root); list = $('.pal-list', root);
    root.addEventListener('mousedown', function (e) { if (e.target === root) close(); });
    input.addEventListener('input', function () { sel = 0; render(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Home') { e.preventDefault(); sel = 0; paintSel(); }
      else if (e.key === 'End') { e.preventDefault(); sel = shown.length - 1; paintSel(); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(sel); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
    list.addEventListener('mousemove', function (e) { var li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; paintSel(true); } });
    list.addEventListener('click', function (e) { var li = e.target.closest('li[data-i]'); if (li) choose(+li.dataset.i); });
  }

  function render() {
    var q = norm(input.value).trim(), words = q ? q.split(/\s+/) : [], res = [];
    if (!words.length) {
      res = items.filter(function (i) { return i.sugg; }).map(function (i) { return { it: i, idx: [] }; });
    } else {
      items.forEach(function (it) { var s = score(it, words); if (s) res.push({ it: it, idx: s.idx, s: s.score }); });
      res.sort(function (a, b) { return b.s - a.s; });
      res = res.slice(0, 40);
    }
    shown = res;
    if (sel >= shown.length) sel = Math.max(0, shown.length - 1);
    if (!shown.length) { list.innerHTML = '<li class="pal-none">' + esc(S('none')) + '</li>'; return; }
    var html = '', lastType = null;
    shown.forEach(function (r, i) {
      var head = words.length ? null : null;
      if (!words.length && lastType === null) html += '<li class="pal-grp" role="presentation">' + esc(S('sugg')) + '</li>';
      lastType = r.it.type;
      html += '<li role="option" id="pal' + i + '" data-i="' + i + '"' + (i === sel ? ' aria-selected="true"' : '') + '>' +
        '<span class="pal-t" data-t="' + r.it.type + '">' + ICON[r.it.type] + '</span>' +
        '<span class="pal-name">' + highlight(r.it.title, r.idx) + '</span>' +
        '<span class="pal-meta">' + esc(r.it.meta ? r.it.meta : '') + '<b>' + esc(S(r.it.type)) + '</b></span></li>';
    });
    list.innerHTML = html;
    paintSel();
  }
  function paintSel(noScroll) {
    var cur = $('[aria-selected="true"]', list); if (cur) cur.removeAttribute('aria-selected');
    var li = $('#pal' + sel, list);
    if (li) { li.setAttribute('aria-selected', 'true'); input.setAttribute('aria-activedescendant', li.id); if (!noScroll) li.scrollIntoView({ block: 'nearest' }); }
  }
  function move(d) { if (!shown.length) return; sel = (sel + d + shown.length) % shown.length; paintSel(); }
  function choose(i) {
    var r = shown[i]; if (!r) return;
    close(true);
    setTimeout(function () { r.it.run(); }, 30);
  }

  function open() {
    if (isOpen) return;
    if (!root) make();
    document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); });
    isOpen = true; lastFocus = document.activeElement;
    items = build();
    root.setAttribute('lang', L());
    $('.pal-box', root).setAttribute('aria-label', S('aria'));
    input.placeholder = S('ph'); input.value = ''; sel = 0;
    $('[data-k="nav"]', root).textContent = S('nav'); $('[data-k="run"]', root).textContent = S('run'); $('[data-k="close"]', root).textContent = S('close');
    root.hidden = false; document.body.classList.add('pal-open');
    render(); input.focus();
  }
  function close(keepFocus) {
    if (!isOpen) return;
    isOpen = false; root.hidden = true; document.body.classList.remove('pal-open');
    if (!keepFocus && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey) && !e.altKey) { e.preventDefault(); isOpen ? close() : open(); }
    else if (e.key === 'Escape' && isOpen) { e.preventDefault(); close(); }
  });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-pal]')) { e.preventDefault(); open(); } });
  document.addEventListener('langchange', function () { if (isOpen) { items = build(); input.placeholder = S('ph'); render(); } });

  window.openPalette = open;
  window.PALETTE_KEY = isMac ? '⌘K' : 'Ctrl K';
})();
