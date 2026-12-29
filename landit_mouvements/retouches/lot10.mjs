/* Relecture du lot 10 : e-kick, machine, compasso, reversao, balayages, hook, sidekick. Poses relevées image par image quand la vidéo existe. */
import mains from '../figures/mains.mjs';
import sol from '../figures/sol_et_bases.mjs';
import { BRAS } from '../briques.mjs';

const LEVER = (a, b) => [[a, { corps: [345, 10, 0], buste: [12], bg: [38, 28, 80], bd: [42, 24, 80], jg: [16, 24, 24], jd: [18, 22, 28] }], [b, { corps: [360, 0, 0], buste: [6], ...BRAS.garde, jg: [6, 22, 10], jd: [4, 22, 12] }]];
// remplace des poses d'une figure existante, au même instant ou entre « de » et « a »
const changer = (f, de, a, poses, plus) => ({ ...f, ...plus, poses: [...f.poses.filter(([t]) => t < de || t > a), ...poses].sort((x, y) => x[0] - y[0]) });
// aucune vidéo exacte de ces figures : signalées comme approximatives
const approx = f => ({ ...f, approx: true });

// élan : buste qui penche seulement à 0,4 s, bras droit qui passe par-dessus la tête avant de descendre (vidéo e-kick)
const EKICK = [
  [0.24, { corps: [6,12,-24], buste: [8,0,-6], bg: [9,97,4], bd: [-5,100,4], jg: [27,29,23,-5], jd: [18,-2,13,0] }],
  [0.33, { corps: [16,31,-36], buste: [14,0,4], bg: [138,-69,4], bd: [-18,139,4], jg: [47,42,25,9], jd: [35,-11,17,-3] }],
  [0.41, { corps: [28,54,-44], buste: [22], bg: [113,-36,4], bd: [151,11,4], jg: [64,61,16,41], jd: [50,-12,18,-10] }],];

const PIVOT = { .56: 14, .72: 24, .86: 32, .98: 28, 1.14: 14 }; // torsion de la jambe d'appui, en degrés, par instant du hook

