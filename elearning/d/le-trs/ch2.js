/* =====================================================================
   Fichly · Le TRS — déclic du module 2 « Les temps d'état et les 6 grandes pertes » (format « scène », 22/11/2026)
   « L'escalier de la presse P4 » (moteur : communs/scene.js)
   On descend l'escalier des temps, marche après marche. Chaque marche apparaît à l'échelle (le temps total est
   coupé), et ce qu'elle retire s'écrit à droite, avec sa couleur : gris pour ce qui n'est pas une perte du TRS
   (l'atelier fermé, la pause), rouge pour les arrêts, orange pour la vitesse, jaune pour la qualité. Les compteurs :
   le temps qui reste (de 1 440 à 297,5 min) et les pertes du TRS, qui ne commencent qu'en dessous du temps requis
   (de 0 à 182,5 min). À la fin : la plus grosse marche, le changement de série.
   Sources (module 2) : temps total 1 440 min, ouverture 510, requis 480 (pause d'une demi-heure), fonctionnement brut
   330 (changement de série 120, pannes et réglages 30), net ≈ 303,6, utile ≈ 297,5 ; les 6 grandes pertes en trois
   groupes et leurs facteurs ; les micro-arrêts côté vitesse ; les pertes au démarrage côté qualité ; le TRS calculé
   sur le temps requis ; la plus grosse marche, deux heures ; Claire et Jules. Inventées : les mauvaises réponses.
   6 gestes.
   ===================================================================== */
