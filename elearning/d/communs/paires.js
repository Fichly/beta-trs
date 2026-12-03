/* =====================================================================
   Fichly · White Belt Lean en 1 h — moteur « Les paires » (déclics des chapitres 3 et 5)
   Choisi par Hugo le 29/10/2026 (maquettes/declics-ch3-ch5.html, proposition 3 et C).
   WB1H.paires(n, { titre, consigne, minutes, gauche, droite, manches, fin(score, total) })
     manches : [[{ a, b, ex, dessin? }, …], …]   a : la carte de gauche, b : sa paire à droite,
               ex : l’explication montrée quand la paire est trouvée, dessin : SVG facultatif.
   Déroulé : dans chaque manche, toucher une carte de gauche puis sa paire à droite (ou l’inverse).
   Bonne paire : les deux cartes passent au vert, l’explication s’affiche. Mauvaise : la carte de
   droite passe au rouge un instant, la carte de gauche reste choisie. Score : paires trouvées du
   premier coup sur le total → api.done({ score, total }) au bilan ; « Rejouer » mélange à nouveau.
   Un seul geste (toucher), au clavier comme au doigt : toutes les cartes sont des boutons.
   Styles : declics/paires.css (classes dp-, sous .wb-declic).
   ===================================================================== */
(function () {
  'use strict';
  if (!window.WB1H || typeof window.WB1H.registerDeclic !== 'function') return;

  window.WB1H.paires = function (n, cfg) {
    var minuterie = null;
    window.WB1H.registerDeclic(n, {
      titre: cfg.titre,
      consigne: cfg.consigne,
      minutes: cfg.minutes,
      mount: function (container, api) {
        var ui = api.ui, txt = ui.txt, esc = ui.esc;
        var m = 0, total = 0, score = 0, choixG = null, choixD = null, ratees = {}, trouvees = {};
        cfg.manches.forEach(function (l) { total += l.length; });
        container.classList.add('dp');

        function manche() {
          var paires = cfg.manches[m], ordreD = ui.shuffle(paires.map(function (p, i) { return i; }));
          var ordreG = ui.shuffle(paires.map(function (p, i) { return i; }));
          choixG = choixD = null; ratees = {}; trouvees = {};
          container.innerHTML =
            (cfg.manches.length > 1 ? '<p class="dp-k">Manche ' + (m + 1) + ' sur ' + cfg.manches.length + '</p>' : '') +
            '<p class="dp-aide">' + txt(cfg.aide || 'Touchez une carte à gauche, puis sa paire à droite.') + '</p>' +
            '<div class="dp-cols">' +
              '<div class="dp-col"><p class="dp-h">' + txt(cfg.gauche) + '</p>' +
                ordreG.map(function (i) { return '<button type="button" class="dp-carte" data-g="' + i + '" aria-pressed="false">' + txt(paires[i].a) + '</button>'; }).join('') + '</div>' +
              '<div class="dp-col"><p class="dp-h">' + txt(cfg.droite) + '</p>' +
                ordreD.map(function (i) { return '<button type="button" class="dp-carte dp-d" data-d="' + i + '" aria-pressed="false">' + txt(paires[i].b) + '</button>'; }).join('') + '</div>' +
            '</div>' +
            '<div class="dp-fb" aria-live="polite"></div>';
          container.querySelectorAll('.dp-carte').forEach(function (b) { b.addEventListener('click', toucher); });
        }

        function marquer() {
          container.querySelectorAll('[data-g]').forEach(function (b) {
            var on = choixG === +b.getAttribute('data-g');
            b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          container.querySelectorAll('[data-d]').forEach(function (b) {
            var on = choixD === +b.getAttribute('data-d');
            b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        }

        function toucher(e) {
          var b = e.currentTarget;
          if (b.disabled) return;
          if (b.hasAttribute('data-g')) choixG = choixG === +b.getAttribute('data-g') ? null : +b.getAttribute('data-g');
          else choixD = choixD === +b.getAttribute('data-d') ? null : +b.getAttribute('data-d');
          marquer();
          if (choixG !== null && choixD !== null) verifier();
        }

        function verifier() {
          var paires = cfg.manches[m], p = paires[choixG], zone = container.querySelector('.dp-fb'), fb = document.createElement('div');
          zone.innerHTML = ''; zone.appendChild(fb);   // ui.feedback remplace la classe de la boîte : une boîte neuve à chaque réponse
          var bg = container.querySelector('[data-g="' + choixG + '"]'), bd = container.querySelector('[data-d="' + choixD + '"]');
          clearTimeout(minuterie);
          if (choixG === choixD) {
            trouvees[choixG] = true;
            if (!ratees[choixG]) score++;
            [bg, bd].forEach(function (x) { x.classList.remove('is-sel'); x.classList.add('is-ok'); x.disabled = true; x.setAttribute('aria-pressed', 'false'); });
            ui.feedback(fb, true, (p.dessin ? '<span class="dp-dessin" aria-hidden="true">' + p.dessin + '</span>' : '') +
              '<p>' + txt(p.ex) + '</p>', esc(p.a) + ' → ' + esc(p.b));
            choixG = choixD = null;
            if (Object.keys(trouvees).length === paires.length) {
              fb.insertAdjacentHTML('beforeend', '<div class="dp-suite"><button type="button" class="btn" data-dp="suite">' +
                (m + 1 < cfg.manches.length ? 'Manche suivante' : 'Voir le bilan') + ui.icon('right') + '</button></div>');
              fb.querySelector('[data-dp="suite"]').addEventListener('click', function () {
                m++;
                if (m < cfg.manches.length) { manche(); ui.focus(container.querySelector('.dp-carte')); } else bilan();
              });
            }
          } else {
            ratees[choixG] = true;
            bd.classList.add('is-ko');
            ui.feedback(fb, false, '<p>' + txt('« ' + paires[choixD].b + ' » ne va pas avec « ' + p.a + ' ». Essayez une autre carte à droite.') + '</p>', 'Pas cette paire');
            var d = choixD;
            choixD = null;
            marquer();
            minuterie = setTimeout(function () { var x = container.querySelector('[data-d="' + d + '"]'); if (x) x.classList.remove('is-ko'); }, 900);
          }
        }

        function bilan() {
          api.done({ score: score, total: total });
          container.innerHTML = '<div class="dp-bilan"><p class="dp-score"><b>' + score + '/' + total + '</b> ' +
            txt(score === total ? 'du premier coup : sans faute !' : 'paires trouvées du premier coup') + '</p>' +
            '<p>' + txt(cfg.fin ? cfg.fin(score, total) : '') + '</p>' +
            '<button type="button" class="btn ghost" data-dp="rejouer">' + ui.icon('redo') + 'Rejouer</button></div>';
          container.querySelector('[data-dp="rejouer"]').addEventListener('click', function () { m = 0; score = 0; manche(); ui.focus(container.querySelector('.dp-carte')); });
          ui.focus(container.querySelector('.dp-score'));
        }

        manche();
        if (api.resultat && api.resultat.done && typeof api.resultat.score === 'number' && api.resultat.total) {
          container.insertAdjacentHTML('afterbegin', '<p class="dp-deja">' + txt('Déjà fait : ' + api.resultat.score + '/' + api.resultat.total + '. Rejouez pour vous entraîner.') + '</p>');
        }
      },
      unmount: function () { clearTimeout(minuterie); }
    });
  };
})();
