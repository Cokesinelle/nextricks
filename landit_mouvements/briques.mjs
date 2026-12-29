/* Briques communes aux 68 figures : élans, frappes, bras, réceptions. Une figure = figure({ elan, vol, tours, air, reception }).
   Tourneur à gauche. Temps des élans relevés sur les vidéos Loopkicks. Une brique rend { appuis, poses } avec 0 = décollage (élan) ou contact (réception).
   Champs d'une pose : voir GUIDE.md. */
export const BRAS = {
  garde: { bg: [38, 18, 95], bd: [48, 14, 105] }, ballants: { b: [6, 12, 18] }, serres: { bg: [42, 4, 122], bd: [42, 4, 128] }, poitrine: { bg: [55, 2, 118], bd: [50, 2, 124] },
  ouverts: { b: [25, 72, 22] }, balancier: { bg: [30, 62, 30], bd: [22, 66, 34] }, hauts: { b: [160, 14, 14] }, derriere: { b: [-52, 18, 8] }, tete: { b: [150, 50, 135] }
};
const autre = c => c === 'g' ? 'd' : 'g', J = (c, v) => ({ ['j' + c]: v });

/* ---- élans. lacet = où regarde le bassin au décollage ; depart = ce qu'on change à la pose de décollage (corps: [_, salto, bascule], jambes, bras) */
export const ELANS = {
  // cheat : large, contre-mouvement, le pied droit revient se poser sous le corps, demi-tour rapide, la jambe gauche monte et tire. Appel droit
  triche: () => ({ lacet: 258, appuis: [['pig', -1.15, -1.02], ['pig', -.76, -.17], ['pid', -1.15, -.37], ['pid', -.24, 0]], poses: [
    [-1.15, { corps: [-90, 0, 0], buste: [6], ...BRAS.garde, jg: [16, 9, 12], jd: [-14, 9, 14] }],
    [-.9, { corps: [-88, 4, 5], buste: [10, 0, -22], tete: [0, 0, 24], bg: [66, 14, 26], bd: [-30, 40, 30], jg: [22, 32, 34], jd: [18, 14, 42] }],
    [-.75, { corps: [-72, 4, 6], buste: [12, 0, -28], tete: [0, 0, 28], bg: [60, 40, 16], bd: [-36, 62, 30], jg: [4, 40, 8], jd: [26, 18, 52] }],
    [-.52, { corps: [-34, 8, 0], buste: [18, 0, -20], tete: [0, 0, 16], bg: [20, 76, 14], bd: [-16, 96, 30], jg: [32, 32, 52], jd: [20, 34, 46] }],
    [-.36, { corps: [16, 8, -4], buste: [22, 0, -18], bg: [10, 92, 14], bd: [10, 104, 22], jg: [44, 14, 62], jd: [-4, 26, 40] }],
    [-.24, { corps: [104, 14, 0], buste: [32, 0, -4], bg: [10, 78, 16], bd: [50, 76, 24], jg: [22, 10, 52], jd: [42, 8, 54] }],
    [-.15, { corps: [176, 14, 0], buste: [38, 0, 10], bg: [40, 40, 14], bd: [58, 40, 16], jg: [-22, 22, 26], jd: [52, 5, 60] }],
    [-.07, { corps: [226, -4, 4], buste: [16, 0, 18], bg: [84, 52, 14], bd: [110, 34, 16], jg: [28, 56, 10], jd: [22, 4, 32] }],
    [0, { corps: [258, -36, 14], buste: [-8, 0, 14], tete: [0, 0, 25], bg: [118, 46, 24], bd: [146, 26, 18], jg: [78, 34, 12], jd: [-6, 4, 4] }]] }),
  // deux pas puis appel gauche, la droite balance devant ; le buste passe derrière l'appui avant l'envol
  swing: () => ({ lacet: 8, appuis: [['pig', -1.12, -.6], ['pid', -1.12, -.94], ['pid', -.66, -.27], ['pig', -.34, 0]], poses: [
    [-1.12, { corps: [0, 0, 0], buste: [4], ...BRAS.ballants, jg: [14, 6, 14], jd: [-10, 7, 12] }],
    [-.84, { corps: [0, 12, 0], buste: [14], bg: [38, 12, 70], bd: [-40, 16, 50], jg: [4, 5, 32], jd: [36, 7, 62] }],
    [-.64, { corps: [0, 8, 0], buste: [12], bg: [0, 14, 50], bd: [0, 14, 50], jg: [-36, 6, 16], jd: [36, 6, 14] }],
    [-.48, { corps: [0, 8, 0], buste: [12], bg: [-40, 18, 36], bd: [40, 14, 66], jg: [30, 7, 66], jd: [4, 5, 32] }],
    [-.32, { corps: [0, -6, 0], buste: [6], b: [-46, 24, 12], jg: [38, 5, 8], jd: [-32, 6, 16] }],
    [-.16, { corps: [2, -12, 0], buste: [6], b: [10, 26, 14], jg: [24, 5, 34], jd: [-2, 9, 58] }],
    [0, { corps: [8, -28, 0], buste: [-10, 0, 8], tete: [-8], b: [150, 28, 16], jg: [-10, 4, 4], jd: [78, 12, 8] }]] }),
  // deux pieds, avec vrille : on s'enroule à droite, on se détend à gauche
  pop: () => ({ lacet: 30, appuis: [['pig', -1, 0], ['pid', -1, 0]], poses: [
    [-1, { corps: [-20, 0, 0], buste: [4], ...BRAS.ballants, j: [6, 9, 12] }],
    [-.62, { corps: [-24, 8, 0], buste: [14, 0, -18], bg: [20, 24, 40], bd: [-50, 40, 14], j: [36, 10, 56] }],
    [-.28, { corps: [-28, 14, 0], buste: [26, 0, -26], bg: [44, 14, 50], bd: [-56, 44, 10], j: [72, 10, 90] }],
    [-.1, { corps: [0, 4, 0], buste: [12, 0, 0], bg: [60, 40, 24], bd: [40, 44, 20], j: [34, 8, 48] }],
    [0, { corps: [30, -4, 0], buste: [-4, 0, 18], tete: [0, 0, 20], bg: [128, 38, 26], bd: [128, 24, 30], j: [-2, 7, 4] }]] }),
  // deux pieds, droit devant : bras en arrière, plongée, bras qui lancent
  saut: () => ({ lacet: 0, appuis: [['pig', -.95, 0], ['pid', -.95, 0]], poses: [
    [-.95, { corps: [0, 0, 0], buste: [2], ...BRAS.ballants, j: [3, 6, 6] }],
    [-.68, { corps: [0, 2, 0], buste: [0], b: [96, 14, 14], j: [2, 6, 5] }],
    [-.36, { corps: [0, 14, 0], buste: [30], b: [-62, 14, 8], j: [68, 6, 74] }],
    [-.2, { corps: [0, 14, 0], buste: [22], b: [-10, 12, 12], j: [76, 6, 82] }],
    [-.08, { corps: [0, 2, 0], buste: [6], b: [100, 12, 12], j: [30, 5, 40] }],
    [0, { corps: [0, -9, 0], buste: [-8], tete: [-6], b: [168, 10, 8], j: [-7, 5, 4] }]] }),
  // pas gauche, le pied droit passe devant et pousse, genou gauche levé. Appel droit
  skip: () => ({ lacet: 135, appuis: [['pig', -.95, -.2], ['pid', -.95, -.52], ['pid', -.3, 0]], poses: [
    [-.95, { corps: [-90, 0, 0], buste: [6], ...BRAS.garde, jg: [14, 8, 12], jd: [-12, 8, 14] }],
    [-.62, { corps: [-94, 5, 0], buste: [12, 0, -20], tete: [0, 0, 18], bg: [60, 30, 30], bd: [-20, 40, 40], jg: [34, 14, 36], jd: [-4, 16, 40] }],
    [-.42, { corps: [-40, 6, 0], buste: [14, 0, -8], bg: [30, 70, 24], bd: [10, 70, 30], jg: [22, 9, 40], jd: [34, 14, 54] }],
    [-.28, { corps: [30, 8, 0], buste: [18, 0, 4], bg: [30, 56, 40], bd: [40, 50, 40], jg: [-14, 14, 30], jd: [38, 7, 40] }],
    [-.13, { corps: [88, 6, 0], buste: [16, 0, 12], bg: [44, 24, 80], bd: [44, 24, 80], jg: [48, 14, 84], jd: [36, 5, 48] }],
    [0, { corps: [135, -8, 0], buste: [6, 0, 14], tete: [0, 0, 24], bg: [60, 18, 90], bd: [60, 18, 90], jg: [84, 20, 92], jd: [-2, 4, 5] }]] }),
  // course courte finie en fente avant sur la gauche, bras hauts : entrée de rondade ou de roue (0 = le pied gauche se pose, la suite dit quand il part ; le droit pousse jusqu'à 0,12)
  course: () => ({ lacet: 0, appuis: [['pig', -1.1, -.56], ['pid', -1.1, -.88], ['pid', -.62, .12]], poses: [
    [-1.1, { corps: [0, 0, 0], buste: [4], ...BRAS.ballants, jg: [14, 6, 14], jd: [-10, 7, 12] }],
    [-.8, { corps: [0, 12, 0], buste: [14], bg: [38, 12, 70], bd: [-40, 16, 50], jg: [2, 5, 32], jd: [38, 7, 64] }],
    [-.6, { corps: [0, 10, 0], buste: [12], b: [20, 14, 40], jg: [-32, 6, 22], jd: [28, 6, 18] }],
    [-.4, { corps: [0, 4, 0], buste: [4], b: [110, 14, 20], jg: [34, 6, 74], jd: [6, 5, 26] }],
    [-.2, { corps: [0, 2, 0], buste: [0], ...BRAS.hauts, jg: [62, 6, 60], jd: [-12, 5, 14] }],
    [0, { corps: [0, 16, 0], buste: [12], ...BRAS.hauts, jg: [48, 6, 34], jd: [-34, 7, 14] }]] })
};

