/* Relecture du lot 3 : 1080 à 1620, jacknife, wacknife. Copié de figures/verticales.mjs puis corrigé image par image sur les vidéos Loopkicks. */
import { figure, BRAS } from '../briques.mjs';

const E = 1.15; // l'élan « triche » dure 1,15 s : 0 = décollage
const plat = { pg: -6, pd: -6 }; // sans cela la pointe tendue du kick reste demandée jusqu'à la fin et le corps finit en équilibre sur les orteils
/* poses ajoutées à une figure, en secondes après le décollage (même instant = on complète la pose) ; appel = [pied droit posé, pied gauche levé] */
// second = quand le pied droit se pose après une réception sur le gauche
// rallonge = secondes de plus à la fin ; debout = jambes de la pose finale, accordées à l'écart réel des pieds ; cette pose est tenue 0,3 s, sinon le corps reste penché puis se redresse d'un coup à la dernière image
const plus = (fig, poses, { pose = -.24, leve = -.17, rallonge = 0, debout = {}, second } = {}) => ({ ...fig, duree: fig.duree + rallonge,
  appuis: fig.appuis.map(([k, a, b]) => k === 'pid' && Math.abs(a - E + .24) < .03 ? [k, E + pose, b] : k === 'pig' && Math.abs(b - E + .17) < .03 ? [k, a, E + leve] : [k, second && k === 'pid' && a > E + .1 ? a - .52 + second : a, b > fig.duree - .02 ? b + rallonge : b]),
  poses: [...fig.poses.map(([t, p]) => [...(t > fig.duree - .02 ? [t + rallonge, { ...p, ...plat, ...debout }] : [t, p])]), [fig.duree + rallonge - .3, { ...fig.poses.at(-1)[1], ...plat, ...debout }], ...poses.map(([t, p]) => [E + t, p])] });
const debout = (lacet, reste) => ['triche', { corps: [lacet, -10, 4], jg: [70, 44, 34], bg: [40, 60, 50], bd: [30, 62, 54], buste: [-2, 0, 8], ...reste }];
const vrille = { bg: [46, 20, 104], bd: [46, 20, 110] }, large = { bg: [54, 34, 82], bd: [54, 32, 88] }; // large au milieu : sans cela la vrille passe un pic à 6 tours/s
// le demi-tour au sol commence plus tôt et tourne régulièrement (2,5 tours/s) ; grand pas du pied droit, bras ouverts jusqu'au décollage
const pivot = [
  [-.75, { corps: [-60, 4, 6] }], [-.52, { corps: [4, 8, 0] }],
  [-.36, { corps: [105, 10, 0], jd: [-8, 30, 34], jg: [24, 14, 44] }],
  [-.24, { corps: [208, 14, 0], buste: [32, 0, -4], jd: [18, 26, 34], jg: [6, 22, 34], bg: [20, 60, 16], bd: [10, 60, 24] }],
  [-.15, { corps: [292, 10, 0], buste: [26, 0, -4], jd: [36, 10, 46], jg: [-6, 14, 34], bg: [20, 50, 16], bd: [30, 50, 20] }],
  [-.07, { corps: [358, -2, 2], buste: [10, 0, 0], jg: [36, 50, 8], bg: [24, 70, 18], bd: [14, 74, 20] }]];

