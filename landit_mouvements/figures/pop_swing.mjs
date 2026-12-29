/* Kicks lancés d'un pop (deux pieds), d'un swing ou d'un skip : 360, feilong, skip hook, narabong, flik-flak, shaolin… Voir GUIDE.md.
   Relevé image par image sur les vidéos Loopkicks. Une clé dit où est le corps et où pointe chaque jambe DANS LA SALLE ; `cle` en tire les angles des hanches. */
import { figure, BRAS } from '../briques.mjs';
import { lacet } from '../figure.mjs';
import { DEG, mapp, qinv, qmat, qmul, rx, rz } from '../corps.mjs';

// angles de la hanche pour que la cuisse pointe vers [lacet, hauteur] de la salle, le corps étant orienté ainsi ; sans torsion du fémur sauf `t`
function hanche(c, corps, [l, h, pli = 4, t = 0]) {
  const s = c === 'g' ? 1 : -1, v = mapp(qmat(qinv(lacet(corps))), [Math.sin(l * DEG) * Math.cos(h * DEG), Math.sin(h * DEG), Math.cos(l * DEG) * Math.cos(h * DEG)]);
  const a = Math.asin(Math.max(-1, Math.min(1, v[2]))) / DEG, e = Math.atan2(s * v[0], -v[1]) / DEG, q = qmul(rz(e), rx(-a));
  return [a, e, pli, t - 2 * Math.atan2(q[2] * Math.sign(q[0] || 1), Math.abs(q[0])) / DEG];
}
// en vol `corps` n'est qu'une estimation (la physique décide) : une jambe tendue vise aussi la salle directement
const cle = (corps, { g, d, ...reste } = {}, sol) => ({ ...(sol && { corps }), ...(g && { jg: hanche('g', corps, g) }), ...(d && { jd: hanche('d', corps, d) }), ...reste,
  ...(!sol && { vers: { ...(g && (g[2] ?? 4) < 12 && { g: g.slice(0, 2) }), ...(d && (d[2] ?? 4) < 12 && { d: d.slice(0, 2) }) } }) });
const air = (p, corps, r) => [p, cle(corps, r)], sol = (t, corps, r) => [t, cle(corps, r, true)];
// remplace la réception : poses et appuis en secondes après le contact
function finir(f, fin, appuis, poses) {
  const tc = f.duree - 1.15; // la réception des briques sur une jambe dure 1,15 s
  return { ...f, duree: tc + fin, appuis: [...f.appuis.filter(([, a]) => a < tc - .001), ...appuis.map(([k, a, b = fin]) => [k, tc + a, tc + b])], poses: [...f.poses.filter(([t]) => t < tc - .001), ...poses.map(([t, p]) => [tc + t, p])] };
}

const POP = ['pop', { corps: [68, -4, 8], buste: [-2, 0, 22], bg: [110, 40, 30], bd: [70, 40, 50] }];
// l'éventail part tôt : le pied gauche quitte le sol 0,08 s avant le droit
const POP_TOT = h => ['pop', { ...POP[1], jg: hanche('g', POP[1].corps, [172, h, 8]) }], tot = o => { const f = figure(o); return { ...f, appuis: f.appuis.map((a, i) => i ? a : [a[0], a[1], a[2] - .08]) }; };
const SKIP = ['skip', { corps: [82, -2, 8], jg: [70, 10, 96] }], SKIP_AIR = [air(.5, [112, 8, 30], { g: [170, -10, 70], buste: [16, 0, 10], ...BRAS.poitrine })];
const SWING = ['swing', { corps: [62, -22, 4], jd: [70, 14, 14], bg: [150, 34, 24], bd: [120, 40, 30] }];
const HAUT = { bg: [150, 34, 34], bd: [36, 26, 90] }; // bras gauche au-dessus de la tête pendant l'éventail
/* réception d'un hook : sur la jambe droite, buste basculé du côté opposé au kick ; la jambe gauche passe par la verticale puis descend. y = lacet au contact */
const hook = y => [1.25, [['pid', 0], ['pig', .66]], [
  sol(0, [y, 20, 48], { g: [y + 78, 42], d: [y + 20, -84, 14], buste: [16, 6, 10], tete: [0, 0, 25], ...BRAS.poitrine, pd: 5, precis: 1.6 }),
  sol(.08, [y + 45, 24, 56], { g: [y + 118, 68, 3], d: [y + 40, -82, 22], buste: [14, 6, 6], ...BRAS.garde }),
  sol(.17, [y + 95, 22, 58], { g: [y + 196, 40, 4], d: [y + 90, -80, 26], buste: [12, 4, 0], ...BRAS.garde }),
  sol(.32, [y + 128, 18, 50], { g: [y + 215, 0, 40], d: [y + 130, -80, 26], buste: [14], ...BRAS.garde }),
  sol(.66, [y + 146, 8, 10], { g: [y + 250, -62, 24], d: [y + 146, -78, 30], buste: [14], ...BRAS.garde }),
  sol(1.25, [y + 150, 0, 0], { buste: [6], ...BRAS.garde, jg: [-6, 12, 14], jd: [14, 8, 14] })]];

