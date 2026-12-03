/* =====================================================================
   Fichly · Le TRS — déclic du module 5 « Des données fiables, pour agir » (format « scène », 22/11/2026)
   « Le 95 % de la presse P2 » (moteur : communs/scene.js)
   La P2 affiche 95 %. Son Pareto des pertes, tel que le montrent les chiffres, est presque vide : 20 minutes de
   pannes. À chaque piège démasqué, le TRS retombe et des barres sortent de l'ombre ; la feuille d'arrêts donne une
   cause à la vitesse perdue ; le Pareto, rangé de la plus grande perte à la plus petite, montre où agir en premier.
   Les compteurs : le TRS de la P2 (95 %, 57 %, 45 %) et les pertes dont on connaît la cause (de 20 à 264 min).
   Sources (module 5) : la P2 à 95 %, Thomas méfiant ; les pièges : temps de cycle gonflé (10 s au lieu de 6),
   arrêts « exclus » (changements de série, attentes de matière), micro-arrêts jamais notés, le TRS pour juger les
   personnes ; les règles (temps de cycle écrit, tous les arrêts comptés, mêmes définitions) ; la promesse ; la feuille
   d'arrêts (l'heure, la durée, la cause) ; le Pareto ; « une perte cachée ne se réduit jamais ».
   Inventés, et cohérents : le poste de la P2 (requis 480 min ; changements de série 80, attente de matière 20,
   pannes et réglages 20, micro-arrêts 30 (360 de 5 s), ralentissements 100, pièces mauvaises 14 (140 × 6 s) :
   264 min de pertes, 216 min utiles = 2 160 pièces bonnes × 6 s). TRS affiché : 2 160 × 10 s = 360 min ÷ 380
   ≈ 95 % ; avec 6 s : 216 ÷ 380 ≈ 57 % ; avec tous les arrêts : 216 ÷ 480 = 45 % ; sans l'attente : 216 ÷ 460
   ≈ 47 %. Les 20 minutes visibles au départ = 380 − 360. 5 gestes.
   ===================================================================== */
