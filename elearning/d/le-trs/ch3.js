/* =====================================================================
   Fichly · Le TRS — déclic du module 3 « Calculer le TRS » (format « scène », 22/11/2026)
   « Deux chemins, un seul TRS » (moteur : communs/scene.js)
   À gauche, la méthode simple s'écrit ligne après ligne. À droite, trois jauges se remplissent (disponibilité,
   performance, qualité) et la jauge du TRS, produit des facteurs trouvés, descend à chaque facteur : 68,75 %, puis
   63,25 %, puis ≈ 62 %, jusqu'à rejoindre la méthode simple. Les compteurs : le résultat de chaque méthode. Puis le
   piège de la moyenne (≈ 86 %) et le facteur le plus bas, celui où agir.
   Sources (module 3) : 480 min de temps requis, 2 975 pièces bonnes, temps de cycle de référence 6 s (10 pièces par
   minute) ; 2 975 × 6 s = 17 850 s = 297,5 min ; 297,5 ÷ 480 ≈ 62 % ; disponibilité 330 ÷ 480 = 68,75 % ;
   performance 3 036 ÷ 3 300 = 92 % ; qualité 2 975 ÷ 3 036 = 98 % (61 pièces mauvaises) ; produit ≈ 62 % ; la
   disponibilité tire le TRS vers le bas ; un écart entre les deux méthodes signale une donnée fausse. Valeurs des
   mauvaises réponses, toutes vérifiées : 3 036 × 6 s = 303,6 min ; 297,5 ÷ 330 ≈ 90 % ; 297,5 ÷ 510 ≈ 58 % ;
   330 ÷ 510 ≈ 64,7 % ; 3 300 ÷ 3 036 ≈ 109 % ; 2 975 ÷ 3 300 ≈ 90 % ; 61 ÷ 3 036 ≈ 2 % ; 2 975 ÷ 4 800 ≈ 62 % ;
   (68,75 + 92 + 98) ÷ 3 ≈ 86 %. 7 gestes.
   ===================================================================== */
