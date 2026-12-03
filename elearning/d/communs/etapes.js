/* =====================================================================
   Fichly Formations · moteur « étapes » des déclics au format White Belt
   (White Belt Lean Office et White Belt Six Sigma, 20/11/2026).
   Script commun, chargé après wb1h.js (registre DECLICS : communs ['paires', 'etapes']).

   WB1H.etapes(n, { titre, consigne, minutes, etapes: [ … ], fin(score, total) })
   Un déclic enchaîne 1 à 3 étapes ; chacune est l'une des 4 mécaniques ci-dessous, reprises des
   déclics de la White Belt Lean (un seul geste : toucher, au doigt comme au clavier, jamais de
   glisser-déposer ; correction immédiate et expliquée) :
     - ordre  : toucher les éléments dans l'ordre ; chacun prend sa place (comme l'escalier des 5S,
                wb-lean/ch4.js). { type, titre, consigne, question: 'Quelle est l’étape {n} ?',
                items: [{ t, sous?, ok?, hint? }] (dans le bon ordre, affichés mélangés), fin? }
                Erreur : indice (hint de l'élément attendu) ; à la 2e, la bonne carte est entourée.
     - tri    : une carte à la fois, toucher sa famille (comme le tri VA / NVAO / NVA, wb-lean/ch2.js).
                { type, titre, consigne, familles: [{ k, court, nom?, long?, coul }], items: [{ t, d?, c, why }], fin? }
                coul : 'bf' | 'v' | 'r' | 'j' | 'bc' | 'o' (palette de la charte, pas de violet).
                Erreur : la bonne famille est montrée tout de suite, avec l'explication.
     - choix  : une question, 2 à 4 réponses (comme les 5 Pourquoi, wb-lean/ch6.js), dessin facultatif.
                { type, titre, consigne, questions: [{ q, dessin?, options: [{ t, ok?, why }] }] }
                Erreur : l'explication s'affiche, la réponse est écartée, on réessaie.
     - carte  : une carte de contrôle ; toucher le point qui signale une cause spéciale, ou
                « Aucun signal ». { type, titre, consigne, cartes: [{ q, points: [v…], signal: [i…],
                why, koPoint?, koAucun? }] }  v : position du point, limites de contrôle à +1 et -1,
                ligne centrale à 0 ; signal : les points qui donnent le signal ([] = aucun).
   Score : réponses justes du premier coup, toutes étapes confondues → api.done({ score, total })
   au bilan (à chaque bilan, comme paires.js) ; « Rejouer » recommence tout.
   Styles : etapes.css (classes de-, sous .wb-declic). Aucune dépendance externe.
   ===================================================================== */
