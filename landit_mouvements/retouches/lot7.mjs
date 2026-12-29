/* Relecture du lot 7 (voir RELECTURE.md). */
import { figure, BRAS, serrer } from '../briques.mjs';

// la réception des briques se redresse d'un coup sur ses dernières images ; ici le buste est déjà droit 0,25 s avant, puis on se tasse jusqu'à l'arrêt.
// large = où se pose la jambe libre, plus écartée : sinon le poids reste hors des pieds et le corps penche
const finDouce = (f, large, de = .15) => { const d = f.duree, [t, p] = f.poses.at(-2), q = { ...f.poses.at(-1)[1], ...large };
  return { ...f, duree: d + de, appuis: f.appuis.map(([k, a, b]) => [k, a, b > d - .01 ? d + de : b]), poses: [...f.poses.slice(0, -2), [t, { ...p, ...large }], [d - .25, { ...q, buste: [8] }], [d + de, q]] }; };

// vidéo corkscrew : jambe droite tendue vers le haut, genou gauche plié tête en bas, réception buste presque à plat et jambe droite encore haute
const cork = figure({ nom: 'Cork', vue: 1.25, elan: 'swing', vol: .62, tours: { salto: -.8, vrille: 1.2 },
  air: [[.26, { buste: [-14, 0, 10], bg: [70, 14, 84], bd: [84, 14, 90], jg: [6, 8, 56], jd: [40, 14, 10], p: 35 }],
    [.5, { buste: [4], ...BRAS.serres, jg: [44, 8, 108], jd: [6, 8, 5], p: 40 }],
    [.68, { buste: [10], ...BRAS.serres, jg: [66, 7, 88], jd: [-8, 12, 6], p: 40 }],
    [.84, { buste: [16], ...BRAS.balancier, jg: [66, 6, 34], jd: [-22, 18, 8], p: 30 }]],
  rec: ['g', { corps: [354, 50, 0], buste: 22, jambe: [68, 5, 18], libre: [-34, 20, 10], fin: 350, apres: { corps: [352, 27, 0], buste: [24], jg: [72, 6, 62], jd: [4, 14, 36] } }] });

// départ commun de la famille raiz : appel droit, buste plongé, jambe gauche qui monte derrière, bras gauche au ciel
const plonge = (corps = [200, 56, 0], plus) => ['triche', { corps, buste: [6, 0, 24], bg: [20, 100, 10], bd: [70, 30, 15], jg: [-20, 46, 6], jd: [54, 4, 5], ...plus }];

/* la triche des briques reste droite jusqu'au bout ; ici le buste plonge dès l'appui et la jambe gauche monte avant l'envol (vu sur raiz, sideswipe, snapu).
   shortcut: repère les poses de l'élan par leur instant (1.15 = durée de l'élan triche), à revoir si la brique change de temps */
const PLONGE = [[.91, 26, 0, { buste: [38, 0, -4], jd: [58, 8, 60] }], [1, 46, 2, { buste: [30, 0, 8], bg: [24, 56, 14], bd: [70, 30, 16], jg: [-6, 24, 26], jd: [70, 5, 50] }],
  [1.08, 54, 12, { buste: [14, 0, 18], bg: [20, 92, 12], bd: [70, 30, 15], jg: [-16, 40, 12], jd: [66, 4, 26] }]];
const plongee = o => { const f = figure(o); for (const [t, salto, bascule, reste] of PLONGE) { const q = f.poses.find(x => Math.abs(x[0] - t) < .005)[1]; Object.assign(q, reste, { corps: [q.corps[0], salto, bascule] }); } return f; };