/* ---- en l'air. Chaque brique rend une liste [part du vol 0..1, pose] ; p = moment du contact */
export const FRAPPES = {
  // jambe intérieure (d) : armée fléchie, fouette tendue, revient
  round: (c, p, vers) => [[p - .24, { ...J(c, [58, 26, 108]), ...J(autre(c), [84, 20, 64]), ...BRAS.poitrine }], [p, { ...J(c, [58, 88, 2]), ...J(autre(c), [74, 14, 104]), bg: [40, 20, 96], bd: [4, 34, 50], p: 40, precis: 1.6, ...(vers && { vers: { [c]: vers } }) }], [p + .2, { ...J(c, [66, 44, 14]), ...J(autre(c), [62, 14, 104]) }]],
  // jambe extérieure (g) : genou monté, tendue sur le côté, le talon revient en fauchant
  hook: (c, p, vers) => [[p - .26, { ...J(c, [84, 30, 80]), ...J(autre(c), [30, 8, 40]), ...BRAS.serres }], [p, { ...J(c, [34, 96, 3]), ...J(autre(c), [24, 6, 30]), bg: [-10, 46, 30], bd: [50, 24, 80], pg: 10, precis: 1.6, ...(vers && { vers: { [c]: vers } }) }], [p + .2, { ...J(c, [-22, 66, 34]) }]],
  // croissant extérieur : jambe tendue qui passe en éventail devant le corps
  croissant: (c, p, vers) => [[p - .24, { ...J(c, [66, -2, 16]), ...J(autre(c), [20, 8, 40]), ...BRAS.poitrine }], [p, { ...J(c, [98, 40, 2]), ...J(autre(c), [24, 8, 50]), bg: [30, 46, 50], bd: [40, 30, 70], precis: 1.6, ...(vers && { vers: { [c]: vers } }) }], [p + .2, { ...J(c, [34, 52, 14]) }]],
  // jambes jointes
  double: p => [[p - .26, { j: [72, 14, 70], ...BRAS.poitrine }], [p, { j: [104, 4, 3], buste: [18], b: [30, 40, 50], p: 35, precis: 1.6 }], [p + .24, { j: [58, 10, 34] }]]
};
export const ouvrir = p => [[p, { ...BRAS.balancier }]]; // freine la vrille
export const serrer = (p, j = [16, 5, 26]) => [[p, { j, buste: [2], ...BRAS.serres, p: 40 }]]; // l'accélère

