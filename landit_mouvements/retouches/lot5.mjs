/* Lot 5, relecture : swing-sidekick, shaolin, stabnife, swingc, swing, gainer, spyder. Seulement les figures changées. */
import { figure, BRAS } from '../briques.mjs';
import { lacet } from '../figure.mjs';
import { DEG, mapp, qinv, qmat, qmul, rx, rz } from '../corps.mjs';

// copié de figures/pop_swing.mjs : jambe visée dans la salle [lacet, hauteur, pli, torsion] et réception refaite
function hanche(c, corps, [l, h, pli = 4, t = 0]) {
  const s = c === 'g' ? 1 : -1, v = mapp(qmat(qinv(lacet(corps))), [Math.sin(l * DEG) * Math.cos(h * DEG), Math.sin(h * DEG), Math.cos(l * DEG) * Math.cos(h * DEG)]);
  const a = Math.asin(Math.max(-1, Math.min(1, v[2]))) / DEG, e = Math.atan2(s * v[0], -v[1]) / DEG, q = qmul(rz(e), rx(-a));
  return [a, e, pli, t - 2 * Math.atan2(q[2] * Math.sign(q[0] || 1), Math.abs(q[0])) / DEG];
}
const cle = (corps, { g, d, ...reste } = {}, sol) => ({ ...(sol && { corps }), ...(g && { jg: hanche('g', corps, g) }), ...(d && { jd: hanche('d', corps, d) }), ...reste,
  ...(!sol && { vers: { ...(g && (g[2] ?? 4) < 12 && { g: g.slice(0, 2) }), ...(d && (d[2] ?? 4) < 12 && { d: d.slice(0, 2) }) } }) });
const air = (p, corps, r) => [p, cle(corps, r)], sol = (t, corps, r) => [t, cle(corps, r, true)];
function finir(f, fin, appuis, poses) {
  const tc = f.duree - 1.15; // la réception des briques sur une jambe dure 1,15 s
  return { ...f, duree: tc + fin, appuis: [...f.appuis.filter(([, a]) => a < tc - .001), ...appuis.map(([k, a, b = fin]) => [k, tc + a, tc + b])], poses: [...f.poses.filter(([t]) => t < tc - .001), ...poses.map(([t, p]) => [tc + t, p])] };
}
// change les poses de l'élan ; t = secondes avant le décollage (comme dans ELANS), durée = celle de l'élan
const elan = (f, duree, liste) => { for (const [t, p] of liste) { const q = f.poses.find(x => Math.abs(x[0] - duree - t) < .02); if (!q) throw Error(`${f.nom} : pas de pose à ${t}`); q[1] = { ...q[1], ...p }; } return f; };

const HAUT = { bg: [150, 34, 34], bd: [36, 26, 90] }; // bras gauche au-dessus de la tête pendant l'éventail

const SWING = ['swing', { corps: [62, -22, 4], jd: [70, 14, 14], bg: [150, 34, 24], bd: [120, 40, 30] }];
const hook = y => [1.25, [['pid', 0], ['pig', .66]], [
  sol(0, [y, 20, 48], { g: [y + 78, 42], d: [y + 20, -84, 14], buste: [16, 6, 10], tete: [0, 0, 25], ...BRAS.poitrine, pd: 5, precis: 1.6 }),
  sol(.08, [y + 45, 24, 56], { g: [y + 118, 68, 3], d: [y + 40, -82, 22], buste: [14, 6, 6], ...BRAS.garde }),
  sol(.17, [y + 95, 22, 58], { g: [y + 196, 40, 4], d: [y + 90, -80, 26], buste: [12, 4, 0], ...BRAS.garde }),
  sol(.32, [y + 128, 18, 50], { g: [y + 215, 0, 40], d: [y + 130, -80, 26], buste: [14], ...BRAS.garde }),
  sol(.66, [y + 146, 8, 10], { g: [y + 250, -62, 24], d: [y + 146, -78, 30], buste: [14], ...BRAS.garde }),
  sol(1.25, [y + 150, 0, 0], { buste: [6], ...BRAS.garde, jg: [-6, 12, 14], jd: [14, 8, 14] })]];
