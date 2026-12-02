// Registre des fiches du mini-deck TRS : nom, partie (couleur), numéro affiché, ordre, pages du PDF.
const REG = {
 "trs-01": {
  "deck": "trs",
  "order": 1,
  "num": 1,
  "name": "Introduction aux cartes",
  "fam": 10,
  "section": "TRS · Introduction",
  "pages": [
   1,
   2
  ],
  "kind": "image"
 },
 "trs-02": {
  "deck": "trs",
  "order": 2,
  "num": 2,
  "name": "Comprendre le lean",
  "fam": 10,
  "section": "TRS · Introduction",
  "pages": [
   3,
   4
  ],
  "kind": "image"
 },
 "trs-03": {
  "deck": "trs",
  "order": 3,
  "num": 3,
  "name": "Introduction au TRS",
  "fam": 10,
  "section": "TRS · Introduction",
  "pages": [
   5,
   6
  ],
  "kind": "image"
 },
 "trs-04": {
  "deck": "trs",
  "order": 4,
  "num": 4,
  "name": "Le fil rouge",
  "fam": 10,
  "section": "TRS · Introduction",
  "pages": [
   7,
   8
  ],
  "kind": "image"
 },
 "trs-28": {
  "deck": "trs",
  "order": 5,
  "num": 5,
  "name": "La liste de lancement",
  "fam": 10,
  "section": "TRS · Introduction",
  "pages": [
   9,
   10
  ],
  "kind": "image"
 },
 "trs-05": {
  "deck": "trs",
  "order": 6,
  "num": 6,
  "name": "Pourquoi le TRS ?",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   11,
   12
  ],
  "kind": "image"
 },
 "trs-06": {
  "deck": "trs",
  "order": 7,
  "num": 7,
  "name": "La décomposition des temps",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   13,
   14
  ],
  "kind": "image"
 },
 "trs-07": {
  "deck": "trs",
  "order": 8,
  "num": 8,
  "name": "Les 3 taux",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   15,
   16
  ],
  "kind": "image"
 },
 "trs-08": {
  "deck": "trs",
  "order": 9,
  "num": 9,
  "name": "Les 6 grandes pertes",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   17,
   18
  ],
  "kind": "image"
 },
 "trs-09": {
  "deck": "trs",
  "order": 10,
  "num": 10,
  "name": "TRS, TRG, TRE",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   19,
   20
  ],
  "kind": "image"
 },
 "trs-10": {
  "deck": "trs",
  "order": 11,
  "num": 11,
  "name": "Exercice complet",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   21,
   22
  ],
  "kind": "image"
 },
 "trs-11": {
  "deck": "trs",
  "order": 12,
  "num": 12,
  "name": "On peut tricher avec le TRS",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   23,
   24
  ],
  "kind": "image"
 },
 "trs-12": {
  "deck": "trs",
  "order": 13,
  "num": 13,
  "name": "Ne jamais faire la moyenne",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   25,
   26
  ],
  "kind": "image"
 },
 "trs-13": {
  "deck": "trs",
  "order": 14,
  "num": 14,
  "name": "Se comparer à soi-même",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   27,
   28
  ],
  "kind": "image"
 },
 "trs-30": {
  "deck": "trs",
  "order": 15,
  "num": 15,
  "name": "Vos règles de calcul",
  "fam": 11,
  "section": "TRS · Comprendre",
  "pages": [
   29,
   30
  ],
  "kind": "image"
 },
 "trs-27": {
  "deck": "trs",
  "order": 16,
  "num": 16,
  "name": "Justifier le projet",
  "fam": 12,
  "section": "TRS · Lancer",
  "pages": [
   31,
   32
  ],
  "kind": "image"
 },
 "trs-17": {
  "deck": "trs",
  "order": 17,
  "num": 17,
  "name": "Le TRS n’est pas du flicage",
  "fam": 12,
  "section": "TRS · Lancer",
  "pages": [
   33,
   34
  ],
  "kind": "image"
 },
 "trs-18": {
  "deck": "trs",
  "order": 18,
  "num": 18,
  "name": "Le référent TRS",
  "fam": 12,
  "section": "TRS · Lancer",
  "pages": [
   35,
   36
  ],
  "kind": "image"
 },
 "trs-19": {
  "deck": "trs",
  "order": 19,
  "num": 19,
  "name": "Le projet pilote",
  "fam": 12,
  "section": "TRS · Lancer",
  "pages": [
   37,
   38
  ],
  "kind": "image"
 },
 "trs-14": {
  "deck": "trs",
  "order": 20,
  "num": 20,
  "name": "Le papier",
  "fam": 13,
  "section": "TRS · Mesurer",
  "pages": [
   39,
   40
  ],
  "kind": "image"
 },
 "trs-15": {
  "deck": "trs",
  "order": 21,
  "num": 21,
  "name": "Automatique ou semi-automatique",
  "fam": 13,
  "section": "TRS · Mesurer",
  "pages": [
   41,
   42
  ],
  "kind": "image"
 },
 "trs-16": {
  "deck": "trs",
  "order": 22,
  "num": 22,
  "name": "Comparatif des 3 méthodes",
  "fam": 13,
  "section": "TRS · Mesurer",
  "pages": [
   43,
   44
  ],
  "kind": "image"
 },
 "trs-20": {
  "deck": "trs",
  "order": 23,
  "num": 23,
  "name": "La liste des causes d’arrêt",
  "fam": 13,
  "section": "TRS · Mesurer",
  "pages": [
   45,
   46
  ],
  "kind": "image"
 },
 "trs-21": {
  "deck": "trs",
  "order": 24,
  "num": 24,
  "name": "Former les équipes",
  "fam": 13,
  "section": "TRS · Mesurer",
  "pages": [
   47,
   48
  ],
  "kind": "image"
 },
 "trs-22": {
  "deck": "trs",
  "order": 25,
  "num": 25,
  "name": "Les rituels",
  "fam": 14,
  "section": "TRS · Analyser et agir",
  "pages": [
   49,
   50
  ],
  "kind": "image"
 },
 "trs-24": {
  "deck": "trs",
  "order": 26,
  "num": 26,
  "name": "Le Pareto des arrêts",
  "fam": 14,
  "section": "TRS · Analyser et agir",
  "pages": [
   51,
   52
  ],
  "kind": "image"
 },
 "trs-25": {
  "deck": "trs",
  "order": 27,
  "num": 27,
  "name": "Du TRS au chantier",
  "fam": 14,
  "section": "TRS · Analyser et agir",
  "pages": [
   53,
   54
  ],
  "kind": "image"
 },
 "trs-23": {
  "deck": "trs",
  "order": 28,
  "num": 28,
  "name": "Du pilote au site",
  "fam": 14,
  "section": "TRS · Analyser et agir",
  "pages": [
   55,
   56
  ],
  "kind": "image"
 },
 "trs-26": {
  "deck": "trs",
  "order": 29,
  "num": 29,
  "name": "3 mois après",
  "fam": 14,
  "section": "TRS · Analyser et agir",
  "pages": [
   57,
   58
  ],
  "kind": "image"
 },
 "trs-29": {
  "deck": "trs",
  "order": 30,
  "num": 30,
  "name": "La FAQ du TRS",
  "fam": 15,
  "section": "TRS · Annexe",
  "pages": [
   59,
   60
  ],
  "kind": "image"
 }
};