export default {
  // boule serrée, deux tours ; la jambe du hook fouette de la verticale à l'horizontale juste après le contact, le buste reste à plat
  'k-1080': plus(figure({ nom: '1080', elan: debout(410), vol: .55, tours: { vrille: 1.9, salto: .2 },
    air: [[.14, { jg: [70, 20, 80], jd: [24, 8, 44], ...large, couche: 8 }], [.36, { jg: [66, 22, 84], jd: [46, 16, 80], ...large }], [.6, { jg: [56, 14, 92], jd: [50, 8, 84], buste: [16], ...vrille, couche: 24 }], [.84, { jg: [54, 92, 3], jd: [10, 6, 34], buste: [10, 16, 10], ...BRAS.serres, pg: 20, precis: 1.6, couche: 70, vers: { g: [320, 66] } }]],
    rec: ['d', { corps: [1035, 26, 58], buste: 10, jambe: [24, -6, 10], libre: [16, 104, 4], fin: 1085, bras: BRAS.serres, apres: { corps: [1050, 32, 58], jg: [-8, 34, 16], ...BRAS.poitrine } }] }),
  [...pivot, [.55 + .08, { corps: [1042, 30, 62], jg: [0, 54, 6], precis: 1.6 }], [.55 + .32, { corps: [1062, 28, 48], jg: [-14, 30, 24], jd: [58, 6, 66], buste: [18] }]]),
  // l'axe se couche peu à peu, round buste couché
  'k-1260': plus(figure({ nom: '1260', elan: debout(420, { corps: [420, -6, -14] }), vol: .62, tours: { vrille: 2, salto: .2 }, vue: .5,
    air: [[.14, { jg: [56, 20, 70], jd: [4, 8, 20], ...large, couche: 8 }], [.34, { jg: [38, 16, 56], jd: [14, 10, 34], ...large }], [.54, { jg: [24, 6, 40], jd: [20, 5, 34], ...vrille, couche: 38 }], [.7, { jg: [44, 20, 80], jd: [60, 26, 96], ...vrille, couche: 52 }],
      [.88, { jd: [84, 74, 2], jg: [40, 26, 60], buste: [4, -12], ...BRAS.poitrine, pd: 40, precis: 1.6, couche: 56, vers: { d: [285, 72] } }]],
    rec: ['g', { corps: [1100, -14, -44], buste: 6, jambe: [8, 8, 16], libre: [102, 48, 6], pose: { bg: [46, 26, 88], bd: [40, 28, 92] }, fin: 1245, apres: { buste: [46] } }] }), [...pivot, [.62 + .1, { corps: [1138, -8, -28], jd: [84, 6, 6] }], [.62 + .19, { corps: [1175, -2, -14], jd: [54, 14, 12], jg: [30, 8, 46] }], [.62 + .3, { corps: [1212, 8, 0], buste: [36], jd: [26, 24, 22], jg: [34, 10, 44] }], [.62 + .58, { corps: [1240, 4, 0], buste: [20], jd: [22, 18, 34], jg: [22, 14, 36], ...plat }]], { second: .3, debout: { corps: [1245, -8, 0], buste: [4], jg: [20, 13, 24], jd: [6, 18, 26] } }),
  // presque trois tours tendu, axe couché ; le pied se pose dos à nous et le hook finit de tourner au sol, buste à plat
  'k-1440': plus(figure({ nom: '1440', elan: debout(405), vol: .62, tours: { vrille: 2.4, salto: .2 },
    air: [[.14, { jg: [54, 14, 76], jd: [6, 6, 18], ...large, couche: 8 }], [.32, { jg: [34, 14, 54], jd: [12, 10, 30], ...large }], [.54, { jg: [18, 5, 40], jd: [14, 4, 30], ...vrille, couche: 42 }], [.76, { jg: [20, 26, 50], jd: [20, 6, 40], buste: [14], ...vrille, couche: 66 }], [.94, { jg: [16, 62, 6], jd: [10, 4, 20], buste: [12, 10, 0], ...BRAS.serres, pg: 20, couche: 62, vers: { g: [285, 0] } }]],
    rec: ['d', { corps: [1285, 16, 50], buste: 12, jambe: [12, -4, 12], libre: [12, 52, 4], fin: 1470, bras: BRAS.serres, apres: { corps: [1410, 26, 62], jg: [2, 74, 4], ...BRAS.poitrine } }] }),
  [...pivot, [.62 + .09, { corps: [1345, 22, 58], jg: [8, 88, 3], precis: 1.6 }], [.62 + .3, { corps: [1440, 26, 58], jg: [-8, 36, 10], jd: [50, 4, 56], buste: [22] }]]),
  // plus haut, axe franchement couché, round au ras de la réception
  'k-1620': plus(figure({ nom: '1620', elan: debout(420, { corps: [420, -6, -14] }), vol: .78, tours: { vrille: 3, salto: .2 }, vue: .5,
    air: [[.12, { jg: [56, 20, 70], jd: [4, 8, 20], ...large, couche: 8 }], [.28, { jg: [36, 16, 54], jd: [12, 10, 32], ...large }], [.5, { jg: [16, 5, 28], jd: [12, 4, 24], ...vrille, couche: 46 }], [.74, { jg: [36, 14, 60], jd: [44, 16, 80], ...vrille, couche: 66 }],
      [.9, { jd: [84, 74, 2], jg: [40, 26, 60], buste: [4, -12], ...BRAS.poitrine, pd: 40, precis: 1.6, couche: 66, vers: { d: [285, 60] } }]],
    rec: ['g', { corps: [1455, -8, -54], buste: 6, jambe: [8, 8, 16], libre: [102, 48, 6], pose: { bg: [46, 26, 88], bd: [40, 28, 92] }, fin: 1610, amorti: 1.2, apres: { buste: [56] } }] }), [...pivot, [.78 + .1, { corps: [1493, -4, -36], jd: [84, 8, 6] }], [.78 + .19, { corps: [1530, 2, -18], jd: [58, 16, 12], jg: [38, 8, 58] }], [.78 + .3, { corps: [1568, 10, -2], buste: [46], jd: [30, 26, 26], jg: [44, 10, 60] }], [.78 + .6, { corps: [1602, 6, 0], buste: [26], jd: [26, 18, 42], jg: [28, 14, 48], ...plat }]], { second: .3, rallonge: .1, debout: { corps: [1610, -8, 0], buste: [4], jg: [22, 14, 30], jd: [2, 18, 32] } }),
  // la jambe gauche monte tôt et lance, round de la droite dès le décollage, puis le 720
  'k-jacknife': plus(figure({ nom: 'Jacknife', elan: debout(320, { corps: [320, -20, 12], jg: [88, 22, 40], bg: [70, 80, 14], bd: [64, 82, 14], buste: [-2, 0, 14] }), vol: .53, tours: { vrille: 1, salto: .3 },
    air: [[.17, { jd: [54, 72, 4], jg: [76, 22, 92], bg: [40, 60, 40], bd: [60, 60, 40], couche: 34, precis: 1.6, vers: { d: [275, 8] } }], [.4, { jd: [6, 14, 40], jg: [30, 20, 84], bg: [120, 30, 40], bd: [120, 30, 40], buste: [16, 10, 10] }], [.6, { jg: [44, 44, 60], jd: [20, 8, 60], buste: [30, 14, 10], ...BRAS.serres, couche: 60 }], [.84, { jg: [54, 92, 3], jd: [10, 6, 34], buste: [10, 16, 10], ...BRAS.serres, pg: 20, precis: 1.6, couche: 74, vers: { g: [325, 66] } }]],
    rec: ['d', { corps: [680, 24, 60], buste: 10, jambe: [24, -6, 10], libre: [16, 104, 4], fin: 730, bras: BRAS.serres, apres: { corps: [696, 28, 58], jg: [-6, 34, 26], ...BRAS.poitrine } }] }),
  [[-.52, { corps: [-10, 8, 0] }], [-.36, { corps: [84, 10, 0], jd: [-4, 28, 38] }], [-.24, { corps: [180, 14, 0], jd: [20, 18, 40], jg: [10, 18, 34] }], [-.15, { corps: [232, 8, 0], buste: [22, 0, 6], jg: [50, 30, 18] }], [-.07, { corps: [282, -8, 6], jg: [92, 24, 6] }],
    [.53 + .09, { corps: [688, 28, 62], jg: [2, 52, 6], precis: 1.6 }], [.53 + .32, { corps: [708, 24, 46], jg: [-6, 34, 50], buste: [18] }]], { pose: -.28, leve: -.22 }),
  // jacknife sans vrille : round couché, puis hook en demi-tour qui fouette et se replie aussitôt
  'k-wacknife': plus(figure({ nom: 'Wacknife', elan: ['triche', { corps: [205, -10, 30], jg: [56, 72, 24] }], vol: .43, tours: { vrille: .4, salto: .2 },
    air: [[.4, { jd: [60, 60, 4], jg: [70, 16, 90], ...BRAS.ouverts, couche: 50, precis: 1.6, vers: { d: [270, 0] } }], [.72, { jd: [10, 8, 20], jg: [60, 50, 60], b: [120, 40, 40], couche: 24 }]],
    rec: ['d', { corps: [345, 8, 48], buste: 8, jambe: [18, -6, 10], libre: [40, 112, 4], fin: 390, bras: BRAS.serres, pose: { precis: 1.6 }, apres: { corps: [352, 14, 46], jg: [6, 20, 80], ...BRAS.poitrine } }] }),
  [[-.15, { jg: [26, 56, 14] }], [-.07, { jg: [46, 80, 5] }], [.43 + .09, { corps: [350, 12, 50], jg: [14, 58, 6], precis: 1.6 }], [.43 + .32, { corps: [362, 14, 36], jg: [8, 14, 96], buste: [14] }]], { pose: -.28, leve: -.22 })
};
