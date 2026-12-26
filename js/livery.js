/* Colour picker: lets a visitor choose the page colour. The choice is saved on this device only.
   "Random" clears it, so each visit gets a new colour again. */
(function () {
  var L = [['cobalt', '#2335ff', 'Cobalt', 'Cobalt'], ['papaya', '#e86a00', 'Papaya', 'Papaye'], ['green', '#0b9b62', 'Green', 'Vert'],
           ['violet', '#6a45ff', 'Violet', 'Violet'], ['ruby', '#d1202f', 'Ruby', 'Rubis']];
  var root = document.documentElement, open = null;
  function fr() { return root.lang === 'fr'; }
  function cur() { return root.getAttribute('data-livery') || 'cobalt'; }
  function picked() { try { return localStorage.getItem('liveryPick'); } catch (e) { return null; } }
  function apply(v) {
    root.setAttribute('data-livery', v);
    try { sessionStorage.setItem('livery', v); localStorage.setItem('livery', v); } catch (e) {}
  }
  function build(host, before) {
    var wrap = document.createElement('div'); wrap.className = 'colpick';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'icon-btn col-btn'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-haspopup', 'true');
    b.innerHTML = '<span class="col-dot" aria-hidden="true"></span>';
    var pop = document.createElement('div'); pop.className = 'col-pop'; pop.hidden = true; pop.setAttribute('role', 'group');
    wrap.appendChild(b); wrap.appendChild(pop);
    host.insertBefore(wrap, before || null);
    function label() { b.setAttribute('aria-label', fr() ? 'Choisir la couleur' : 'Choose colour'); pop.setAttribute('aria-label', fr() ? 'Couleur de la page' : 'Page colour'); }
    function render() {
      label();
      var p = picked(), html = '';
      L.forEach(function (c) { html += '<button type="button" class="col-sw' + (cur() === c[0] ? ' on' : '') + '" data-v="' + c[0] + '" style="--sw:' + c[1] + '" aria-label="' + (fr() ? c[3] : c[2]) + '" aria-pressed="' + (cur() === c[0]) + '"></button>'; });
      html += '<button type="button" class="col-rnd' + (p ? '' : ' on') + '" data-v="random" aria-pressed="' + (!p) + '">' + (fr() ? 'Aléatoire' : 'Random') + '</button>';
      pop.innerHTML = html;
    }
    function close() { pop.hidden = true; b.setAttribute('aria-expanded', 'false'); if (open === close) open = null; }
    function toggle() { if (pop.hidden) { if (open) open(); render(); pop.hidden = false; b.setAttribute('aria-expanded', 'true'); open = close; } else close(); }
    b.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
    pop.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return; var v = t.getAttribute('data-v');
      if (v === 'random') { try { localStorage.removeItem('liveryPick'); } catch (x) {} var o; do { o = L[Math.floor(Math.random() * L.length)][0]; } while (o === cur()); apply(o); }
      else { try { localStorage.setItem('liveryPick', v); } catch (x) {} apply(v); }
      render();
    });
    label();
  }
  document.addEventListener('click', function (e) { if (open && !e.target.closest('.colpick')) open(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) open(); });
  function init() {
    var c = document.querySelector('.topbar .controls'); if (c) build(c, c.querySelector('#langBtn'));
    var d = document.querySelector('.drawer-toggles'); if (d) build(d, d.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