export default {
  'k-ekick': changer(mains['k-ekick'], .2, .3, EKICK),
  // gauche levée en premier, jambes à plat ensemble, puis ciseau : la DROITE repasse par-dessus et la gauche reçoit ; la main droite part la première (vidéo machine)
  'k-machine': { nom: 'Machine', vue: 0, duree: 2,
    appuis: [['pig', 0, .42], ['pid', 0, .58], ['mad', .5, .87], ['mag', .58, 1.05], ['pig', .93, 2], ['pid', 1.24, 2]],
    poses: [
      [0, { corps: [0,5,6], buste: [6], bg: [27,28,4], bd: [20,64,4], jg: [13,21,11,2], jd: [16,31,17,4] }],
      [0.14, { corps: [-7,23,21], buste: [12,0,-10], bg: [54,25,4], bd: [9,126,4], jg: [18,23,7,4], jd: [38,26,23,-15] }],
      [0.27, { corps: [4,43,6], buste: [18], bg: [34,93,4], bd: [34,96,4], jg: [40,45,6,17], jd: [55,28,23,19] }],
      [0.38, { corps: [21,64,-11], buste: [22], bg: [150,-55,4], bd: [104,19,4], jg: [61,82,6,54], jd: [71,19,18,36] }],
      [0.48, { corps: [126,99,50], buste: [22], bg: [120,-51,25,-169], bd: [133,15,4], jg: [74,47,38,63], jd: [97,11,13,12] }],
      [0.58, { corps: [103,135,14], buste: [8], bg: [120,-40,4], bd: [145,8,4], jg: [28,7,12,2], jd: [116,9,7,15], pd: 25, pg: 20 }],
      [0.67, { corps: [106,154,7], buste: [0], bg: [131,-27,4], bd: [156,3,4], jg: [50,26,25,39], jd: [81,-76,7,-68], p: 25 }],
      [0.74, { corps: [111,169,4], buste: [0], bg: [150,-16,4], bd: [168,1,4], jg: [67,60,21,62], jd: [71,-48,7,-35], p: 25 }],
      [0.8, { corps: [133,178,2], buste: [4], bg: [169,-14,4], bd: [179,1,4], jg: [110,-33,12,-45], jd: [36,-31,17,-11], p: 20 }],
      [0.84, { corps: [156,177,-1], buste: [8], bg: [180,-11,4], bd: [181,-3,4], jg: [136,-18,4,-42], jd: [-3,-1,0,0], p: 15 }],
      [0.88, { corps: [175,172,-8], buste: [12], bg: [183,1,4], bd: [173,-20,4], jg: [149,4,6,15], jd: [-9,34,4,-3], pd: 15, pg: 5 }],
      [0.94, { corps: [-167,142,-16], buste: [18], bg: [158,10,4], bd: [141,-58,40,-93], jg: [127,19,15,37], jd: [4,57,2,2], pd: 15, pg: 0, precis: 1.6 }],
      [1.03, { corps: [-165,116,-26], buste: [22], bg: [135,10,4], bd: [132,-78,26,-122], jg: [109,35,8,48], jd: [22,62,3,13], pd: 15 }],
      [1.13, { corps: [-62,66,48], buste: [24], jg: [81,-39,15,-33], jd: [43,62,6,27], bg: [70, 16, 20], bd: [50, 30, 40], pd: 5 }],
      [1.25, { corps: [-62,20,8], buste: [16], jg: [46,-9,22,6], jd: [39,50,9,19], bg: [50, 30, 40], bd: [40, 40, 50] }],
      [1.4, { corps: [-28,5,0], buste: [9], jg: [22,14,22], jd: [16,28,20], bg: [40, 34, 60], bd: [40, 34, 66] }],
      ...LEVER(1.62, 2)] },
  'k-compasso': approx(mains['k-compasso']),
  'k-balar': approx(sol['k-balar']),
  'k-balav': approx(sol['k-balav']),
  // genou armé talon vers la cible, poussée droite tenue un instant, pied d'appui talon vers la cible
  'k-sidekick': changer(sol['k-sidekick'], .5, 1, [
    [.57, { corps: [-78, 1, 9], buste: [8, 2, 8], tete: [0, 0, 60], bg: [44, 14, 112], bd: [48, 10, 112], jg: [122, -54, 104, -138], jd: [0, 6, 12, 10], pg: -10 }],
    [.66, { corps: [-94, 3, 22], buste: [4, -2, 10], tete: [0, -8, 60], bg: [24, 22, 80], bd: [50, 10, 114], jg: [18, 98, 50, 19], jd: [3, 16, 7, 20], pg: -14 }],
    [.76, { corps: [-102, 6, 40], buste: [0, -6, 12], tete: [0, -16, 62], bg: [-6, 34, 24], bd: [52, 8, 118], jg: [-12, 76, 0, -9], jd: [6, 32, 5, 28], pg: -14, precis: 1.6 }],
    [.84, { corps: [-102, 6, 39], buste: [0, -6, 12], tete: [0, -16, 62], bg: [-4, 34, 26], bd: [52, 8, 118], jg: [-12, 76, 0, -9], jd: [6, 31, 5, 28], pg: -14, precis: 1.6 }],
    [1, { corps: [-88, 2, 16], buste: [6, 0, 10], tete: [0, -4, 60], bg: [40, 14, 106], bd: [48, 10, 112], jg: [122, -54, 104, -138], jd: [2, 12, 12, 14], pg: -10 }]
  ], { approx: true }),
  // même geste, le pied d'appui pivote plus et reste tourné pendant le fauchage
  'k-hook': { ...approx(sol['k-hook']), poses: sol['k-hook'].poses.map(([t, p]) => [t, PIVOT[t] ? { ...p, jd: [...p.jd, PIVOT[t]] } : p]) }
};
