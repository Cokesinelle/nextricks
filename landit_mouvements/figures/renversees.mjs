/* Figures désaxées : raiz, sideswipe, snapu, gainer, cork, dragonfly, triple, machine, spyder…
   Écrire une figure : GUIDE.md. Identifiants = ceux de l'appli. Un fichier par famille, chargé tout seul par calculer.mjs. */
import { figure, BRAS, ouvrir, serrer } from '../briques.mjs';

// la vrille part après la montée des hanches ; réception gauche, buste penché, jambe droite tendue derrière
const cork = figure({ nom: 'Cork', vue: 1.25, elan: 'swing', vol: .62, tours: { salto: -.85, vrille: 1 },
  air: [[.26, { buste: [-14, 0, 10], bg: [70, 14, 84], bd: [84, 14, 90], jg: [2, 8, 22], jd: [54, 14, 12], p: 35 }], serrer(.5, [16, 6, 30]), [.76, { buste: [12], ...BRAS.balancier, jg: [32, 7, 22], jd: [4, 16, 18] }]],
  rec: ['g', { corps: [378, 38, 0], buste: 26, libre: [-18, 14, 12], fin: 360 }] });

// départ commun de la famille raiz : appel droit, buste plongé, jambe gauche qui monte derrière, bras gauche au ciel
const plonge = (corps = [200, 56, 0], plus) => ['triche', { corps, buste: [6, 0, 24], bg: [20, 100, 10], bd: [70, 30, 15], jg: [-20, 46, 6], jd: [54, 4, 5], ...plus }];

/* la triche des briques reste droite jusqu'au bout ; ici le buste plonge dès l'appui et la jambe gauche monte avant l'envol (vu sur raiz, sideswipe, snapu).
   shortcut: repère les poses de l'élan par leur instant (1.15 = durée de l'élan triche), à revoir si la brique change de temps */
const PLONGE = [[.91, 26, 0, { buste: [38, 0, -4], jd: [58, 8, 60] }], [1, 46, 2, { buste: [30, 0, 8], bg: [24, 56, 14], bd: [70, 30, 16], jg: [-6, 24, 26], jd: [70, 5, 50] }],
  [1.08, 54, 12, { buste: [14, 0, 18], bg: [20, 92, 12], bd: [70, 30, 15], jg: [-16, 40, 12], jd: [66, 4, 26] }]];
const plongee = o => { const f = figure(o); for (const [t, salto, bascule, reste] of PLONGE) { const q = f.poses.find(x => Math.abs(x[0] - t) < .005)[1]; Object.assign(q, reste, { corps: [q.corps[0], salto, bascule] }); } return f; };