/* ---- réceptions. corps = orientation au contact ; fin = où le corps regarde une fois debout (par défaut 30° plus loin) ;
   jambe = celle qui porte, libre = l'autre, pose et apres = ce qu'on change au contact et 0,19 s plus tard, amorti = profondeur, fente -1 = la jambe libre se pose devant */
export function reception(c, { corps, fin = corps[0] + 30, buste = 18, jambe, libre, bras = BRAS.balancier, amorti = 1, fente = 1, pose = {}, apres = {} }) {
  const [y, p, r = 0] = corps, m = (a, b, u) => a + (b - a) * u;
  if (c === 'deux') return { appuis: [['pig', 0, 1.1], ['pid', 0, 1.1]], poses: [
    [0, { corps, buste: [buste], b: [62, 26, 30], j: jambe || [p + 32, 8, 34], p: 5, ...pose }],
    [.2, { corps: [m(y, fin, .4), 20, r / 3], buste: [28], b: [46, 34, 40], j: [80, 9, 86 * amorti], ...apres }],
    [.62, { corps: [fin, 3, 0], buste: [9], b: [26, 20, 40], j: [12, 7, 18] }], [1.1, { corps: [fin, 0, 0], buste: [4], b: [12, 12, 20], j: [3, 7, 7] }]] };
  const a = autre(c), s = fente; // la jambe libre balaie puis se pose derrière (fente 1) ou devant (-1)
  return { appuis: [['pi' + c, 0, 1.15], ['pi' + a, .52, 1.15]], poses: [
    [0, { corps, buste: [buste], ...bras, ...J(c, jambe || [p + 16, 5, 22]), ...J(a, libre || [p - 60, 24, 24]), ['p' + c]: 5, ...pose }],
    [.19, { corps: [m(y, fin, .5), p * .8, r / 2], buste: [buste + 10], b: [40, 48, 40], ...J(c, [p * .8 + 44, 6, 70 * amorti]), ...J(a, [p * .8 - 46, 20, 40]), ...apres }],
    [.54, { corps: [m(y, fin, .9), p * .3, 0], buste: [16], bg: [34, 28, 74], bd: [40, 24, 78], ...J(c, [30, 8, 44]), ...J(a, [-4 * s, 11, 40]) }],
    [1.15, { corps: [fin, 0, 0], buste: [6], ...BRAS.garde, ...J(c, [15 * s, 8, 14]), ...J(a, [-13 * s, 8, 15]) }]] };
}