(function () {
  'use strict';
  if (!window.WB1H || typeof window.WB1H.scene !== 'function') return;

  var INK = '#231f20', GRIS = '#b9b4b5', ROUGE = '#ea7773', ORANGE = '#f2a35e', JAUNE = '#f3cb46', INDIGO = '#3c4399';
  var X0 = 20, K = 0.9;   // 1 minute = 0,9 px ; le temps total (1 440 min) est dessiné coupé
  var MARCHES = [
    { id: 'total', nom: 'Temps total', min: 1440, val: '1 440 min · 24 h' },
    { id: 'ouverture', nom: 'Temps d’ouverture', min: 510, val: '510 min · 8 h 30', l1: '− 930 min · atelier fermé', l2: 'un seul poste par jour', fond: '#ecebeb' },
    { id: 'requis', nom: 'Temps requis', min: 480, val: '480 min · 8 h', l1: '− 30 min · la pause', l2: 'arrêt prévu : pas une perte', fond: '#ecebeb' },
    { id: 'brut', nom: 'Temps de fonctionnement brut', min: 330, val: '330 min', l1: '− 150 min · les arrêts', l2: '→ font baisser la disponibilité', fond: ROUGE },
    { id: 'net', nom: 'Temps de fonctionnement net', min: 303.6, val: '303,6 min', l1: '− 26,4 min · la vitesse', l2: '→ fait baisser la performance', fond: ORANGE },
    { id: 'utile', nom: 'Temps utile', min: 297.5, val: '297,5 min', l1: '− 6,1 min · la qualité', l2: '→ fait baisser la qualité', fond: JAUNE }
  ];
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + ' font-size="' + (o.f || 12.5) + '"' +
      (o.b ? ' font-weight="' + o.b + '"' : '') + ' fill="' + (o.c || INK) + '">' + s + '</text>';
  }
  function larg(m) { return m.min > 1000 ? 500 : m.min * K; }

  function dessin(e, o) {
    var s = '<svg viewBox="0 0 720 316" focusable="false" aria-hidden="true" font-family="Inter, system-ui, sans-serif">';
    s += t(530, 16, 'Ce que retire la marche', { f: 12, b: 700, c: '#6f6a6b' });
    MARCHES.forEach(function (m, i) {
      var y = 28 + i * 46, yb = y + 6, w = larg(m), vu = i === 0 || e.vu[m.id], cur = o.courant === m.id;
      s += t(X0, y, m.nom, { f: 13, b: 700, c: vu || cur ? INK : '#8a8485' });
      if (vu) {
        var base = i === 2 && e.vu.requis;
        s += '<rect x="' + X0 + '" y="' + yb + '" width="' + w + '" height="24" rx="5" fill="' + (base ? '#dfe1f3' : '#eef0fa') + '" stroke="' + INDIGO + '" stroke-width="' + (base ? 3 : 1.5) + '"/>' +
          t(X0 + 8, yb + 17, m.val, { b: 700 });
        if (base) s += t(X0 + w - 8, yb + 17, 'base du TRS = 100 %', { a: 'end', b: 800, c: INDIGO });
        if (i === 0) s += '<path d="M' + (X0 + 404) + ' ' + (yb - 2) + ' l8 28 M' + (X0 + 412) + ' ' + (yb - 2) + ' l8 28" stroke="#ffffff" stroke-width="4"/>';
        if (i > 0) {
          var w0 = larg(MARCHES[i - 1]);
          s += '<rect x="' + (X0 + w) + '" y="' + yb + '" width="' + Math.max(3, w0 - w) + '" height="24" fill="' + m.fond + '" stroke="' + INK + '" stroke-width="1"' + (i < 3 ? ' stroke-dasharray="3 3"' : '') + '/>';
          s += '<path d="M' + (X0 + w0 + 4) + ' ' + (yb + 12) + ' H522" stroke="' + GRIS + '" stroke-width="1.2" stroke-dasharray="2 3"/>';
          s += t(530, y + 12, m.l1, { b: 700 }) + t(530, y + 28, m.l2, { f: 12 });
          if (i === 3 && e.grosse) {
            s += '<rect x="' + (X0 + w) + '" y="' + yb + '" width="' + (120 * K) + '" height="24" fill="#d9534f" stroke="' + INK + '" stroke-width="2"/>' +
              t(X0 + w + 60 * K, yb + 17, '2 h', { a: 'middle', b: 800, c: '#ffffff' });
          }
        }
      } else {
        s += '<rect x="' + X0 + '" y="' + yb + '" width="' + w + '" height="24" rx="5" fill="#ffffff" stroke="' + (cur ? INDIGO : GRIS) + '" stroke-width="' + (cur ? 3 : 1.5) + '" stroke-dasharray="6 4"/>' +
          t(X0 + 8, yb + 17, '?', { b: 700, c: '#8a8485' });
      }
    });
    if (e.grosse) {
      s += '<rect x="' + X0 + '" y="296" width="12" height="12" rx="2" fill="#d9534f" stroke="' + INK + '"/>' +
        t(X0 + 20, 307, 'La plus grosse marche, en rouge foncé : le changement de série, 2 heures', { b: 800, c: '#b3322e' });
    }
    return s + '</svg><p class="sc-legende">Chaque marche est à l’échelle de sa durée, sauf le temps total, coupé. En gris : ce qui n’est pas une perte du TRS. En rouge, orange et jaune : les pertes, sous le temps requis.</p>';
  }

  window.WB1H.scene(2, {
    titre: 'L’escalier de la presse P4',
    consigne: 'Descendez l’escalier des temps de la presse P4, de la journée entière au temps utile. À chaque marche, dites ce qu’elle retire.',
    minutes: 4,
    compteurs: [
      { k: 'reste', label: 'Temps qui reste', unite: 'min', sous: 'sur la marche atteinte', ton: 'bf' },
      { k: 'pertes', label: 'Pertes du TRS', unite: 'min', sous: 'sous le temps requis, 480 min', ton: 'r' }
    ],
    etat: function () { return { reste: 1440, pertes: 0, vu: {}, grosse: false }; },
    dessin: dessin,
    alt: function (e) {
      var vus = MARCHES.filter(function (m, i) { return i === 0 || e.vu[m.id]; }).map(function (m) { return m.nom + ' ' + m.val; });
      return 'L’escalier des temps de la presse P4 : ' + vus.join(', ') + '. Pertes du TRS : ' + String(e.pertes).replace('.', ',') + ' minutes.' +
        (e.grosse ? ' La plus grosse marche : le changement de série, 2 heures.' : '');
    },
    etapes: [
      { id: 'ouverture', k: 'Marche 1 sur 5',
        q: 'Du temps total, 24 heures, au temps d’ouverture, 8 h 30 : que retire cette première marche ?',
        options: [
          { t: 'Les arrêts prévus, comme la pause',
            why: 'La pause, c’est la marche suivante : elle a lieu pendant que l’atelier est ouvert.' },
          { t: 'Le temps où l’atelier est fermé : il n’ouvre qu’un poste', ok: true,
            why: '930 minutes où la presse est éteinte, atelier fermé. Ce n’est pas une perte du TRS : on ne lui demande pas de produire.' },
          { t: 'Les pannes et les changements de série',
            why: 'Ce sont des pertes, plus bas dans l’escalier : elles arrivent pendant qu’on demande à la presse de produire.' }
        ],
        effet: function (e) { e.vu.ouverture = 1; e.reste = 510; } },
      { id: 'requis', k: 'Marche 2 sur 5',
        q: 'Du temps d’ouverture, 510 minutes, au temps requis, 480 minutes : qu’est-ce qui sort ?',
        options: [
          { t: 'Le changement de série : il est prévu au planning',
            why: 'C’est tentant : il est prévu. Mais pendant un changement de série, on demande à la presse de produire, et elle ne produit pas : c’est une perte. Et il dure 2 heures, pas 30 minutes.' },
          { t: 'Les micro-arrêts du poste',
            why: 'Les micro-arrêts arrivent pendant que la presse tourne : ils sont bien plus bas, côté vitesse.' },
          { t: 'La pause d’une demi-heure, un arrêt prévu à l’avance', ok: true,
            why: 'La pause n’est pas une perte : pendant ce temps, on ne demande pas à la presse de produire. Il reste 480 minutes, le temps requis : c’est sur lui que se calcule le TRS.' }
        ],
        effet: function (e) { e.vu.requis = 1; e.reste = 480; } },
      { id: 'brut', k: 'Marche 3 sur 5 · Les arrêts',
        q: 'Du temps requis au temps de fonctionnement brut : 150 minutes où la presse est demandée, mais ne tourne pas. Quelles pertes ?',
        options: [
          { t: 'Les micro-arrêts : la presse s’arrête, même quelques secondes',
            why: 'Malgré leur nom, les micro-arrêts se rangent côté vitesse : la presse repart aussitôt, elle produit simplement moins vite.' },
          { t: 'Le changement de série, 120 min, et les pannes et réglages, 30 min', ok: true,
            why: 'Deux des six grandes pertes : les pannes, les changements de série et réglages. Ce sont les arrêts : ils font baisser la disponibilité.' },
          { t: 'Les pièces mauvaises, qu’il faudra refaire',
            why: 'Pendant qu’elle fabrique une pièce mauvaise, la presse tourne : c’est une perte de qualité, tout en bas de l’escalier.' }
        ],
        effet: function (e) { e.vu.brut = 1; e.reste = 330; e.pertes = 150; } },
      { id: 'net', k: 'Marche 4 sur 5 · La vitesse',
        q: 'La presse tourne 330 minutes. Le temps de fonctionnement net n’est pourtant que de 303,6 minutes. Qu’est-ce qui a mangé ces 26,4 minutes ?',
        options: [
          { t: 'Les micro-arrêts et les ralentissements', ok: true,
            why: 'La presse tourne, mais moins vite qu’elle ne le devrait : des arrêts de quelques secondes qu’on ne note jamais, une cadence en dessous de la normale. Ils font baisser la performance.' },
          { t: 'Les pannes du matin',
            why: 'Les pannes arrêtent la presse : elles sont déjà retirées, une marche plus haut, avec les arrêts.' },
          { t: 'Les pertes au démarrage',
            why: 'Au démarrage, ce sont les premières pièces ratées : elles se rangent côté qualité, sur la dernière marche.' }
        ],
        effet: function (e) { e.vu.net = 1; e.reste = 303.6; e.pertes = 176.4; } },
      { id: 'utile', k: 'Marche 5 sur 5 · La qualité',
        q: 'Dernière marche, 6,1 minutes. Où ranger les premières pièces ratées au démarrage, le temps que tout se stabilise ?',
        options: [
          { t: 'Avec les arrêts : c’est le démarrage de la presse',
            why: 'Au démarrage, la presse tourne déjà : elle n’est pas arrêtée. Le problème, ce sont les pièces qu’elle sort.' },
          { t: 'Avec la vitesse : la presse n’est pas encore à sa cadence',
            why: 'C’est tentant, mais ce qui se perd ici, ce sont des pièces mauvaises. La perte se range côté qualité.' },
          { t: 'Avec la qualité : ces premières pièces sont mauvaises', ok: true,
            why: 'Les pertes au démarrage rejoignent les pièces mauvaises et les retouches : elles font baisser la qualité. Il reste 297,5 minutes, environ 5 heures : le temps utile.' }
        ],
        effet: function (e) { e.vu.utile = 1; e.reste = 297.5; e.pertes = 182.5; } },
      { id: 'grosse', k: 'La plus grosse marche',
        q: 'Les six grandes pertes sont rangées. Laquelle pèse le plus sur les 480 minutes du temps requis ?',
        options: [
          { t: 'Les micro-arrêts : il y en a des centaines par poste',
            why: 'Ils sont nombreux, mais courts : avec les ralentissements, ils ne pèsent que 26,4 minutes.' },
          { t: 'Les pièces mauvaises',
            why: 'La qualité de la presse P4 est bonne : à peine 6 minutes par poste.' },
          { t: 'Le changement de série', ok: true,
            why: 'Deux heures, à lui seul : les deux tiers de toutes les pertes. Claire n’en revient pas ; Jules, le régleur, n’est pas surpris : il le vit chaque jour.' }
        ],
        effet: function (e) { e.grosse = true; } }
    ],
    fin: function (e) {
      return {
        titre: 'De 480 à 297,5 minutes : trois groupes de pertes, une marche qui domine',
        html: '<div class="sc-compare">' +
          '<div class="sc-barre sc-bf"><span>Le temps requis, base du TRS : 480 minutes</span><i><b style="width:100%"></b></i></div>' +
          '<div class="sc-barre sc-v"><span>Le temps utile, qui sert le client : ' + String(e.reste).replace('.', ',') + ' minutes</span><i><b style="width:' + (100 * e.reste / 480) + '%"></b></i></div>' +
          '<div class="sc-barre sc-r"><span>Les pertes : 150 min d’arrêts, 26,4 min de vitesse, 6,1 min de qualité</span><i><b style="width:' + (100 * e.pertes / 480) + '%"></b></i></div></div>',
        reflexe: 'Le TRS se calcule sur le temps requis : ce qui se perd en dessous, ce sont des arrêts, de la vitesse ou de la qualité. Rangez chaque perte dans son groupe, et la plus grosse marche saute aux yeux.'
      };
    }
  });
})();
