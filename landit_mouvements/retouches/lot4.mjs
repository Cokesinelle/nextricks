/* Lot 4, comparé image par image aux vidéos Loopkicks. hanche, cle, air, sol, finir et les élans : copie de figures/pop_swing.mjs. */
import { figure, BRAS } from '../briques.mjs';
import { lacet } from '../figure.mjs';
import { DEG, mapp, qinv, qmat, qmul, rx, rz } from '../corps.mjs';

function hanche(c, corps, [l, h, pli = 4, t = 0]) {
  const s = c === 'g' ? 1 : -1, v = mapp(qmat(qinv(lacet(corps))), [Math.sin(l * DEG) * Math.cos(h * DEG), Math.sin(h * DEG), Math.cos(l * DEG) * Math.cos(h * DEG)]);
  const a = Math.asin(Math.max(-1, Math.min(1, v[2]))) / DEG, e = Math.atan2(s * v[0], -v[1]) / DEG, q = qmul(rz(e), rx(-a));
  return [a, e, pli, t - 2 * Math.atan2(q[2] * Math.sign(q[0] || 1), Math.abs(q[0])) / DEG];
}
const cle = (corps, { g, d, ...reste } = {}, sol) => ({ ...(sol && { corps }), ...(g && { jg: hanche('g', corps, g) }), ...(d && { jd: hanche('d', corps, d) }), ...reste,
  ...(!sol && { vers: { ...(g && (g[2] ?? 4) < 12 && { g: g.slice(0, 2) }), ...(d && (d[2] ?? 4) < 12 && { d: d.slice(0, 2) }) } }) });
const air = (p, corps, r) => [p, cle(corps, r)], sol = (t, corps, r) => [t, cle(corps, r, true)];
function finir(f, fin, appuis, poses) {
  const tc = f.duree - 1.15;
  return { ...f, duree: tc + fin, appuis: [...f.appuis.filter(([, a]) => a < tc - .001), ...appuis.map(([k, a, b = fin]) => [k, tc + a, tc + b])], poses: [...f.poses.filter(([t]) => t < tc - .001), ...poses.map(([t, p]) => [tc + t, p])] };
}
const POP = ['pop', { corps: [68, -4, 8], buste: [-2, 0, 22], bg: [110, 40, 30], bd: [70, 40, 50] }];
const POP_TOT = h => ['pop', { ...POP[1], jg: hanche('g', POP[1].corps, [172, h, 8]) }], tot = o => { const f = figure(o); return { ...f, appuis: f.appuis.map((a, i) => i ? a : [a[0], a[1], a[2] - .08]) }; };
const SKIP = ['skip', { corps: [82, -2, 8], jg: [70, 10, 96] }], SKIP_AIR = [air(.5, [112, 8, 30], { g: [170, -10, 70], buste: [16, 0, 10], ...BRAS.poitrine })];
const HAUT = { bg: [150, 34, 34], bd: [36, 26, 90] };

// contact d'un hook sur la jambe droite : la gauche passe la verticale 0,04 s après, buste presque à plat
const contact = y => [
  sol(0, [y, 20, 54], { g: [y + 88, 52], d: [y + 20, -84, 14], buste: [16, 6, 10], tete: [0, 0, 25], ...BRAS.poitrine, pd: 5, precis: 1.6 }),
  sol(.045, [y + 38, 24, 62], { g: [y + 125, 76, 3], d: [y + 34, -82, 20], buste: [14, 8, 6], ...BRAS.poitrine, precis: 1.6 })];

