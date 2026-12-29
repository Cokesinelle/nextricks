/* Kicks au sol, balayages, swing, base, salto arrière.
   Écrire une figure : GUIDE.md. Identifiants = ceux de l'appli. Un fichier par famille, chargé tout seul par calculer.mjs. */
import { figure, BRAS } from '../briques.mjs';

// garde de face vers la cible (devant, lacet 0) : pied gauche devant, regard sur la cible
const GARDE = { corps: [-40, 0, 0], buste: [8, 0, 6], tete: [0, 0, 30], ...BRAS.garde, jg: [23, 12, 26], jd: [-19, 14, 28], p: 0 };
// la même, pied droit devant, tournée vers la droite de l'image
const MIROIR = { corps: [90, 0, 0], buste: [8, 0, -6], tete: [0, 0, 0], bg: [48, 14, 105], bd: [38, 18, 95], jg: [-19, 14, 28], jd: [23, 12, 26], p: 0 };
// garde, pieds joints, flexion, saut droit, réception amortie, garde
const base = { nom: 'Fondations', vue: .7, duree: 3.1,
  appuis: [['pig', 0, 1.2], ['pid', 0, .12], ['pid', .38, 1.2], ['pig', 1.7, 3.1], ['pid', 1.7, 2.3], ['pid', 2.6, 3.1]],
  vol: { salto: 0 },
  poses: [
    [0, { ...GARDE }],
    [.42, { corps: [0, 2, 0], buste: [2], tete: [0], b: [92, 14, 14], j: [4, 6, 8] }],
    [.8, { corps: [0, 14, 0], buste: [30], b: [-60, 14, 8], j: [68, 6, 74] }],
    [.96, { corps: [0, 14, 0], buste: [22], b: [-10, 12, 12], j: [76, 6, 82] }],
    [1.11, { corps: [0, 2, 0], buste: [6], b: [100, 12, 12], j: [30, 5, 40] }],
    [1.2, { corps: [0, -3, 0], buste: [-4], b: [166, 10, 8], j: [-3, 5, 4] }],
    [1.45, { buste: [0], b: [160, 14, 10], j: [4, 5, 6], p: 42 }],
    [1.7, { corps: [0, 5, 0], buste: [12], b: [84, 26, 24], j: [24, 8, 30], p: 5 }],
    [1.93, { corps: [0, 16, 0], buste: [26], b: [46, 30, 40], j: [80, 9, 84] }],
    [2.32, { corps: [-6, 4, 0], buste: [9], b: [30, 18, 70], jg: [14, 8, 20], jd: [12, 8, 22] }],
    [2.62, { ...GARDE }], [3.1, { ...GARDE }]] };