(function () {
  'use strict';
  if (!window.WB1H || typeof window.WB1H.registerDeclic !== 'function') return;

  var NB = ' ';
  var COUL = { bf: 1, v: 1, r: 1, j: 1, bc: 1, o: 1 };
  var ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>';

  function focusSansDefiler(e) {
    if (!e) return;
    try { e.focus({ preventScroll: true }); } catch (x) { try { e.focus(); } catch (x2) { /* rien */ } }
  }
  function visible(e, RM) {
    try { e.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); } catch (x) { /* ancien navigateur */ }
  }

  /* ------------------------------------------------------------------
     Les 4 mécaniques. Chacune : function (zone, e, ctx, fini(score, total))
     ------------------------------------------------------------------ */
  var MECA = {};

  /* --- Remettre dans l'ordre ----------------------------------------- */
  MECA.ordre = function (zone, e, ctx, fini) {
    var ui = ctx.ui, txt = ctx.txt, N = e.items.length;
    var ordre = e.items.map(function (x, i) { return i; });
    do { ui.shuffle(ordre); } while (N > 2 && ordre.every(function (k, i) { return k === i; }));
    var pos = 0, score = 0, erreurs = 0;
    function question(i) { return (e.question || 'Quelle est l’étape {n} ?').replace('{n}', i + 1); }
    zone.innerHTML =
      '<ol class="de-slots">' + e.items.map(function (x, i) {
        return '<li class="de-slot" data-slot="' + i + '"><span class="de-num" aria-hidden="true">' + (i + 1) + '</span>' +
          '<span class="de-slot-t"><span class="de-sr">' + (i + 1) + '.' + NB + '</span><span data-t>' + txt('À trouver') + '</span></span></li>';
      }).join('') + '</ol>' +
      '<p class="de-ask" data-ask></p>' +
      '<div class="de-pool" role="group" aria-label="' + ctx.esc('Les cartes à placer') + '">' + ordre.map(function (k) {
        return '<button type="button" class="de-tuile" data-k="' + k + '"><b>' + txt(e.items[k].t) + '</b>' +
          (e.items[k].sous ? '<span>' + txt(e.items[k].sous) + '</span>' : '') + '</button>';
      }).join('') + '</div>' +
      '<div class="de-fb" aria-live="polite"></div>';
    var ask = zone.querySelector('[data-ask]'), fbz = zone.querySelector('.de-fb');
    function majQuestion() {
      zone.querySelectorAll('.de-slot').forEach(function (li, i) { li.classList.toggle('is-cur', i === pos); });
      ask.innerHTML = pos < N ? txt(question(pos)) : '';
      ask.hidden = pos >= N;
    }
    function boite() { var b = document.createElement('div'); fbz.innerHTML = ''; fbz.appendChild(b); return b; }
    zone.querySelector('.de-pool').addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-k]') : null;
      if (!b || b.disabled || pos >= N) return;
      var k = +b.getAttribute('data-k'), x = e.items[pos];
      if (k === pos) {
        if (!erreurs) score++;
        erreurs = 0;
        var li = zone.querySelector('[data-slot="' + pos + '"]');
        li.classList.add('is-ok');
        li.querySelector('[data-t]').innerHTML = '<b>' + txt(x.t) + '</b>' + (x.sous ? '<span>' + txt(x.sous) + '</span>' : '');
        b.disabled = true; b.hidden = true;
        zone.querySelectorAll('.de-tuile').forEach(function (t) { t.classList.remove('is-hint', 'is-ko'); });
        pos++;
        majQuestion();
        var box = boite();
        ui.feedback(box, true, x.ok ? '<p>' + txt(x.ok) + '</p>' : '', txt((pos) + '. ' + x.t));
        if (pos >= N) {
          if (e.fin) box.insertAdjacentHTML('beforeend', '<p>' + txt(e.fin) + '</p>');
          fini(score, N, box);
        } else {
          ctx.live(txt(pos + '. ' + x.t + ' : bien placé. ' + question(pos)));
          focusSansDefiler(zone.querySelector('.de-tuile:not([hidden])'));
        }
      } else {
        erreurs++;
        b.classList.add('is-ko');
        ctx.later(function () { b.classList.remove('is-ko'); }, 900);
        var cible = zone.querySelector('[data-k="' + pos + '"]');
        if (erreurs >= 2 && cible) cible.classList.add('is-hint');
        ui.feedback(boite(), false, '<p>' + txt('« ' + e.items[k].t + ' » ne vient pas en n°' + NB + (pos + 1) + '.') + '</p>' +
          (x.hint ? '<p>' + txt(x.hint) + '</p>' : '') +
          (erreurs >= 2 ? '<p>' + txt('La bonne carte est entourée.') + '</p>' : ''), 'Pas encore');
      }
    });
    majQuestion();
  };

  /* --- Trier en familles --------------------------------------------- */
  MECA.tri = function (zone, e, ctx, fini) {
    var ui = ctx.ui, txt = ctx.txt, N = e.items.length, F = {};
    e.familles.forEach(function (f) { F[f.k] = f; });
    var i = 0, score = 0;
    zone.innerHTML =
      '<div class="de-card">' +
        '<div class="de-card-top"><span class="de-cpt" data-cpt></span><ol class="de-pips" aria-hidden="true">' +
          e.items.map(function () { return '<li></li>'; }).join('') + '</ol></div>' +
        '<p class="de-item" tabindex="-1" data-item></p><p class="de-det" data-det></p>' +
        '<div class="de-choices de-n' + e.familles.length + '" role="group" aria-label="' + ctx.esc(e.groupe || 'Choisir la famille') + '">' +
          e.familles.map(function (f) {
            return '<button type="button" class="de-choice de-c-' + (COUL[f.coul] ? f.coul : 'bf') + '" data-k="' + ctx.esc(f.k) + '">' +
              '<b>' + txt(f.court) + '</b>' + (f.nom ? '<span>' + txt(f.nom) + '</span>' : '') +
              '<i class="de-mark" aria-hidden="true"></i><span class="de-sr" data-etat></span></button>';
          }).join('') +
        '</div>' +
        '<div class="de-fb" aria-live="polite"></div>' +
      '</div>';
    var cpt = zone.querySelector('[data-cpt]'), it = zone.querySelector('[data-item]'), det = zone.querySelector('[data-det]');
    var fbz = zone.querySelector('.de-fb'), pips = zone.querySelectorAll('.de-pips li');
    var boutons = Array.prototype.slice.call(zone.querySelectorAll('.de-choice')), libre = true;
    function montrer(annonce) {
      var x = e.items[i];
      libre = true;
      cpt.textContent = (e.unite || 'Carte') + ' ' + (i + 1) + ' sur ' + N;
      it.innerHTML = txt(x.t);
      det.innerHTML = x.d ? txt(x.d) : '';
      det.hidden = !x.d;
      fbz.innerHTML = '';
      boutons.forEach(function (b) {
        b.removeAttribute('aria-disabled'); b.removeAttribute('aria-pressed');
        b.classList.remove('is-answer', 'is-wrong', 'is-dim');
        b.querySelector('.de-mark').innerHTML = '';
        b.querySelector('[data-etat]').textContent = '';
      });
      pips.forEach(function (p, j) { p.classList.toggle('is-cur', j === i); });
      if (annonce) { ctx.live(txt(cpt.textContent + ' : ' + x.t)); focusSansDefiler(it); }
    }
    function choisir(k) {
      if (!libre) return;
      libre = false;
      var x = e.items[i], ok = k === x.c, bon = F[x.c];
      if (ok) score++;
      pips[i].classList.add(ok ? 'is-ok' : 'is-ko');
      boutons.forEach(function (b) {
        var bk = b.getAttribute('data-k');
        b.setAttribute('aria-disabled', 'true');
        if (bk === k) b.setAttribute('aria-pressed', 'true');
        if (bk === x.c) {
          b.classList.add('is-answer');
          b.querySelector('.de-mark').innerHTML = ui.icon('check');
          b.querySelector('[data-etat]').textContent = ' (bonne réponse)';
        } else if (bk === k) {
          b.classList.add('is-wrong');
          b.querySelector('.de-mark').innerHTML = ICON_X;
          b.querySelector('[data-etat]').textContent = ' (votre choix)';
        } else b.classList.add('is-dim');
      });
      var nomBon = bon.long || (bon.nom ? bon.court + ' · ' + bon.nom : bon.court);
      var box = document.createElement('div');
      fbz.innerHTML = ''; fbz.appendChild(box);
      ui.feedback(box, ok, (ok ? '' : '<p><em>' + txt('Vous aviez choisi : ' + F[k].court + '.') + '</em></p>') + '<p>' + txt(x.why) + '</p>',
        txt(ok ? 'Bien vu : ' + nomBon : 'Pas tout à fait : ' + nomBon));
      var dernier = i >= N - 1;
      if (dernier) {
        if (e.fin) box.insertAdjacentHTML('beforeend', '<p>' + txt(e.fin) + '</p>');
        fini(score, N, box);
      } else {
        var suite = ui.button((e.suivant || 'Carte suivante') + ui.icon('right'), 'de-next');
        var d = document.createElement('div'); d.className = 'de-suite'; d.appendChild(suite); box.appendChild(d);
        suite.addEventListener('click', function () { i++; montrer(true); visible(zone.querySelector('.de-card'), ctx.RM); });
        focusSansDefiler(suite);
      }
      visible(box, ctx.RM);
    }
    zone.querySelector('.de-choices').addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-k]') : null;
      if (b && b.getAttribute('aria-disabled') !== 'true') choisir(b.getAttribute('data-k'));
    });
    montrer(false);
  };

  /* --- Choisir la bonne réponse --------------------------------------- */
  MECA.choix = function (zone, e, ctx, fini) {
    var ui = ctx.ui, txt = ctx.txt, Q = e.questions, N = Q.length;
    var i = 0, score = 0;
    function montrer(annonce) {
      var q = Q[i], essais = 0, fait = false;
      var opts = q.options.map(function (o, k) { return k; });
      if (q.melanger !== false) ui.shuffle(opts);
      zone.innerHTML =
        (N > 1 ? '<p class="de-cpt">Question ' + (i + 1) + ' sur ' + N + '</p>' : '') +
        (q.dessin ? '<figure class="de-dessin"' + (q.alt ? ' role="img" aria-label="' + ctx.esc(q.alt) + '"' : '') + '>' + q.dessin + '</figure>' : '') +
        '<p class="de-q" tabindex="-1">' + txt(q.q) + '</p>' +
        '<div class="de-opts" role="group" aria-label="Réponses">' + opts.map(function (k, j) {
          return '<button type="button" class="de-opt" data-o="' + k + '"><span class="de-l" aria-hidden="true">' + ui.letters[j] + '</span>' +
            '<span class="de-opt-t">' + txt(q.options[k].t) + '</span><span class="de-sr" data-etat></span></button>';
        }).join('') + '</div>' +
        '<div class="de-fb" aria-live="polite"></div>';
      var fbz = zone.querySelector('.de-fb');
      if (annonce) focusSansDefiler(zone.querySelector('.de-q'));
      zone.querySelector('.de-opts').addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('[data-o]') : null;
        if (!b || fait || b.getAttribute('aria-disabled') === 'true') return;
        var o = q.options[+b.getAttribute('data-o')], box = document.createElement('div');
        fbz.innerHTML = ''; fbz.appendChild(box);
        essais++;
        if (o.ok) {
          fait = true;
          if (essais === 1) score++;
          b.classList.add('is-ok');
          b.querySelector('[data-etat]').textContent = ' (bonne réponse)';
          zone.querySelectorAll('.de-opt').forEach(function (x) { x.setAttribute('aria-disabled', 'true'); if (x !== b && !x.classList.contains('is-ko')) x.classList.add('is-dim'); });
          ui.feedback(box, true, '<p>' + txt(o.why) + '</p>', essais === 1 ? 'Bonne réponse' + NB + '!' : 'C’est ça');
          if (i >= N - 1) {
            if (e.fin) box.insertAdjacentHTML('beforeend', '<p>' + txt(e.fin) + '</p>');
            fini(score, N, box);
          } else {
            var suite = ui.button('Question suivante' + ui.icon('right'), 'de-next');
            var d = document.createElement('div'); d.className = 'de-suite'; d.appendChild(suite); box.appendChild(d);
            suite.addEventListener('click', function () { i++; montrer(true); visible(zone, ctx.RM); });
            focusSansDefiler(suite);
          }
        } else {
          b.classList.add('is-ko');
          b.setAttribute('aria-disabled', 'true');
          b.querySelector('[data-etat]').textContent = ' (écartée)';
          ui.feedback(box, false, '<p>' + txt(o.why) + '</p><p>' + txt('Essayez une autre réponse.') + '</p>', 'Pas tout à fait');
        }
        visible(box, ctx.RM);
      });
    }
    montrer(false);
  };

  /* --- Lire une carte de contrôle -------------------------------------- */
  var HAUT = 1.7; /* l'axe va de -1,7 à +1,7 : limites de contrôle à ±1 */
  function y(v) { return ((HAUT - v) / (2 * HAUT) * 100).toFixed(2); }
  function ou(v) {
    if (v > 1) return 'au-dessus de la limite haute';
    if (v < -1) return 'sous la limite basse';
    if (v > 0.02) return 'au-dessus de la ligne centrale, sous la limite haute';
    if (v < -0.02) return 'sous la ligne centrale, au-dessus de la limite basse';
    return 'sur la ligne centrale';
  }
  MECA.carte = function (zone, e, ctx, fini) {
    var ui = ctx.ui, txt = ctx.txt, C = e.cartes, N = C.length;
    var i = 0, score = 0;
    function montrer(annonce) {
      var c = C[i], P = c.points, n = P.length, essais = 0, fait = false;
      var trace = P.map(function (v, k) { return (k * 10 + 5) + ',' + y(v); }).join(' ');
      zone.innerHTML =
        (N > 1 ? '<p class="de-cpt">Carte ' + (i + 1) + ' sur ' + N + '</p>' : '') +
        '<p class="de-q" tabindex="-1">' + txt(c.q) + '</p>' +
        '<div class="de-chart">' +
          '<p class="de-ax" aria-hidden="true">' + txt(e.legende || 'Un point par jour') + '</p>' +
          '<div class="de-plot"><div class="de-plot-in">' +
            '<span class="de-ln de-ln-lim" style="top:' + y(1) + '%"><i>Limite<br>haute</i></span>' +
            '<span class="de-ln de-ln-c" style="top:' + y(0) + '%"><i>Ligne<br>centrale</i></span>' +
            '<span class="de-ln de-ln-lim" style="top:' + y(-1) + '%"><i>Limite<br>basse</i></span>' +
            '<svg class="de-trace" viewBox="0 0 ' + (n * 10) + ' 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
              '<polyline points="' + trace + '" vector-effect="non-scaling-stroke"/></svg>' +
            '<div class="de-cols" role="group" aria-label="' + ctx.esc('Les points de la carte, jour par jour') + '" style="grid-template-columns:repeat(' + n + ',1fr)">' +
              P.map(function (v, k) {
                return '<button type="button" class="de-pt" data-p="' + k + '" aria-label="' + ctx.esc('Jour ' + (k + 1) + ' : ' + ou(v)) + '">' +
                  '<span class="de-dot" style="top:' + y(v) + '%"></span></button>';
              }).join('') +
            '</div>' +
          '</div></div>' +
        '</div>' +
        '<div class="de-aucun"><button type="button" class="btn ghost" data-aucun>' + txt(e.aucun || 'Aucun signal : on ne touche à rien') + '</button></div>' +
        '<div class="de-fb" aria-live="polite"></div>';
      var fbz = zone.querySelector('.de-fb');
      if (annonce) focusSansDefiler(zone.querySelector('.de-q'));
      function repondre(k, b) {
        if (fait) return;
        var ok = k === -1 ? !c.signal.length : c.signal.indexOf(k) >= 0;
        var box = document.createElement('div');
        fbz.innerHTML = ''; fbz.appendChild(box);
        essais++;
        if (ok) {
          fait = true;
          if (essais === 1) score++;
          c.signal.forEach(function (s) { var p = zone.querySelector('[data-p="' + s + '"]'); if (p) p.classList.add('is-sig'); });
          if (k === -1) b.classList.add('is-ok');
          zone.querySelectorAll('.de-pt, [data-aucun]').forEach(function (x) { x.setAttribute('aria-disabled', 'true'); });
          ui.feedback(box, true, '<p>' + txt(c.why) + '</p>', essais === 1 ? 'Bien vu' + NB + '!' : 'C’est ça');
          if (i >= N - 1) {
            if (e.fin) box.insertAdjacentHTML('beforeend', '<p>' + txt(e.fin) + '</p>');
            fini(score, N, box);
          } else {
            var suite = ui.button('Carte suivante' + ui.icon('right'), 'de-next');
            var d = document.createElement('div'); d.className = 'de-suite'; d.appendChild(suite); box.appendChild(d);
            suite.addEventListener('click', function () { i++; montrer(true); visible(zone, ctx.RM); });
            focusSansDefiler(suite);
          }
        } else {
          b.classList.add('is-ko');
          ctx.later(function () { b.classList.remove('is-ko'); }, 900);
          var msg = k === -1 ? (c.koAucun || 'Regardez encore : un point donne un signal.')
            : (c.signal.length ? (c.koPoint || 'Ce point-là ne donne pas de signal : il reste entre les limites, comme les autres.')
              : (c.koPoint || 'Ce point reste entre les deux limites : rien d’anormal.'));
          ui.feedback(box, false, '<p>' + txt(msg) + '</p><p>' + txt('Essayez encore.') + '</p>', 'Pas tout à fait');
        }
        visible(box, ctx.RM);
      }
      zone.querySelector('.de-cols').addEventListener('click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('[data-p]') : null;
        if (b && b.getAttribute('aria-disabled') !== 'true') repondre(+b.getAttribute('data-p'), b);
      });
      zone.querySelector('[data-aucun]').addEventListener('click', function (ev) {
        var b = ev.currentTarget;
        if (b.getAttribute('aria-disabled') !== 'true') repondre(-1, b);
      });
    }
    montrer(false);
  };

  /* ------------------------------------------------------------------
     L'enchaînement des étapes, le bilan
     ------------------------------------------------------------------ */
  window.WB1H.etapes = function (n, cfg) {
    var minuteries = [];
    window.WB1H.registerDeclic(n, {
      titre: cfg.titre,
      consigne: cfg.consigne,
      minutes: cfg.minutes,
      mount: function (container, api) {
        var ui = api.ui, txt = ui.txt, esc = ui.esc, E = cfg.etapes, NE = E.length;
        var idx = 0, scores = [];
        container.classList.add('de');
        container.innerHTML =
          (api.resultat && api.resultat.done && typeof api.resultat.score === 'number' && api.resultat.total
            ? '<p class="de-deja">' + txt('Déjà fait : ' + api.resultat.score + '/' + api.resultat.total + '. Rejouez pour vous entraîner.') + '</p>' : '') +
          (NE > 1 ? '<ol class="de-plan">' + E.map(function (x, k) {
            return '<li data-plan="' + k + '"><span class="de-plan-n" aria-hidden="true">' + (k + 1) + '</span><span>' + txt(x.titre) + '</span></li>';
          }).join('') + '</ol>' : '') +
          '<div class="de-stage"></div>' +
          '<p class="de-sr" aria-live="polite" data-live></p>';
        var stage = container.querySelector('.de-stage'), live = container.querySelector('[data-live]');
        var ctx = {
          ui: ui, txt: txt, esc: esc, RM: !!api.reduceMotion,
          live: function (h) { live.innerHTML = h; },
          later: function (f, ms) { minuteries.push(setTimeout(f, ms)); }
        };
        function ramener() {
          var off = typeof ui.headerOffset === 'function' ? ui.headerOffset() : 0;
          if (container.getBoundingClientRect().top < off + 4 && typeof ui.scrollTo === 'function') ui.scrollTo(container);
        }
        function plan() {
          container.querySelectorAll('[data-plan]').forEach(function (li, k) {
            li.className = k < idx ? 'is-fait' : k === idx ? 'is-cur' : '';
            if (k === idx) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
          });
        }
        function etape(annonce) {
          var x = E[idx];
          plan();
          stage.innerHTML =
            '<div class="de-head">' + (NE > 1 ? '<p class="de-k">Étape ' + (idx + 1) + ' sur ' + NE + '</p>' : '') +
              '<h3 class="de-h" tabindex="-1">' + txt(x.titre) + '</h3>' +
              (x.consigne ? '<p class="de-cons">' + txt(x.consigne) + '</p>' : '') + '</div>' +
            '<div class="de-body de-' + x.type + '"></div>';
          var body = stage.querySelector('.de-body');
          MECA[x.type](body, x, ctx, function (s, t, box) {
            scores[idx] = { s: s, t: t };
            var der = idx >= NE - 1;
            var suite = ui.button((der ? 'Voir le bilan' : 'Étape suivante') + ui.icon('right'), 'de-next');
            var d = document.createElement('div'); d.className = 'de-suite'; d.appendChild(suite);
            (box || body).appendChild(d);
            suite.addEventListener('click', function () {
              if (der) bilan(); else { idx++; etape(true); }
            });
            ctx.live(txt('Étape terminée : ' + s + ' sur ' + t + ' du premier coup.'));
            focusSansDefiler(suite);
            visible(d, ctx.RM);
          });
          if (annonce) { ramener(); focusSansDefiler(stage.querySelector('.de-h')); }
        }
        function bilan() {
          var s = 0, t = 0;
          scores.forEach(function (r) { s += r.s; t += r.t; });
          idx = NE;
          plan();
          api.done({ score: s, total: t });
          stage.innerHTML = '<div class="de-bilan" tabindex="-1">' +
            '<p class="de-k">Bilan</p>' +
            '<p class="de-score' + (s === t ? ' is-top' : '') + '"><b>' + s + '/' + t + '</b> ' +
              txt(s === t ? 'du premier coup : sans faute !' : (s > 1 ? 'réponses justes' : 'réponse juste') + ' du premier coup') + '</p>' +
            (NE > 1 ? '<ul class="de-recap">' + E.map(function (x, k) {
              return '<li><span>' + txt(x.titre) + '</span><b>' + scores[k].s + '/' + scores[k].t + '</b></li>';
            }).join('') + '</ul>' : '') +
            (cfg.fin ? '<p class="de-fin">' + txt(cfg.fin(s, t)) + '</p>' : '') +
            '<button type="button" class="btn ghost" data-rejouer>' + ui.icon('redo') + 'Rejouer</button></div>';
          stage.querySelector('[data-rejouer]').addEventListener('click', function () { idx = 0; scores = []; etape(true); });
          var b = stage.querySelector('.de-bilan');
          ctx.live(txt('Bilan : ' + s + ' sur ' + t + ' du premier coup.'));
          ramener();
          focusSansDefiler(b);
        }
        etape(false);
      },
      unmount: function () { minuteries.forEach(clearTimeout); minuteries = []; }
    });
  };
})();