// Gainer Triple (hors de l'arbre pour l'instant, pas lu par toutes.mjs) : trois kicks sur l'axe de SALTO, calé sur la vidéo Loopkicks gainerTriple.
// Ordre des kicks écrit ici : gauche, droite, gauche. CONTESTÉ par le trickeur référent, qui dit droite, gauche, droite : à reprendre avec lui avant de s'en servir.
export const gainerTriple = finir(figure({ nom: 'Gainer Triple', vue: 1.3, elan: ['swing', { corps: [14, -26, 0], b: [100, 60, 14] }], vol: .76, tours: { salto: -.75 },
    air: [air(.1, [16, -34, 0], { g: [10, -56, 14], d: [10, 14, 70], b: [60, 76, 14] }), air(.24, [18, -72, 0], { g: [10, 62, 6], d: [10, -10, 60], buste: [-12], b: [40, 84, 14], precis: 1.4 }), air(.38, [20, -118, 0], { g: [190, 74], d: [15, 8, 80], buste: [-16], b: [60, 84, 14] }),
      air(.52, [20, -165, 0], { g: [195, 60], d: [15, 45, 60], buste: [-10], b: [80, 76, 16], pg: 35 }), air(.62, [20, -198, 0], { g: [195, 50, 30], d: [190, 72], buste: [-4], b: [70, 80, 16], pd: 35, precis: 1.6 }),
      air(.73, [21, -225, 0], { g: [20, 80, 10], d: [200, 5, 14], b: [50, 84, 16], pg: 35, precis: 1.6 }), air(.86, [22, -258, 0], { g: [180, 74, 40], d: [205, -56, 8], b: [40, 80, 16] })],
    rec: ['d', { corps: [24, 70, 0] }] }), 1.1, [['pid', 0], ['pig', .22]], [
    sol(0, [24, 70, 0], { g: [200, 26, 20], d: [10, -84, 14], buste: [16], b: [30, 76, 16], pd: 5 }), sol(.11, [30, 72, 0], { g: [196, -20, 24], d: [20, -78, 28], buste: [22], b: [36, 64, 18] }),
    sol(.22, [38, 62, 0], { g: [190, -62, 18], d: [30, -72, 36], buste: [24], b: [40, 54, 24] }), sol(.5, [52, 26, 0], { g: [196, -68, 24], d: [44, -70, 36], buste: [20], b: [36, 40, 40] }), sol(1.1, [56, 0, 0], { buste: [6], ...BRAS.garde, jd: [14, 9, 14], jg: [-12, 9, 15] })]);

