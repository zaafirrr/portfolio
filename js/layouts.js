/* =====================================================================
   layouts.js — small behaviours for the section layouts
   Lab side tabs: keep the stage's path label in step with the chosen
   tool, and let the arrow keys move between tools.
   ===================================================================== */
(function () {
  'use strict';
  var rail = document.querySelector('.lab-rail');
  if (!rail) return;
  var tabs = Array.prototype.slice.call(rail.querySelectorAll('.lab-tab'));
  var path = document.getElementById('labPath');
  var NAMES = { phish: 'spot-the-phish', dns: 'dns-email-checker', ca: 'conditional-access', triage: 'ticket-triage' };
  function sync() {
    var on = rail.querySelector('.lab-tab.active');
    if (on && path) path.textContent = '~/lab/' + (NAMES[on.dataset.tab] || on.dataset.tab);
    tabs.forEach(function (t) { t.tabIndex = t.classList.contains('active') ? 0 : -1; });
  }
  rail.addEventListener('click', function () { setTimeout(sync, 0); });
  rail.addEventListener('keydown', function (e) {
    var dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    var i = tabs.indexOf(document.activeElement); if (i < 0) i = tabs.findIndex(function (t) { return t.classList.contains('active'); });
    var next = tabs[(i + dir + tabs.length) % tabs.length];
    next.focus(); next.click();
  });
  sync();
})();
