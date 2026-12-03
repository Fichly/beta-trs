/* =====================================================================
   Fichly · Le TRS — déclic du module 1 « Ce que mesure le TRS » (format « scène », 22/11/2026)
   « Le compte de Thomas » (moteur : communs/scene.js)
   Claire est sûre que la presse P4 tourne toute la journée. Thomas la suit pendant un poste de 8 heures. En haut,
   la ligne de temps du poste se couvre de ce qu'il voit (le changement de série, les pannes, les micro-arrêts,
   les pièces mauvaises) ; en bas, « le compte de Thomas » : la barre verte des bonnes pièces à vitesse normale
   rétrécit, les pertes s'empilent à droite. Les compteurs : le temps de bonnes pièces (de 8 h à 4 h 58) et le TRS
   (de 100 % à 62 %). À la fin : 182,5 minutes de capacité cachée, la machine et son organisation, pas les personnes.
   Sources (module 1 et chiffres des modules 2-3) : poste de 8 h (480 min) ; changement de série 2 h ; pannes et
   réglages 30 min ; 3 300 pièces possibles en 330 min à 10 par minute, 3 036 produites (26,4 min de vitesse perdue) ;
   2 975 bonnes, 61 mauvaises (61 × 6 s ≈ 6,1 min) ; 297,5 min utiles ≈ 5 h ; TRS 297,5 ÷ 480 ≈ 62 % ; 38 % perdus,
   capacité cachée ; avant d'acheter une nouvelle presse ; le TRS ne mesure pas l'effort des personnes, ce n'est pas
   un chiffre pour faire joli. Inventés : la place des pannes dans le poste (12, 10 et 8 min), les mauvaises
   réponses. 6 gestes.
   ===================================================================== */
