/* Lot 8 : snapu et compagnie, blaster. Poses relevées sur les vidéos Loopkicks. */
import { figure, BRAS } from '../briques.mjs';

// fin de figure écrite à la main : remplace les poses et l'instant du 2e pied après le contact (secondes après la réception)
const finir = (fig, pied, poses) => {
  const t0 = fig.appuis.findLast(a => a[0] === pied)[1] - .52, q = fig.poses.filter(([t]) => t < t0 + .1);
  return { ...fig, appuis: fig.appuis.map(a => a[0] === pied && a[1] > t0 ? [pied, t0 + poses[0], a[2]] : a), poses: [...q, ...poses.slice(1).map(([t, p]) => [t0 + t, p])] };
};

// départ et élan plongés de la famille raiz, copiés de figures/renversees.mjs
const plonge = (corps, plus) => ['triche', { corps, buste: [6, 0, 24], bg: [20, 100, 10], bd: [70, 30, 15], jg: [-20, 46, 6], jd: [54, 4, 5], ...plus }];
const PLONGE = [[.91, 26, 0, { buste: [38, 0, -4], jd: [58, 8, 60] }], [1, 46, 2, { buste: [30, 0, 8], bg: [24, 56, 14], bd: [70, 30, 16], jg: [-6, 24, 26], jd: [70, 5, 50] }],
  [1.08, 54, 12, { buste: [14, 0, 18], bg: [20, 92, 12], bd: [70, 30, 15], jg: [-16, 40, 12], jd: [66, 4, 26] }]];
const plongee = o => { const f = figure(o); for (const [t, salto, bascule, reste] of PLONGE) { const q = f.poses.find(x => Math.abs(x[0] - t) < .005)[1]; Object.assign(q, reste, { corps: [q.corps[0], salto, bascule] }); } return f; };

