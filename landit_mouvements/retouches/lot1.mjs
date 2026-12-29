/* Relecture du lot 1, comparée aux vidéos Loopkicks : seules les figures changées sont ici, elles remplacent celles de figures/verticales.mjs. */
import { figure, BRAS } from '../briques.mjs';

export default {
  // les deux jambes jointes passent au-dessus du corps couché, bras grands ouverts, réception sur deux pieds, dos à nous
  'k-parafuso': figure({ nom: 'Parafuso', elan: ['triche', { corps: [275, -42, 16], jg: [90, 30, 5] }], vol: .46, tours: { vrille: .6, salto: .3 },
    air: [[.22, { jg: [96, 26, 4], jd: [30, 20, 40], bg: [30, 95, 20], bd: [40, 115, 25], couche: 54 }], [.48, { jg: [104, 6, 3], jd: [104, 6, 3], buste: [14], bg: [30, 95, 20], bd: [40, 120, 25], p: 38, precis: 1.6, couche: 56, vers: { d: [300, 60], g: [300, 60] } }], [.72, { j: [74, 5, 4], bg: [30, 90, 20], bd: [40, 115, 25], couche: 24 }]],
    rec: ['deux', { corps: [540, 8, -14], buste: 16, fin: 605, pose: { bg: [30, 70, 30], bd: [50, 100, 25] }, apres: { corps: [568, 13, -6], j: [56, 9, 60], bg: [40, 70, 20], bd: [60, 60, 30] } }] }),
  // parafuso, puis boule serrée qui roule par-dessus, hook à la réception, buste à plat poitrine vers le sol
  'k-paraknife': figure({ nom: 'Paraknife', elan: ['triche', { corps: [275, -42, 16], jg: [90, 30, 5] }], vol: .53, tours: { vrille: .42, salto: .67 },
    air: [[.18, { jg: [96, 26, 4], jd: [30, 20, 40], bg: [30, 90, 40], bd: [40, 100, 40], couche: 46 }], [.32, { jg: [104, 6, 3], jd: [104, 6, 3], buste: [16], b: [70, 60, 50], p: 38, precis: 1.6, couche: 56, vers: { d: [285, 56], g: [285, 56] } }], [.52, { jg: [114, 12, 124], jd: [112, 8, 122], buste: [38], ...BRAS.serres, precis: 1.6 }], [.72, { jg: [96, 30, 100], jd: [66, 6, 60], buste: [34], ...BRAS.serres, couche: 105 }], [.92, { jg: [54, 88, 10], jd: [16, 6, 30], buste: [14, 14, 10], ...BRAS.serres, pg: 20, precis: 1.6, couche: 84 }]],
    rec: ['d', { corps: [660, 34, 64], buste: 10, jambe: [24, -6, 10], libre: [16, 104, 4], fin: 710, bras: BRAS.serres, apres: { corps: [645, 66, 26], buste: [14], jg: [-22, 50, 10], ...BRAS.balancier } }] }),
};