(function () {
  'use strict';
  if (!window.WB1H || typeof window.WB1H.scene !== 'function') return;

  var INK = '#231f20', GRIS = '#b9b4b5', VERT = '#80ae66', ROUGE = '#ea7773', INDIGO = '#3c4399';
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + ' font-size="' + (o.f || 12.5) + '"' +
      (o.b ? ' font-weight="' + o.b + '"' : '') + ' fill="' + (o.c || INK) + '">' + s + '</text>';
  }
  function pct(v) {
    if (v === null || v === undefined) return '—';
    if (v === 62) return '≈ 62 %';
    return (Math.round(v * 100) / 100).toString().replace('.', ',') + ' %';
  }

  var JAUGES = [
    { k: 'd', nom: 'Disponibilité', calc: '330 ÷ 480', cx: 330 },
    { k: 'p', nom: 'Performance', calc: '3 036 ÷ 3 300', cx: 440 },
    { k: 'q', nom: 'Qualité', calc: '2 975 ÷ 3 036', cx: 550 },
    { k: 'trois', nom: 'TRS', calc: 'D × P × Q', cx: 660 }
  ];
  var HT = 160, BAS = 222;   // jauges : 160 px pour 100 %, base à y = 222

  function dessin(e, o) {
    var s = '<svg viewBox="0 0 720 300" focusable="false" aria-hidden="true" font-family="Inter, system-ui, sans-serif">';
    /* La méthode simple */
    var simple = o.courant === 'temps-utile' || o.courant === 'trs-simple';
    s += '<rect x="8" y="8" width="244" height="284" rx="12" fill="' + (simple ? '#f4f5fc' : '#ffffff') + '" stroke="' + (simple ? INDIGO : '#e3e0e0') + '" stroke-width="' + (simple ? 2.5 : 1.5) + '"/>';
    s += t(22, 34, 'Méthode simple', { f: 15, b: 800 });
    s += t(22, 68, '2 975 pièces bonnes', { f: 13.5, b: 700 }) + t(22, 92, '× 6 s de temps de cycle', { f: 13.5 });
    s += e.utile ? t(22, 118, '= 297,5 min de temps utile', { f: 13.5, b: 700, c: '#4f7d3a' }) : t(22, 118, '= ?', { f: 13.5, b: 700, c: '#8a8485' });
    s += '<line x1="22" x2="238" y1="134" y2="134" stroke="#e3e0e0"/>';
    s += t(22, 158, '÷ ' + (e.simple ? '480 min de temps requis' : '?'), { f: 13.5, c: e.simple ? INK : '#8a8485' });
    s += t(130, 214, e.simple ? '≈ 62 %' : '?', { a: 'middle', f: 34, b: 800, c: e.simple ? INDIGO : '#8a8485' });
    s += t(130, 238, 'TRS', { a: 'middle', f: 13, b: 700 });
    if (e.verif) s += t(130, 272, '✓ même résultat', { a: 'middle', f: 13.5, b: 800, c: '#4f7d3a' });

    /* La méthode des trois facteurs */
    s += t(278, 28, 'Méthode des trois facteurs', { f: 15, b: 800 });
    JAUGES.forEach(function (j, i) {
      var v = e[j.k], x = j.cx - 30, cur = o.courant === ({ d: 'dispo', p: 'perf', q: 'qualite', trois: 'produit' })[j.k];
      var bas = e.agir && j.k === 'd';
      s += '<rect x="' + x + '" y="' + (BAS - HT) + '" width="60" height="' + HT + '" rx="8" fill="#f6f5f5" stroke="' + (cur ? INDIGO : bas ? '#d9534f' : GRIS) + '" stroke-width="' + (cur || bas ? 3 : 1.5) + '"/>';
      if (v !== null) {
        var h = HT * v / 100, coul = j.k === 'trois' ? INDIGO : bas ? ROUGE : VERT;
        s += '<rect x="' + (x + 4) + '" y="' + (BAS - h + 2) + '" width="52" height="' + (h - 6) + '" rx="5" fill="' + coul + '"/>';
        s += t(j.cx, BAS - HT - 10, pct(v), { a: 'middle', f: 14, b: 800, c: bas ? '#b3322e' : INK });
      } else {
        s += t(j.cx, BAS - HT / 2 + 6, '?', { a: 'middle', f: 20, b: 800, c: '#8a8485' });
      }
      s += t(j.cx, BAS + 20, j.nom, { a: 'middle', b: 700, c: bas ? '#b3322e' : INK }) +
        t(j.cx, BAS + 37, v !== null ? j.calc : '', { a: 'middle', f: 12 });
      if (i < 2) s += t(j.cx + 55, BAS - HT / 2 + 8, '×', { a: 'middle', f: 22, b: 700 });
      if (i === 2) s += t(j.cx + 55, BAS - HT / 2 + 8, '=', { a: 'middle', f: 22, b: 700 });
    });
    if (e.agir) s += t(330, BAS + 54, 'les arrêts', { a: 'middle', f: 12.5, b: 800, c: '#b3322e' });
    if (e.verif) {
      s += t(500, 293, 'La moyenne, (68,75 + 92 + 98) ÷ 3 ≈ 86 %, ne veut rien dire', { a: 'middle', f: 12, c: '#6f6a6b' });
    }
    return s + '</svg><p class="sc-legende">Chaque jauge va de 0 à 100 %. La jauge du TRS montre le produit des facteurs déjà trouvés.</p>';
  }

  window.WB1H.scene(3, {
    titre: 'Deux chemins, un seul TRS',
    consigne: 'Calculez le TRS de la presse P4 avec Thomas : d’abord la méthode simple, puis les trois facteurs. Regardez la jauge du TRS rejoindre la méthode simple.',
    minutes: 4,
    compteurs: [
      { k: 'simple', label: 'Méthode simple', format: pct, sous: 'pièces bonnes × temps de cycle ÷ temps requis', ton: 'bf' },
      { k: 'trois', label: 'Trois facteurs', format: pct, sous: 'produit des facteurs déjà trouvés', ton: 'v' }
    ],
    etat: function () { return { utile: false, simple: null, d: null, p: null, q: null, trois: null, verif: false, agir: false }; },
    dessin: dessin,
    alt: function (e) {
      return 'Méthode simple : ' + (e.simple ? 'TRS ≈ 62 %' : 'en cours') + '. Trois facteurs : disponibilité ' + pct(e.d) + ', performance ' + pct(e.p) +
        ', qualité ' + pct(e.q) + ', TRS ' + pct(e.trois) + '.' + (e.agir ? ' Le facteur le plus bas, la disponibilité, montre où agir.' : '');
    },
    etapes: [
      { id: 'temps-utile', k: 'Méthode simple · 1 sur 2',
        q: 'Premier calcul : 2 975 pièces bonnes × 6 secondes. Quel temps utile obtient-on ?',
        options: [
          { t: 'Environ 303,6 minutes',
            why: 'Ce serait avec les 3 036 pièces produites. La méthode simple part des pièces bonnes, celles que l’on peut compter : 2 975.' },
          { t: '297,5 minutes', ok: true,
            why: '2 975 × 6 s = 17 850 secondes, soit 297,5 minutes : le temps qu’il aurait fallu pour faire ces bonnes pièces, sans aucune perte.' },
          { t: '17 850 minutes',
            why: 'Attention aux unités : 2 975 × 6 donne des secondes. 17 850 s ÷ 60 = 297,5 minutes.' }
        ],
        effet: function (e) { e.utile = true; } },
      { id: 'trs-simple', k: 'Méthode simple · 2 sur 2',
        q: 'On divise ces 297,5 minutes par quel temps ? Et que vaut le TRS ?',
        options: [
          { t: 'Par le temps de fonctionnement, 330 min : environ 90 %',
            why: 'Ce calcul fait disparaître les arrêts : le changement de série et les pannes ne compteraient plus. On divise par le temps requis.' },
          { t: 'Par le temps d’ouverture, 510 min : environ 58 %',
            why: 'Diviser par le temps d’ouverture donne un autre indicateur, le TRG, vu au module suivant. Le TRS se calcule sur le temps requis.' },
          { t: 'Par le temps requis, 480 min : environ 62 %', ok: true,
            why: '297,5 ÷ 480 ≈ 0,62. Le TRS se calcule toujours sur le temps requis, celui où l’on demande à la presse de produire.' }
        ],
        effet: function (e) { e.simple = 62; } },
      { id: 'dispo', k: 'Trois facteurs · La disponibilité',
        q: 'La méthode simple ne dit pas où sont les pertes. Premier facteur : la presse a tourné 330 minutes sur les 480 du temps requis. Que vaut la disponibilité ?',
        options: [
          { t: '68,75 %', ok: true,
            why: '330 ÷ 480 = 68,75 %. La jauge du TRS part de là : à ce stade, seuls les arrêts sont retirés.' },
          { t: 'Environ 64,7 %',
            why: 'C’est 330 ÷ 510, sur le temps d’ouverture. La disponibilité, comme le TRS, se calcule sur le temps requis : 330 ÷ 480.' },
          { t: '31,25 %',
            why: 'C’est la part perdue en arrêts, 150 ÷ 480. La disponibilité, c’est la part où la presse tourne : 330 ÷ 480.' }
        ],
        effet: function (e) { e.d = 68.75; e.trois = 68.75; } },
      { id: 'perf', k: 'Trois facteurs · La performance',
        q: 'En 330 minutes, à 10 pièces par minute, la presse aurait dû produire 3 300 pièces. Elle en a produit 3 036. Que vaut la performance ?',
        options: [
          { t: 'Environ 109 % : 3 300 ÷ 3 036',
            why: 'Le calcul est à l’envers : on divise ce qu’elle a produit par ce qu’elle aurait dû produire. Avec un bon temps de cycle de référence, la performance ne dépasse jamais 100 %.' },
          { t: '92 % : 3 036 ÷ 3 300', ok: true,
            why: '3 036 ÷ 3 300 = 92 %. La jauge du TRS descend : 68,75 % × 92 % = 63,25 %.' },
          { t: 'Environ 90 % : 2 975 ÷ 3 300',
            why: 'Ce calcul mélange la vitesse et la qualité : 2 975, ce sont les pièces bonnes. La performance compte toutes les pièces produites, 3 036.' }
        ],
        effet: function (e) { e.p = 92; e.trois = 63.25; } },
      { id: 'qualite', k: 'Trois facteurs · La qualité',
        q: 'Sur les 3 036 pièces produites, 2 975 sont bonnes. Que vaut la qualité ?',
        options: [
          { t: '2 % : 61 ÷ 3 036',
            why: 'C’est le taux de pièces mauvaises. La qualité, c’est la part des pièces produites qui sont bonnes.' },
          { t: 'Environ 62 % : 2 975 ÷ 4 800',
            why: 'Bien vu, ce chiffre est juste… mais c’est le TRS tout entier, compté en pièces. La qualité ne compare que les pièces bonnes aux pièces produites.' },
          { t: '98 % : 2 975 ÷ 3 036', ok: true,
            why: '2 975 ÷ 3 036 ≈ 98 %. La jauge du TRS arrive à environ 62 % : exactement le résultat de la méthode simple.' }
        ],
        effet: function (e) { e.q = 98; e.trois = 62; } },
      { id: 'produit', k: 'Multiplier ou faire la moyenne ?',
        q: 'Un collègue préfère la moyenne des trois facteurs : (68,75 + 92 + 98) ÷ 3 ≈ 86 %. Qu’en dit Thomas ?',
        options: [
          { t: 'Il faut multiplier : chaque facteur retire sa part de ce qui reste', ok: true,
            why: 'La performance ne porte que sur le temps où la presse tourne, la qualité que sur les pièces produites. Chaque facteur s’applique à ce qui reste : on multiplie, et les deux méthodes tombent d’accord.' },
          { t: 'C’est plus juste : la moyenne équilibre les trois facteurs',
            why: 'La moyenne efface les pertes : 86 % ferait croire que la presse perd à peine plus d’un dixième de son temps, alors qu’elle en perd près de quatre dixièmes.' },
          { t: 'Il faut garder le plus bas : 68,75 %',
            why: 'Le plus bas montre où agir, mais il oublie la vitesse et la qualité. Le TRS, c’est le produit des trois.' }
        ],
        effet: function (e) { e.verif = true; } },
      { id: 'agir', k: 'Où agir ?',
        q: 'Qualité 98 %, performance 92 %, disponibilité 68,75 %. Où Thomas doit-il agir en premier ?',
        options: [
          { t: 'Sur la qualité : on doit viser 100 %',
            why: 'À 98 %, la qualité est bonne : il ne reste que 2 % à gagner. Le facteur le plus bas, c’est la disponibilité.' },
          { t: 'Sur la disponibilité : les arrêts, d’abord le changement de série', ok: true,
            why: 'La qualité est bonne, la performance correcte, mais la disponibilité s’effondre : c’est elle qui tire le TRS vers le bas. On retrouve la plus grosse marche, le changement de série.' },
          { t: 'Sur la performance : la presse tourne trop lentement',
            why: '92 %, c’est correct. Les arrêts pèsent bien plus lourd : près d’un tiers du temps requis.' }
        ],
        effet: function (e) { e.agir = true; } }
    ],
    fin: function () {
      return {
        titre: 'Deux chemins, un seul résultat : environ 62 %',
        html: '<div class="sc-compare">' +
          '<div class="sc-barre sc-bf"><span>Méthode simple : 297,5 ÷ 480 ≈ 62 %</span><i><b style="width:62%"></b></i></div>' +
          '<div class="sc-barre sc-v"><span>Trois facteurs : 68,75 % × 92 % × 98 % ≈ 62 %</span><i><b style="width:62%"></b></i></div>' +
          '<div class="sc-barre sc-r"><span>La moyenne des facteurs, à éviter : 86 %</span><i><b style="width:86%"></b></i></div></div>',
        reflexe: 'La méthode simple vérifie, les trois facteurs font comprendre. Si elles ne tombent pas d’accord, une donnée est fausse ; si elles s’accordent, agissez sur le facteur le plus bas.'
      };
    }
  });
})();
