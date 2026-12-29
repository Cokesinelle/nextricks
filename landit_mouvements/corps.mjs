/* Le corps : os, masses, articulations. Repère de l'appli : y haut, z devant, x vers SA gauche. Mètres, radians, quaternions [w,x,y,z].
   État d'une image (41 nombres) : position du bassin (3), 8 rotules en quaternions (32), 6 charnières (6).
   Le solveur bouge 33 degrés de liberté : 3 + 8×3 + 6. Le dos a deux segments : bassin-dos (ventre) puis dos-cou (thorax). */
export const IPS = 60, G = 9.81, NB = 8, EC = 3 + 4 * NB, NE = EC + 6, DC = 3 + 3 * NB, ND = DC + 6; // EC, DC : première charnière dans l'état, dans les degrés de liberté
export const T = { cuisse: .44, tibia: .43, pied: [0, -.03, .17], ventre: .22, thorax: .28, tete: [0, .23, .03], bras: .28, avant: .26, hanche: .1, epaule: .18 };

// ---- vecteurs, quaternions
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], ech = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norme = a => Math.hypot(a[0], a[1], a[2]), unit = a => ech(a, 1 / (norme(a) || 1));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
export const qinv = q => [q[0], -q[1], -q[2], -q[3]];
export const qexp = v => { const a = norme(v), s = a < 1e-9 ? .5 : Math.sin(a / 2) / a; return [Math.cos(a / 2), v[0] * s, v[1] * s, v[2] * s]; };
export const qlog = q => { const s = Math.hypot(q[1], q[2], q[3]), k = s < 1e-9 ? 2 * Math.sign(q[0] || 1) : 2 * Math.atan2(q[0] < 0 ? -s : s, Math.abs(q[0])) / s; return [q[1] * k, q[2] * k, q[3] * k]; };
export const qmat = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
export const mapp = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
export const slerp = (a, b, u) => qmul(a, qexp(ech(qlog(qmul(qinv(a), b)), u)));
export const DEG = Math.PI / 180;
export const rx = d => qexp([d * DEG, 0, 0]), ry = d => qexp([0, d * DEG, 0]), rz = d => qexp([0, 0, d * DEG]);
// repère orthonormé (x et y approchés, x prioritaire) -> quaternion
export function qrepere(x, y) {
  x = unit(x); const z = unit(cross(x, y)); y = cross(z, x);
  const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], t = m[0] + m[4] + m[8];
  const c = [[1 + t, m[7] - m[5], m[2] - m[6], m[3] - m[1]], [m[7] - m[5], 1 + m[0] - m[4] - m[8], m[1] + m[3], m[2] + m[6]], [m[2] - m[6], m[1] + m[3], 1 - m[0] + m[4] - m[8], m[5] + m[7]], [m[3] - m[1], m[2] + m[6], m[5] + m[7], 1 - m[0] - m[4] + m[8]]];
  const q = c.reduce((a, b) => Math.hypot(...b) > Math.hypot(...a) ? b : a), n = Math.hypot(...q); return q.map(v => v / n);
}

// ---- squelette : 14 segments. [nom, parent, attache dans le parent, rotule n° ou null, charnière n° ou null, sens]
export const ROTULES = ['bassin', 'ventre', 'thorax', 'tete', 'epg', 'epd', 'hag', 'had'], CHARNIERES = ['cog', 'cod', 'geg', 'ged', 'pig', 'pid'];
const ep = k => [k * T.epaule, T.thorax - .05, 0];
const SEG = [
  [-1, [0, 0, 0], 0], [0, [0, 0, 0], 1], [1, [0, T.ventre, 0], 2], [2, [0, T.thorax, 0], 3], // bassin, ventre, thorax, tête
  [2, ep(1), 4], [2, ep(-1), 5], [0, [T.hanche, -.02, 0], 6], [0, [-T.hanche, -.02, 0], 7], // bras g d, cuisses g d
  [4, [0, -T.bras, 0], null, 0, -1], [5, [0, -T.bras, 0], null, 1, -1], // avant-bras
  [6, [0, -T.cuisse, 0], null, 2, 1], [7, [0, -T.cuisse, 0], null, 3, 1], // tibias
  [10, [0, -T.tibia, 0], null, 4, 1], [11, [0, -T.tibia, 0], null, 5, 1]]; // pieds