// Flik-Flak : direction des jambes par rapport au bassin (0 devant, + à gauche), qui passe de -5 à 100° pendant le vol
const flik = (p, { g, d, ...r }) => { const y = -5 + 105 * p; return air(p, [y, -4, 0], { g: [y + g[0], ...g.slice(1)], d: [y + d[0], ...d.slice(1)], buste: [6], ...r }); };
// buste et bras ouverts tournent à l'inverse des jambes (t = torsion, + à gauche ; c = flexion de côté, + à droite) et tiennent le bassin
const contre = (t, c = 0) => ({ buste: [6, c, t], bg: [30 - t, 70, 20], bd: [30 + t, 70, 20] }), FRAPPE = { pd: 25, pg: 25, precis: 1.6 };
export default {
  // le talon revient en fauchant : genou plié, cuisse encore haute, buste couché 0,3 s avant de se relever
  'k-skip-hook': finir(figure({ nom: 'Skip Hook', vue: 1.3, elan: SKIP, vol: .23, tours: { vrille: .2, salto: .12 }, air: SKIP_AIR, rec: ['d', { corps: [138, 20, 54] }] }), 1.15, [['pid', 0], ['pig', .78]], [
    ...contact(138),
    sol(.11, [218, 22, 68], { g: [328, 48, 10], d: [205, -80, 26], buste: [12, 8, 2], ...BRAS.garde }), sol(.18, [244, 20, 70], { g: [342, 22, 58, 40], d: [230, -80, 28], buste: [12, 8, 0], ...BRAS.garde }),
    sol(.27, [260, 18, 68], { g: [348, 6, 98, 50], d: [250, -80, 28], buste: [12, 8, 0], ...BRAS.garde }), sol(.4, [270, 16, 56], { g: [354, -10, 100, 50], d: [264, -80, 26], buste: [14, 6], ...BRAS.garde }),
    sol(.55, [278, 12, 32], { g: [366, -34, 80, 30], d: [274, -79, 26], buste: [14, 2], ...BRAS.garde }), sol(.78, [285, 8, 8], { g: [388, -64, 26], d: [284, -78, 28], buste: [14], ...BRAS.garde }),
    sol(1.15, [288, 0, 0], { buste: [6], ...BRAS.garde, jg: [-6, 12, 14], jd: [14, 8, 14] })]),
  // skip hook (même contact que k-skip-hook, mais la jambe redescend tendue pour se poser) puis tornado sans couper la rotation
  'k-narabong': finir(figure({ nom: 'Narabong', approx: true, vue: 1.3, elan: SKIP, vol: .23, vols: [{ vrille: .2, salto: .12 }, { vrille: .4, salto: .1 }], air: SKIP_AIR, rec: ['d', { corps: [138, 20, 54] }] }), 2.5,
    [['pid', 0, .55], ['pig', .47, .85], ['pid', .73, 1], ['pig', 1.4], ['pid', 1.9]], [
      ...contact(138), sol(.11, [214, 22, 62], { g: [328, 46, 8], d: [205, -80, 26], buste: [12, 6, 2], ...BRAS.garde }), sol(.2, [246, 20, 58], { g: [344, 14, 14], d: [236, -80, 28], buste: [12, 4], ...BRAS.garde }),
      sol(.31, [276, 18, 40], { g: [355, -16, 20], d: [270, -80, 26], buste: [14], ...BRAS.garde }),
      sol(.47, [312, 14, 12], { g: [0, -58, 14], d: [290, -80, 34], buste: [18], bg: [20, 70, 20], bd: [10, 70, 30] }), sol(.61, [384, 12, 0], { g: [370, -78, 40], d: [300, -66, 60], buste: [22, 0, -8], bg: [10, 80, 14], bd: [20, 80, 24] }),
      sol(.73, [446, 14, 0], { g: [200, -68, 30], d: [20, -66, 50], buste: [30], bg: [10, 60, 20], bd: [50, 60, 24] }), sol(.85, [494, 8, 6], { g: [186, -60, 14], d: [440, -84, 50], buste: [24, 0, 10], bg: [50, 50, 14], bd: [60, 40, 16] }),
      sol(.93, [522, -4, 16], { g: [183, -22, 6], d: [500, -86, 30], buste: [6, 0, 16], bg: [90, 50, 14], bd: [110, 34, 16] }), sol(1, [545, -12, 24], { g: [180, 12, 6], d: [545, -86, 6], buste: [-4, 0, 14], tete: [0, 0, 25], bg: [118, 46, 24], bd: [140, 26, 24] }),
      ...[air(.2, [580, -14, 28], { g: [180, 0, 60], d: [560, -78, 14], ...BRAS.poitrine }), air(.4, [625, -18, 28], { g: [0, -12, 14], d: [180, 5, 30], ...BRAS.poitrine }), air(.53, [638, -22, 28], { g: [0, -25], d: [180, 48], bg: [40, 30, 90], bd: [10, 40, 70] }),
        air(.67, [652, -20, 24], { g: [0, -42], d: [186, 74], couche: 36, pd: 25, precis: 1.6, bg: [40, 30, 90], bd: [0, 40, 60] }), air(.85, [680, -12, 12], { g: [0, -68, 8], d: [240, 80, 10], ...BRAS.poitrine })].map(([p, x]) => [1 + .4 * p, x]),
      sol(1.4, [702, -8, 2], { g: [702, -82, 14], d: [715, 34, 60], buste: [8, 0, 8], ...BRAS.poitrine, pg: 5 }), sol(1.52, [740, 0, 0], { g: [735, -78, 28], d: [722, 0, 24], buste: [12, 0, 8], ...BRAS.poitrine }),
      sol(1.66, [785, 4, 0], { g: [780, -74, 34], d: [735, -48, 20], buste: [14], ...BRAS.balancier }), sol(1.9, [802, 5, 0], { g: [800, -74, 32], d: [740, -68, 24], buste: [14], ...BRAS.garde }), sol(2.5, [808, 0, 0], { buste: [6], ...BRAS.garde, jg: [14, 9, 14], jd: [-10, 12, 15] })]),
  // buste plus en arrière et genou droit plus haut pendant l'éventail
  'k-360-hyper': finir(figure({ nom: '360 Hyper', vue: 1.3, elan: ['pop', { ...POP[1], corps: [68, -18, 32], buste: [-12, 0, 22] }], vol: .52, tours: { vrille: .75 },
    air: [air(.13, [112, -26, 10], { g: [185, -45], d: [120, -80], ...HAUT }), air(.27, [155, -36, 6], { g: [185, 15], d: [150, -60, 40], ...HAUT }),
      air(.39, [205, -40, 0], { g: [205, 78], d: [200, -22, 96], buste: [-4], couche: 45, pg: 10, precis: 1.6, ...HAUT }), air(.52, [250, -38, -6], { g: [330, 52], d: [225, -6, 112], couche: 42, ...HAUT }),
      air(.68, [285, -30, -8], { g: [348, 4], d: [260, 0, 108], bg: [130, 40, 40], bd: [30, 30, 80] }), air(.86, [322, -22, -4], { g: [350, -56, 10], d: [325, 8, 102], ...BRAS.poitrine })],
    rec: ['g', { corps: [345, -10, 2] }] }), 1.1, [['pig', 0], ['pid', .56]], [
    sol(0, [348, -11, 2], { g: [348, -80, 14], d: [350, 14, 104], buste: [6, 0, 10], ...BRAS.poitrine, pg: 5 }), sol(.16, [402, 0, 0], { g: [398, -76, 32], d: [402, 12, 100], buste: [12, 0, 8], bg: [40, 30, 60], bd: [30, 40, 60] }),
    sol(.36, [432, 3, 0], { g: [432, -72, 36], d: [420, -30, 80], buste: [14], ...BRAS.balancier }), sol(.56, [442, 2, 0], { g: [442, -74, 32], d: [400, -72, 28], buste: [12], ...BRAS.garde }), sol(1.1, [445, 0, 0], { buste: [6], ...BRAS.garde, jg: [12, 10, 14], jd: [-8, 14, 14] })]),
  // après le contact, la jambe droite traverse et se pose en 0,3 s, le corps continue de tourner avec elle
  'k-feilong': finir(tot({ nom: 'Feilong', vue: 1.3, elan: POP_TOT(-44), vol: .54, tours: { vrille: .8, salto: .15 },
    air: [air(.12, [115, -14, 10], { g: [185, -8], d: [125, -84], ...HAUT }), air(.24, [160, -22, 6], { g: [188, 45], d: [160, -70, 40], ...HAUT }), air(.34, [200, -26, 2], { g: [215, 78], d: [195, -48, 78], pg: 10, precis: 1.6, ...HAUT }),
      air(.48, [240, -26, -4], { g: [335, 32], d: [225, -25, 90], ...HAUT }), air(.62, [270, -26, -8], { g: [345, -30], d: [238, 20, 60], ...HAUT }),
      air(.76, [290, -28, -10], { g: [345, -56, 8], d: [240, 74, 4], buste: [10], couche: 32, bg: [120, 40, 40], bd: [20, 40, 60], pd: 10, precis: 1.6 }), air(.89, [315, -20, -8], { g: [345, -72, 10], d: [325, 72, 4], bg: [70, 40, 60], bd: [0, 40, 40] })],
    rec: ['g', { corps: [340, -10, -4] }] }), .85, [['pig', 0], ['pid', .3]], [
    sol(0, [340, -12, -6], { g: [345, -82, 12], d: [355, 46], buste: [8, 0, 10], bg: [40, 40, 70], bd: [-10, 40, 40], pg: 5, precis: 1.6 }), sol(.08, [378, -6, -8], { g: [375, -80, 20], d: [362, 4, 5], buste: [10, 0, 10], bg: [40, 30, 80], bd: [0, 40, 50] }),
    sol(.18, [424, 4, -5], { g: [415, -77, 28], d: [376, -36, 10], buste: [13, 0, 4], bg: [36, 34, 70], bd: [14, 40, 50] }), sol(.3, [455, 7, 0], { g: [445, -73, 34], d: [396, -66, 24], buste: [16], ...BRAS.garde }),
    sol(.5, [474, 5, 0], { g: [470, -73, 32], d: [400, -70, 28], buste: [14], ...BRAS.garde }), sol(.85, [480, 0, 0], { buste: [6], ...BRAS.garde, jg: [8, 12, 14], jd: [2, 18, 14] })]),
  // le hook tombe vite jambe tendue et se pose en fente large, buste encore couché
  'k-feilong-knife': finir(tot({ nom: 'Feilong Knife', vue: 1.3, elan: POP_TOT(-34), vol: .47, tours: { vrille: 1.1, salto: .4 },
    air: [air(.12, [120, -16, 10], { g: [185, 25], d: [130, -82], ...HAUT }), air(.24, [165, -30, 4], { g: [197, 70, 8], d: [175, -50, 40], pg: 10, precis: 1.2, ...HAUT }), air(.38, [205, -52, 0], { g: [222, 44, 40], d: [192, 14, 6], ...BRAS.poitrine }),
      air(.48, [235, -62, 0], { g: [225, 14, 84], d: [195, 56, 4], couche: 62, pd: 30, precis: 1.6, ...BRAS.poitrine }), air(.66, [400, 40, 60], { jg: [90, 20, 100], jd: [70, 10, 70], buste: [26], couche: 78, ...BRAS.serres }),
      air(.85, [465, 30, 64], { g: [555, 10, 20], d: [465, -60, 40], buste: [18], ...BRAS.poitrine })],
    rec: ['d', { corps: [500, 20, 54] }] }), 1.3, [['pid', 0], ['pig', .4]], [
    ...contact(500),
    sol(.09, [572, 24, 66], { g: [692, 48, 4], d: [555, -80, 30], buste: [12, 8, 2], ...BRAS.garde }), sol(.15, [600, 22, 70], { g: [704, 6, 4], d: [585, -78, 36], buste: [12, 8], ...BRAS.garde }),
    sol(.25, [614, 20, 64], { g: [712, -24, 8], d: [604, -74, 46], buste: [14, 8], ...BRAS.garde }), sol(.4, [622, 18, 48], { g: [714, -48, 16], d: [614, -66, 58], buste: [16, 6], ...BRAS.garde }),
    sol(.65, [634, 14, 14], { g: [716, -54, 40], d: [600, -62, 54], buste: [18, 2], ...BRAS.garde }), sol(1.3, [644, 4, 0], { g: [716, -64, 24], d: [570, -66, 30], buste: [10], ...BRAS.garde })]),
  // d'après le trickeur référent : trois kicks droite, gauche, droite, balayés de droite à gauche et répartis sur 105° de vrille, sans salto. Réception gauche supposée
  'k-flik': finir(figure({ nom: 'Flik-Flak', vue: -1.05, elan: ['swing', { corps: [-5, 2, 14], jd: hanche('d', [-5, 0, 0], [-50, 4, 10]), buste: [2, 0, -6], bg: [70, 60, 30], bd: [60, 70, 30] }], vol: .7, tours: { vrille: .29 },
    // une jambe balaie à gauche pendant que l'autre revient à droite : sans ce ciseau, le bassin tournerait par à-coups
    air: [flik(.08, { d: [-26, 22], g: [2, -82, 14], ...contre(4) }), flik(.16, { d: [0, 33], g: [-10, -74, 20], ...contre(-14), ...FRAPPE }), flik(.24, { d: [20, 24], g: [-20, -56, 22], ...contre(-38, 8) }),
      flik(.31, { d: [17, 2, 26], g: [-24, -36, 20], couche: 5, ...contre(-6, 18) }), flik(.37, { d: [6, -26, 40], g: [-24, -10, 10], couche: 4, ...contre(30, 28) }), flik(.43, { d: [-8, -52, 44], g: [-18, 17], couche: 4, ...contre(44, 32) }),
      flik(.49, { d: [-22, -62, 42], g: [2, 34], couche: 4, ...contre(40, 34), ...FRAPPE }), flik(.55, { d: [-38, -54, 40], g: [36, 30], couche: 4, ...contre(28, 30) }), flik(.61, { d: [-50, -34, 34], g: [62, 14], couche: 5, ...contre(16, 16) }),
      flik(.68, { d: [-50, -4, 20], g: [62, -14, 12], ...contre(8) }), flik(.75, { d: [-32, 18, 8], g: [38, -38, 18], ...contre(-12) }), flik(.82, { d: [-4, 34], g: [18, -58, 20], ...contre(-28), ...FRAPPE }), flik(.91, { d: [20, 25], g: [4, -78, 20], ...contre(-26) })],
    rec: ['g', { corps: [100, 0, 9] }] }), .95, [['pig', 0], ['pid', .3]], [
    sol(0, [100, 0, 9], { g: [100, -84, 14], d: [130, -4, 8], buste: [8, 0, 6], ...BRAS.poitrine, pg: 5 }), sol(.12, [108, 6, 0], { g: [106, -74, 38], d: [132, -40, 20], buste: [14], ...BRAS.garde }),
    sol(.3, [116, 8, 0], { g: [114, -72, 38], d: [122, -64, 22], buste: [16], ...BRAS.garde }), sol(.55, [122, 4, 0], { g: [120, -74, 28], d: [116, -68, 26], buste: [12], ...BRAS.garde }),
    sol(.95, [124, 0, 0], { buste: [6], ...BRAS.garde, jg: [-8, 9, 14], jd: [12, 10, 14] })])
};