export default {
  // Trickeur référent (26/12) : pas de kick droit avant le hook. La jambe droite donne l'élan, puis reste repliée jusqu'à la réception
  'k-stabnife': finir(figure({ nom: 'Stabnife', approx: true, vue: 1.3, elan: ['swing', { ...SWING[1], jd: [52, 14, 24] }], vol: .58, tours: { vrille: 1.1, salto: .4 },
    air: [air(.14, [100, -20, 8], { g: [110, -78, 10], d: [70, -20, 72], ...HAUT }), [.32, { jg: [40, 10, 62], jd: [58, 8, 96], ...BRAS.poitrine }],
      [.48, { jg: [78, 12, 100], jd: [64, 8, 100], buste: [14], couche: 62, ...BRAS.serres }], [.66, { jg: [90, 20, 100], jd: [66, 8, 80], buste: [26], couche: 78, ...BRAS.serres }], air(.86, [465, 30, 64], { g: [545, 0, 20], d: [465, -60, 40], buste: [18], ...BRAS.poitrine })],
    rec: ['d', { corps: [500, 20, 48] }] }), ...hook(500)),
  // vidéo spyder : le buste est à plat dès l'appel et le reste après la réception ; la tête passe du fond à gauche (75° en vol), la jambe droite monte derrière, puis le corps finit son tour buste bas
  'k-spyder': finir(elan(figure({ nom: 'Spyder', vue: 1.25, elan: ['triche', { corps: [198, 82, 0], buste: [4, 0, 10], bg: [60, 70, 20], bd: [40, 60, 20], jg: hanche('g', [198, 82, 0], [384, 15, 6]), jd: hanche('d', [198, 82, 0], [190, -80, 6]) }], vol: .33, tours: { salto: .2, vrille: .05 },
    air: [air(.2, [217, 86, 0], { g: [410, 21, 8], d: [400, -66, 16], b: [60, 70, 24], buste: [2] }), air(.5, [238, 90, 0], { g: [425, -4, 14], d: [420, -14, 14], couche: 90, b: [60, 66, 30], buste: [0] }), air(.8, [256, 92, 0], { g: [440, -48, 20], d: [430, 26, 8], b: [60, 60, 30], buste: [0], p: 30 })],
    rec: ['g', { corps: [270, 92, 0] }] }), 1.15, [
    [-.52, { corps: [-34, 20, 0], buste: [28, 0, -20] }], [-.36, { corps: [16, 36, -4], buste: [32, 0, -18] }], [-.24, { corps: [104, 52, 0], buste: [36, 0, -4] }],
    [-.15, cle([140, 62, 0], { g: [272, -20, 20], d: [150, -76, 40], buste: [24, 0, 4], bg: [30, 60, 14], bd: [60, 40, 16] }, true)], [-.07, cle([172, 74, 0], { g: [335, 4, 10], d: [172, -78, 26], buste: [14, 0, 8], bg: [40, 70, 14], bd: [60, 50, 16] }, true)]]),
    1.25, [['pig', 0], ['pid', .34]], [
    sol(0, [270, 92, 0], { g: [270, -80, 16], d: [435, 34, 5], buste: [4], b: [74, 30, 30], pg: 5, pd: 30 }), sol(.09, [292, 94, 0], { g: [290, -76, 30], d: [448, 36, 6], buste: [10], b: [80, 22, 50] }),
    sol(.2, [345, 88, 0], { g: [340, -74, 38], d: [520, 6, 30], buste: [18], b: [80, 16, 70] }), sol(.34, [410, 66, 0], { g: [400, -72, 38], d: [600, -58, 24], buste: [22], b: [70, 16, 80] }),
    sol(.6, [440, 34, 0], { g: [430, -70, 38], d: [610, -64, 24], buste: [20], b: [50, 18, 84] }), sol(1.25, [450, 4, 0], { buste: [8], ...BRAS.garde, jg: [16, 9, 16], jd: [-10, 9, 15] })]),
  // vidéo gainerFlash : réception buste à plat, jambe gauche encore haute derrière, elle se pose vite et le corps se redresse de profil
  'k-gainer': finir(figure({ nom: 'Gainer', vue: 1.25, elan: 'swing', vol: .57, tours: { salto: -.77, vrille: .17, moment: [-1.39, .06, .2] },
    air: [[.1, { buste: [-16], tete: [-14], b: [150, 40, 20], jg: [-14, 5, 8], jd: [94, 8, 4], p: 40 }], [.28, { buste: [-22], tete: [-16], b: [120, 50, 30], jg: [-34, 8, 36], jd: [58, 10, 4] }], [.55, { buste: [-6], tete: [-8], b: [70, 50, 40], jg: [-20, 8, 12], jd: [80, 8, 6] }], [.78, { buste: [12], b: [50, 50, 40], jg: [-32, 10, 10], jd: [76, 7, 10] }]],
    rec: ['d', { corps: [62, 42, 46] }] }), 1.15, [['pid', 0], ['pig', .24]], [
    sol(0, [62, 42, 46], { g: [188, 6, 8], d: [10, -84, 14], buste: [30], b: [60, 40, 26], pd: 5, pg: 30 }), sol(.12, [68, 42, 42], { g: [188, -24, 14], d: [30, -76, 34], buste: [30], b: [54, 34, 40] }),
    sol(.24, [80, 36, 28], { g: [186, -58, 18], d: [40, -72, 40], buste: [22], b: [46, 30, 56] }), sol(.52, [92, 14, 6], { g: [180, -70, 26], d: [40, -72, 34], buste: [18], bg: [38, 24, 76], bd: [42, 22, 80] }), sol(1.15, [100, 0, 0], { buste: [6], ...BRAS.garde, jg: [2, 14, 14], jd: [2, 14, 14] })]),
  // aucune vidéo exacte (voisine : swing900Sidekick). Genou armé, la jambe claque en sidekick buste penché à l'opposé, puis se replie avant la réception
  'k-swing-sidekick': finir(figure({ nom: 'Swing Sidekick', approx: true, vue: 1.3, elan: ['swing', { corps: [34, -10, -10], jd: [84, 10, 80], b: [110, 34, 30] }], vol: .47, tours: { vrille: .2 },
    air: [air(.16, [58, -4, -18], { d: [20, 22, 104], g: [60, -60, 50], buste: [14], ...BRAS.poitrine }), air(.44, [92, 2, -38], { d: [2, 28, 2, 20], g: [70, -14, 104], buste: [0, -20], couche: 46, tete: [0, 0, -40], bg: [40, 20, 100], bd: [10, 60, 20], pd: -10, precis: 1.6 }),
      air(.56, [98, 3, -38], { d: [2, 26, 2, 20], pd: -10, precis: 1.6 }), air(.84, [106, 4, -26], { d: [18, 10, 104], g: [106, -66, 26], buste: [8, -6], ...BRAS.garde })],
    rec: ['g', { corps: [108, 6, -16] }] }), 1.15, [['pig', 0], ['pid', .46]], [
    sol(0, [108, 6, -16], { g: [106, -78, 20], d: [24, 0, 104], buste: [12, -4], ...BRAS.garde, pg: 5 }), sol(.2, [110, 10, -6], { g: [106, -66, 46], d: [34, -34, 84], buste: [16], bg: [40, 34, 60], bd: [30, 44, 60] }),
    sol(.46, [104, 8, 0], { g: [106, -70, 38], d: [16, -66, 26], buste: [16], ...BRAS.garde }), sol(1.15, [96, 0, 0], { buste: [6], ...BRAS.garde, jg: [4, 14, 14], jd: [4, 14, 14] })]),
  // lecture inchangée (feilong de swing, réception droite). Les deux éventails partent un peu plus tôt, la jambe droite descend sans tomber, la garde s'amortit
  'k-shaolin': finir(figure({ nom: 'Shaolin Cross', approx: true, vue: 1.3, elan: ['swing', { corps: [62, -22, 4], jd: [70, 14, 14], bg: [150, 34, 24], bd: [120, 40, 30] }], vol: .66, tours: { vrille: .8, salto: .3 },
    air: [air(.1, [85, -28, 8], { g: [150, -50, 8], d: [60, 0, 70], ...HAUT }), air(.22, [145, -46, 6], { g: [186, 36], d: [150, -20, 74], ...HAUT }), air(.33, [195, -62, 0], { g: [215, 74], d: [180, 8, 72], couche: 62, pg: 10, precis: 1.6, ...HAUT }),
      air(.46, [235, -60, 0], { g: [325, 26], d: [205, 42, 40], couche: 56, ...HAUT }), air(.6, [280, -40, 0], { g: [345, -8, 24], d: [235, 70], couche: 34, pd: 10, precis: 1.6, bg: [120, 40, 40], bd: [20, 40, 60] }), air(.74, [312, -28, 0], { g: [350, 0, 70], d: [325, 42, 6], bg: [90, 40, 60], bd: [20, 40, 60] }), air(.86, [335, -18, 0], { g: [354, 6, 90], d: [348, -10, 10], ...BRAS.poitrine })],
    rec: ['d', { corps: [360, -4, 0] }] }), 1.35, [['pid', 0], ['pig', .5]], [
    sol(0, [360, -2, 0], { d: [360, -76, 16], g: [365, 10, 96], buste: [10, 0, 10], ...BRAS.balancier, pd: 5 }), sol(.2, [395, 6, 0], { d: [395, -72, 38], g: [400, -12, 90], buste: [16], ...BRAS.balancier }),
    sol(.5, [415, 5, 0], { d: [415, -72, 34], g: [420, -66, 24], buste: [14], ...BRAS.garde }), sol(.98, [420, 1, 0], { buste: [7], ...BRAS.garde, jg: [14, 9, 16], jd: [-11, 9, 17] }), sol(1.35, [420, 0, 0], { buste: [6], ...BRAS.garde, jg: [14, 9, 14], jd: [-12, 9, 15] })]),
  // le bassin passe au-dessus du pied d'appui (jambe gauche rentrée) : le dos ne se tord plus de côté pour tenir l'équilibre ; fin amortie, égale au début
  'k-swingc': { nom: 'Swing concept', approx: true, vue: 1.3, duree: 3.55, appuis: [['pig', 0, 3.55], ['pid', 0, .24], ['pid', 2.9, 3.55]], poses: [
    [0, { corps: [0, 0, 0], buste: [4], ...BRAS.ballants, jg: [14, 1, 14], jd: [-12, 4, 14] }], ...[0, 1.25].flatMap(t => [
      [t + .42, { corps: [0, 10, 0], buste: [14], b: [-46, 24, 12], jg: [30, -5, 34], jd: [-32, 5, 24] }], [t + .68, { corps: [0, 4, 0], buste: [8], b: [-6, 24, 14], jg: [16, -5, 28], jd: [8, 5, 46] }],
      [t + .95, { corps: [0, -10, 0], buste: [-6], tete: [-4], b: [150, 26, 14], jg: [-8, -6, 4], jd: [84, 5, 6], pg: 26, pd: 30, precis: 1.3 }], [t + 1.28, { corps: [0, 2, 0], buste: [6], b: [50, 40, 20], jg: [10, -5, 18], jd: [30, 5, 30] }]]),
    [2.9, { corps: [0, 5, 0], buste: [9], b: [10, 24, 24], jg: [26, -2, 32], jd: [-16, 5, 22] }], [3.55, { corps: [0, 0, 0], buste: [4], ...BRAS.ballants, jg: [14, 1, 14], jd: [-12, 4, 14] }]] }
};