/* ---- assemblage. elan: nom ou [nom, { corps: [lacet?, salto, bascule], jg, … }] ; vol en s ; tours = { salto, vrille } ; air = briques et poses ;
   rec = [jambe, réglages] où corps[0] est le lacet total ;
   suite (à la place de vol, tours, air) = { duree, appuis, poses } en secondes après l'élan, pour ce qui passe par les mains ; plus = autres champs (vue, tol, avance…) */
export function figure({ nom, elan, vol, tours, air = [], suite, rec, vue = -.35, ...plus }) {
  const [e, depart] = [elan].flat(), E = ELANS[e](), t0 = -E.poses[0][0], R = reception(...rec), f = v => Math.round(v * 60) / 60, tv = f(t0) + f(vol ?? suite.duree);
  let poses = E.poses.map(([t, p]) => [t, { ...p }]);
  if (depart) { // le lacet voulu au décollage se répartit sur la fin de l'élan
    const { corps, ...reste } = depart, d = corps?.[0] != null ? corps[0] - E.lacet : 0;
    if (d) poses = poses.map(([t, p]) => t > -.4 && p.corps ? [t, { ...p, corps: [p.corps[0] + d * (1 + t / .4), p.corps[1], p.corps[2]] }] : [t, p]);
    const der = poses.at(-1)[1]; if (corps) der.corps = [corps[0] ?? E.lacet, corps[1] ?? der.corps[1], corps[2] ?? der.corps[2]]; Object.assign(der, reste);
  }
  // une brique est une liste de poses ; une pose seule commence par son moment
  const libres = air.flatMap(x => typeof x[0] === 'number' ? [x] : x).map(([u, p]) => [f(t0) + u * f(vol), p]);
  if (suite) libres.push(...suite.poses.map(([t, p]) => [t0 + t, p]));
  return { nom, vue, duree: tv + R.poses.at(-1)[0], ...plus, vol: tours,
    appuis: [...E.appuis.map(([k, a, b]) => [k, f(t0) + a, f(t0) + b]), ...(suite?.appuis || []).map(([k, a, b]) => [k, f(t0) + a, f(t0) + b]), ...R.appuis.map(([k, a, b]) => [k, tv + a, tv + b])],
    poses: [...poses.map(([t, p]) => [Math.max(0, f(t0) + t), p]), ...libres, ...R.poses.map(([t, p]) => [tv + t, p])] };
}
