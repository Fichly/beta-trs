/* =====================================================================
   Fichly Formations · moteur « scène » des déclics (pilote du 22/11/2026)
   Ce qui fait les déclics de la White Belt Lean, en moteur réutilisable : un dessin qui change à chaque réponse,
   un ou deux compteurs qui bougent, une seule idée, peu de gestes, et une image complète à la fin.
   Script commun, chargé après wb1h.js (registre DECLICS : communs [..., 'scene']).

   WB1H.scene(n, {
     titre, consigne, minutes,
     compteurs: [{ k, label, unite?, sous?, ton?: 'bf'|'v'|'r'|'j', format?(v) }],   // valeurs lues dans l'état
     etat(): { … },                       // état de départ (valeurs des compteurs et de la scène)
     dessin(etat, { courant, fini, ui }): html,   // la scène, redessinée après chaque bonne réponse
     alt?(etat): texte,                   // ce que montre la scène, pour les lecteurs d'écran
     etapes: [{ id, k?, q, aide?, options: [{ t, ok?, why }], effet?(etat) }],
     fin(etat, score, total): { titre, html?, reflexe? }
   })
   Un geste : toucher une réponse (au doigt comme au clavier). Bonne réponse : explication, effet sur la scène et les
   compteurs, puis « Continuer ». Mauvaise : explication, la réponse est écartée, on réessaie.
   Les réponses s'affichent dans un ordre tiré au hasard à chaque étape (lettres A, B, C… dans l'ordre affiché).
   Score : bonnes réponses du premier coup → api.done({ score, total }) au résultat ; « Rejouer » recommence.
   Styles : scene.css (classes sc-, sous .wb-declic). Aucune dépendance externe.
   ===================================================================== */
