/* =====================================================================
   Fichly Formations · accueil des « déclics » de la White Belt (exercices interactifs)
   Script classique (pas un module) : les déclics (chN.js, paires.js) attendent window.WB1H.
   Contrat repris de la White Belt Lean en 1 h (README « Contrat des modules ») :
     WB1H.registerDeclic(n, { titre, consigne, minutes, mount(container, api), unmount(container) })
     api = { n, chapitre, reduceMotion, ui, resultat, done({ score, total }) }
   Les fonctions d'interface (ui) sont recopiées à l'identique d'assets/app.js de la White Belt.
   Le lecteur de la plateforme (pages/lecteur.js) appelle WB1H.monter(n, zone, { chapitre, onDone }).
   ===================================================================== */
(function () {
  'use strict';
  if (window.WB1H && window.WB1H.monter) return;
  var NB = '\u00a0';
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* Hauteur de l'en-tête de la plateforme quand il reste visible en haut */
  function headerOffset() {
    var top = document.querySelector('body > .nav');
    if (!top) return 0;
    var pos = getComputedStyle(top).position;
    return pos === 'sticky' || pos === 'fixed' ? top.getBoundingClientRect().height : 0;
  }
  var ICON = {
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    redo: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    ext: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    video: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>',
    declic: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5l1.8 1.8L9 5M4 13.5l1.8 1.8L9 12"/><path d="M12 7h8M12 14h8M5 20h15"/></svg>',
    medal: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 21l5-2.5 5 2.5-1.5-7"/><path d="m9.6 9 1.7 1.7L14.6 7.4" stroke-linecap="round"/></svg>',
    attestation: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="13.5" rx="2"/><path d="M6.5 8.5h11M6.5 12h6"/><circle cx="16.5" cy="15" r="2.6"/><path d="m15.2 17.2-.9 3.8 2.2-1.1 2.2 1.1-.9-3.8"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M4.5 3A1.5 1.5 0 0 0 3 4.5v15A1.5 1.5 0 0 0 4.5 21h15a1.5 1.5 0 0 0 1.5-1.5v-15A1.5 1.5 0 0 0 19.5 3zm2.7 3.3a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zM5.8 10.4h2.8V18H5.8zm4.6 0h2.7v1.1c.4-.7 1.3-1.3 2.6-1.3 2.8 0 3.3 1.8 3.3 4.2V18h-2.8v-3.2c0-.8 0-1.8-1.1-1.8s-1.3.9-1.3 1.8V18h-2.8z"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></svg>',
    grid: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
    cards: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7.5" y="3" width="12.5" height="15.5" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/><path d="M11 8h5.5M11 11.5h5.5M11 15h3"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>'
  };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function nbsp(s) {
    return String(s == null ? '' : s).replace(/ +([;:!?»%])/g, NB + '$1').replace(/« +/g, '«' + NB)
      .replace(/(\d) (?=[A-Za-zÀ-ÖØ-öø-ÿœŒ])/g, '$1' + NB);
  }
  function txt(s) { return esc(nbsp(s)); }
  function each(sel, fn, ctx) { Array.prototype.forEach.call((ctx || document).querySelectorAll(sel), fn); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function button(label, cls) {
    var b = el('button', 'btn' + (cls ? ' ' + cls : ''), label);
    b.type = 'button';
    return b;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function plural(n, one, many) { return n > 1 ? many : one; }
  function icon(name) { return ICON[name] || ''; }
  function jumpTo(y) {
    var h = document.documentElement, prev = h.style.scrollBehavior;
    h.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    h.style.scrollBehavior = prev;
  }
  function focusable(e) {
    return /^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(e.tagName) && !e.disabled && (e.tagName !== 'A' || e.hasAttribute('href'));
  }
  function focusEl(e) {
    if (!e) return;
    if (!e.hasAttribute('tabindex') && !focusable(e)) e.setAttribute('tabindex', '-1');
    try { e.focus({ preventScroll: true }); } catch (x) { try { e.focus(); } catch (x2) { /* rien */ } }
  }
  function scrollToEl(e, o) {
    if (!e) return;
    // Déjà entièrement visible : la page reste où elle est (choix Fichly du 20/11)
    var r = e.getBoundingClientRect();
    if (r.top >= headerOffset() && r.bottom <= window.innerHeight) return;
    var y = e.getBoundingClientRect().top + window.pageYOffset - headerOffset() - 8;
    if (RM || (o && o.instant)) jumpTo(y); else window.scrollTo({ top: y, behavior: 'smooth' });
  }
  function feedback(box, ok, html, titre) {
    box.className = 'q-feedback ' + (ok ? 'ok' : 'ko');
    box.innerHTML = '<strong>' + (titre || (ok ? 'Bonne réponse' + NB + '!' : 'Pas tout à fait')) + '</strong>' + (html || '');
    return box;
  }
  var UI = { el: el, esc: esc, txt: txt, nbsp: nbsp, NB: NB, each: each, button: button, shuffle: shuffle, plural: plural,
    feedback: feedback, icon: icon, icons: ICON, focus: focusEl, scrollTo: scrollToEl, jumpTo: jumpTo,
    headerOffset: headerOffset, letters: LETTERS };
  var defs = {};
  window.WB1H = {
    ui: UI,
    registerDeclic: function (n, def) { if (def && typeof def.mount === 'function') defs[Number(n)] = def; },
    declic: function (n) { return defs[Number(n)] || null; },
    /* Monte le déclic n dans zone. o : { chapitre: { n, titre, couleur }, onDone(result) }. Renvoie une fonction de démontage. */
    monter: function (n, zone, o) {
      var def = defs[Number(n)];
      if (!def) return null;
      var vivant = true;
      var api = { n: Number(n), chapitre: o.chapitre, reduceMotion: RM, ui: UI,
        resultat: { done: false, score: null, total: null, date: null },
        done: function (r) { if (vivant && o.onDone) o.onDone(r || {}); } };
      def.mount(zone, api);
      return function () { vivant = false; if (typeof def.unmount === 'function') { try { def.unmount(zone); } catch (e) { /* rien */ } } };
    }
  };
})();