export default {
  // kick au-dessus du corps couché, deux vrilles genoux serrés, réception gauche très fléchie en finissant de tourner
  'k-double-snapu': finir(plongee({ nom: 'Double Snapu', vue: 1.25, elan: plonge([231, 45, 38]), vol: .67, tours: { salto: .68, vrille: 3.03, moment: [-.26, .66, -.71] },
    air: [[.18, { buste: [-16, 0, 10], bg: [60, 60, 40], bd: [70, 20, 70], jg: [13, 26, 6], jd: [18, 18, 78], p: 35 }], [.36, { buste: [1], ...BRAS.poitrine, jg: [13, 14, 12], jd: [44, 80, 4], p: 40, precis: 1.6 }], [.52, { buste: [6], ...BRAS.serres, jg: [52, 5, 78], jd: [62, 5, 84] }], [.72, { buste: [16], ...BRAS.serres, jg: [54, 5, 82], jd: [70, 5, 98] }], [.88, { buste: [8], ...BRAS.serres, jg: [12, 4, 16], jd: [34, 14, 54] }]],
    rec: ['g', { corps: [270, -13, 31], buste: 14, libre: [48, 14, 104] }] }),
    'pid', [.28, [.15, { corps: [318, 32, 6], buste: [26], tete: [-12], bg: [50, 60, 40], bd: [30, 60, 50], jg: [84, 10, 92], jd: [92, 16, 126] }], [.3, { corps: [350, 34, 0], buste: [22], tete: [-14], bg: [84, 20, 20], bd: [70, 30, 40], jg: [98, 8, 126], jd: [112, 12, 114] }], [.62, { corps: [386, 18, 0], buste: [18], tete: [0], bg: [50, 24, 70], bd: [40, 30, 78], jg: [28, 8, 66], jd: [62, 9, 66] }], [1.15, { corps: [396, 0, 0], buste: [6], ...BRAS.garde, jg: [-13, 8, 15], jd: [15, 8, 14] }]]),
  // snapu qui continue jusqu'à l'autre jambe : réception droite ; la jambe gauche reste pliée derrière puis se pose
  'k-snapu-hyper': finir(plongee({ nom: 'Snapu Hyper', approx: true, vue: 1.25, elan: plonge([216, 33, 38]), vol: .65, tours: { salto: .82, vrille: 2.03, moment: [-.72, .69, -.52] },
    air: [[.24, { buste: [-18, 0, 10], bg: [60, 70, 30], bd: [70, 20, 60], jg: [-2, 20, 6], jd: [16, 14, 70], p: 35 }], [.38, { buste: [-6], bg: [50, 50, 70], bd: [50, 20, 90], jg: [4, 14, 8], jd: [60, 40, 70] }], [.5, { buste: [4], ...BRAS.poitrine, jg: [6, 14, 8], jd: [36, 86, 3], p: 40, precis: 1.6 }], [.66, { buste: [14], ...BRAS.serres, jg: [40, 8, 60], jd: [60, 12, 70] }], [.84, { buste: [8], ...BRAS.serres, jg: [50, 8, 70], jd: [30, 6, 30] }]],
    rec: ['d', { corps: [349, 3, 10], buste: 24, libre: [20, 14, 74] }] }),
    'pig', [.44, [.1, { jg: [22, 14, 104] }], [.2, { corps: [398, 18, 4], buste: [32], b: [40, 48, 40], jd: [66, 6, 78], jg: [20, 13, 62] }], [.44, { corps: [402, 8, 0], buste: [20], jd: [36, 8, 52], jg: [-12, 11, 40] }], [.62, { corps: [404, 3, 0], buste: [14], bg: [34, 28, 74], bd: [40, 24, 78], jd: [26, 8, 36], jg: [-12, 10, 28] }], [1.15, { corps: [405, 0, 0], buste: [6], ...BRAS.garde, jd: [15, 8, 14], jg: [-13, 8, 15] }]]),
  // snapu entier (la vrille comprise), puis hook gauche buste à plat juste après la réception, comme le Snapu Hyperhook de Loopkicks
  'k-snapuknife': finir(plongee({ nom: 'Snapuknife', approx: true, vue: 1.25, elan: plonge([212, 25, 46]), vol: .65, tours: { salto: .69, vrille: 1.89, moment: [-.2, .7, -.62] },
    air: [[.23, { buste: [-18, 0, 10], bg: [60, 70, 30], bd: [70, 20, 60], jg: [2, 27, 8], jd: [6, 28, 64], p: 35 }], [.35, { buste: [-12], bg: [50, 50, 70], bd: [50, 20, 90], jg: [6, 22, 6], jd: [50, 40, 74], couche: 82 }], [.47, { buste: [6], ...BRAS.poitrine, jg: [6, 16, 8], jd: [37, 82, 6], couche: 82, p: 40, precis: 1.6 }], [.62, { buste: [8], ...BRAS.serres, jg: [34, 5, 64], jd: [48, 5, 69] }], [.82, { buste: [20, 8, 0], ...BRAS.serres, jg: [58, 26, 88], jd: [32, 2, 16] }]],
    rec: ['d', { corps: [269, 36, 2], buste: 20, jambe: [36, 4, 14], libre: [100, 32, 50] }] }),
    'pig', [.72, [.09, { corps: [322, 44, -8], buste: [40], bg: [60, 40, 70], bd: [40, 60, 40], jd: [70, 6, 42], jg: [140, 34, 6], pg: 10, precis: 1.6 }], [.19, { corps: [356, 52, 0], buste: [32], bg: [80, 20, 40], bd: [50, 60, 40], jd: [82, 6, 50], jg: [24, 100, 4], pg: 10, precis: 1.6 }], [.28, { corps: [372, 62, 0], buste: [20], bg: [80, 20, 40], bd: [50, 50, 50], jd: [90, 6, 50], jg: [-14, 52, 8] }], [.42, { corps: [384, 58, 0], buste: [14], jd: [82, 6, 44], jg: [-22, 24, 16] }], [.58, { corps: [392, 34, 0], buste: [12], jd: [54, 6, 36], jg: [-18, 14, 40] }], [.76, { corps: [398, 14, 0], buste: [12], bg: [34, 28, 74], bd: [40, 24, 78], jd: [28, 7, 30], jg: [-4, 10, 36] }], [1.2, { corps: [402, 0, 0], buste: [6], ...BRAS.garde, jd: [13, 8, 14], jg: [-14, 8, 15] }]]),
  // cheat 900 : buste couché en arrière au kick (environ 57°), jambe gauche qui traîne, jambe droite plus haut que la tête, puis une vrille groupée ; réception gauche, buste qui plonge, la droite se pose devant
  'k-900-snapu': finir(figure({ nom: '900 Snapu', approx: true, vue: 1.25, elan: ['triche', { corps: [247, -16, 5] }], vol: .67, tours: { salto: .73, vrille: 1.77, moment: [-.06, .59, .45] },
    air: [[.12, { buste: [10], ...BRAS.serres, jg: [52, 4, 50], jd: [-10, 7, 20] }], [.28, { buste: [26], ...BRAS.poitrine, jg: [30, 6, 16], jd: [84, 28, 104], pg: 35 }], [.415, { buste: [17], ...BRAS.poitrine, jg: [16, 14, 10], jd: [104, 22, 3], p: 40, precis: 1.6, couche: 62, vers: { d: [65, 52] } }], [.52, { buste: [24], ...BRAS.poitrine, jg: [30, 10, 40], jd: [92, 8, 56] }], [.65, { buste: [34], ...BRAS.serres, jg: [60, 7, 110], jd: [84, 14, 100] }], [.8, { buste: [4], ...BRAS.serres, jg: [40, 4, 56], jd: [54, 16, 100] }], [.9, { buste: [-10], bg: [90, 40, 90], bd: [90, 40, 90], jg: [40, 2, 14], jd: [46, 8, 60] }]],
    rec: ['g', { corps: [259, -36, -51], buste: 6, jambe: [10, 4, 14], libre: [40, 10, 44] }] }),
    'pid', [.38, [.09, { jd: [10, 14, 70] }], [.19, { corps: [372, 58, -6], buste: [24], tete: [-20], bg: [70, 20, 20], bd: [-40, 50, 20], jg: [84, 6, 76], jd: [32, 12, 48] }], [.38, { corps: [398, 46, 0], buste: [26], tete: [-16], bg: [40, 30, 30], bd: [-30, 50, 30], jg: [6, 8, 40], jd: [98, 8, 62] }], [.66, { corps: [402, 18, 0], buste: [18], tete: [0], bg: [34, 28, 74], bd: [40, 24, 78], jg: [-14, 8, 30], jd: [54, 8, 60] }], [1.15, { corps: [405, 0, 0], buste: [6], ...BRAS.garde, jg: [-20, 8, 18], jd: [22, 8, 24] }]])
};