export default {
  'k-cork': cork, cork,
  // tour couché et cambré, les jambes en cercle l'une après l'autre
  'k-raiz': plongee({ nom: 'Raiz', vue: 1.25, elan: ['triche', { corps: [200, 56, 0], buste: [6, 0, 24], bg: [20, 100, 10], bd: [70, 30, 15], jg: [-30, 46, 6], jd: [54, 4, 5] }], vol: .43, tours: { vrille: 1, salto: .6 },
    air: [[.28, { buste: [-26, 0, 12], tete: [-10, 0, 25], bg: [10, 70, 40], bd: [50, 30, 70], jg: [4, 62, 10], jd: [16, 18, 26], p: 35 }], [.53, { buste: [-28], couche: 100, bg: [40, 40, 80], bd: [40, 30, 90], jg: [44, 52, 10], jd: [-14, 26, 40], p: 40 }], [.77, { buste: [-6], bg: [45, 50, 50], bd: [45, 45, 60], jg: [50, 26, 10], jd: [-10, 40, 22], p: 30 }]],
    rec: ['g', { corps: [345, 62, 0], buste: 14, jambe: [78, 5, 20], libre: [-22, 30, 10], fin: 390 }] }),

  // comme le raiz, mais la jambe d'appel fouette au-dessus du corps et c'est elle qui se repose
  'k-sideswipe': plongee({ nom: 'Sideswipe', vue: 1.25, elan: plonge([228, 46, 30]), vol: .48, tours: { salto: .43, vrille: .9 },
    air: [[.27, { buste: [-16, 0, 10], bg: [40, 70, 30], bd: [50, 20, 80], jg: [-4, 22, 6], jd: [36, 16, 86], p: 35 }], [.42, { buste: [-6, 0, 10], bg: [40, 40, 80], bd: [40, 24, 90], jg: [8, 24, 8], jd: [74, 30, 80] }], [.58, { buste: [4], bg: [40, 30, 100], bd: [20, 40, 70], jg: [10, 30, 14], jd: [50, 60, 3], p: 40, precis: 1.5 }], [.74, { buste: [8], bg: [40, 30, 90], bd: [30, 40, 60], jg: [6, 40, 30], jd: [64, 78, 5] }], [.88, { buste: [12], jg: [-4, 50, 30], jd: [84, 50, 8] }]],
    rec: ['d', { corps: [349, 57, 90], buste: 14, jambe: [92, 30, 16], libre: [-4, 60, 20], fin: 345 }] }),
  // sideswipe fini par un hook gauche, buste à plat, au moment de la réception
  'k-swipe-knife': plongee({ nom: 'Swipe Knife', vue: 1.25, elan: plonge([215, 15, 25]), vol: .44, tours: { salto: .73, vrille: .8 },
    air: [[.3, { buste: [-12, 0, 10], bg: [40, 60, 40], bd: [50, 20, 80], jg: [8, 20, 16], jd: [50, 24, 80], p: 35 }], [.52, { buste: [4], bg: [40, 40, 80], bd: [40, 30, 80], jg: [16, 24, 14], jd: [40, 74, 14], p: 40, precis: 1.5 }], [.7, { buste: [14], bg: [40, 30, 90], bd: [40, 30, 80], jg: [36, 50, 56], jd: [66, 46, 16] }], [.85, { buste: [14, 30, 0], jg: [30, 80, 70], jd: [56, 34, 14] }]],
    rec: ['d', { corps: [347, 5, 46], buste: 14, jambe: [40, 10, 14], libre: [14, 104, 8], fin: 370, pose: { buste: [14, 40, 0], precis: 1.6 }, apres: { corps: [354, 18, 38], jg: [-14, 84, 14] } }] }),
  // le kick passe au-dessus du corps couché, puis une vrille serrée en se redressant ; réception gauche
  'k-snapuswipe': plongee({ nom: 'Snapuswipe', vue: 1.25, elan: plonge([206, 40, 30]), vol: .64, tours: { salto: .7, vrille: 1.75 },
    air: [[.25, { buste: [-18, 0, 10], bg: [60, 70, 30], bd: [70, 20, 60], jg: [-2, 20, 6], jd: [16, 14, 70], p: 35 }], [.4, { buste: [-6], bg: [50, 50, 70], bd: [50, 20, 90], jg: [4, 14, 8], jd: [60, 40, 70] }], [.52, { buste: [4], ...BRAS.poitrine, jg: [6, 14, 8], jd: [36, 86, 3], p: 40, precis: 1.6 }], [.68, { buste: [14], ...BRAS.serres, jg: [36, 8, 56], jd: [64, 14, 70] }], [.84, { buste: [8], ...BRAS.serres, jg: [22, 6, 22], jd: [66, 10, 76] }]],
    rec: ['g', { corps: [260, 19, -10], buste: 22, libre: [10, 16, 40], fin: 290 }] }),
  // même kick, puis deux vrilles groupées
  'k-double-snapu': plongee({ nom: 'Double Snapu', vue: 1.25, elan: plonge([222, 42, 26]), vol: .67, tours: { salto: .8, vrille: 3 },
    air: [[.18, { buste: [-12, 0, 10], bg: [60, 60, 40], bd: [70, 20, 70], jg: [2, 16, 6], jd: [30, 14, 80], p: 35 }], [.36, { buste: [2], ...BRAS.poitrine, jg: [14, 12, 10], jd: [46, 78, 4], p: 40, precis: 1.6 }], [.52, { buste: [18], ...BRAS.serres, jg: [50, 7, 70], jd: [60, 9, 74] }], [.72, { buste: [18], ...BRAS.serres, jg: [56, 6, 76], jd: [60, 8, 80] }], [.88, { buste: [6], ...BRAS.serres, jg: [22, 6, 20], jd: [44, 10, 56] }]],
    rec: ['g', { corps: [290, -8, 28], buste: 20, libre: [6, 16, 40], fin: 310, amorti: 1.2 }] }),

  // salto arrière lancé par la jambe droite, jambes en grand écart, réception sur la droite
  'k-gainer': figure({ nom: 'Gainer', vue: 1.25, elan: 'swing', vol: .57, tours: { salto: -.75, vrille: .2 },
    air: [[.1, { buste: [-16], tete: [-14], b: [150, 40, 20], jg: [-14, 5, 8], jd: [94, 8, 4], p: 40 }], [.28, { buste: [-22], tete: [-16], b: [120, 50, 30], jg: [-34, 8, 36], jd: [58, 10, 4] }], [.55, { buste: [-6], tete: [-8], b: [70, 50, 40], jg: [-20, 8, 12], jd: [80, 8, 6] }], [.78, { buste: [12], b: [50, 50, 40], jg: [-32, 10, 10], jd: [76, 7, 10] }]],
    rec: ['d', { corps: [70, 36, 46], buste: 18, jambe: [70, 20, 18], libre: [-20, 24, 10], fin: 20 }] }),
  // un coup de pied avant la vrille, puis cork groupé
  'k-dragonfly': figure({ nom: 'Dragonfly', vue: 1.25, elan: ['swing', { corps: [19, -16, 4] }], vol: .61, tours: { salto: -.65, vrille: .96, moment: [-.86, -.19, -.52] },
    air: [[.13, { buste: [-8, 0, 10], bg: [80, 40, 60], bd: [60, 50, 50], jg: [-8, 8, 8], jd: [92, 24, 3], p: 40, precis: 1.6 }], [.32, { buste: [-8, 0, 10], ...BRAS.poitrine, jg: [14, 8, 14], jd: [30, 12, 24] }], [.52, { buste: [16], ...BRAS.serres, jg: [70, 7, 88], jd: [66, 9, 92], precis: 1.4 }], [.7, { buste: [22], ...BRAS.serres, jg: [80, 9, 80], jd: [56, 12, 92], precis: 1.4 }], [.85, { buste: [16], ...BRAS.balancier, jg: [60, 16, 20], jd: [16, 24, 60] }]],
    rec: ['g', { corps: [199, 39, -91], buste: 30, jambe: [76, 34, 24], libre: [-8, 40, 40], fin: 300, pose: { buste: [22, -35, 0] } }] }),
  // cork à trois vrilles : bras et jambes fermés
  triple: figure({ nom: 'Triple Cork', vue: 1.25, elan: 'swing', vol: .75, tours: { salto: -.7, vrille: 3.2, moment: [-1.03, .05, -.63] },
    air: [[.17, { buste: [-8, 0, 14], ...BRAS.poitrine, jg: [2, 6, 10], jd: [40, 10, 10], p: 40 }], serrer(.32, [6, 3, 10]), serrer(.7, [12, 3, 22]), [.87, { buste: [16], ...BRAS.balancier, jg: [36, 7, 22], jd: [8, 14, 26] }]],
    rec: ['g', { corps: [280, 40, 0], buste: 28, libre: [-12, 14, 20], fin: 290 }] }),
  // assis en l'air, jambes jointes qui passent devant et tournent à plat ; réception deux pieds
  'k-lotus': figure({ nom: 'Lotus', approx: true, vue: 1.25, elan: ['swing', { corps: [5, -23, 26] }], vol: .65, tours: { salto: .5, vrille: .72, moment: [-.01, .45, .48] },
    air: [[.2, { buste: [4], b: [90, 60, 30], jg: [40, 8, 16], jd: [96, 10, 4], p: 40 }], [.42, { buste: [24], b: [40, 60, 40], j: [112, 6, 4], p: 40, precis: 1.4 }], [.66, { buste: [24], b: [40, 60, 50], j: [98, 7, 5], p: 40 }], [.84, { buste: [20], b: [50, 50, 50], j: [58, 8, 10] }]],
    rec: ['deux', { corps: [366, 26, -55], buste: 28, fin: 410 }] }),
  // à plat, poitrine vers le sol, comme un papillon ; la jambe droite monte derrière
  'k-spyder': plongee({ nom: 'Spyder', vue: 1.25, elan: ['triche', { corps: [153, 77, -45], buste: [6, 0, 14], bg: [60, 70, 20], bd: [40, 60, 20], jg: [-16, 40, 12], jd: [70, 4, 6] }], vol: .33, tours: { salto: .24, vrille: .07 },
    air: [[.4, { couche: 86, buste: [0], b: [70, 60, 30], jg: [0, 30, 36], jd: [24, 14, 26] }], [.72, { buste: [0], b: [60, 70, 30], jg: [50, 10, 44], jd: [-20, 26, 12], p: 30 }]],
    rec: ['g', { corps: [381, 76, 69], buste: 6, jambe: [80, -4, 14], libre: [-22, 22, 8], fin: 365, pose: { buste: [6, 20, 0] } }] }),
  // éventail de la jambe gauche au départ, kick de la droite au point haut, puis vrille serrée
  'k-mcdirty': figure({ nom: 'McDirty', vue: 1.25, elan: ['triche', { corps: [241, -11, 28], buste: [-4, 0, 20], bg: [150, 60, 10], bd: [40, 70, 20], jg: [70, 50, 4], jd: [10, 6, 4] }], vol: .69, tours: { salto: .68, vrille: 1.64, moment: [-.44, .75, -.19] },
    air: [[.1, { buste: [-4], bg: [110, 80, 10], bd: [20, 80, 20], jg: [106, 34, 2], jd: [0, 16, 30], p: 40, precis: 1.6 }], [.28, { buste: [2], bg: [60, 80, 20], bd: [10, 60, 30], jg: [84, 64, 4], jd: [16, 30, 80] }], [.49, { buste: [14], bg: [40, 60, 50], bd: [40, 30, 90], jg: [70, 30, 60], jd: [108, 22, 3], p: 40, precis: 1.6 }], [.68, { buste: [14], ...BRAS.serres, jg: [50, 8, 70], jd: [60, 14, 20] }], [.85, { buste: [4], ...BRAS.serres, jg: [20, 6, 14], jd: [44, 10, 60] }]],
    rec: ['g', { corps: [230, -8, -20], buste: 36, libre: [8, 14, 30], fin: 250 }] }),
  // snapu qui continue jusqu'à l'autre jambe : réception droite
  'k-snapu-hyper': plongee({ nom: 'Snapu Hyper', approx: true, vue: 1.25, elan: plonge([216, 33, 38]), vol: .65, tours: { salto: .82, vrille: 2.03, moment: [-.72, .69, -.52] },
    air: [[.24, { buste: [-18, 0, 10], bg: [60, 70, 30], bd: [70, 20, 60], jg: [-2, 20, 6], jd: [16, 14, 70], p: 35 }], [.38, { buste: [-6], bg: [50, 50, 70], bd: [50, 20, 90], jg: [4, 14, 8], jd: [60, 40, 70] }], [.5, { buste: [4], ...BRAS.poitrine, jg: [6, 14, 8], jd: [36, 86, 3], p: 40, precis: 1.6 }], [.66, { buste: [14], ...BRAS.serres, jg: [40, 8, 60], jd: [60, 12, 70] }], [.84, { buste: [8], ...BRAS.serres, jg: [50, 8, 70], jd: [30, 6, 30] }]],
    rec: ['d', { corps: [349, 3, 10], buste: 24, libre: [16, 16, 60], fin: 380 }] }),
  // snapu puis hook gauche buste couché, à la réception
  'k-snapuknife': plongee({ nom: 'Snapuknife', approx: true, vue: 1.25, elan: plonge([212, 25, 46]), vol: .65, tours: { salto: .8, vrille: 1.06 },
    air: [[.23, { buste: [-18, 0, 10], bg: [60, 70, 30], bd: [70, 20, 60], jg: [-2, 20, 6], jd: [16, 14, 70], p: 35 }], [.36, { buste: [-6], bg: [50, 50, 70], bd: [50, 20, 90], jg: [4, 14, 8], jd: [60, 40, 70] }], [.47, { buste: [4], ...BRAS.poitrine, jg: [6, 14, 8], jd: [36, 86, 3], p: 40, precis: 1.6 }], [.62, { buste: [14], ...BRAS.serres, jg: [44, 8, 66], jd: [56, 10, 66] }], [.82, { buste: [10, 16, 0], ...BRAS.serres, jg: [66, 40, 84], jd: [28, 6, 20] }]],
    rec: ['d', { corps: [425, 13, 15], buste: 14, jambe: [40, 6, 14], libre: [14, 104, 8], fin: 450, pose: { buste: [14, 34, 0], precis: 1.6 }, apres: { corps: [432, 20, 24], jg: [-14, 84, 14] } }] }),
  // une vrille couchée d'abord, puis le swipe du sideswipe
  'k-900-swipe': plongee({ nom: '900 Swipe', approx: true, vue: 1.25, elan: plonge([205, 55, 5]), vol: .63, tours: { salto: .45, vrille: 1.75 },
    air: [[.18, { buste: [-10, 0, 14], bg: [70, 30, 90], bd: [60, 14, 100], jg: [0, 12, 8], jd: [20, 10, 30], p: 40 }], serrer(.4, [8, 4, 14]), [.6, { buste: [2], ...BRAS.poitrine, jg: [8, 14, 12], jd: [70, 26, 90] }], [.76, { buste: [4], bg: [40, 30, 100], bd: [20, 40, 70], jg: [10, 30, 14], jd: [46, 72, 3], p: 40, precis: 1.6 }], [.9, { buste: [12], jg: [-4, 50, 30], jd: [78, 50, 8] }]],
    rec: ['d', { corps: [78, 58, -172], buste: 14, jambe: [92, 30, 16], libre: [-4, 60, 20], fin: 345 }] }),
  // cheat 900 presque droit, kick au milieu, puis une vrille groupée de plus
  'k-900-snapu': figure({ nom: '900 Snapu', vue: 1.25, elan: ['triche', { corps: [258, -26, 12] }], vol: .67, tours: { salto: .68, vrille: 2.05 },
    air: [[.14, { buste: [2], ...BRAS.serres, jg: [50, 10, 70], jd: [4, 6, 14] }], [.28, { buste: [2], ...BRAS.poitrine, jg: [34, 14, 30], jd: [116, 20, 116] }], [.43, { buste: [2], couche: 45, ...BRAS.poitrine, jg: [20, 14, 14], jd: [130, 34, 3], p: 40, precis: 1.6 }], [.62, { buste: [18], ...BRAS.serres, jg: [66, 8, 70], jd: [80, 12, 80] }], [.8, { buste: [18], ...BRAS.serres, jg: [50, 6, 60], jd: [66, 10, 84] }], [.9, { buste: [10], ...BRAS.serres, jg: [26, 6, 24], jd: [50, 10, 70] }]],
    rec: ['g', { corps: [330, 14, -15], buste: 24, libre: [10, 14, 40], fin: 350, amorti: 1.2 }] }),
  // supposé : raiz avec une vrille à plat, jambes écartées
  'k-cheat-plate': plongee({ nom: 'Cheat Plate', approx: true, vue: 1.25, elan: plonge([218, 34, 22]), vol: .58, tours: { salto: .54, vrille: 1.8 },
    air: [[.2, { buste: [-10, 0, 14], bg: [70, 30, 90], bd: [60, 14, 100], jg: [0, 14, 8], jd: [14, 10, 24], p: 40 }], serrer(.42, [8, 6, 14]), [.68, { buste: [-14], bg: [30, 60, 40], bd: [30, 60, 40], jg: [40, 50, 6], jd: [-10, 30, 14], p: 40 }], [.85, { buste: [0], bg: [45, 50, 50], bd: [45, 45, 60], jg: [54, 24, 10], jd: [-12, 34, 18] }]],
    rec: ['g', { corps: [345, 62, 0], buste: 14, jambe: [78, 5, 20], libre: [-22, 30, 10], fin: 390 }] }),
  // supposé : même départ couché, deux vrilles groupées de plus
  'k-afrotwist': plongee({ nom: 'Afrotwist', approx: true, vue: 1.25, elan: plonge([212, 48, 15]), vol: .68, tours: { vrille: 2.9, salto: .6 },
    air: [[.18, { buste: [-6, 0, 14], ...BRAS.poitrine, jg: [4, 12, 10], jd: [30, 10, 40], p: 35 }], serrer(.36, [24, 5, 40]), serrer(.66, [30, 5, 50]), [.86, { buste: [14], ...BRAS.balancier, jg: [36, 7, 24], jd: [8, 16, 34] }]],
    rec: ['g', { corps: [372, 44, 0], buste: 24, libre: [-10, 18, 24], fin: 400 }] })
};