(function () {
  'use strict';
  if (!window.WB1H || typeof window.WB1H.scene !== 'function') return;

  var INK = '#231f20', GRIS = '#b9b4b5', ROUGE = '#ea7773', ORANGE = '#f2a35e', JAUNE = '#f3cb46', INDIGO = '#3c4399';
  var PERTES = {
    ralent: { l: ['Ralentissements', ''], min: 100, coul: ORANGE },
    serie: { l: ['Changements', 'de série'], min: 80, coul: ROUGE },
    vitesse: { l: ['Vitesse :', 'cause ?'], min: 130, coul: '#ecebeb', inconnue: true },
    micro: { l: ['Micro-arrêts', ''], min: 30, coul: ORANGE },
    attente: { l: ['Attente', 'de matière'], min: 20, coul: ROUGE },
    pannes: { l: ['Pannes', 'et réglages'], min: 20, coul: ROUGE },
    mauvaises: { l: ['Pièces', 'mauvaises'], min: 14, coul: JAUNE }
  };
  var BASE = 236, K = 1.25;   // 1 minute = 1,25 px
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + ' font-size="' + (o.f || 12.5) + '"' +
      (o.b ? ' font-weight="' + o.b + '"' : '') + (o.i ? ' font-style="italic"' : '') + ' fill="' + (o.c || INK) + '">' + s + '</text>';
  }
  function visibles(e) {
    var v = ['pannes'];
    if (e.cycle) v.push('mauvaises', e.feuille ? 'micro' : 'vitesse');
    if (e.feuille) v.push('ralent');
    if (e.exclus) v.push('serie', 'attente');
    return v.sort(function (a, b) { return PERTES[b].min - PERTES[a].min; });
  }

  function dessin(e, o) {
    var s = '<svg viewBox="0 0 720 304" focusable="false" aria-hidden="true" font-family="Inter, system-ui, sans-serif">';
    s += t(20, 22, 'Pertes de la presse P2, par poste (min)', { f: 14, b: 700 });
    if (e.promesse) s += '<rect x="400" y="7" width="314" height="22" rx="8" fill="#edf7e7" stroke="#80ae66"/>' + t(557, 22, 'Promesse : trouver où agir, jamais un coupable', { a: 'middle', f: 12, b: 700, c: '#3f6b2c' });
    [0, 50, 100, 150].forEach(function (v) {
      var y = BASE - v * K;
      s += '<line x1="50" x2="710" y1="' + y + '" y2="' + y + '" stroke="' + (v ? '#efeded' : INK) + '" stroke-width="' + (v ? 1 : 2) + '"/>' + t(44, y + 4, String(v), { a: 'end', f: 12 });
    });
    var liste = visibles(e);
    liste.forEach(function (k, i) {
      var p = PERTES[k], cx = 105 + i * 110, h = p.min * K, haut = BASE - h, prem = e.agir && i === 0;
      s += '<rect x="' + (cx - 38) + '" y="' + haut + '" width="76" height="' + h + '" rx="4" fill="' + p.coul + '" stroke="' + (prem ? INDIGO : p.inconnue ? ORANGE : INK) + '" stroke-width="' + (prem ? 4 : 1.5) + '"' + (p.inconnue ? ' stroke-dasharray="6 4"' : '') + '/>';
      s += t(cx, haut - 8, p.min + ' min', { a: 'middle', f: 13, b: 800 });
      if (prem) s += t(cx, haut - 27, 'À traiter en premier', { a: 'middle', f: 12.5, b: 800, c: INDIGO });
      s += t(cx, BASE + 18, p.l[0], { a: 'middle', f: 12, b: 700 }) + (p.l[1] ? t(cx, BASE + 34, p.l[1], { a: 'middle', f: 12, b: p.inconnue ? 700 : 400 }) : '');
    });
    if (!e.cycle) s += t(400, 140, 'Selon les chiffres affichés : 20 minutes de pertes, presque rien à améliorer', { a: 'middle', f: 13, i: 1, c: '#6f6a6b' });
    var total = liste.reduce(function (a, k) { return a + PERTES[k].min; }, 0);
    s += t(710, 298, 'Pertes visibles : ' + total + ' min sur 480', { a: 'end', f: 12, b: 700, c: '#6f6a6b' });
    return s + '</svg><p class="sc-legende">Le Pareto range les pertes de la plus grande à la plus petite. En rouge : les arrêts. En orange : la vitesse. En jaune : la qualité. En pointillés : une perte sans cause connue. Chiffres fictifs.</p>';
  }

  window.WB1H.scene(5, {
    titre: 'Le 95 % de la presse P2',
    consigne: 'La presse P2, la voisine de la P4, affiche un TRS de 95 %. Thomas est méfiant. Démasquez les pièges, et regardez les pertes sortir de l’ombre.',
    minutes: 4,
    compteurs: [
      { k: 'trs', label: 'TRS de la P2', format: function (v) { return Math.round(v) + ' %'; }, sous: 'tel qu’on le calcule', ton: 'bf' },
      { k: 'connues', label: 'Pertes avec leur cause', unite: 'min', sous: 'par poste, sur les 480 min du temps requis', ton: 'r' }
    ],
    etat: function () { return { trs: 360 / 3.8, connues: 20, cycle: false, exclus: false, promesse: false, feuille: false, agir: false }; },
    dessin: dessin,
    alt: function (e) {
      return 'Pareto des pertes de la presse P2, par poste : ' + visibles(e).map(function (k) { return PERTES[k].l.join(' ').trim() + ' ' + PERTES[k].min + ' min'; }).join(', ') +
        '. TRS calculé : ' + Math.round(e.trs) + ' %.' + (e.agir ? ' À traiter en premier : la première barre.' : '');
    },
    etapes: [
      { id: 'cycle', k: 'Piège 1 · Le temps de cycle',
        q: 'Le 95 % de la P2 : 2 160 pièces bonnes × 10 secondes, sur 380 minutes. Or la fiche de la presse donne un temps de cycle de référence de 6 secondes. Que devient le TRS ?',
        options: [
          { t: 'Il ne change pas : 10 secondes, c’est la cadence réelle de la P2',
            why: 'C’est tentant : la P2 tourne bien à peu près à ce rythme. Mais la référence, c’est ce que la presse peut faire, 6 secondes. Prendre sa cadence lente comme référence fait disparaître les ralentissements du calcul.' },
          { t: 'Environ 57 % : 2 160 × 6 s = 216 min, divisées par 380', ok: true,
            why: '216 ÷ 380 ≈ 57 %. Avec 10 secondes, la presse paraissait toujours rapide. Avec la vraie référence, 130 minutes de vitesse perdue et 14 minutes de pièces mauvaises apparaissent… sans cause connue pour la vitesse.' },
          { t: 'Il monte : avec 6 secondes, la presse paraît plus rapide',
            why: 'C’est l’inverse : un temps de cycle plus court fait moins de temps utile pour les mêmes pièces. 2 160 × 6 s = 216 minutes, au lieu de 360.' }
        ],
        effet: function (e) { e.cycle = true; e.trs = 216 / 3.8; e.connues = 34; } },
      { id: 'exclus', k: 'Piège 2 · Les arrêts « exclus »',
        q: '380 minutes de temps requis ? Le poste en compte 480. On a « exclu » les changements de série, 80 min, et l’attente de matière, 20 min : « ce n’est pas la faute de la presse ». Que fait Thomas ?',
        options: [
          { t: 'Il les remet tous : 216 ÷ 480 = 45 %', ok: true,
            why: 'Tous les arrêts comptent, même ceux qui ne dépendent pas de l’atelier. Les retirer faisait remonter le TRS comme par magie ; la perte, elle, était toujours là. Deux barres sortent de l’ombre.' },
          { t: 'Il remet les changements de série, mais laisse l’attente de matière dehors',
            why: 'L’attente de matière ne dépend pas de l’atelier, c’est vrai. Mais la presse ne produit pas : c’est un arrêt, et tous les arrêts sont comptés. Sans elle, on afficherait 47 %.' },
          { t: 'Il les exclut aussi pour la P4, pour comparer les deux presses',
            why: 'Mêmes définitions pour toutes les machines, oui, mais honnêtes : ce sont les arrêts « exclus » qu’il faut remettre partout.' }
        ],
        effet: function (e) { e.exclus = true; e.trs = 45; e.connues = 134; } },
      { id: 'promesse', k: 'Piège 3 · Juger les personnes',
        q: 'Pour comprendre les 130 minutes de vitesse perdue, les opérateurs doivent noter chaque arrêt, même court. Le chef d’atelier propose une prime à l’équipe qui aura le meilleur TRS. Thomas préfère…',
        options: [
          { t: 'Afficher chaque semaine le classement des équipes',
            why: 'Même effet qu’une prime : dès qu’un chiffre sert à juger, il finit par être arrangé, et plus personne ne note ses arrêts.' },
          { t: 'Garder la prime : elle poussera à bien remplir la feuille',
            why: 'C’est tentant, mais une prime au TRS pousse à embellir le chiffre, pas la machine. C’est souvent ainsi qu’arrivent les temps de cycle gonflés et les arrêts exclus.' },
          { t: 'Promettre que le TRS sert à trouver où agir, jamais à chercher un coupable', ok: true,
            why: 'C’est le piège le plus grave, et la promesse qui l’évite. Grâce à elle, chacun peut noter ses arrêts tels qu’ils sont.' }
        ],
        effet: function (e) { e.promesse = true; } },
      { id: 'feuille', k: 'La feuille d’arrêts',
        q: 'Une feuille d’arrêts est posée au poste de la P2. Que doit-on y noter ?',
        options: [
          { t: 'Les arrêts de plus de 5 minutes, recopiés en fin de poste',
            why: 'Les micro-arrêts passeraient à la trappe, et de mémoire, en fin de poste, les arrêts les plus courts sont déjà oubliés.' },
          { t: 'Chaque arrêt, au moment où il arrive : l’heure, la durée, la cause', ok: true,
            why: 'Au bout d’une semaine, la feuille montre environ 360 micro-arrêts de 5 secondes par poste : 30 minutes. Les 100 autres minutes sont des ralentissements : la P2 tourne en dessous de sa cadence de 6 secondes.' },
          { t: 'Le nom de l’opérateur, à chaque arrêt',
            why: 'Le nom n’aide pas à agir, et il transforme la feuille en outil pour chercher un coupable. On note l’heure, la durée et la cause.' }
        ],
        effet: function (e) { e.feuille = true; e.connues = 264; } },
      { id: 'agir', k: 'Le Pareto',
        q: 'Les pertes de la P2 sont rangées, de la plus grande à la plus petite. Où agir en premier ?',
        options: [
          { t: 'Sur les ralentissements : 100 minutes par poste, la première barre', ok: true,
            why: 'La première barre est justement la perte que le temps de cycle gonflé cachait. Pourquoi la P2 tourne-t-elle sous sa cadence ? Un problème à résoudre avec l’équipe. Le changement de série viendra ensuite, avec le SMED.' },
          { t: 'Sur le changement de série, comme pour la P4',
            why: 'Sur la P4, oui : c’était la première barre. Mais chaque machine a son Pareto. Sur la P2, la première barre, ce sont les ralentissements.' },
          { t: 'Sur les pièces mauvaises : c’est le plus facile',
            why: 'C’est la plus petite barre : 14 minutes par poste. Le Pareto sert justement à ne pas commencer par là.' }
        ],
        effet: function (e) { e.agir = true; } }
    ],
    fin: function () {
      return {
        titre: '95 % affiché, 45 % en réalité : 244 minutes de pertes sorties de l’ombre',
        html: '<div class="sc-compare">' +
          '<div class="sc-barre sc-r"><span>Le TRS affiché : 95 %, avec 20 minutes de pertes visibles</span><i><b style="width:95%"></b></i></div>' +
          '<div class="sc-barre sc-bf"><span>Le TRS réel : 45 %, avec 264 minutes de pertes, toutes expliquées</span><i><b style="width:45%"></b></i></div></div>',
        reflexe: 'Un TRS trop beau cache souvent une donnée arrangée. Améliorez la machine, pas le chiffre : une perte cachée ne se réduit jamais.'
      };
    }
  });
})();