const CHAINE = SEG.map((_, s) => { const c = []; for (let k = s; k >= 0; k = SEG[k][0]) c.push(k); return c; });

// les points de l'appli : [segment, position dans le segment]
export const POINTS = {
  bassin: [0, [0, 0, 0]], dos: [2, [0, 0, 0]], cou: [2, [0, T.thorax, 0]], tete: [3, T.tete], epg: [2, ep(1)], cog: [4, [0, -T.bras, 0]], mag: [8, [0, -T.avant, 0]], epd: [2, ep(-1)], cod: [5, [0, -T.bras, 0]], mad: [9, [0, -T.avant, 0]],
  hag: [0, [T.hanche, -.02, 0]], geg: [6, [0, -T.cuisse, 0]], chg: [10, [0, -T.tibia, 0]], had: [0, [-T.hanche, -.02, 0]], ged: [7, [0, -T.cuisse, 0]], chd: [11, [0, -T.tibia, 0]], pig: [12, T.pied], pid: [13, T.pied]
};
export const NOMS = Object.keys(POINTS);
export const RAYON = { chg: .06, chd: .06, pig: .03, pid: .03, mag: .04, mad: .04, geg: .07, ged: .07, cog: .05, cod: .05, tete: .13, cou: .12, bassin: .13, epg: .08, epd: .08 };
export const OS = [['bassin', 'dos'], ['dos', 'cou'], ['cou', 'tete'], ['epg', 'epd'], ['hag', 'had'], ...['g', 'd'].flatMap(c => [['ep' + c, 'co' + c], ['co' + c, 'ma' + c], ['ha' + c, 'ge' + c], ['ge' + c, 'ch' + c], ['ch' + c, 'pi' + c]])];

/* Masses segmentaires (de Leva 1996, homme), masse totale 1. Chaque membre = 2 masses placées pour donner le bon centre et la bonne inertie ;
   bassin, ventre et thorax = 6 masses (inertie dans les trois axes) ; main fondue dans l'avant-bras. */
const tige = (seg, L, m, c, k) => [[seg, [0, -(c - k) * L, 0], m / 2], [seg, [0, -(c + k) * L, 0], m / 2]];
const bloc = (seg, y, m, [a, b, c]) => [[a, 0, 0], [-a, 0, 0], [0, b, 0], [0, -b, 0], [0, 0, c], [0, 0, -c]].map(p => [seg, [p[0] * 3 ** .5, y + p[1] * 3 ** .5, p[2] * 3 ** .5], m / 6]);
export const MASSES = [...bloc(0, .07, .1117, [.09, .05, .06]), ...bloc(1, .22, .1633, [.068, .06, .068]), ...bloc(2, .235, .1596, [.095, .06, .055]), [3, T.tete, .0694],
  ...[0, 1].flatMap(c => [...tige(4 + c, T.bras, .0271, .577, .285), ...tige(8 + c, T.avant, .0223, .647, .35), ...tige(6 + c, T.cuisse, .1416, .41, .329), ...tige(10 + c, T.tibia, .0433, .446, .255), [12 + c, ech(T.pied, .5), .0137]])];
{ const s = MASSES.reduce((a, m) => a + m[2], 0); MASSES.forEach(m => m[2] /= s); }

