/* Relecture du lot 9 : k-round round bhs back base k-base k-palmkick. Seules les figures changées sont ici. */
import { figure, BRAS } from '../briques.mjs';

const GARDE = { corps: [-40, 0, 0], buste: [8, 0, 6], tete: [0, 0, 30], ...BRAS.garde, jg: [23, 12, 26], jd: [-19, 14, 28], p: 0 };
// le buste se relève un peu plus en l'air : le moment cinétique n'est plus presque nul, il reste constant
const base = { nom: 'Fondations', vue: .7, duree: 3,
  appuis: [['pig', 0, 1.2], ['pid', 0, .12], ['pid', .38, 1.2], ['pig', 1.7, 3], ['pid', 1.7, 2.3], ['pid', 2.6, 3]],
  vol: { salto: 0 },
  poses: [
    [0, { ...GARDE }],
    [.42, { corps: [0, 2, 0], buste: [2], tete: [0], b: [92, 14, 14], j: [4, 6, 8] }],
    [.8, { corps: [0, 14, 0], buste: [30], b: [-60, 14, 8], j: [68, 6, 74] }],
    [.96, { corps: [0, 14, 0], buste: [22], b: [-10, 12, 12], j: [76, 6, 82] }],
    [1.11, { corps: [0, 2, 0], buste: [6], b: [100, 12, 12], j: [30, 5, 40] }],
    [1.2, { corps: [0, -7, 0], buste: [-4], b: [166, 10, 8], j: [-3, 5, 4] }],
    [1.45, { buste: [0], b: [160, 14, 10], j: [4, 5, 6], p: 42 }],
    [1.7, { corps: [0, 14, 0], buste: [12], b: [84, 26, 24], j: [32, 8, 30], p: 5 }],
    [1.93, { corps: [0, 16, 0], buste: [26], b: [46, 30, 40], j: [80, 9, 84] }],
    [2.32, { corps: [-6, 4, 0], buste: [9], b: [30, 18, 70], jg: [14, 8, 20], jd: [12, 8, 22] }],
    [2.62, { ...GARDE }], [3, { ...GARDE }]] };

