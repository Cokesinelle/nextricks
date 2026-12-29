/* Lot 2 : 720, 720 Double, 900, 900 Rodeo, Hurriken, Swing 900 (900 Hyper : voir lot11.mjs). Recalés image par image sur les vidéos Loopkicks (temps comptés depuis le décollage).
   Repères : lacet 270 = vers la gauche de l'image, 360 = face à nous (swing-900 : lacet + 250). */
import { figure, FRAPPES, BRAS } from '../briques.mjs';

// décollage debout, bras levés, genou gauche haut
const debout = (lacet, plus) => ['triche', { corps: [lacet, -10, 4], jg: [92, 34, 52], bg: [140, 50, 20], bd: [60, 80, 20], buste: [-2, 0, 14], ...plus }];
// la jambe gauche monte AVANT que le pied droit quitte le sol : retouche des poses -0,15 et -0,07 s de l'élan « triche »
const monter = (f, a, b) => { Object.assign(f.poses[6][1], { jg: [0, 26, 14], ...a }); Object.assign(f.poses[7][1], { jg: [62, 46, 10], ...b }); return f; };
// remplace la fin (après le contact) : poses en s après le contact ; pose = quand le pied libre se pose
const finir = (f, pied, poses) => { const t = f.poses.at(-4)[0]; f.poses.splice(-3, 2, ...poses.map(([u, p]) => [t + u, p])); f.appuis.at(-1)[1] = t + pied; return f; };

const hook = (p, lacet, plus) => [p, { jg: [54, 92, 3], jd: [10, 6, 34], buste: [10, 16, 10], ...BRAS.serres, pg: 20, precis: 1.6, couche: 62, vers: { g: [lacet, 66] }, ...plus }];
const surHook = (lacet, plus, apres) => ['d', { corps: [lacet, 16, 48], buste: 10, jambe: [24, -6, 10], libre: [20, 84, 6], fin: lacet + 60, bras: BRAS.serres, ...plus, apres: { corps: [lacet + 40, 14, 38], jg: [-8, 52, 74], ...BRAS.poitrine, ...apres } }];
const round = (p, couche, haut, plus) => [p, { jd: [84, 74, 2], jg: [40, 26, 60], buste: [4, -12], ...BRAS.poitrine, pd: 40, precis: 1.6, couche, vers: { d: [285, haut] }, ...plus }];
const surRound = (lacet, plus) => ['g', { corps: [lacet, -12, -28], buste: 6, jambe: [8, 8, 16], libre: [104, 34, 5], fin: lacet + 165, ...plus }];
// la jambe du round balaie devant, se pose vite et le corps finit dos à la cible, pieds écartés
const suiteRound = (f, L, bascule = -20) => {
  // garde finale : bassin reculé, sinon le centre de masse reste devant les pieds et le corps avance encore à la dernière image
  Object.assign(f.poses.at(-1)[1], { corps: [L + 165, -3, 0], buste: [5], jg: [22, 14, 30], jd: [18, 16, 30] });
  return finir(f, .24, [
  [.1, { corps: [L + 48, -4, bascule], buste: [12], b: [50, 60, 30], jg: [18, 8, 34], jd: [82, 36, 5] }],
  [.18, { corps: [L + 96, 8, bascule / 3], buste: [22], b: [50, 64, 24], jg: [26, 18, 48], jd: [44, 38, 10] }],
  [.27, { corps: [L + 140, 20, 0], buste: [34], b: [34, 60, 24], jg: [48, 24, 62], jd: [44, 30, 46] }],
  [.55, { corps: [L + 157, 3, 0], buste: [14], b: [28, 32, 60], jg: [30, 17, 44], jd: [24, 20, 40] }]]);
};