// ---- cinématique : matrices et origines des 14 segments
export function poser(e) {
  const R = [], O = [], Q = [];
  SEG.forEach(([p, att, b, h, s], k) => {
    const loc = b != null ? [e[3 + 4 * b], e[4 + 4 * b], e[5 + 4 * b], e[6 + 4 * b]] : [Math.cos(s * e[EC + h] / 2), Math.sin(s * e[EC + h] / 2), 0, 0];
    Q[k] = p < 0 ? loc : qmul(Q[p], loc); R[k] = qmat(Q[k]); O[k] = p < 0 ? [e[0], e[1], e[2]] : add(O[p], mapp(R[p], att));
  });
  return { R, O };
}
export const lieu = (c, [seg, v]) => add(c.O[seg], mapp(c.R[seg], v));
export const image = e => { const c = poser(e), f = {}; for (const k of NOMS) f[k] = lieu(c, POINTS[k]); return f; };
/* dérivée du point x porté par le segment : appelle f(ddl, vecteur) pour chaque degré de liberté qui le bouge */
export function deriver(c, seg, x, f) {
  f(0, [1, 0, 0]); f(1, [0, 1, 0]); f(2, [0, 0, 1]);
  for (const k of CHAINE[seg]) {
    const [, , b, h, s] = SEG[k], R = c.R[k], d = sub(x, c.O[k]);
    if (b != null) for (let a = 0; a < 3; a++) f(3 + 3 * b + a, cross([R[a], R[3 + a], R[6 + a]], d));
    else f(DC + h, cross([s * R[0], s * R[3], s * R[6]], d));
  }
}
// charnières : ni coude ni genou à l'envers ; cheville de -35° (flexion) à 60° (pointe)
export const BUTEE = [[.03, 2.6], [.03, 2.6], [.03, 2.6], [.03, 2.6], [-.6, 1.05], [-.6, 1.05]];
export function bouger(e, d, o) { // e ⊕ d
  const r = Float64Array.from(e);
  for (let k = 0; k < 3; k++) r[k] += d[o + k];
  for (let b = 0; b < NB; b++) { const j = 3 + 4 * b, q = qmul([e[j], e[j + 1], e[j + 2], e[j + 3]], qexp([d[o + 3 + 3 * b], d[o + 4 + 3 * b], d[o + 5 + 3 * b]])), n = Math.hypot(...q); for (let k = 0; k < 4; k++) r[j + k] = q[k] / n; }
  for (let h = 0; h < 6; h++) r[EC + h] += d[o + DC + h];
  return r;
}
/* Limites des rotules : liste de dépassements (>0 = hors limite). q = rotation dans le parent, c = +1 à gauche, -1 à droite. */
const torsion = q => 2 * Math.atan2(q[2] * Math.sign(q[0] || 1), Math.abs(q[0]));
export function depassements(b, q) {
  if (!b) return [];
  const m = qmat(q), t = Math.abs(torsion(q)), c = b % 2 ? -1 : 1, bas = [-m[1], -m[4], -m[7]]; // bas = direction du membre
  if (b < 3) return [-m[7] - .55, Math.abs(m[1]) - .42, .42 - m[4], t - .5]; // chaque moitié du dos : 33° en arrière, 25° de côté, 65° en avant, 29° de torsion
  if (b === 3) return [.7 - m[4], t - 1.1];
  if (b < 6) return [-bas[2] - .85, -c * bas[0] - .72, t - 1.7];
  return [-bas[2] - .62, -c * bas[0] - .5, bas[1] - .72, t - 1];
}