export default {
  base, 'k-base': base,
  back: figure({ nom: 'Salto arrière groupé', vue: 1.45, elan: 'saut', vol: .7, tours: { salto: -1 },
    air: [[.3, { buste: [14], tete: [6], b: [104, 14, 30], j: [80, 7, 84], p: 30 }], [.54, { buste: [48], tete: [18], b: [66, 14, 46], j: [120, 10, 134], p: 30 }], [.76, { buste: [36], tete: [6], b: [62, 18, 40], j: [98, 9, 100], p: 20 }]],
    rec: ['deux', { corps: [0, 14, 0], buste: 22 }] }),
  // jambe arrière (droite) : genou armé sur le côté, le pied d'appui pivote talon vers la cible, fouetté, retour armé
  'k-round': { nom: 'Round', vue: -1.1, duree: 2,
    appuis: [['pig', 0, 2], ['pid', 0, .38], ['pid', 1.24, 2]],
    poses: [
      [0, { ...GARDE }],
      [.28, { corps: [-34, 3, 0], buste: [10, 0, -10], tete: [0, 0, 34], jg: [26, 8, 30], jd: [-18, 12, 34] }],
      [.54, { corps: [22, -4, -14], buste: [4, 0, -14], tete: [0, 0, 0], bg: [50, 10, 118], bd: [30, 20, 110], jg: [4, 16, 18], jd: [60, 44, 116], pd: 35 }],
      [.7, { corps: [70, -4, -36], buste: [2, 10, -22], tete: [0, 10, -40], bg: [56, 8, 118], bd: [-28, 34, 24], jg: [2, 34, 8], jd: [22, 92, 2], pd: 40, precis: 1.6 }],
      [.88, { corps: [66, -4, -26], buste: [4, 6, -16], tete: [0, 6, -34], bg: [50, 8, 116], bd: [10, 26, 80], jg: [4, 26, 16], jd: [52, 58, 108], pd: 30 }],
      [1.24, { corps: [-20, 2, 0], buste: [8, 0, 0], tete: [0, 0, 14], ...BRAS.garde, jg: [20, 9, 26], jd: [-14, 14, 26], pd: 10 }],
      [1.5, { corps: [-38, 2, 0], buste: [8, 0, 6], tete: [0, 0, 30], ...BRAS.garde, jg: [20, 10, 24], jd: [-14, 12, 26] }],
      [2, { ...GARDE }]] },
  // jambe avant (gauche) : genou armé, hanche retournée, le talon part droit vers la cible et revient
  'k-sidekick': { nom: 'Sidekick', vue: 1.1, duree: 2,
    appuis: [['pid', 0, 2], ['pig', 0, .36], ['pig', 1.26, 2]],
    poses: [
      [0, { ...GARDE }],
      [.28, { corps: [-52, 2, 2], buste: [8, 0, 6], tete: [0, 0, 40], jg: [18, 10, 24], jd: [2, 10, 34] }],
      [.58, { corps: [-76, -4, 16], buste: [8, 4, 10], tete: [0, 0, 60], bg: [44, 14, 112], bd: [48, 10, 112], jg: [84, 36, 124, -46], jd: [2, 16, 16], pg: -10 }],
      [.76, { corps: [-94, -2, 40], buste: [0, -6, 14], tete: [0, -16, 60], bg: [-6, 34, 24], bd: [52, 8, 118], jg: [-7, 90, 2], jd: [0, 38, 8], pg: -14, precis: 1.6 }],
      [.94, { corps: [-80, -4, 22], buste: [6, 0, 12], tete: [0, -6, 60], bg: [40, 14, 106], bd: [48, 10, 112], jg: [80, 40, 120, -46], jd: [2, 22, 16], pg: -10 }],
      [1.26, { corps: [-56, 2, 2], buste: [8, 0, 8], tete: [0, 0, 42], ...BRAS.garde, jg: [22, 12, 26], jd: [-4, 10, 28], pg: 5 }],
      [1.5, { corps: [-42, 2, 0], buste: [8, 0, 6], tete: [0, 0, 32], jg: [20, 10, 24], jd: [-14, 12, 26] }],
      [2, { ...GARDE }]] },
  // jambe avant (gauche) : tendue à côté de la cible, elle fauche à l'horizontale et le talon revient frapper, genou qui claque
  'k-hook': { nom: 'Hook', vue: 1.1, duree: 2.1,
    appuis: [['pid', 0, 2.1], ['pig', 0, .36], ['pig', 1.36, 2.1]],
    poses: [
      [0, { ...GARDE }],
      [.28, { corps: [-54, 2, 2], buste: [8, 0, 6], tete: [0, 0, 40], jg: [18, 10, 24], jd: [2, 10, 34] }],
      [.56, { corps: [-98, -4, 18], buste: [8, 4, 10], tete: [0, 0, 60], bg: [44, 14, 112], bd: [48, 10, 112], jg: [88, 34, 112, -30], jd: [2, 18, 16], pg: 10 }],
      [.72, { corps: [-108, -2, 38], buste: [2, -4, 14], tete: [0, -14, 60], bg: [34, 34, 40], bd: [52, 8, 116], jg: [44, 92, 6], jd: [0, 36, 8], pg: 10, precis: 1.6 }],
      [.86, { corps: [-92, 0, 42], buste: [0, -8, 4], tete: [0, -16, 60], bg: [-20, 40, 20], bd: [54, 8, 118], jg: [-6, 94, 8], jd: [0, 40, 8], pg: 20, precis: 1.6 }],
      [.98, { corps: [-80, 0, 34], buste: [4, -4, 0], tete: [0, -10, 54], bg: [0, 30, 60], jg: [-20, 80, 84], jd: [2, 32, 14], pg: 25 }],
      [1.14, { corps: [-72, 0, 14], buste: [8, 0, 4], tete: [0, 0, 48], bg: [40, 16, 104], bd: [48, 12, 108], jg: [34, 40, 92], jd: [2, 16, 20], pg: 10 }],
      [1.36, { corps: [-54, 2, 2], buste: [8, 0, 8], tete: [0, 0, 40], ...BRAS.garde, jg: [22, 12, 26], jd: [-4, 10, 28], pg: 5 }],
      [1.6, { corps: [-42, 2, 0], buste: [8, 0, 6], tete: [0, 0, 32], jg: [20, 10, 24], jd: [-14, 12, 26] }],
      [2.1, { ...GARDE }]] },
  // hook au ras du sol : accroupi sur le pied droit qui pivote, les deux mains au sol, la jambe gauche tendue fait le tour talon en premier
  'k-balar': { nom: 'Balayage arrière', vue: 0, duree: 1.95,
    appuis: [['pid', 0, 1.95], ['pig', 0, .42], ['mag', .46, .72], ['mad', .46, .8], ['pig', 1.2, 1.95]],
    poses: [
      [0, { ...MIROIR }],
      [.26, { corps: [100, 21, 0], buste: [22,0,14], jg: [7,10,26,1], jd: [67,25,67,29], bg: [50, 30, 20], bd: [60, 10, 20] }],
      [.46, { corps: [128, 35, 6], buste: [34,0,16], bg: [82,-61,4], bd: [69,90,4], jg: [-18,31,0,-5], jd: [112,-35,120,-40], pd: -5, pg: 10 }],
      [.6, { corps: [-178, 35, 6], buste: [34,0,10], jg: [-3,40,0,-1], jd: [121,-24,130,-31], pd: 0, pg: 0 }],
      [.73, { corps: [-114, 35, 6], buste: [34,0,10], jg: [0,43,0,0], jd: [121,-24,130,-31], pd: 0, pg: 0 }],
      [.86, { corps: [-46, 35, 6], buste: [26,0,10], jg: [5,42,0,2], jd: [121,-24,130,-31], bg: [40, 60, 30], bd: [70, 30, 20], pd: 0, pg: 0 }],
      [.99, { corps: [20, 29, 6], buste: [20,0,4], jg: [3,41,0,1], jd: [116,-28,130,-36], bg: [30, 70, 30], bd: [50, 50, 30], pd: 0, pg: 0 }],
      [1.13, { corps: [68, 25, 6], buste: [16,0,0], jg: [-13,36,0,-4], jd: [105,-63,117,-70], bg: [30, 60, 40], bd: [46, 40, 50], pd: 0, pg: 0 }],
      [1.3, { corps: [82, 18, 0], buste: [16], jg: [-10,18,10,-2], jd: [76,24,77,25], bg: [44, 26, 70], bd: [40, 24, 70] }],
      [1.58, { ...MIROIR, corps: [446, 3, 0], buste: [10], jg: [-12, 13, 28], jd: [26, 12, 28] }], [1.95, { ...MIROIR, corps: [450, 0, 0] }]] },
  // round au ras du sol : accroupi sur la plante du pied gauche, buste droit, sans les mains ; la jambe droite tendue fait le tour orteils en premier
  'k-balav': { nom: 'Balayage avant', vue: 0, duree: 2.25,
    appuis: [['pig', 0, 2.25], ['pid', 0, .42], ['pid', 1.18, 1.5], ['pid', 1.8, 2.25]],
    poses: [
      [0, { ...GARDE, corps: [60, 0, 0] }],
      [.28, { corps: [64, 12, 0], buste: [14,0,-26], jg: [56,10,60,12], jd: [11,15,37,8], bg: [84, 20, 20], bd: [20, 84, 14] }],
      [.48, { corps: [92, 8, -3], buste: [14,0,-20], jg: [75,54,126,45], jd: [-29,51,0,-14], bg: [84, 40, 14], bd: [50, 84, 10], p: 5 }],
      [.62, { corps: [150, 8, -3], buste: [14,0,-6], jg: [106,-45,146,-59], jd: [0,50,0,0], b: [82, 62, 10], p: 5 }],
      [.75, { corps: [-146, 8, -3], buste: [14,0,8], jg: [106,-45,146,-59], jd: [14,51,0,7], b: [74, 8, 96], p: 5 }],
      [.88, { corps: [-76, 8, -3], buste: [14,0,8], jg: [106,-45,146,-59], jd: [21,51,0,10], b: [74, 8, 96], p: 5 }],
      [1.01, { corps: [-10, 8, -3], buste: [14,0,8], jg: [106,-45,146,-59], jd: [26,50,0,12], b: [78, 30, 60], p: 5 }],
      [1.15, { corps: [36, 8, -3], buste: [14,0,8], jg: [77,63,129,54], jd: [31,63,0,19], b: [82, 62, 10], p: 0 }],
      [1.34, { corps: [54, 13, 0], buste: [18], jg: [51,14,60,16], jd: [43,42,26,37], b: [60, 40, 40] }],
      [1.62, { corps: [418, 3, 0], buste: [10], ...BRAS.garde, jg: [18, 9, 24], jd: [14, 14, 44] }], [1.82, { ...GARDE, corps: [420, 2, 0], jg: [20, 10, 22], jd: [-15, 12, 24] }], [2.25, { ...GARDE, corps: [420, 0, 0] }]] }
};
