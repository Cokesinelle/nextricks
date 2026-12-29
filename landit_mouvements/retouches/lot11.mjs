/* Lot 11 : 900 Hyper et 900 Swipe, un seul et même kick VERTICAL. Règle de l'utilisateur (elle fait foi) : la seule différence est la jambe
   de frappe après la frappe ; Hyper : elle se replie ; Swipe : elle reste tendue jusqu'à la réception.
   Calé sur la vidéo Loopkicks « Cheat 900 Hyper » (loopkickstricking.com/tricks/cheat-900-hyper, ralenti environ 2 fois) : genou gauche haut au
   décollage, les deux genoux groupés, kick de la droite haut à 60 % du vol, réception sur la droite, vol 0,55 s, la gauche se pose 0,36 s après.
   Le buste est tenu plus droit que sur la vidéo (moins de 30° au lieu d'environ 40° après le kick) : demande « quasiment à la verticale ».
   Remplace le 900 Hyper de lot2.mjs et le 900 Swipe de lot6.mjs, retirés. */
import { figure, BRAS } from '../briques.mjs';

// mêmes aides que lot2.mjs, non exportées là-bas
const debout = (lacet, plus) => ['triche', { corps: [lacet, -8, 2], jg: [92, 34, 52], bg: [140, 50, 20], bd: [60, 80, 20], buste: [-2, 0, 14], ...plus }];
// la jambe gauche monte AVANT que le pied droit quitte le sol : retouche des poses -0,15 et -0,07 s de l'élan « triche »
const monter = (f, a, b) => { Object.assign(f.poses[6][1], { jg: [0, 26, 14], ...a }); Object.assign(f.poses[7][1], { jg: [62, 46, 10], ...b }); return f; };
// remplace la fin (après le contact) : poses en s après le contact ; pose = quand le pied libre se pose
const finir = (f, pied, poses) => { const t = f.poses.at(-4)[0]; f.poses.splice(-3, 2, ...poses.map(([u, p]) => [t + u, p])); f.appuis.at(-1)[1] = t + pied; return f; };

const garde = { bg: [88, 16, 128], bd: [94, 18, 128] }; // mains au visage, coudes serrés
const L = 920; // lacet à la réception : 540° en l'air

// jambe = ce que fait la droite après la frappe : à 74 % et 88 % du vol, au contact, et 0,1 s après ; tout le reste est commun
const kick900 = (infos, jambe) => finir(monter(figure({ ...infos, elan: debout(385), vol: .55, tours: { vrille: 1.5, salto: 0 },
  air: [[.18, { jg: [86, 20, 84], jd: [6, 12, 40], ...garde, couche: 8 }],
    [.42, { jg: [84, 14, 100], jd: [80, 14, 104], ...garde, couche: 10 }],
    // le kick : jambe droite tendue au-dessus de la tête, le buste ne part en arrière que pour contre-balancer
    [.6, { jg: [76, 16, 96], jd: [134, 40, 2], buste: [0, -4], ...garde, pd: 40, precis: 1.6, couche: 12, vers: { d: [285, 70] } }],
    // la frappe est tenue un instant, jambe tendue, dans les deux figures
    [.64, { jd: [128, 46, 0], buste: [-8], couche: 6, precis: 1.6 }],
    [.76, { jg: [56, 22, 96], jd: jambe.apres, bg: [50, 60, 60], bd: [44, 66, 60], buste: [-10], couche: 0, p: 30 }],
    [.88, { jg: [-6, 24, 92], jd: jambe.descente, bg: [36, 76, 26], bd: [30, 80, 26], buste: [-10], couche: 2 }]],
  rec: ['d', { corps: [L, 4, 0], buste: 6, jambe: jambe.contact, libre: [-24, 26, 80], fin: L + 185 }] })), .36, [
  [.1, { corps: [L + 55, 16, 0], buste: [16], b: [50, 60, 40], jd: jambe.amorti, jg: [-16, 30, 74] }],
  [.2, { corps: [L + 105, 16, 0], buste: [18], b: [46, 44, 60], jd: [58, 8, 70], jg: [-24, 24, 52] }],
  [.38, { corps: [L + 160, 8, 0], buste: [14], ...BRAS.garde, jd: [44, 14, 54], jg: [-8, 24, 30] }],
  [.7, { corps: [L + 184, 3, 0], buste: [9], ...BRAS.garde, jd: [28, 14, 34], jg: [-10, 18, 28] }]]);

export default {
  // vidéo : la jambe se replie aussitôt après la frappe, puis redescend chercher le sol
  'k-900-hyper': kick900({ nom: '900 Hyper' }, { apres: [78, 36, 112], descente: [40, 14, 64], contact: [20, 5, 20], amorti: [50, 6, 56] }),
  // la même jambe reste tendue : elle balaie et descend droite, et ne plie qu'au sol pour amortir
  'k-900-swipe': kick900({ nom: '900 Swipe', approx: true }, { apres: [92, 54, 3], descente: [50, 24, 3], contact: [20, 5, 8], amorti: [44, 6, 40] })
};