export default {
  // petit saut, le hook part à la réception, buste presque à plat
  'k-skip-hook': finir(figure({ nom: 'Skip Hook', vue: 1.3, elan: SKIP, vol: .23, tours: { vrille: .2, salto: .12 }, air: SKIP_AIR,
    rec: ['d', { corps: [138, 20, 48] }] }), ...hook(138)),
  // deux pieds, éventail de la jambe gauche, deux pieds
  'k-360': figure({ nom: '360', vue: 1.3, elan: POP, vol: .57, tours: { vrille: .72 },
    air: [air(.16, [112, -10, 8], { g: [185, -45], d: [120, -86], ...HAUT }), air(.29, [150, -18, 6], { g: [185, 8], d: [150, -80, 30], ...HAUT }),
      air(.41, [205, -22, 4], { g: [205, 72], d: [200, -44, 72], buste: [6], pg: 10, precis: 1.6, ...HAUT }), air(.53, [245, -18, 0], { g: [325, 50], d: [225, -24, 84], ...HAUT }),
      air(.65, [270, -8, 0], { g: [345, -4, 8], d: [245, -30, 74], bg: [120, 60, 30], bd: [40, 40, 60] }), air(.84, [305, 0, 0], { g: [345, -64, 14], d: [290, -66, 40], ...BRAS.balancier })],
    rec: ['deux', { corps: [335, 6, 0], buste: 12, fin: 350, amorti: .8 }] }),
  // même éventail, réception sur la jambe qui frappe, l'autre genou très haut
  'k-360-hyper': finir(figure({ nom: '360 Hyper', vue: 1.3, elan: ['pop', { ...POP[1], corps: [68, -12, 26], buste: [-10, 0, 22] }], vol: .52, tours: { vrille: .75 },
    air: [air(.13, [112, -14, 10], { g: [185, -45], d: [120, -84], ...HAUT }), air(.27, [155, -28, 6], { g: [185, 15], d: [150, -76, 24], ...HAUT }),
      air(.39, [205, -34, 0], { g: [205, 78], d: [200, -36, 80], buste: [-4], couche: 34, pg: 10, precis: 1.6, ...HAUT }), air(.52, [250, -30, -6], { g: [330, 52], d: [225, -18, 100], ...HAUT }),
      air(.68, [285, -22, -8], { g: [348, 4], d: [260, -14, 100], bg: [130, 40, 40], bd: [30, 30, 80] }), air(.86, [322, -14, -4], { g: [350, -56, 10], d: [325, 2, 100], ...BRAS.poitrine })],
    rec: ['g', { corps: [345, -8, 0] }] }), 1.1, [['pig', 0], ['pid', .56]], [
    sol(0, [348, -16, 0], { g: [348, -80, 14], d: [350, 12, 104], buste: [6, 0, 10], ...BRAS.poitrine, pg: 5 }), sol(.18, [398, -2, 0], { g: [398, -76, 32], d: [402, 12, 100], buste: [12, 0, 8], bg: [40, 30, 60], bd: [30, 40, 60] }),
    sol(.36, [432, 3, 0], { g: [432, -72, 36], d: [420, -30, 80], buste: [14], ...BRAS.balancier }), sol(.56, [442, 2, 0], { g: [442, -74, 32], d: [400, -72, 28], buste: [12], ...BRAS.garde }), sol(1.1, [445, 0, 0], { buste: [6], ...BRAS.garde, jg: [12, 10, 14], jd: [-8, 14, 14] })]),
  // éventail gauche puis éventail intérieur droit au moment de se poser sur la gauche
  'k-feilong': finir(tot({ nom: 'Feilong', vue: 1.3, elan: POP_TOT(-44), vol: .54, tours: { vrille: .8, salto: .15 },
    air: [air(.12, [115, -14, 10], { g: [185, -8], d: [125, -84], ...HAUT }), air(.24, [160, -22, 6], { g: [188, 45], d: [160, -70, 40], ...HAUT }), air(.34, [200, -26, 2], { g: [215, 78], d: [195, -48, 78], pg: 10, precis: 1.6, ...HAUT }),
      air(.48, [240, -26, -4], { g: [335, 32], d: [225, -25, 90], ...HAUT }), air(.62, [270, -26, -8], { g: [345, -30], d: [238, 20, 60], ...HAUT }),
      air(.76, [290, -28, -10], { g: [345, -56, 8], d: [240, 74, 4], buste: [10], couche: 32, bg: [120, 40, 40], bd: [20, 40, 60], pd: 10, precis: 1.6 }), air(.89, [315, -20, -8], { g: [345, -72, 10], d: [325, 72, 4], bg: [70, 40, 60], bd: [0, 40, 40] })],
    rec: ['g', { corps: [340, -10, -4] }] }), 1.15, [['pig', 0], ['pid', .5]], [
    sol(0, [340, -12, -6], { g: [345, -82, 12], d: [355, 48], buste: [8, 0, 10], bg: [40, 40, 70], bd: [-10, 40, 40], pg: 5, precis: 1.6 }), sol(.13, [385, -4, -8], { g: [385, -80, 22], d: [364, 4, 6], buste: [10, 0, 10], bg: [40, 30, 80], bd: [0, 40, 50] }),
    sol(.27, [428, 6, -4], { g: [420, -76, 32], d: [372, -38, 12], buste: [14], ...BRAS.balancier }), sol(.5, [445, 6, 0], { g: [440, -72, 36], d: [380, -66, 24], buste: [14], ...BRAS.garde }), sol(1.15, [450, 0, 0], { buste: [6], ...BRAS.garde, jg: [14, 9, 14], jd: [-10, 12, 15] })]),
  // éventail, round couché sur le dos, vrille groupée, hook à la réception
  'k-feilong-knife': finir(tot({ nom: 'Feilong Knife', vue: 1.3, elan: POP_TOT(-34), vol: .5, tours: { vrille: 1.1, salto: .4 },
    air: [air(.12, [120, -16, 10], { g: [185, 25], d: [130, -82], ...HAUT }), air(.24, [165, -30, 4], { g: [195, 72], d: [175, -50, 40], pg: 10, precis: 1.6, ...HAUT }), air(.38, [205, -52, 0], { g: [230, 44, 60], d: [192, 14, 6], ...BRAS.poitrine }),
      air(.48, [235, -62, 0], { g: [220, 10, 100], d: [195, 56, 4], couche: 62, pd: 30, precis: 1.6, ...BRAS.poitrine }), air(.66, [400, 40, 60], { jg: [90, 20, 100], jd: [70, 10, 70], buste: [26], couche: 78, ...BRAS.serres }),
      air(.85, [465, 30, 64], { g: [545, 0, 20], d: [465, -60, 40], buste: [18], ...BRAS.poitrine })],
    rec: ['d', { corps: [500, 20, 48] }] }), ...hook(500)),
  // skip hook puis tornado sans couper la rotation : la jambe du hook se pose, la droite fait le pas de triche, la gauche relance
  'k-narabong': finir(figure({ nom: 'Narabong', vue: 1.3, elan: SKIP, vol: .23, vols: [{ vrille: .2, salto: .12 }, { vrille: .4, salto: .1 }], air: SKIP_AIR, rec: ['d', { corps: [138, 20, 48] }] }), 2.5,
    [['pid', 0, .55], ['pig', .47, .85], ['pid', .73, 1], ['pig', 1.4], ['pid', 1.9]], [
      ...hook(138)[2].slice(0, 3), sol(.31, [272, 18, 42], { g: [355, 0, 24], d: [270, -80, 26], buste: [14], ...BRAS.garde }),
      sol(.47, [312, 14, 12], { g: [0, -58, 14], d: [290, -80, 34], buste: [18], bg: [20, 70, 20], bd: [10, 70, 30] }), sol(.61, [384, 12, 0], { g: [370, -78, 40], d: [300, -66, 60], buste: [22, 0, -8], bg: [10, 80, 14], bd: [20, 80, 24] }),
      sol(.73, [446, 14, 0], { g: [200, -68, 30], d: [20, -66, 50], buste: [30], bg: [10, 60, 20], bd: [50, 60, 24] }), sol(.85, [494, 8, 6], { g: [186, -60, 14], d: [440, -84, 50], buste: [24, 0, 10], bg: [50, 50, 14], bd: [60, 40, 16] }),
      sol(.93, [522, -4, 16], { g: [183, -22, 6], d: [500, -86, 30], buste: [6, 0, 16], bg: [90, 50, 14], bd: [110, 34, 16] }), sol(1, [545, -12, 24], { g: [180, 12, 6], d: [545, -86, 6], buste: [-4, 0, 14], tete: [0, 0, 25], bg: [118, 46, 24], bd: [140, 26, 24] }),
      ...[air(.2, [580, -14, 28], { g: [180, 0, 60], d: [560, -78, 14], ...BRAS.poitrine }), air(.4, [625, -18, 28], { g: [0, -12, 14], d: [180, 5, 30], ...BRAS.poitrine }), air(.53, [638, -22, 28], { g: [0, -25], d: [180, 48], bg: [40, 30, 90], bd: [10, 40, 70] }),
        air(.67, [652, -20, 24], { g: [0, -42], d: [186, 74], couche: 36, pd: 25, precis: 1.6, bg: [40, 30, 90], bd: [0, 40, 60] }), air(.85, [680, -12, 12], { g: [0, -68, 8], d: [240, 80, 10], ...BRAS.poitrine })].map(([p, x]) => [1 + .4 * p, x]),
      sol(1.4, [702, -8, 2], { g: [702, -82, 14], d: [715, 34, 60], buste: [8, 0, 8], ...BRAS.poitrine, pg: 5 }), sol(1.52, [740, 0, 0], { g: [735, -78, 28], d: [722, 0, 24], buste: [12, 0, 8], ...BRAS.poitrine }),
      sol(1.66, [785, 4, 0], { g: [780, -74, 34], d: [735, -48, 20], buste: [14], ...BRAS.balancier }), sol(1.9, [802, 5, 0], { g: [800, -74, 32], d: [740, -68, 24], buste: [14], ...BRAS.garde }), sol(2.5, [808, 0, 0], { buste: [6], ...BRAS.garde, jg: [14, 9, 14], jd: [-10, 12, 15] })]),
  // jambe droite lancée devant, quart de tour, sidekick de la droite vers l'avant, genou gauche groupé. Aucune vidéo exacte
  'k-swing-sidekick': finir(figure({ nom: 'Swing Sidekick', approx: true, vue: 1.3, elan: ['swing', { corps: [34, -10, -6], jd: [74, 10, 60], b: [110, 34, 30] }], vol: .47, tours: { vrille: .2 },
    air: [air(.24, [66, -2, -14], { d: [14, 26, 126], g: [60, -56, 60], buste: [16], ...BRAS.poitrine }), air(.5, [95, 4, -32], { d: [2, 16, 3, 20], g: [70, -14, 112], buste: [0, -14], couche: 40, tete: [0, 0, -40], bg: [40, 20, 100], bd: [10, 60, 20], pd: -10, precis: 1.6 }), air(.76, [104, 4, -26], { d: [14, 4, 100], g: [100, -56, 50], buste: [10], ...BRAS.garde })],
    rec: ['g', { corps: [108, 6, -14] }] }), 1.15, [['pig', 0], ['pid', .46]], [
    sol(0, [106, 6, -14], { g: [106, -78, 20], d: [22, -14, 90], buste: [12], ...BRAS.garde, pg: 5 }), sol(.2, [106, 10, -6], { g: [106, -66, 46], d: [30, -44, 70], buste: [16], bg: [40, 34, 60], bd: [30, 44, 60] }),
    sol(.46, [102, 8, 0], { g: [106, -70, 38], d: [16, -66, 26], buste: [16], ...BRAS.garde }), sol(1.15, [96, 0, 0], { buste: [6], ...BRAS.garde, jg: [4, 14, 14], jd: [4, 14, 14] })]),
  // gainer couché en arrière : la gauche d'appel frappe, la droite change, la gauche refrappe et reste en haut, réception droite buste plié
  'k-flik': finir(figure({ nom: 'Flik-Flak', vue: 1.3, elan: ['swing', { corps: [14, -26, 0], b: [100, 60, 14] }], vol: .76, tours: { salto: -.75 },
    air: [air(.1, [16, -34, 0], { g: [10, -56, 14], d: [10, 14, 70], b: [60, 76, 14] }), air(.24, [18, -72, 0], { g: [10, 62, 6], d: [10, -10, 60], buste: [-12], b: [40, 84, 14], precis: 1.4 }), air(.38, [20, -118, 0], { g: [190, 74], d: [15, 8, 80], buste: [-16], b: [60, 84, 14] }),
      air(.52, [20, -165, 0], { g: [195, 60], d: [15, 45, 60], buste: [-10], b: [80, 76, 16], pg: 35 }), air(.62, [20, -198, 0], { g: [195, 50, 30], d: [190, 72], buste: [-4], b: [70, 80, 16], pd: 35, precis: 1.6 }),
      air(.73, [21, -225, 0], { g: [20, 80, 10], d: [200, 5, 14], b: [50, 84, 16], pg: 35, precis: 1.6 }), air(.86, [22, -258, 0], { g: [180, 74, 40], d: [205, -56, 8], b: [40, 80, 16] })],
    rec: ['d', { corps: [24, 70, 0] }] }), 1.25, [['pid', 0], ['pig', .36]], [
    sol(0, [24, 68, 0], { g: [200, 30, 14], d: [10, -84, 14], buste: [16], b: [30, 76, 16], pd: 5 }), sol(.14, [28, 74, 0], { g: [198, -14, 20], d: [20, -76, 30], buste: [22], b: [40, 60, 20] }),
    sol(.36, [30, 52, 0], { g: [192, -58, 16], d: [24, -70, 38], buste: [24], b: [40, 50, 30] }), sol(1.25, [36, 0, 0], { buste: [6], ...BRAS.garde, jd: [14, 9, 14], jg: [-12, 9, 15] })]),
  // compris comme un feilong de swing, couché, réception sur la jambe droite (« hyper swingthrough feilong ») : à confirmer par le trickeur référent
  'k-shaolin': finir(figure({ nom: 'Shaolin Cross', approx: true, vue: 1.3, elan: SWING, vol: .66, tours: { vrille: .8, salto: .3 },
    air: [air(.12, [90, -28, 8], { g: [150, -50, 8], d: [60, 0, 70], ...HAUT }), air(.25, [150, -46, 6], { g: [186, 40], d: [150, -30, 80], ...HAUT }), air(.36, [200, -62, 0], { g: [215, 76], d: [195, -10, 85], couche: 62, pg: 10, precis: 1.6, ...HAUT }),
      air(.5, [250, -66, 0], { g: [335, 26], d: [215, 20, 60], couche: 66, ...HAUT }), air(.62, [285, -56, 0], { g: [345, -12, 20], d: [240, 74], couche: 56, pd: 10, precis: 1.6, bg: [120, 40, 40], bd: [20, 40, 60] }), air(.8, [325, -30, 0], { g: [350, 0, 80], d: [345, 24], ...BRAS.poitrine })],
    rec: ['d', { corps: [360, -4, 0] }] }), 1.1, [['pid', 0], ['pig', .5]], [
    sol(0, [360, -2, 0], { d: [360, -78, 16], g: [365, 10, 96], buste: [10, 0, 10], ...BRAS.balancier, pd: 5 }), sol(.2, [395, 6, 0], { d: [395, -72, 38], g: [400, -12, 90], buste: [16], ...BRAS.balancier }),
    sol(.5, [415, 5, 0], { d: [415, -72, 34], g: [420, -66, 24], buste: [14], ...BRAS.garde }), sol(1.1, [420, 0, 0], { buste: [6], ...BRAS.garde, jg: [14, 9, 14], jd: [-12, 9, 15] })]),
  // aucune source : lu comme un jacknife parti d'un swing (round couché puis hook), à confirmer par le trickeur référent
  'k-stabnife': finir(figure({ nom: 'Stabnife', approx: true, vue: 1.3, elan: SWING, vol: .58, tours: { vrille: 1.1, salto: .4 },
    air: [air(.14, [100, -20, 8], { g: [110, -78, 10], d: [70, 0, 80], ...HAUT }), air(.3, [160, -40, 4], { g: [165, -50, 50], d: [170, -12, 90], ...BRAS.poitrine }),
      air(.46, [230, -60, 0], { g: [220, 0, 90], d: [195, 58, 4], couche: 62, pd: 30, precis: 1.6, ...BRAS.poitrine }), air(.66, [400, 40, 60], { jg: [90, 20, 100], jd: [70, 10, 70], buste: [26], couche: 78, ...BRAS.serres }), air(.86, [465, 30, 64], { g: [545, 0, 20], d: [465, -60, 40], buste: [18], ...BRAS.poitrine })],
    rec: ['d', { corps: [500, 20, 48] }] }), ...hook(500)),
  // le principe du swing, au sol : la jambe droite tombe de l'arrière, monte devant, le corps se grandit sur l'appui gauche. Deux fois
  'k-swingc': { nom: 'Swing concept', approx: true, vue: 1.3, duree: 3.5, appuis: [['pig', 0, 3.5], ['pid', 0, .3], ['pid', 2.95, 3.5]], poses: [
    [0, { corps: [0, 0, 0], buste: [4], ...BRAS.ballants, jg: [12, 6, 12], jd: [-16, 7, 14] }], ...[0, 1.25].flatMap(t => [
      [t + .42, { corps: [0, 10, 0], buste: [14], b: [-46, 24, 12], jg: [32, 6, 34], jd: [-32, 7, 24] }], [t + .68, { corps: [0, 4, 0], buste: [8], b: [-6, 24, 14], jg: [22, 5, 32], jd: [8, 6, 46] }],
      [t + .95, { corps: [0, -10, 0], buste: [-6], tete: [-4], b: [150, 26, 14], jg: [-8, 4, 4], jd: [84, 6, 6], pg: 26, pd: 30, precis: 1.3 }], [t + 1.28, { corps: [0, 2, 0], buste: [6], b: [50, 40, 20], jg: [10, 5, 18], jd: [30, 6, 30] }]]),
    [2.95, { corps: [0, 6, 0], buste: [10], b: [10, 24, 24], jg: [30, 6, 34], jd: [-22, 7, 20] }], [3.5, { corps: [0, 0, 0], buste: [4], ...BRAS.ballants, jg: [12, 6, 12], jd: [-16, 7, 14] }]] },
  // swing through : réception sur la droite, la gauche restée en l'air traverse de l'arrière vers l'avant et relance un saut
  swing: finir(figure({ nom: 'Swing through', approx: true, vue: 1.3, elan: ['swing', { corps: [0, -12, 0], jd: [72, 8, 8] }], vol: .27, vols: [{}, {}],
    air: [[.5, { jd: [50, 6, 12], jg: [-22, 6, 24], b: [110, 50, 16] }]], rec: ['d', { corps: [0, 4, 0] }] }), 1.75, [['pid', 0, .42], ['pig', .74], ['pid', .74]], [
    [0, { corps: [0, 0, 0], buste: [8], b: [20, 60, 16], jd: [22, 5, 14], jg: [-34, 6, 26], pd: 5 }], [.16, { corps: [0, 8, 0], buste: [14], b: [-40, 34, 12], jd: [34, 5, 42], jg: [-26, 6, 44] }],
    [.29, { corps: [0, -4, 0], buste: [6], b: [20, 26, 14], jd: [16, 5, 30], jg: [30, 6, 40] }], [.42, { corps: [0, -14, 0], buste: [-8], tete: [-6], b: [152, 26, 14], jd: [-10, 4, 4], jg: [82, 7, 6] }],
    [.58, { b: [140, 34, 16], jg: [44, 7, 14], jd: [2, 6, 12] }], [.74, { corps: [0, 6, 0], buste: [14], b: [60, 36, 26], j: [38, 8, 34], p: 5 }], [.94, { corps: [0, 16, 0], buste: [24], b: [40, 34, 36], j: [66, 9, 70] }],
    [1.3, { corps: [0, 3, 0], buste: [8], b: [20, 20, 30], j: [12, 7, 18] }], [1.75, { corps: [0, 0, 0], buste: [4], ...BRAS.ballants, j: [3, 7, 7] }]])
};
