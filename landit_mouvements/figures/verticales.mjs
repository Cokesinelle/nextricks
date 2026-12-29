/* Kicks sautés, axe d'abord vertical : 360, tornado, 540 à 1620, hyper, double jambe, feilong, jacknife…
   Écrire une figure : GUIDE.md. Identifiants = ceux de l'appli. Un fichier par famille, chargé tout seul par calculer.mjs.
   Repères relevés sur les vidéos : lacet 270 = vers le départ (gauche de l'image), 360 = face à nous. */
import { figure, FRAPPES, BRAS } from '../briques.mjs';

/* ---- communs à la famille */
const nuque = { bg: [146, 64, 124], bd: [146, 64, 124] }; // la brique round fixe bg et bd : « b » seul serait ignoré
// décollage debout, bras ouverts, genou gauche monté : le demi-tour se finit au sol (540 et tornado, eux, partent couchés en arrière)
const debout = (lacet = 325, plus) => ['triche', { corps: [lacet, -10, 4], jg: [74, 40, 52], bg: [70, 80, 14], bd: [64, 82, 14], buste: [-2, 0, 14], ...plus }];
// bras de vrille : fermés mais pas collés, et dès le décollage ; plus serré, le corps passe à 8 tours/s au milieu (4 à 5 sur les vidéos)
const vrille = { bg: [46, 20, 104], bd: [46, 20, 110] };
// hook final : pic à la réception, le buste tombe à l'opposé et y reste pendant que la jambe redescend
const hook = (lacet, plus) => [.84, { jg: [54, 92, 3], jd: [10, 6, 34], buste: [10, 16, 10], ...BRAS.serres, pg: 20, precis: 1.6, couche: 62, vers: { g: [lacet, 66] }, ...plus }];
const surHook = (lacet, plus, apres) => ['d', { corps: [lacet, 16, 52], buste: 10, jambe: [24, -6, 10], libre: [16, 104, 4], fin: lacet + 50, bras: BRAS.serres, ...plus, apres: { corps: [lacet + 20, 14, 40], jg: [-6, 84, 24], ...BRAS.poitrine, ...apres } }];
// round final : jambe droite haute, buste à l'opposé, réception sur la gauche
const round = (p, couche, haut, plus) => [p, { jd: [84, 74, 2], jg: [40, 26, 60], buste: [4, -12], ...BRAS.poitrine, pd: 40, precis: 1.6, couche, vers: { d: [285, haut] }, ...plus }];
const surRound = (lacet, plus) => ['g', { corps: [lacet, -12, -24], buste: 6, jambe: [8, 8, 16], libre: [102, 48, 6], fin: lacet + 130, apres: { buste: [30] }, ...plus }];