export default {
  'k-cork': cork, cork,
  // vidéo triple-corkscrew (tourneur à droite, donc en miroir) : vrille allongée et couchée, puis groupé tête en bas et ouverture juste avant le pied
  triple: finDouce(figure({ nom: 'Triple Cork', vue: 1.25, elan: ['swing', { corps: [, -28, 14] }], vol: .78, tours: { salto: -.9, vrille: 3.1 },
    air: [[.15, { buste: [-8, 0, 14], ...BRAS.poitrine, jg: [2, 6, 14], jd: [40, 10, 10], p: 40 }], serrer(.3, [8, 3, 20]), serrer(.56, [20, 3, 40]), [.56, { couche: 135 }],
      [.75, { buste: [28], ...BRAS.serres, j: [90, 7, 102] }], [.89, { buste: [28], ...BRAS.poitrine, jg: [80, 7, 40], jd: [60, 10, 84] }]],
    rec: ['g', { corps: [265, 46, 0], buste: 32, libre: [8, 12, 60], fin: 305, amorti: 1.2, apres: { jd: [10, 12, 48] } }] }), { jd: [6, 19, 28] }),
  // pas de vidéo ni de fiche précise. Confirmé par le trickeur référent : il se relève à la fin, sans toupie sur le dos ; il déroule, pose les pieds, pousse des mains
  'k-coindrop': { nom: 'Coin Drop', approx: true, vue: 0, duree: 2.85, tol: { equilibre: .6 },
    appuis: [['pig', 0, .6], ['pid', 0, .8], ['mad', .56, 1.02], ['mag', .72, .92], ['epg', .92, 1.367], ['epd', 1.383, 1.7], ['pig', 1.7, 2.85], ['pid', 1.7, 2.85], ['mag', 1.8, 1.95], ['mad', 1.8, 1.95]],
    poses: [
      [0, { corps: [0, 0, 0], buste: [6], bg: [30, 40, 60], bd: [50, 20, 60], jg: [6, 24, 10], jd: [4, 24, 14] }],
      [.34, { corps: [18, 30, -12], buste: [24,0,34], jg: [55,35,31,28], jd: [42,16,36,48], bg: [30, 10, 80], bd: [84, -20, 40] }],
      [.56, { corps: [63, 77, -3], buste: [34,0,14], bg: [151,-27,26,-136], bd: [138,-21,4], jg: [82,21,28,32], jd: [60,64,36,122], pd: 10 }],
      [.74, { corps: [116, 136, 22], buste: [26,0,6], bg: [186,-22,63,-142], bd: [151,-6,4], jg: [18,3,7,0], jd: [103,1,20,65], pg: 25 }],
      [.93, { corps: [166, 169, 19], buste: [14], bd: [58,-100,65,-119], jg: [-10,-13,9,1], jd: [48,-40,23,-33], bg: [70, 20, 120], p: 25 }],
      [1.1, { corps: [-149, 191, 40], buste: [20], jg: [11,-2,3,0], jd: [15,62,3,9], b: [48, 6, 128], p: 25 }],
      [1.3, { corps: [-62, 250, 0], buste: [16], jg: [50, 24, 14, 8], jd: [36, 26, 14, 4], b: [44, 10, 110], p: 25 }],
      [1.44, { corps: [-22, 264, 0], buste: [20], jg: [84, 18, 52], jd: [76, 20, 52], b: [30, 20, 80], p: 20 }],
      [1.58, { corps: [-4, 278, 0], buste: [34], j: [100, 14, 112], b: [20, 28, 50], p: 10 }],
      [1.7, { corps: [0, 298, 0], buste: [42], j: [104, 14, 134], b: [0, 26, 34], p: 0 }],
      [1.84, { corps: [0, 340, 0], buste: [42], j: [104, 14, 142], b: [-26, 20, 22], p: 0 }],
      [1.98, { corps: [0, 382, 0], buste: [38], j: [116, 14, 134], b: [-6, 20, 22], p: 0 }],
      [2.12, { corps: [0, 394, 0], buste: [30], j: [102, 14, 106], b: [36, 20, 40], p: 0 }],
      [2.44, { corps: [0, 368, 0], buste: [14], b: [36, 24, 60], j: [28, 14, 38] }], [2.85, { corps: [0, 360, 0], buste: [6], ...BRAS.garde, j: [5, 14, 12] }]] },
  // supposés, aucune source : seule la jambe libre change, elle se pose sans rebondir après la réception
  'k-cheat-plate': plongee({ nom: 'Cheat Plate', approx: true, vue: 1.25, elan: plonge([218, 34, 22]), vol: .58, tours: { salto: .54, vrille: 1.8 },
    air: [[.2, { buste: [-10, 0, 14], bg: [70, 30, 90], bd: [60, 14, 100], jg: [0, 14, 8], jd: [14, 10, 24], p: 40 }], serrer(.42, [8, 6, 14]), [.68, { buste: [-14], bg: [30, 60, 40], bd: [30, 60, 40], jg: [40, 50, 6], jd: [-10, 30, 14], p: 40 }], [.85, { buste: [0], bg: [45, 50, 50], bd: [45, 45, 60], jg: [54, 24, 10], jd: [-12, 34, 18] }]],
    rec: ['g', { corps: [345, 62, 0], buste: 14, jambe: [78, 5, 20], libre: [-22, 30, 10], fin: 390, apres: { jd: [26, 16, 40] } }] }),
  'k-afrotwist': plongee({ nom: 'Afrotwist', approx: true, vue: 1.25, elan: plonge([212, 48, 15]), vol: .68, tours: { vrille: 2.9, salto: .6 },
    air: [[.18, { buste: [-6, 0, 14], ...BRAS.poitrine, jg: [4, 12, 10], jd: [30, 10, 40], p: 35 }], serrer(.36, [24, 5, 40]), serrer(.66, [30, 5, 50]), [.86, { buste: [14], ...BRAS.balancier, jg: [36, 7, 24], jd: [8, 16, 34] }]],
    rec: ['g', { corps: [372, 44, 0], buste: 24, libre: [-10, 18, 24], fin: 400, apres: { jd: [8, 14, 40] } }] })
};