(function () {
  'use strict';
  if (!window.WB1H || typeof window.WB1H.scene !== 'function') return;

  var INK = '#231f20', GRIS = '#b9b4b5', VERT = '#80ae66', ROUGE = '#ea7773', ORANGE = '#f2a35e', JAUNE = '#f3cb46', INDIGO = '#3c4399';
  var X0 = 40, K = 640 / 480;   // 480 minutes = 640 px
  function x(m) { return X0 + m * K; }
  function hm(v) { var m = Math.round(v); return Math.floor(m / 60) + ' h ' + (m % 60 < 10 ? '0' : '') + (m % 60); }
  function mn(v) { return (Math.round(v * 10) / 10).toString().replace('.', ',') + ' min'; }
  function t(xx, y, s, o) {
    o = o || {};
    return '<text x="' + xx + '" y="' + y + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + ' font-size="' + (o.f || 12.5) + '"' +
      (o.b ? ' font-weight="' + o.b + '"' : '') + (o.i ? ' font-style="italic"' : '') + ' fill="' + (o.c || INK) + '">' + s + '</text>';
  }

  /* Les pannes et réglages dans le poste (début, durée) ; micro-arrêts et pièces mauvaises : repères illustratifs */
  var PANNES = [[250, 12], [330, 10], [420, 8]];
  var MICRO = [22, 41, 58, 205, 228, 241, 276, 297, 312, 348, 366, 381, 398, 437, 452, 466];
  var MAUVAISES = [12, 196, 214, 290, 355, 409, 446, 471];

  function dessin(e, o) {
    var s = '<svg viewBox="0 0 720 270" focusable="false" aria-hidden="true" font-family="Inter, system-ui, sans-serif">';
    /* 1. Le poste, tel que Thomas l'observe */
    s += t(X0, 22, 'Le poste de la presse P4, observé par Thomas', { f: 14, b: 700 });
    s += '<rect x="' + X0 + '" y="34" width="640" height="40" rx="6" fill="#edf7e7" stroke="' + INK + '" stroke-width="1.5"/>';
    if (!e.vu.serie) s += t(360, 59, '« Elle tourne toute la journée », dit Claire', { a: 'middle', f: 13, i: 1 });
    if (e.vu.micro) MICRO.forEach(function (m) { s += '<rect x="' + (x(m) - 1.5) + '" y="35" width="3" height="38" fill="' + ORANGE + '"/>'; });
    if (e.vu.qualite) MAUVAISES.forEach(function (m) { s += '<circle cx="' + x(m) + '" cy="40" r="4" fill="' + JAUNE + '" stroke="' + INK + '" stroke-width="1"/>'; });
    if (e.vu.serie) {
      s += '<rect x="' + x(70) + '" y="34" width="' + (120 * K) + '" height="40" fill="' + ROUGE + '" stroke="' + INK + '" stroke-width="1.5"/>' +
        t(x(130), 51, 'Changement de série', { a: 'middle', b: 700 }) + t(x(130), 67, '2 h', { a: 'middle', b: 700 });
    }
    if (e.vu.pannes) PANNES.forEach(function (p) { s += '<rect x="' + x(p[0]) + '" y="34" width="' + (p[1] * K) + '" height="40" fill="' + ROUGE + '" stroke="' + INK + '" stroke-width="1"/>'; });
    for (var h = 0; h <= 8; h++) {
      s += '<line x1="' + x(h * 60) + '" x2="' + x(h * 60) + '" y1="74" y2="80" stroke="' + INK + '"/>' + t(x(h * 60), 94, h + ' h', { a: 'middle', f: 12 });
    }
    /* 2. Le compte de Thomas : les bonnes pièces à gauche, les pertes empilées à droite */
    s += t(X0, 132, 'Le compte de Thomas, sur les 480 minutes prévues', { f: 14, b: 700 });
    if (!e.compte) {
      s += '<rect x="' + X0 + '" y="144" width="640" height="40" rx="6" fill="#ffffff" stroke="' + GRIS + '" stroke-width="2" stroke-dasharray="6 5"/>' +
        t(360, 169, 'Le compte reste à faire', { a: 'middle', f: 13, c: '#6f6a6b' });
    } else {
      var bon = 480 - e.arrets - e.vitesse - e.qualite, cur = X0;
      var parts = [['bon', bon, '#c3e0b4', VERT], ['arrets', e.arrets, ROUGE, INK], ['vitesse', e.vitesse, ORANGE, INK], ['qualite', e.qualite, JAUNE, INK]];
      parts.forEach(function (p) {
        if (!p[1]) return;
        s += '<rect x="' + cur + '" y="144" width="' + (p[1] * K) + '" height="40" fill="' + p[2] + '" stroke="' + p[3] + '" stroke-width="1.5"/>';
        cur += p[1] * K;
      });
      s += t(X0 + 10, 169, 'Bonnes pièces : ' + mn(bon), { b: 700 });
      var xa = x(bon), xv = x(bon + e.arrets), xq = x(bon + e.arrets + e.vitesse);
      s += t((xa + xv) / 2, 169, 'Arrêts : ' + hm(e.arrets), { a: 'middle', b: 700 });
      if (e.vitesse) {
        var cv = (xv + xq) / 2;
        s += '<path d="M' + cv + ' 184 V' + (e.qualite ? 196 : 198) + '" stroke="' + INK + '" stroke-width="1.5"/>' + t(cv + (e.qualite ? -4 : 4), 210, 'Vitesse : ' + mn(e.vitesse), { a: e.qualite ? 'end' : 'end', b: 700 });
      }
      if (e.qualite) {
        var cq = (xq + x(480)) / 2;
        s += '<path d="M' + cq + ' 184 V214" stroke="' + INK + '" stroke-width="1.5"/>' + t(cq, 226, 'Qualité : ' + mn(e.qualite), { a: 'end', b: 700 });
      }
    }
    if (e.cache) {
      var xb = x(297.5);
      s += '<path d="M' + xb + ' 234 v8 H' + x(480) + ' v-8" fill="none" stroke="' + INDIGO + '" stroke-width="2.5"/>' +
        t((xb + x(480)) / 2, 260, 'Capacité cachée : 182,5 min, 38 % du poste', { a: 'middle', b: 800, f: 13, c: INDIGO });
    }
    if (e.machine) s += t(X0, 212, 'Le TRS mesure la machine et son organisation,', { f: 12.5, b: 600 }) + t(X0, 228, 'jamais les personnes.', { f: 12.5, b: 600 });
    return s + '</svg><p class="sc-legende">En rouge : les arrêts. En orange : la vitesse perdue (micro-arrêts, ralentissements). En jaune : les pièces mauvaises. Chiffres fictifs.</p>';
  }

  window.WB1H.scene(1, {
    titre: 'Le compte de Thomas',
    consigne: 'Claire est formelle : « Cette presse tourne toute la journée. » Suivez la presse P4 avec Thomas, pendant un poste de 8 heures, et faites le compte.',
    minutes: 3,
    compteurs: [
      { k: 'bon', label: 'Bonnes pièces, à vitesse normale', format: hm, sous: 'sur les 8 heures prévues', ton: 'v' },
      { k: 'trs', label: 'TRS', format: function (v) { return Math.round(v) + ' %'; }, sous: 'ce qu’elle a produit de bon ÷ ce qu’elle aurait pu produire', ton: 'bf' }
    ],
    etat: function () { return { bon: 480, trs: 100, arrets: 0, vitesse: 0, qualite: 0, compte: false, vu: {}, cache: false, machine: false }; },
    dessin: dessin,
    alt: function (e) {
      return 'Le poste de 8 heures de la presse P4. Temps de bonnes pièces, à vitesse normale : ' + hm(e.bon) + '. Arrêts : ' + e.arrets +
        ' min, vitesse perdue : ' + String(e.vitesse).replace('.', ',') + ' min, pièces mauvaises : ' + String(e.qualite).replace('.', ',') + ' min. TRS : ' + Math.round(e.trs) + ' %.';
    },
    etapes: [
      { id: 'serie', k: 'Premier constat · Les arrêts',
        q: 'Après une heure de production, la presse s’arrête pour un changement de série. Elle repart deux heures plus tard. Dans le compte de Thomas, ces deux heures…',
        options: [
          { t: 'Ne comptent pas : un changement de série fait partie du travail normal',
            why: 'C’est tentant : le changement de série est prévu, il faut bien le faire. Mais pendant ces deux heures, la presse ne produit aucune pièce. Le TRS compte tout ce qui l’empêche de produire.' },
          { t: 'Sont perdues : pendant deux heures, la presse n’a produit aucune pièce', ok: true,
            why: 'Deux heures sans une seule pièce. Il ne reste que 6 heures de bonnes pièces possibles, et le TRS tombe déjà à 75 %.' },
          { t: 'Comptent à moitié : Jules, le régleur, a travaillé dur pendant ce temps',
            why: 'Jules a sûrement travaillé dur. Mais le TRS ne mesure pas l’effort des personnes : il regarde ce que la presse produit de bon.' }
        ],
        effet: function (e) { e.vu.serie = 1; e.compte = true; e.arrets = 120; e.bon = 360; e.trs = 75; } },
      { id: 'pannes', k: 'Premier constat · Les arrêts, suite',
        q: 'Puis deux petites pannes et un réglage : 12, 10 et 8 minutes. Claire hausse les épaules : « Ça, c’est la vie normale d’un atelier. » Que fait Thomas ?',
        options: [
          { t: 'Il cherche d’abord qui a provoqué les pannes',
            why: 'Le TRS sert à trouver où agir, jamais à chercher un coupable. Thomas regarde la presse, pas les personnes.' },
          { t: 'Il les laisse de côté : chacune dure moins d’un quart d’heure',
            why: 'Une par une, elles semblent négligeables. Mises bout à bout, elles font 30 minutes sans produire.' },
          { t: 'Il les ajoute au compte : 30 minutes de plus sans produire', ok: true,
            why: 'Pris un par un, ces arrêts n’ont rien de spectaculaire. C’est leur somme qui compte : 2 h 30 d’arrêts en tout sur le poste.' }
        ],
        effet: function (e) { e.vu.pannes = 1; e.arrets = 150; e.bon = 330; e.trs = 68.75; } },
      { id: 'vitesse', k: 'Deuxième constat · La vitesse',
        q: 'Pendant ses 330 minutes de marche, la presse aurait dû faire 3 300 pièces, à 10 par minute. Micro-arrêts, ralentissements : elle en a fait 3 036. Combien de minutes perdues ?',
        options: [
          { t: 'Aucune : pendant ce temps, la presse tournait',
            why: 'Elle tournait, mais moins vite qu’elle ne le devrait. Ces pièces qui manquent, c’est du temps perdu en vitesse.' },
          { t: 'Environ 26 minutes : 264 pièces manquantes, à 10 par minute', ok: true,
            why: '3 300 − 3 036 = 264 pièces manquantes, soit 26,4 minutes. Des pertes de quelques secondes, invisibles une par une.' },
          { t: '264 minutes : une minute par pièce manquante',
            why: 'Attention aux unités : la presse fait 10 pièces par minute. 264 pièces, c’est 26,4 minutes.' }
        ],
        effet: function (e) { e.vu.micro = 1; e.vitesse = 26.4; e.bon = 303.6; e.trs = 63.25; } },
      { id: 'qualite', k: 'Troisième constat · La qualité',
        q: 'Sur les 3 036 pièces, 61 sont mauvaises : à jeter ou à reprendre. À 6 secondes la pièce, le temps passé à les fabriquer…',
        options: [
          { t: 'Compte comme du bon temps : la presse a tourné à sa vitesse',
            why: 'La presse a tourné, oui, mais pour faire des pièces dont le client ne veut pas. Ce temps-là ne l’a pas servi.' },
          { t: 'Ne compte pas : les pièces reprises seront quand même vendues',
            why: 'Une pièce reprise demande du travail en plus, et sa première fabrication n’a pas servi le client. C’est une perte de qualité.' },
          { t: 'Est perdu : environ 6 minutes qui n’ont pas servi le client', ok: true,
            why: '61 × 6 s = 366 s, soit 6,1 minutes. Il reste 297,5 minutes de bonnes pièces : environ 5 heures sur 8. Le TRS est d’environ 62 %.' }
        ],
        effet: function (e) { e.vu.qualite = 1; e.qualite = 6.1; e.bon = 297.5; e.trs = 297.5 / 4.8; } },
      { id: 'cache', k: 'Le TRS',
        q: 'Environ 5 heures de bonnes pièces sur 8 : un TRS d’environ 62 %. La direction parle déjà d’acheter une nouvelle presse. Que propose Thomas ?',
        options: [
          { t: 'Regarder d’abord ce que l’on perd sur la P4 : 38 % du poste', ok: true,
            why: 'Ces 182,5 minutes perdues sont une capacité cachée : une usine dans l’usine. La presse, l’équipe et l’atelier existent déjà.' },
          { t: 'Acheter vite : un TRS de 62 %, c’est très grave',
            why: '62 %, c’est fréquent. Et c’est plutôt une bonne nouvelle : près de 3 heures par poste sont à récupérer, sans rien acheter.' },
          { t: 'Demander à l’équipe de travailler plus vite',
            why: 'Les pertes viennent des arrêts, de la vitesse et des défauts de la presse : de la machine et de son organisation, pas de l’allure des personnes.' }
        ],
        effet: function (e) { e.cache = true; } },
      { id: 'machine', k: 'Ce que le TRS n’est pas',
        q: 'Le directeur veut afficher le TRS de chaque équipe dans l’atelier, « pour voir qui travaille bien ». Qu’en dit Thomas ?',
        options: [
          { t: 'Bonne idée : un beau chiffre affiché motive l’équipe',
            why: 'Le TRS n’est pas un chiffre pour faire joli. Affiché seul, 62 % ne dit pas quoi faire : ce qui compte, c’est d’où viennent les pertes.' },
          { t: 'Le TRS mesure la machine et son organisation, pas les personnes', ok: true,
            why: 'Une presse peut avoir un mauvais TRS avec une équipe qui ne ménage pas sa peine. Le TRS sert à trouver où agir, jamais à chercher un coupable.' },
          { t: 'Bonne idée, à condition de comparer les équipes chaque jour',
            why: 'Comparer des équipes avec le TRS, c’est s’en servir pour juger les personnes. Il mesure les arrêts, la vitesse et les défauts de la machine.' }
        ],
        effet: function (e) { e.machine = true; } }
    ],
    fin: function (e) {
      return {
        titre: '8 heures prévues, environ 5 heures de bonnes pièces : un TRS d’environ 62 %',
        html: '<div class="sc-compare">' +
          '<div class="sc-barre sc-bf"><span>Ce que croyait Claire : 480 minutes de production</span><i><b style="width:100%"></b></i></div>' +
          '<div class="sc-barre sc-v"><span>Ce que la presse a produit de bon : 297,5 minutes, environ 62 %</span><i><b style="width:' + (100 * 297.5 / 480) + '%"></b></i></div>' +
          '<div class="sc-barre sc-r"><span>La capacité cachée : 182,5 minutes par poste, 38 %</span><i><b style="width:' + (100 * 182.5 / 480) + '%"></b></i></div></div>',
        reflexe: 'Avant d’acheter une machine, regardez ce que vous perdez sur celle que vous avez. Le TRS mesure la machine et son organisation, jamais les personnes.'
      };
    }
  });
})();