(function () {
  'use strict';
  if (!window.WB1H || typeof window.WB1H.registerDeclic !== 'function') return;

  function focusSansDefiler(e) {
    if (!e) return;
    try { e.focus({ preventScroll: true }); } catch (x) { try { e.focus(); } catch (x2) { /* rien */ } }
  }
  function valeur(c, v) {
    if (typeof c.format === 'function') return c.format(v);
    if (typeof v !== 'number') return v == null ? '' : String(v);   // compteur en texte
    var s = (Math.round(v * 10) / 10).toString().replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return c.unite ? s + ' ' + c.unite : s;
  }

  window.WB1H.scene = function (n, cfg) {
    var minuteries = [], images = [];
    window.WB1H.registerDeclic(n, {
      titre: cfg.titre,
      consigne: cfg.consigne,
      minutes: cfg.minutes,
      mount: function (container, api) {
        var ui = api.ui, txt = ui.txt, RM = !!api.reduceMotion;
        var E = cfg.etapes, N = E.length, etat, idx, premier, score, affiche = {};
        container.classList.add('sc');
        container.innerHTML =
          (api.resultat && api.resultat.done && typeof api.resultat.score === 'number' && api.resultat.total
            ? '<p class="sc-deja">' + txt('Déjà fait : ' + api.resultat.score + '/' + api.resultat.total + '. Rejouez pour vous entraîner.') + '</p>' : '') +
          '<div class="sc-cpts" role="group" aria-label="Compteurs"></div>' +
          '<div class="sc-scene"></div>' +
          '<div class="sc-carte"></div>' +
          '<p class="sc-sr" aria-live="polite" data-live></p>';
        var cpts = container.querySelector('.sc-cpts'), scene = container.querySelector('.sc-scene'),
          carte = container.querySelector('.sc-carte'), live = container.querySelector('[data-live]');

        function compteurs() {
          cpts.innerHTML = cfg.compteurs.map(function (c) {
            return '<div class="sc-cpt sc-' + (c.ton || 'bf') + '"><span class="sc-cpt-l">' + txt(c.label) + '</span>' +
              '<b data-k="' + c.k + '">' + txt(valeur(c, affiche[c.k])) + '</b>' + (c.sous ? '<span class="sc-cpt-s">' + txt(c.sous) + '</span>' : '') + '</div>';
          }).join('');
        }
        /* Les compteurs vont de leur valeur affichée à la nouvelle, en 0,7 s (aussitôt si mouvements réduits) */
        function animer() {
          cfg.compteurs.forEach(function (c) {
            var de = affiche[c.k], a = etat[c.k];
            if (de === a) return;
            var b = cpts.querySelector('[data-k="' + c.k + '"]');
            var cadre = b && b.parentNode;
            if (cadre) { cadre.classList.remove('sc-bouge'); void cadre.offsetWidth; cadre.classList.add('sc-bouge'); }
            if (RM || typeof a !== 'number' || typeof de !== 'number') { affiche[c.k] = a; if (b) b.innerHTML = txt(valeur(c, a)); return; }
            var t0 = null, D = 700;
            var pas = function (t) {
              if (t0 === null) t0 = t;
              var p = Math.min(1, (t - t0) / D), v = de + (a - de) * (1 - Math.pow(1 - p, 3));
              if (b) b.innerHTML = txt(valeur(c, p < 1 ? Math.round(v) : a));
              if (p < 1) images.push(requestAnimationFrame(pas)); else affiche[c.k] = a;
            };
            images.push(requestAnimationFrame(pas));
          });
        }
        function dessiner() {
          var defile = scene.querySelector('.sc-defile'), x = defile ? defile.scrollLeft : 0;
          scene.innerHTML = cfg.dessin(etat, { ui: ui, courant: idx < N ? E[idx].id : null, fini: idx >= N });
          /* Sur téléphone, le schéma garde une taille lisible et se fait glisser (voir scene.css) */
          var svg = scene.querySelector('svg');
          if (svg) {
            var d = document.createElement('div');
            d.className = 'sc-defile';
            svg.parentNode.insertBefore(d, svg);
            d.appendChild(svg);
            d.insertAdjacentHTML('afterend', '<p class="sc-glisser" aria-hidden="true">Faites glisser le schéma ↔</p>');
            d.scrollLeft = x;
          }
          var alt = typeof cfg.alt === 'function' ? cfg.alt(etat) : '';
          scene.setAttribute('role', 'img');
          scene.setAttribute('aria-label', alt || cfg.titre);
        }
        /* Les réponses sont mélangées à chaque partie : la bonne n'est jamais toujours au même endroit */
        function ordre(n) {
          var o = [], i, j, t;
          for (i = 0; i < n; i++) o.push(i);
          for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = o[i]; o[i] = o[j]; o[j] = t; }
          return o;
        }
        function etape(annonce) {
          var x = E[idx], rang = ordre(x.options.length);
          premier = true;
          dessiner();
          carte.innerHTML =
            '<p class="sc-k">' + txt(x.k || ('Étape ' + (idx + 1) + ' sur ' + N)) + '</p>' +
            '<h3 class="sc-q" tabindex="-1">' + txt(x.q) + '</h3>' +
            (x.aide ? '<p class="sc-aide">' + txt(x.aide) + '</p>' : '') +
            '<div class="sc-options">' + rang.map(function (i, k) {
              return '<button type="button" class="sc-opt" data-i="' + i + '"><span class="sc-l" aria-hidden="true">' + ui.letters[k] + '</span><span>' + txt(x.options[i].t) + '</span></button>';
            }).join('') + '</div>' +
            '<div class="sc-fb"></div><div class="sc-suite"></div>';
          carte.querySelector('.sc-options').addEventListener('click', function (ev) {
            var b = ev.target.closest ? ev.target.closest('.sc-opt') : null;
            if (b) repondre(+b.getAttribute('data-i'), b);
          });
          if (annonce) focusSansDefiler(carte.querySelector('.sc-q'));
        }
        function repondre(i, b) {
          if (b.getAttribute('aria-disabled') === 'true') return;
          var x = E[idx], o = x.options[i], zoneFb = carte.querySelector('.sc-fb'), fb = document.createElement('div');
          zoneFb.innerHTML = '';
          zoneFb.appendChild(fb);   // ui.feedback remplace la classe de la boîte : on lui en donne une neuve à chaque réponse
          if (!o.ok) {
            premier = false;
            b.classList.add('is-ko');
            b.setAttribute('aria-disabled', 'true');
            ui.feedback(fb, false, '<p>' + txt(o.why) + '</p>');
            live.innerHTML = txt('Pas tout à fait. ' + o.why);
            return;
          }
          if (premier) score++;
          b.classList.add('is-ok');
          carte.querySelectorAll('.sc-opt').forEach(function (z) { z.setAttribute('aria-disabled', 'true'); z.tabIndex = -1; });
          ui.feedback(fb, true, '<p>' + txt(o.why) + '</p>');
          if (typeof x.effet === 'function') x.effet(etat);
          dessiner();
          animer();
          var der = idx === N - 1;
          var s = ui.button((der ? 'Voir le résultat' : 'Continuer') + ui.icon('right'), 'small sc-continuer');
          carte.querySelector('.sc-suite').appendChild(s);
          s.addEventListener('click', function () { idx++; if (idx < N) etape(true); else resultat(); });
          live.innerHTML = txt('Bonne réponse. ' + o.why);
          focusSansDefiler(s);
          try { s.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); } catch (e) { /* ancien navigateur */ }
        }
        function resultat() {
          idx = N;
          dessiner();
          api.done({ score: score, total: N });
          var f = cfg.fin(etat, score, N) || {};
          carte.innerHTML = '<p class="sc-k">Résultat</p><h3 class="sc-q" tabindex="-1">' + txt(f.titre || '') + '</h3>' + (f.html || '') +
            (f.reflexe ? '<p class="sc-reflexe">' + txt(f.reflexe) + '</p>' : '') +
            '<p class="sc-score' + (score === N ? ' is-top' : '') + '"><b>' + score + '/' + N + '</b> ' + txt('du premier coup') + '</p><div class="sc-suite"></div>';
          var r = ui.button(ui.icon('redo') + 'Rejouer', 'ghost small');
          carte.querySelector('.sc-suite').appendChild(r);
          r.addEventListener('click', function () { demarrer(true); });
          focusSansDefiler(carte.querySelector('.sc-q'));
        }
        function demarrer(annonce) {
          etat = cfg.etat();
          idx = 0; score = 0;
          cfg.compteurs.forEach(function (c) { affiche[c.k] = etat[c.k]; });
          compteurs();
          etape(annonce);
        }
        demarrer(false);
      },
      unmount: function () {
        minuteries.forEach(clearTimeout); minuteries = [];
        images.forEach(function (i) { try { cancelAnimationFrame(i); } catch (e) { /* rien */ } }); images = [];
      }
    });
  };
})();