export default {
  base, 'k-base': base,
  // vidéo roundoff : mains loin devant le pied, puis les deux pieds rebondissent en saut tendu, bras hauts (vol 0,47 s)
  round: figure({ nom: 'Rondade', vue: 1.45, elan: 'course',
    suite: { duree: 1.51, appuis: [['pig', 0, .37], ['mag', .29, .64], ['mad', .34, .66], ['pig', .8, 1.04], ['pid', .8, 1.04]], poses: [
      [.14, { corps: [16, 40, 0], buste: [28, 0, 8], b: [150, 12, 8], jg: [66, 6, 44], jd: [-28, 8, 6] }],
      [.29, { corps: [40, 88, 0], buste: [24, 0, 14], b: [140, 12, 4], jg: [84, 8, 18], jd: [-22, 16, 5] }],
      [.47, { corps: [96, 172, 0], buste: [4], b: [168, 12, 3], jg: [16, 22, 10], jd: [-16, 20, 5], p: 45 }],
      [.65, { corps: [172, 122, 0], buste: [14], b: [170, 12, 4], j: [8, 4, 3], p: 45 }],
      [.8, { corps: [180, 58, 0], buste: [30], b: [118, 14, 12], j: [56, 6, 14], p: 5 }],
      [.92, { corps: [180, 40, 0], buste: [24], b: [116, 14, 12], j: [56, 6, 32] }],
      [1.04, { corps: [180, 22, 0], buste: [8], b: [138, 14, 8], j: [6, 5, 4], p: 35 }],
      [1.28, { buste: [2], b: [160, 14, 8], j: [2, 4, 4], p: 42 }]] },
    rec: ['deux', { corps: [180, 6, 0], buste: 8, fin: 180, amorti: .7, jambe: [14, 6, 14], pose: { b: [116, 22, 14] }, apres: { buste: [16], b: [60, 24, 24], j: [56, 8, 62] } }] }),
  // vidéo back-handspring : mains 0,4 s au sol, jambes plus lentes à la verticale, puis petit saut tendu bras hauts (vol 0,5 s)
  bhs: { nom: 'Flip arrière', vue: 1.45, duree: 2.7,
    appuis: [['pig', 0, .68], ['pid', 0, .68], ['mag', .85, 1.22], ['mad', .85, 1.22], ['pig', 1.29, 1.52], ['pid', 1.29, 1.52], ['pig', 2.02, 2.7], ['pid', 2.02, 2.7]],
    vols: [{ salto: -.17 }, { salto: -.12 }, { salto: -.05 }],
    poses: [
      [0, { corps: [0, 0, 0], buste: [4], ...BRAS.ballants, j: [6, 6, 10] }],
      [.24, { corps: [0, 18, 0], buste: [26], b: [-72, 12, 8], j: [70, 6, 74] }],
      [.43, { corps: [0, 6, 0], buste: [12], b: [-10, 12, 12], j: [84, 6, 92] }],
      [.54, { corps: [0, -14, 0], buste: [-6], tete: [-10], b: [112, 12, 10], j: [58, 5, 80] }],
      [.61, { corps: [0, -38, 0], buste: [-16], tete: [-16], b: [160, 10, 6], j: [16, 5, 50] }],
      [.68, { corps: [0, -60, 0], buste: [-28], tete: [-20], b: [174, 8, 4], j: [-12, 5, 14] }],
      [.85, { corps: [0, -132, 0], buste: [-50], tete: [-20], b: [176, 8, 4], j: [-28, 5, 46], p: 35 }],
      [1.01, { corps: [0, -182, 0], buste: [-14], tete: [-8], b: [174, 8, 3], j: [-8, 3, 4], p: 45 }],
      [1.19, { corps: [0, -244, 0], buste: [18], tete: [6], b: [168, 8, 4], j: [44, 4, 4], p: 20 }],
      [1.29, { corps: [0, -278, 0], buste: [34], b: [140, 10, 10], j: [74, 5, 14], p: 5 }],
      [1.41, { corps: [0, -312, 0], buste: [34], tete: [0], b: [118, 14, 14], j: [56, 6, 32] }],
      [1.52, { corps: [0, -338, 0], buste: [14], b: [142, 14, 10], j: [8, 5, 4], p: 35 }],
      [1.77, { buste: [2], b: [172, 14, 8], j: [2, 5, 4], p: 40 }],
      [2.02, { corps: [0, -354, 0], buste: [6], b: [96, 40, 14], j: [14, 6, 14], p: 5 }],
      [2.2, { corps: [0, -346, 0], buste: [14], b: [44, 28, 24], j: [50, 7, 58] }],
      [2.7, { corps: [0, -360, 0], buste: [2], ...BRAS.ballants, j: [3, 6, 6] }]] },
  // vidéo palmkick : en haut les DEUX jambes se replient, la droite se range genou à la poitrine et descend se poser, la gauche se tend et passe par-dessus
  'k-palmkick': { nom: 'Palmkick', vue: 0, duree: 2.1,
    appuis: [['pig', 0, .6], ['pid', 0, .44], ['mad', .53, .9], ['pid', 1, 2.1], ['pig', 1.22, 2.1]],
    vol: { salto: .1 },
    poses: [
      [0, { corps: [0, 0, 0], buste: [6], bg: [30, 40, 60], bd: [50, 20, 60], jg: [6, 24, 10], jd: [4, 24, 14] }],
      [.18, { corps: [0, 4, -8], buste: [16, 0, -14], bg: [76, 10, 50], bd: [10, 70, 20], jg: [16, 30, 14], jd: [24, 16, 44] }],
      [.35, { corps: [54, 18, 0], buste: [44, 0, 8], bg: [20, 60, 20], bd: [80, 40, 10], jg: [52, 12, 46], jd: [-14, 26, 14] }],
      [.45, { corps: [86, 48, 0], buste: [44, 0, 16], bg: [10, 40, 50], bd: [92, 14, 8], jg: [76, 6, 48], jd: [-20, 14, 26] }],
      [.53, { corps: [106, 80, 0], buste: [30, 0, 20], bg: [10, 30, 90], bd: [98, 10, 6], jg: [92, 6, 26], jd: [-24, 16, 44] }],
      [.66, { jg: [80, 12, 50], jd: [0, 14, 64], p: 25 }],
      [.8, { corps: [180, 0, 178], buste: [-2], bg: [30, 20, 100], bd: [170, 12, 4], jg: [50, 22, 52], jd: [82, 10, 122], p: 30 }],
      [.86, { jg: [12, 34, 12], jd: [118, 8, 132], p: 30 }],
      [.9, { buste: [10], bg: [40, 20, 100], bd: [150, 20, 20], jg: [4, 44, 4], jd: [116, 8, 112], p: 25, precis: 1.6 }],
      [1, { corps: [262, 76, 0], buste: [22], bg: [40, 30, 90], bd: [70, 40, 40], jg: [-4, 44, 4], jd: [82, 5, 22], pd: 5 }],
      [1.22, { corps: [316, 44, 0], buste: [26], bg: [40, 40, 60], bd: [30, 40, 60], jg: [-6, 34, 6], jd: [58, 14, 44] }],
      [1.5, { corps: [342, 10, 0], buste: [16], bg: [36, 34, 60], bd: [40, 30, 60], jg: [14, 26, 24], jd: [18, 24, 30] }],
      [1.86, { corps: [347, -5, 0], buste: [5], ...BRAS.garde, jg: [21, 22, 20], jd: [19, 22, 22] }], [2.1, { corps: [347, -5, 0], buste: [5], ...BRAS.garde, jg: [21, 22, 16], jd: [19, 22, 18] }]] },
  // fin raccourcie : le retour en garde s'amortit au lieu de rester figé 0,75 s
  'k-round': { nom: 'Round', approx: true, vue: -1.1, duree: 1.8,
    appuis: [['pig', 0, 1.8], ['pid', 0, .38], ['pid', 1.24, 1.8]],
    poses: [
      [0, { ...GARDE }],
      [.28, { corps: [-34, 3, 0], buste: [10, 0, -10], tete: [0, 0, 34], jg: [26, 8, 30], jd: [-18, 12, 34] }],
      [.54, { corps: [22, -4, -14], buste: [4, 0, -14], tete: [0, 0, 0], bg: [50, 10, 118], bd: [30, 20, 110], jg: [4, 16, 18], jd: [60, 44, 116], pd: 35 }],
      [.7, { corps: [70, -4, -36], buste: [2, 10, -22], tete: [0, 10, -40], bg: [56, 8, 118], bd: [-28, 34, 24], jg: [2, 34, 8], jd: [22, 92, 2], pd: 40, precis: 1.6 }],
      [.88, { corps: [66, -4, -26], buste: [4, 6, -16], tete: [0, 6, -34], bg: [50, 8, 116], bd: [10, 26, 80], jg: [4, 26, 16], jd: [52, 58, 108], pd: 30 }],
      [1.24, { corps: [-20, 2, 0], buste: [8, 0, 0], tete: [0, 0, 14], ...BRAS.garde, jg: [20, 9, 26], jd: [-14, 14, 26], pd: 10 }],
      [1.45, { corps: [-36, 6, 0], buste: [12, 0, 4], tete: [0, 0, 28], ...BRAS.garde, jg: [34, 11, 46], jd: [-8, 13, 46] }],
      [1.66, { ...GARDE }], [1.8, { ...GARDE }]] }
};
