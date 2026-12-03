/* =====================================================================
   Fichly · Le TRS — déclic du module 4 « TRS, TRG, TRE » (format « scène », 22/11/2026)
   « Le cadran de la presse P4 » (moteur : communs/scene.js)
   Un cadran de 24 heures : l'atelier ouvert (6 h – 14 h 30) et sa pause, et au centre les 297,5 minutes utiles,
   mises bout à bout. Le même temps utile, trois dénominateurs : le cadran entoure le temps requis, puis le temps
   d'ouverture, puis la journée entière, pendant qu'à droite s'écrivent les trois indicateurs, leur question et à quoi
   ils servent. Les compteurs : le temps de référence (480, 510, 1 440 min) et le rendement (62 %, 58 %, 21 %).
   Puis la question de la direction, « Faut-il acheter une deuxième presse ? » : les pertes à récupérer apparaissent
   au centre, puis un poste de plus sur le cadran.
   Sources (modules 2 et 4) : temps total 1 440 min, ouverture 510 min, requis 480 min (pause d'une demi-heure),
   temps utile 297,5 min ; TRS ≈ 62 %, TRG ≈ 58 % (toujours un peu plus bas), TRE ≈ 21 % ; même numérateur ; les
   trois questions ; à qui ils servent (l'atelier et l'équipe, ceux qui organisent les postes et les pauses, les
   investissements) ; les deux leviers moins chers : réduire les pertes (le changement de série d'abord), puis, si
   besoin, ouvrir un poste de plus. Inventés : les horaires du poste (6 h – 14 h 30, pause à 10 h), les mauvaises
   réponses. Vérifié : 330 ÷ 510 ≈ 65 % ; (1 440 − 297,5) ÷ 1 440 ≈ 79 % ; 480 − 297,5 = 182,5 min. 6 gestes.
   ===================================================================== */