export default {
  'k-720': finir(monter(figure({ nom: '720', elan: debout(330), vol: .52, tours: { vrille: 1, salto: .2 },
    air: [[.14, { jg: [76, 40, 60], jd: [2, 8, 16], bg: [110, 70, 20], bd: [60, 80, 20], couche: 8 }], [.34, { jg: [84, 20, 100], jd: [14, 8, 46], bg: [50, 40, 60], bd: [40, 50, 60], couche: 16 }], [.56, { jg: [66, 44, 72], jd: [28, 10, 64], buste: [34, 12, 10], ...BRAS.serres, couche: 50 }], hook(.8, 325)],
    rec: surHook(690, { amorti: 1.25 }, { buste: [16, 10, 0] }) })), .5, [[.19, { corps: [728, 16, 40], buste: [16, 12, 0], ...BRAS.poitrine, jd: [60, 0, 84], jg: [-4, 50, 84] }], [.34, { corps: [738, 16, 30], buste: [20, 10, 0], ...BRAS.poitrine, jd: [58, 4, 88], jg: [-14, 34, 76] }], [.56, { corps: [746, 8, 6], buste: [16], ...BRAS.garde, jd: [38, 8, 54], jg: [-6, 14, 40] }]]),
  'k-720-double': finir(monter(figure({ nom: '720 Double', elan: debout(310, { corps: [310, -22, 8], jg: [118, 22, 4], bg: [150, 40, 20] }), vol: .56, tours: { vrille: 1, salto: .3 },
    air: [[.1, { jg: [108, 34, 4], jd: [6, 14, 30], bg: [90, 70, 16], bd: [50, 80, 16], couche: 26 }], [.25, { jg: [74, 66, 5], jd: [34, 30, 70], bg: [60, 70, 20], bd: [40, 70, 20], couche: 34 }], [.42, { jg: [74, 16, 84], jd: [18, 8, 22], buste: [44, 6, 10], ...BRAS.serres, couche: 44 }], [.6, { jg: [56, 50, 40], jd: [30, 10, 50], buste: [44, 12, 10], ...BRAS.serres, couche: 74 }], hook(.76, 312, { couche: 80, buste: [20, 16, 10] })],
    rec: surHook(708, { corps: [708, 26, 58], libre: [8, 78, 6] }) }), { jg: [26, 24, 12] }, { jg: [96, 30, 5] }), .5, [
    [.17, { corps: [738, 26, 54], buste: [16, 8, 0], ...BRAS.poitrine, jd: [66, -2, 66], jg: [-6, 66, 24] }], [.32, { corps: [752, 26, 44], buste: [20, 6, 0], ...BRAS.poitrine, jd: [70, 2, 76], jg: [-20, 44, 56] }], [.56, { corps: [762, 10, 8], buste: [16], ...BRAS.garde, jd: [40, 8, 56], jg: [-6, 14, 40] }]]),
  'k-900': suiteRound(monter(figure({ nom: '900', elan: debout(330, { corps: [330, -6, -8], jg: [60, 40, 66] }), vol: .52, tours: { vrille: 1.1 },
    air: [[.25, { jg: [60, 24, 90], jd: [10, 12, 60], bg: [110, 40, 50], bd: [60, 40, 80], couche: 8 }], [.46, { jg: [82, 18, 96], jd: [80, 22, 104], ...BRAS.poitrine, couche: 14 }], round(.78, 44, 68)],
    rec: surRound(755) }), {}, { jg: [44, 44, 40] }), 755),
  // la main GAUCHE attrape le pied gauche derrière, entre 0,08 et 0,25 s, puis le lâche pour le round
  'k-900-rodeo': suiteRound(monter(figure({ nom: '900 Rodeo', elan: debout(350, { jg: [88, 40, 40], bg: [100, 70, 20] }), vol: .57, tours: { vrille: 1.1 },
    air: [[.1, { jg: [48, 32, 96], jd: [2, 12, 30], bg: [30, 60, 20], bd: [30, 70, 30] }], [.25, { jg: [-10, 18, 140], jd: [0, 16, 76], bg: [-36, 4, 4], bd: [-10, 40, 24], buste: [-4, -16] }], [.38, { jg: [-14, 18, 142], jd: [6, 20, 100], bg: [-36, 4, 4], bd: [10, 60, 30], buste: [-2, -16] }], [.6, { jg: [28, 14, 50], jd: [84, 20, 96], ...BRAS.poitrine, buste: [6] }], round(.86, 38, 68, { jg: [16, 10, 24] })],
    rec: surRound(760, { corps: [760, -12, -26], libre: [106, 38, 4] }) }), {}, { jg: [76, 44, 20] }), 760),
  // trois kicks de la jambe gauche, un par tour ; buste droit, jambe droite pendante ; au dernier le buste tombe devant
  'k-hurriken': finir(monter(figure({ nom: 'Hurriken Kick', elan: debout(355, { jg: [98, 46, 5], bg: [90, 60, 60] }), vol: .57, tours: { vrille: 1.7 },
    air: [[.24, { jg: [70, 46, 64], jd: [2, 4, 14], ...BRAS.poitrine, couche: 8 }], [.5, { jg: [106, 50, 4], jd: [2, 4, 12], ...BRAS.poitrine, precis: 1.6, couche: 12 }], [.76, { jg: [70, 48, 60], jd: [6, 4, 20], ...BRAS.poitrine, couche: 16 }]],
    rec: ['d', { corps: [1015, 10, 22], buste: 18, jambe: [18, -2, 14], libre: [98, 58, 5], fin: 1150, bras: BRAS.poitrine, pose: { precis: 1.6 } }] }), { jg: [28, 40, 8], b: [120, 50, 40], bg: null, bd: null }, { jg: [88, 44, 5] }), .44, [
    [.12, { corps: [1072, 22, 36], buste: [18], ...BRAS.poitrine, jd: [44, 2, 48], jg: [40, 80, 5] }], [.24, { corps: [1096, 24, 36], buste: [20], ...BRAS.poitrine, jd: [62, 2, 74], jg: [-4, 56, 14] }], [.46, { corps: [1112, 12, 10], buste: [18], ...BRAS.garde, jd: [44, 6, 60], jg: [-10, 20, 36] }]]),
  // on arrive dans l'autre sens et on se retourne, dos à nous, sur le pied gauche ; puis le corps se couche en vrillant, round buste à plat
  'k-swing-900': (() => {
    const L = 505, f = figure({ nom: 'Swing 900', elan: ['swing', { corps: [20, -16, 0], jd: [30, 26, 84], bg: [140, 34, 44], bd: [120, 40, 50] }], vol: .54, tours: { vrille: 1.4, salto: .2 },
      air: [[.24, { jg: [10, 12, 60], jd: [34, 14, 110], ...BRAS.serres, couche: 28 }], [.46, { jg: [40, 16, 90], jd: [66, 20, 110], ...BRAS.serres, couche: 74 }], round(.76, 70, 68, { vers: { d: [45, 68] }, jg: [46, 34, 112] }), [.93, { jg: [20, 16, 40] }]],
      rec: surRound(L, { corps: [L, -14, -38] }), vue: 4.87 });
    const elan = [[-160, 0], [-160, 12], [-158, 10], [-150, 10], [-128, 0], [-62, 0]];
    elan.forEach(([y, p], i) => { f.poses[i][1].corps = [y, p, 0]; });
    Object.assign(f.poses[4][1], { jd: [-6, 20, 30], bg: [60, 50, 20], bd: [30, 60, 20] }); Object.assign(f.poses[5][1], { jd: [34, 44, 14], b: [120, 46, 24] });
    f.appuis[2][2] = f.appuis[3][2] - .32; f.appuis[3][1] = f.appuis[3][2] - .38;
    return suiteRound(f, L, -34);
  })(),
};