export default {
  // buste couché au kick, jambe à la verticale, réception sur la jambe qui frappe
  'k-540': figure({ nom: '540', elan: ['triche', { corps: [, -44, 20] }], vol: .53, tours: { vrille: .75, salto: .5 },
    air: [FRAPPES.round('d', .44, [255, 78]), [.44, { couche: 82, buste: [0, 10] }], [.7, { couche: 86, jd: [40, 40, 8] }]],
    rec: ['d', { corps: [632, 60, 0], buste: 12, libre: [44, 24, 84], fin: 630, fente: -1 }] }),
  // le 540, mains sur la nuque
  'k-lazyboy': figure({ nom: 'Lazyboy', elan: ['triche', { corps: [, -44, 20], bg: [140, 66, 70], bd: [140, 62, 80] }], vol: .53, tours: { vrille: .75, salto: .5 }, approx: true,
    air: [FRAPPES.round('d', .44, [255, 78]), [.2, nuque], [.44, { couche: 82, buste: [0, 10], ...nuque }], [.7, { couche: 86, jd: [40, 40, 8], ...nuque }]],
    rec: ['d', { corps: [632, 60, 0], buste: 12, libre: [44, 24, 84], fin: 630, fente: -1, bras: nuque, apres: nuque }] }),
  // demi-tour en l'air, grand écart face à nous, jambe tendue très haute, réception sur l'autre jambe
  'k-tornado': figure({ nom: 'Tornado', elan: ['triche', { corps: [, -40, 14] }], vol: .41, tours: { vrille: .4, salto: .2 },
    air: [[.26, { jg: [70, 40, 50], jd: [10, 40, 70], ...BRAS.poitrine }], [.48, { jd: [48, 84, 4], jg: [4, 74, 8], ...BRAS.poitrine, couche: 55, vers: { d: [280, 22], g: [85, -14] } }], [.68, { jd: [84, 74, 2], jg: [-8, 52, 6], ...BRAS.poitrine, p: 40, precis: 1.6, buste: [0, 12], couche: 50, vers: { d: [285, 78] } }]],
    rec: ['g', { corps: [385, -16, -26], buste: 6, jambe: [6, 8, 14], libre: [104, 50, 6], fin: 510 }] }),
  // demi-tour debout bras ouverts, puis le buste tombe à l'opposé du hook
  'k-720': figure({ nom: '720', elan: debout(), vol: .52, tours: { vrille: 1, salto: .2 },
    air: [[.3, { jg: [50, 26, 74], jd: [6, 6, 26], bg: [30, 50, 60], bd: [40, 50, 60], couche: 12 }], [.55, { jg: [36, 40, 66], jd: [14, 10, 50], buste: [16, 14, 10], ...BRAS.serres, couche: 38 }], hook(330)],
    rec: surHook(680) }),
  // jambe gauche tendue devant dès le décollage, elle s'ouvre sur le côté, redescend, puis repart en hook ; buste à plat
  'k-720-double': figure({ nom: '720 Double', elan: debout(300, { corps: [300, -22, 8], jg: [100, 24, 4] }), vol: .56, tours: { vrille: 1, salto: .3 },
    air: [[.2, { jg: [66, 74, 4], jd: [34, 36, 60], bg: [60, 70, 20], bd: [40, 70, 20], couche: 32, vers: { g: [80, 14] } }], [.44, { jg: [10, 40, 50], jd: [10, 10, 40], buste: [30, 10, 10], ...BRAS.serres }], [.62, { jg: [50, 50, 16], jd: [16, 10, 40], buste: [24, 14, 10], ...BRAS.serres, couche: 62 }], hook(320, { couche: 74 })],
    rec: surHook(670, { corps: [670, 26, 62] }, { corps: [690, 24, 54] }) }),
  // vrille droite, genoux qui montent, round presque debout
  'k-900': figure({ nom: '900', elan: debout(330, { corps: [330, -6, -8] }), vol: .52, tours: { vrille: 1.1 },
    air: [[.25, { jg: [44, 24, 84], jd: [0, 12, 40], bg: [80, 40, 70], bd: [60, 40, 80], couche: 8 }], [.48, { jg: [56, 20, 90], jd: [62, 26, 104], ...BRAS.poitrine, couche: 16 }], round(.8, 34, 62)],
    rec: surRound(745) }),
  // round à mi-vol, puis on continue de tourner et on retombe sur la jambe qui a frappé
  'k-900-hyper': figure({ nom: '900 Hyper', elan: debout(340), vol: .5, tours: { vrille: 1.4 },
    air: [[.24, { jg: [50, 14, 80], jd: [44, 16, 76], ...BRAS.poitrine }], round(.6, 36, 64, { jd: [112, 34, 3], jg: [60, 14, 80], buste: [-4, -8] }), [.8, { jd: [36, 26, 20], jg: [10, 26, 90], bg: [40, 60, 60], bd: [60, 50, 60] }]],
    rec: ['d', { corps: [870, 20, 0], buste: 12, jambe: [24, 5, 18], libre: [-24, 26, 84], fin: 1010 }] }),
  // 900 où la main droite attrape le pied droit derrière, puis le relâche pour le round, à la réception
  'k-900-rodeo': figure({ nom: '900 Rodeo', elan: debout(), vol: .57, tours: { vrille: 1.1 },
    air: [[.24, { jg: [30, 24, 80], jd: [-22, 18, 126], bg: [40, 60, 40], bd: [-40, 10, 14] }], [.44, { jg: [20, 26, 80], jd: [-24, 20, 128], bg: [40, 60, 40], bd: [-42, 10, 14], buste: [-6] }], [.68, { jg: [20, 14, 40], jd: [72, 24, 90], ...BRAS.poitrine }], round(.95, 24, 58, { jg: [14, 10, 20] })],
    rec: surRound(730, { corps: [730, -12, -18], fin: 880 }) }),
  // boule serrée, deux tours, buste à plat au hook
  'k-1080': figure({ nom: '1080', elan: debout(395, vrille), vol: .55, tours: { vrille: 1.9, salto: .2 },
    air: [[.14, { jg: [66, 10, 90], jd: [40, 6, 70], ...vrille, couche: 8 }], [.6, { jg: [56, 14, 92], jd: [50, 8, 84], buste: [16], ...vrille, couche: 24 }], hook(320, { couche: 70 })],
    rec: surHook(1035, { corps: [1035, 26, 58] }, { corps: [1060, 30, 50] }) }),
  // l'axe se couche peu à peu, round buste couché
  'k-1260': figure({ nom: '1260', elan: debout(375, { ...vrille, corps: [375, -6, -14] }), vol: .62, tours: { vrille: 2, salto: .2 },
    air: [[.14, { jg: [40, 10, 60], jd: [10, 5, 20], ...vrille, couche: 8 }], [.5, { jg: [24, 6, 40], jd: [20, 5, 34], ...vrille, couche: 34 }], [.7, { jg: [44, 20, 80], jd: [60, 26, 96], ...vrille, couche: 52 }], round(.88, 56, 72)],
    rec: surRound(1095, { corps: [1095, -14, -44], fin: 1270, apres: { buste: [46] } }), vue: 0.5 }),
  // trois tours tendu, axe couché, hook buste à plat qui finit de tourner au sol
  'k-1440': figure({ nom: '1440', elan: debout(385, vrille), vol: .62, tours: { vrille: 2.8, salto: .2 },
    air: [[.16, { jg: [34, 8, 50], jd: [6, 4, 14], ...vrille, couche: 8 }], [.5, { jg: [18, 5, 34], jd: [14, 4, 28], ...vrille, couche: 40 }], [.74, { jg: [30, 18, 50], jd: [20, 6, 40], buste: [14], ...vrille, couche: 58 }], hook(300, { p: .88, couche: 70 })],
    rec: surHook(1350, { corps: [1350, 30, 54], fin: 1470 }, { corps: [1410, 30, 48] }) }),
  // plus haut, axe franchement couché, round au ras de la réception
  'k-1620': figure({ nom: '1620', elan: debout(385, { ...vrille, corps: [385, -6, -14] }), vol: .78, tours: { vrille: 3, salto: .2 },
    air: [[.14, { jg: [34, 8, 50], jd: [6, 4, 14], ...vrille, couche: 8 }], [.45, { jg: [16, 5, 28], jd: [12, 4, 24], ...vrille, couche: 44 }], [.74, { jg: [36, 14, 60], jd: [44, 16, 80], ...vrille, couche: 66 }], round(.9, 66, 60)],
    rec: surRound(1455, { corps: [1455, -8, -54], fin: 1640, amorti: 1.2, apres: { buste: [56] } }), vue: 0.5 }),
  // appel gauche, le corps se couche en arrière en vrillant, round
  'k-swing-900': figure({ nom: 'Swing 900', elan: ['swing', { corps: [20, -20, 0], jd: [30, 20, 60], bg: [130, 40, 40], bd: [130, 40, 40] }], vol: .54, tours: { vrille: 1.4, salto: .2 },
    air: [[.24, { jg: [14, 10, 30], jd: [40, 14, 90], ...BRAS.serres, couche: 30 }], [.5, { jg: [44, 16, 80], jd: [70, 20, 100], ...BRAS.serres, couche: 66 }], round(.78, 62, 66, { vers: { d: [45, 66] } })],
    rec: surRound(505, { corps: [505, -14, -36] }), vue: 4.87 }),
  // trois kicks de la jambe gauche, un par tour ; buste droit, jambe droite pendante
  'k-hurriken': figure({ nom: 'Hurriken Kick', elan: debout(345, { jg: [94, 50, 6] }), vol: .57, tours: { vrille: 1.7 },
    air: [[.24, { jg: [74, 50, 56], jd: [2, 4, 14], ...BRAS.poitrine, couche: 8 }], [.52, { jg: [106, 56, 4], jd: [2, 4, 12], ...BRAS.poitrine, precis: 1.6, couche: 10 }], [.78, { jg: [74, 50, 56], jd: [4, 4, 16], ...BRAS.poitrine, couche: 12 }]],
    rec: ['d', { corps: [1000, 4, 14], buste: 8, jambe: [12, -2, 12], libre: [88, 82, 5], fin: 1130, bras: BRAS.poitrine, pose: { precis: 1.6 }, apres: { corps: [1090, 12, 30], jg: [40, 104, 4], ...BRAS.poitrine } }] }),
  // round dès le décollage, puis le 720
  'k-jacknife': figure({ nom: 'Jacknife', elan: debout(320, { corps: [320, -20, 12] }), vol: .53, tours: { vrille: 1, salto: .3 },
    air: [[.17, { jd: [54, 72, 4], jg: [76, 22, 92], bg: [40, 60, 40], bd: [60, 60, 40], couche: 34, precis: 1.6, vers: { d: [275, 8] } }], [.4, { jd: [6, 14, 40], jg: [30, 20, 84], bg: [120, 30, 40], bd: [120, 30, 40], buste: [16, 10, 10] }], [.6, { jg: [44, 44, 60], jd: [20, 8, 60], buste: [30, 14, 10], ...BRAS.serres, couche: 60 }], hook(325, { couche: 74 })],
    rec: surHook(680, { corps: [680, 24, 60] }, { corps: [700, 22, 54] }) }),
  // jacknife sans vrille : round couché, puis hook en demi-tour
  'k-wacknife': figure({ nom: 'Wacknife', elan: ['triche', { corps: [205, -10, 30], jg: [50, 76, 8] }], vol: .43, tours: { vrille: .4, salto: .2 },
    air: [[.4, { jd: [60, 60, 4], jg: [70, 16, 90], ...BRAS.ouverts, couche: 50, precis: 1.6, vers: { d: [270, 0] } }], [.72, { jd: [10, 8, 20], jg: [60, 50, 60], b: [120, 40, 40], couche: 24 }]],
    rec: ['d', { corps: [345, 8, 48], buste: 8, jambe: [18, -6, 10], libre: [40, 112, 4], fin: 390, bras: BRAS.serres, pose: { precis: 1.6 }, apres: { corps: [362, 10, 42], jg: [14, 98, 6], ...BRAS.poitrine } }] }),
  // les deux jambes jointes passent au-dessus du corps couché, réception sur deux pieds, dos à nous
  'k-parafuso': figure({ nom: 'Parafuso', elan: ['triche', { corps: [275, -42, 16], jg: [90, 30, 5] }], vol: .46, tours: { vrille: .5, salto: .3 },
    air: [[.22, { jg: [96, 26, 4], jd: [30, 20, 40], b: [110, 60, 24], couche: 54 }], [.48, { jg: [104, 6, 3], jd: [104, 6, 3], buste: [14], b: [100, 60, 30], p: 38, precis: 1.6, couche: 56, vers: { d: [300, 60], g: [300, 60] } }], [.72, { j: [74, 5, 4], b: [100, 60, 30], couche: 24 }]],
    rec: ['deux', { corps: [500, 6, 0], buste: 14, fin: 530 }] }),
  // parafuso puis on roule groupé par-dessus et on finit en hook, buste à plat
  'k-paraknife': figure({ nom: 'Paraknife', elan: ['triche', { corps: [275, -42, 16], jg: [90, 30, 5] }], vol: .53, tours: { vrille: .42, salto: .67 },
    air: [[.18, { jg: [96, 26, 4], jd: [30, 20, 40], b: [110, 60, 24], couche: 50 }], [.36, { jg: [104, 6, 3], jd: [104, 6, 3], buste: [16], b: [80, 60, 40], p: 38, precis: 1.6, couche: 64, vers: { d: [285, 56], g: [285, 56] } }], [.6, { jg: [100, 20, 90], jd: [70, 6, 60], buste: [34], ...BRAS.serres, couche: 100 }], hook(330, { couche: 84 })],
    rec: surHook(660, { corps: [660, 34, 64] }, { corps: [680, 34, 58] }) }),
  // deux pieds, carpe : les jambes jointes font le tour au-dessus du buste couché
  'k-dleg': figure({ nom: 'Dleg', elan: ['pop', { corps: [50, -14, 20] }], vol: .69, tours: { vrille: .3, salto: -.8 },
    air: [[.26, { j: [70, 5, 6], buste: [6], b: [30, 40, 60], couche: 50 }], [.48, { j: [112, 4, 3], buste: [34], ...BRAS.poitrine, p: 38, precis: 1.6, couche: 95 }], [.74, { j: [70, 5, 6], buste: [30], ...BRAS.poitrine, couche: 100 }]],
    rec: ['deux', { corps: [150, 56, 0], buste: 24, jambe: [66, 8, 16], fin: 170, bras: BRAS.serres }], vue: 2.8 }),
};