(function () {
  'use strict';
  if (!window.WB1H || typeof window.WB1H.scene !== 'function') return;

  var INK = '#231f20', VERT = '#80ae66', ROUGE = '#ea7773', INDIGO = '#3c4399';
  var CX = 165, CY = 158;
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + ' font-size="' + (o.f || 12.5) + '"' +
      (o.b ? ' font-weight="' + o.b + '"' : '') + ' fill="' + (o.c || INK) + '">' + s + '</text>';
  }
  /* Un arc du cadran, de la minute m1 à la minute m2 de la journée (0 h en haut, sens des aiguilles d'une montre) */
  function pt(r, m) { var a = m / 1440 * 2 * Math.PI; return (CX + r * Math.sin(a)).toFixed(1) + ' ' + (CY - r * Math.cos(a)).toFixed(1); }
  function arc(r, m1, m2, coul, ep, extra) {
    return '<path d="M' + pt(r, m1) + ' A' + r + ' ' + r + ' 0 ' + (m2 - m1 > 720 ? 1 : 0) + ' 1 ' + pt(r, m2) + '" fill="none" stroke="' + coul + '" stroke-width="' + ep + '"' + (extra || '') + '/>';
  }
  function pct(v) { return v === null ? '—' : '≈ ' + Math.round(v) + ' %'; }

  var IND = [
    { k: 'trs', nom: 'TRS', den: '480', res: '62 %', q: 'La machine produit-elle bien quand on le lui demande ?', sert: 'Sert à : améliorer la machine' },
    { k: 'trg', nom: 'TRG', den: '510', res: '58 %', q: 'Pendant l’ouverture, combien de temps sert vraiment ?', sert: 'Sert à : organiser les postes et les pauses' },
    { k: 'tre', nom: 'TRE', den: '1 440', res: '21 %', q: 'L’équipement acheté, l’utilise-t-on vraiment ?', sert: 'Sert à : décider des investissements' }
  ];

  function dessin(e, o) {
    var s = '<svg viewBox="0 0 720 312" focusable="false" aria-hidden="true" font-family="Inter, system-ui, sans-serif">';
    /* Le cadran : la journée, l'atelier ouvert, la pause */
    s += '<circle cx="' + CX + '" cy="' + CY + '" r="100" fill="none" stroke="#ecebeb" stroke-width="30"/>';
    s += arc(100, 360, 870, '#c9cdee', 30) + arc(100, 600, 630, '#9d9798', 30);
    if (e.poste2) s += arc(100, 870, 1380, '#c3e0b4', 30, ' stroke-dasharray="7 4"');
    for (var h = 0; h < 24; h++) {
      var a = h / 24 * 2 * Math.PI, r1 = h % 6 ? 113 : 109;
      s += '<line x1="' + (CX + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (CY - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (CX + 117 * Math.sin(a)).toFixed(1) + '" y2="' + (CY - 117 * Math.cos(a)).toFixed(1) + '" stroke="' + INK + '" stroke-width="1.2"/>';
    }
    s += t(CX, 23, '0 h', { a: 'middle', f: 12, b: 700 }) + t(CX + 141, CY + 4, '6 h', { a: 'middle', f: 12, b: 700 }) +
      t(CX, CY + 148, '12 h', { a: 'middle', f: 12, b: 700 }) + t(CX - 141, CY + 4, '18 h', { a: 'middle', f: 12, b: 700 });
    /* Le dénominateur de l'indicateur en cours */
    var den = e.vu.tre ? 'tre' : e.vu.trg ? 'trg' : e.vu.trs ? 'trs' : null;
    if (den === 'tre') s += '<circle cx="' + CX + '" cy="' + CY + '" r="122" fill="none" stroke="' + INDIGO + '" stroke-width="5"/>';
    if (den === 'trg') s += arc(122, 360, 870, INDIGO, 5);
    if (den === 'trs') s += arc(122, 360, 600, INDIGO, 5) + arc(122, 630, 870, INDIGO, 5);
    /* Au centre : le temps utile, puis les pertes, mis bout à bout depuis 6 h */
    s += '<circle cx="' + CX + '" cy="' + CY + '" r="66" fill="none" stroke="#f3f1f1" stroke-width="20"/>';
    s += arc(66, 360, 657.5, VERT, 20);
    if (e.pertes) s += arc(66, 657.5, 840, ROUGE, 20, ' stroke-dasharray="6 3"');
    s += t(CX, CY - 2, '297,5 min', { a: 'middle', f: 17, b: 800 }) + t(CX, CY + 16, 'de temps utile', { a: 'middle', f: 12 });

    /* Les trois indicateurs */
    IND.forEach(function (d, i) {
      var y = 40 + i * 74, vu = e.vu[d.k], cur = o.courant === d.k;
      if (cur || den === d.k) s += '<rect x="322" y="' + (y - 22) + '" width="392" height="66" rx="10" fill="#f4f5fc" stroke="' + INDIGO + '" stroke-width="' + (cur ? 2.5 : 1.2) + '"/>';
      s += vu ? t(334, y, d.nom + ' = 297,5 ÷ ' + d.den + ' ≈ ' + d.res, { f: 15, b: 800, c: INDIGO }) : t(334, y, d.nom + ' = 297,5 ÷ ?', { f: 15, b: 800, c: '#8a8485' });
      s += t(334, y + 19, d.q, { c: vu || cur ? INK : '#8a8485' });
      if (e.sert[d.k]) s += t(334, y + 37, d.sert, { b: 700, c: '#4f7d3a' });
    });
    if (e.pertes) {
      s += t(334, 262, 'Avant d’acheter une deuxième presse :', { f: 13, b: 800 }) +
        t(334, 281, '1. Réduire les pertes, le changement de série d’abord', { b: 600, c: '#b3322e' });
      if (e.poste2) s += t(334, 299, '2. Si besoin, ouvrir un poste de plus', { b: 600, c: '#4f7d3a' });
    }
    return s + '</svg><p class="sc-legende">Le cadran fait 24 heures. En bleu, l’atelier ouvert, de 6 h à 14 h 30, avec la pause en gris. Au centre, mis bout à bout depuis 6 h : le temps utile en vert' +
      (e.pertes ? ', les pertes du temps requis en rouge' : '') + (e.poste2 ? ' ; en vert hachuré, un poste de plus' : '') + '. Entouré : le temps de référence.</p>';
  }

  window.WB1H.scene(4, {
    titre: 'Le cadran de la presse P4',
    consigne: 'Claire présente le TRS à la direction, qui demande : « Faut-il acheter une deuxième presse ? » Le même temps utile, trois façons de le regarder.',
    minutes: 3,
    compteurs: [
      { k: 'den', label: 'Temps de référence', format: function (v) { return v === null ? '—' : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' min'; }, sous: 'le temps auquel on compare les 297,5 min utiles', ton: 'bf' },
      { k: 'rdt', label: 'Rendement', format: pct, sous: 'temps utile ÷ temps de référence', ton: 'v' }
    ],
    etat: function () { return { den: null, rdt: null, vu: {}, sert: {}, pertes: false, poste2: false }; },
    dessin: dessin,
    alt: function (e) {
      var vus = IND.filter(function (d) { return e.vu[d.k]; }).map(function (d) { return d.nom + ' = 297,5 ÷ ' + d.den + ' ≈ ' + d.res; });
      return 'Cadran de 24 heures de la presse P4 : atelier ouvert de 6 h à 14 h 30, 297,5 minutes de temps utile. ' + (vus.length ? vus.join(' ; ') + '.' : '') +
        (e.pertes ? ' Premier levier : réduire les pertes.' : '') + (e.poste2 ? ' Second levier : ouvrir un poste de plus.' : '');
    },
    etapes: [
      { id: 'trs', k: 'Première question · Le TRS',
        q: 'Quand on demande à la presse de produire, produit-elle bien ? Les 297,5 minutes utiles, on les divise par…',
        options: [
          { t: 'Le temps d’ouverture, 510 min : environ 58 %',
            why: 'Avec le temps d’ouverture, on compte aussi la pause, pendant laquelle on ne demande rien à la presse. C’est un autre indicateur, le TRG.' },
          { t: 'Le temps requis, 480 min : environ 62 %', ok: true,
            why: 'C’est le TRS : il regarde le temps où l’on demande à la presse de produire. C’est l’indicateur de l’atelier et de l’équipe, celui qui sert à améliorer la machine.' },
          { t: 'Le temps de fonctionnement, 330 min : environ 90 %',
            why: 'Ce serait oublier les arrêts : le changement de série et les pannes disparaîtraient. Le TRS se calcule sur le temps requis.' }
        ],
        effet: function (e) { e.vu.trs = 1; e.sert.trs = 1; e.den = 480; e.rdt = 297.5 / 4.8; } },
      { id: 'trg', k: 'Deuxième question · Le TRG',
        q: 'Pendant que l’atelier est ouvert, pause comprise, combien de temps sert vraiment ? Le TRG vaut…',
        options: [
          { t: 'Environ 65 % : 330 ÷ 510',
            why: 'Les trois indicateurs ont le même numérateur, le temps utile : 297,5 minutes. Seul le temps de référence change.' },
          { t: 'Environ 62 %, comme le TRS',
            why: 'Le TRG compte aussi la pause : son temps de référence est plus long, il est donc un peu plus bas que le TRS.' },
          { t: 'Environ 58 % : 297,5 ÷ 510', ok: true,
            why: '297,5 ÷ 510 ≈ 58 %. Le TRG est toujours un peu plus bas que le TRS : le temps d’ouverture est plus long que le temps requis.' }
        ],
        effet: function (e) { e.vu.trg = 1; e.den = 510; e.rdt = 297.5 / 5.1; } },
      { id: 'tre', k: 'Troisième question · Le TRE',
        q: 'La presse que l’on a achetée, l’utilise-t-on vraiment ? Le TRE vaut…',
        options: [
          { t: 'Environ 21 % : 297,5 ÷ 1 440', ok: true,
            why: 'Le TRE se calcule sur la journée entière, 24 heures sur 24. Vingt et un pour cent : la presse passe l’essentiel de la journée à l’arrêt, atelier fermé.' },
          { t: 'Environ 58 % : la nuit, l’atelier est fermé, elle ne compte pas',
            why: 'C’est justement ce que le TRE veut voir : tout le temps où l’équipement acheté ne sert pas, la nuit comprise.' },
          { t: 'Environ 79 % : le temps où la presse ne sert pas',
            why: '(1 440 − 297,5) ÷ 1 440 ≈ 79 %, c’est la part de la journée où la presse ne sert pas. Le TRE, c’est l’inverse : la part qui sert.' }
        ],
        effet: function (e) { e.vu.tre = 1; e.den = 1440; e.rdt = 297.5 / 14.4; } },
      { id: 'qui', k: 'À chacun son indicateur',
        q: 'Le TRS sert à l’atelier et à l’équipe, pour améliorer la machine. Et le TRG, qui s’en sert surtout ?',
        options: [
          { t: 'La direction, pour décider des investissements',
            why: 'Pour les investissements, c’est le TRE : il regarde la journée entière.' },
          { t: 'Ceux qui organisent les postes et les pauses', ok: true,
            why: 'Le TRG regarde tout le temps d’ouverture, pauses comprises : il aide à organiser ce temps-là.' },
          { t: 'Les opérateurs, pour juger qui travaille bien',
            why: 'Aucun des trois ne sert à juger les personnes : ils mesurent la machine et son organisation.' }
        ],
        effet: function (e) { e.sert.trg = 1; } },
      { id: 'acheter', k: 'La question de la direction',
        q: '« Faut-il acheter une deuxième presse ? » Le TRS montre que près de quatre dixièmes du temps requis se perdent. Premier levier, moins cher qu’une presse ?',
        options: [
          { t: 'Supprimer la pause : 30 minutes de plus par poste',
            why: 'La pause n’est pas une perte du TRS, et l’équipe en a besoin. Les 182,5 minutes perdues, elles, sont toujours là.' },
          { t: 'Acheter quand même : pendant le poste, la P4 est pleine',
            why: 'Pleine… de pertes : 182,5 minutes sur 480. Avant d’acheter, on récupère ce que l’on perd sur la presse que l’on a.' },
          { t: 'Réduire les pertes, à commencer par le changement de série', ok: true,
            why: '182,5 minutes par poste se perdent sous le temps requis, dont 2 heures de changement de série. Les récupérer coûte bien moins cher qu’une presse.' }
        ],
        effet: function (e) { e.pertes = true; } },
      { id: 'poste', k: 'Si la demande augmente encore',
        q: 'Les pertes sont réduites, et la demande augmente encore. Que montre le TRE de 21 % ?',
        options: [
          { t: 'Qu’il reste du temps hors des heures d’ouverture : un poste de plus', ok: true,
            why: 'La presse est éteinte 15 h 30 par jour. Ouvrir un poste de plus, c’est le second levier, avant d’acheter. Le TRE sert à décider des investissements.' },
          { t: 'Que la presse est trop vieille pour suivre la demande',
            why: 'Le TRE ne dit rien de l’âge de la presse : il montre combien de temps elle sert sur la journée entière.' },
          { t: 'Que l’équipe ne travaille pas assez vite',
            why: 'Le TRE mesure l’usage de l’équipement, pas l’effort des personnes : la presse est éteinte parce que l’atelier est fermé.' }
        ],
        effet: function (e) { e.poste2 = true; e.sert.tre = 1; } }
    ],
    fin: function () {
      return {
        titre: 'Le même temps utile, trois questions : 62 %, 58 %, 21 %',
        html: '<div class="sc-compare">' +
          '<div class="sc-barre sc-bf"><span>TRS, sur le temps requis : environ 62 %. Pour améliorer la machine.</span><i><b style="width:62%"></b></i></div>' +
          '<div class="sc-barre sc-bf"><span>TRG, sur le temps d’ouverture : environ 58 %. Pour organiser les postes.</span><i><b style="width:58%"></b></i></div>' +
          '<div class="sc-barre sc-r"><span>TRE, sur la journée entière : environ 21 %. Pour décider d’investir.</span><i><b style="width:21%"></b></i></div></div>',
        reflexe: 'Avant d’acheter une machine : réduisez d’abord ses pertes (le TRS montre où), puis, si besoin, ouvrez un poste de plus (le TRE montre qu’il reste du temps).'
      };
    }
  });
})();