/* Le corps ne se traverse pas : chaque morceau est un segment [point, point, départ (0 à 1), segment qui le porte], chaque paire a un écart minimal entre axes. */
export const MORCEAUX = { ventre: ['bassin', 'dos', 0, 1], thorax: ['dos', 'cou', 0, 2], tete: ['tete', 'tete', 0, 3], ...Object.fromEntries([0, 1].flatMap(k => { const c = 'gd'[k]; return [['main' + c, ['co' + c, 'ma' + c, .15, 8 + k]], ['cuisse' + c, ['ha' + c, 'ge' + c, .45, 6 + k]], ['tibia' + c, ['ge' + c, 'ch' + c, 0, 10 + k]]]; })) };
export const PAIRES = [['maing', 'maind', .075], ['cuisseg', 'cuissed', .13], ['tibiag', 'tibiad', .11], ['cuisseg', 'tibiad', .12], ['cuissed', 'tibiag', .12],
  ...['g', 'd'].flatMap(c => [['ventre', 'main' + c, .15], ['thorax', 'main' + c, .15], ['tete', 'main' + c, .14], ['ventre', 'cuisse' + c, .16], ['thorax', 'cuisse' + c, .17], ['thorax', 'tibia' + c, .16], ['tete', 'tibia' + c, .15], ...['g', 'd'].flatMap(d => [['cuisse' + d, 'main' + c, .11], ['tibia' + d, 'main' + c, .09]])])];
// points les plus proches de deux segments [a,b] et [c,d]
export function proches(a, b, c, d) {
  const u = sub(b, a), v = sub(d, c), w = sub(a, c), A = dot(u, u), B = dot(u, v), C = dot(v, v), D = dot(u, w), E = dot(v, w), k = x => Math.min(1, Math.max(0, x)), n = A * C - B * B;
  let s = n > 1e-9 ? k((B * E - C * D) / n) : 0, t = C > 1e-12 ? k((B * s + E) / C) : 0; s = A > 1e-12 ? k((B * t - D) / A) : 0;
  return [add(a, ech(u, s)), add(c, ech(v, t))];
}
export const morceau = (f, k) => { const [a, b, de] = MORCEAUX[k]; return [de ? add(f[a], ech(sub(f[b], f[a]), de)) : f[a], f[b]]; };

/* ---- mesures à partir des points seuls (marche aussi pour l'ancien moteur, qui n'a pas le point « dos ») : masses, centre de masse, moment cinétique */
export function masses(f) {
  const tr = (o, x, y, l) => { x = unit(x); const z = unit(cross(x, y)); y = cross(z, x); return add(o, add(ech(x, l[0]), add(ech(y, l[1]), ech(z, l[2])))); };
  const dos = f.dos || add(f.bassin, ech(sub(f.cou, f.bassin), .44)), bas = sub(f.bassin, ech(add(f.hag, f.had), .5)), le = (a, b, v, L) => add(f[a], ech(sub(f[b], f[a]), -v[1] / L));
  return MASSES.map(([seg, v, m]) => {
    if (seg === 0) return [tr(f.bassin, sub(f.hag, f.had), bas, v), m];
    if (seg === 1) { const y = unit(sub(dos, f.bassin)), x = add(unit(sub(f.hag, f.had)), unit(sub(f.epg, f.epd))); return [tr(f.bassin, sub(x, ech(y, dot(x, y))), y, v), m]; } // exactement le long du ventre, même buste penché de côté
    if (seg === 2) return [tr(dos, sub(f.epg, f.epd), sub(f.cou, dos), v), m];
    if (seg === 3) return [f.tete, m];
    const c = seg % 2 ? 'd' : 'g';
    return [seg < 6 ? le('ep' + c, 'co' + c, v, T.bras) : seg < 8 ? le('ha' + c, 'ge' + c, v, T.cuisse) : seg < 10 ? le('co' + c, 'ma' + c, v, T.avant) : seg < 12 ? le('ge' + c, 'ch' + c, v, T.tibia) : ech(add(f['ch' + c], f['pi' + c]), .5), m];
  });
}
export const centre = M => M.reduce((a, [x, m]) => add(a, ech(x, m)), [0, 0, 0]);
export function moment(A, B, dt) { // moment cinétique (par kg) autour du centre de masse, entre deux images
  const ca = centre(A), cb = centre(B);
  return A.reduce((L, [a, m], k) => { const b = B[k][0]; return add(L, ech(cross(sub(ech(add(a, b), .5), ech(add(ca, cb), .5)), sub(b, a)), m / dt)); }, [0, 0, 0]);
}
