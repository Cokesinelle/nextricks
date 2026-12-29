/* Entrée a : une piste capturée d'une vidéo, bruitée et trouée -> problème pour le solveur.
   On ne garde de la capture que les DIRECTIONS des os (le corps filmé n'a pas nos longueurs) et le trajet du bassin mis à notre échelle. */
import { NE, NB, EC, IPS, T, OS, NOMS as TOUS, RAYON, POINTS, poser, lieu, add, sub, ech, dot, cross, norme, unit, qmul, qinv, qlog, qrepere, qmat, mapp } from './corps.mjs';
// le milieu du dos n'est pas dans les captures : le solveur le devine, entre bassin et cou
const NOMS = TOUS.filter(k => k !== 'dos'), DOS = [1, 0, 0, 0];
const ARBRE = [['bassin', 'cou'], ['cou', 'tete'], ...['g', 'd'].flatMap(c => [['cou', 'ep' + c], ['ep' + c, 'co' + c], ['co' + c, 'ma' + c], ['bassin', 'ha' + c], ['ha' + c, 'ge' + c], ['ge' + c, 'ch' + c], ['ch' + c, 'pi' + c]])];
const LONG = Object.fromEntries(ARBRE.map(([a, b]) => { const e = new Float64Array(NE); for (let k = 0; k < NB; k++) e[3 + 4 * k] = 1; const c = poser(e); return [b, norme(sub(lieu(c, POINTS[b]), lieu(c, POINTS[a])))]; }));
const mediane = l => l.slice().sort((a, b) => a - b)[l.length >> 1];

// orientation d'un membre : -y le long de l'os, x = axe de la charnière (vu par la pliure, sinon porté par le parent)
function membre(parent, os, suite, sens) {
  const d = unit(os), bas = mapp(qmat(parent), [0, -1, 0]), ax = cross(bas, d), an = Math.atan2(norme(ax), dot(bas, d)), u = unit(ax), x0 = mapp(qmat(parent), [1, 0, 0]);
  const x = add(add(ech(x0, Math.cos(an)), ech(cross(u, x0), Math.sin(an))), ech(u, dot(u, x0) * (1 - Math.cos(an)))); // axe du parent, transporté
  const c = ech(cross(d, unit(suite)), sens), pli = Math.atan2(norme(c), dot(d, unit(suite))), devant = dot(c, x) > -.3 * norme(c), poids = devant ? Math.max(0, norme(c) - .25) * 3 : 0;
  return { q: qrepere(add(x, ech(c, poids / (norme(c) || 1))), ech(d, -1)), pli: devant ? pli : Math.min(pli, .1) };
}
export function etatDepuisPoints(f) {
  const e = new Float64Array(NE), axe = sub(f.cou, f.bassin), R = qrepere(sub(f.hag, f.had), axe), C0 = qrepere(sub(f.epg, f.epd), axe), hd = unit(sub(f.tete, f.cou));
  // buste : y exactement sur l'axe bassin-cou
  const C = qrepere(sub(sub(f.epg, f.epd), ech(axe, dot(sub(f.epg, f.epd), axe) / dot(axe, axe))), axe), y = mapp(qmat(C0), [1, 0, 0]);
  e.set(f.bassin); e.set(R, 3); e.set(qmul(qinv(R), C), 7); e.set(DOS, 11); e.set(qmul(qinv(C), qrepere(sub(y, ech(hd, dot(y, hd))), hd)), 15);
  ['g', 'd'].forEach((c, k) => {
    const B = membre(C, sub(f['co' + c], f['ep' + c]), sub(f['ma' + c], f['co' + c]), -1), J = membre(R, sub(f['ge' + c], f['ha' + c]), sub(f['ch' + c], f['ge' + c]), 1);
    e.set(qmul(qinv(C), B.q), 19 + 4 * k); e.set(qmul(qinv(R), J.q), 27 + 4 * k); e[EC + k] = B.pli; e[EC + 2 + k] = J.pli;
    const p = mapp(qmat(qinv(qmul(J.q, [Math.cos(J.pli / 2), Math.sin(J.pli / 2), 0, 0]))), sub(f['pi' + c], f['ch' + c])); e[EC + 4 + k] = Math.max(-.6, Math.min(1.05, Math.atan2(-p[1], p[2]) - Math.atan2(.03, .17)));
  });
  return e;
}

export function preparerPiste({ fps, images, confiance, contacts, tol }) {
  const m = images.length, n = Math.floor((m - 1) / fps * IPS) + 1, ok = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
  const conf = (i, k) => { if (!ok(images[i][k])) return 0; const c = confiance?.[i]; return Math.min(1, Math.max(0, typeof c === 'number' ? c : c?.[k] ?? c?.[NOMS.indexOf(k)] ?? 1)); };
  // 1. trous bouchés entre voisins sûrs, puis médiane sur 5 images (sert au point de départ seulement)
  const P = {}, W = {};
  for (const k of NOMS) {
    const bons = [...Array(m).keys()].filter(i => conf(i, k) > .15); if (!bons.length) throw Error(`Le point « ${k} » n'est jamais vu avec confiance`);
    W[k] = images.map((_, i) => conf(i, k));
    P[k] = images.map((f, i) => { if (W[k][i] > .15) return f[k]; const b = bons.find(j => j > i) ?? bons.at(-1), a = bons.findLast(j => j < i) ?? bons[0], u = a === b ? 0 : Math.min(1, Math.max(0, (i - a) / (b - a))); return add(ech(images[a][k], 1 - u), ech(images[b][k], u)); });
  }
  const med = (k, i) => [0, 1, 2].map(a => mediane([-2, -1, 0, 1, 2].map(d => P[k][Math.min(m - 1, Math.max(0, i + d))][a])));
  // 2. notre taille / taille filmée (jambes et buste), et hauteur du sol calée sur les appuis
  const L = (a, b) => mediane(P[a].map((p, i) => norme(sub(P[b][i], p)))), os = OS.filter(([a, b]) => /^(ha|ge)[gd]$/.test(a) && b !== 'had').concat([['bassin', 'cou']]);
  const taille = os.reduce((s, [a, b]) => s + (b === 'cou' ? T.ventre + T.thorax : a[1] === 'a' ? T.cuisse : T.tibia), 0) / os.reduce((s, [a, b]) => s + L(a, b), 0);
  const secondes = contacts?.some(c => !Number.isInteger(c.de) || !Number.isInteger(c.a)), im = v => Math.max(0, Math.min(n - 1, Math.round(secondes ? v * IPS : v / fps * IPS)));
  let ap = contacts ? contacts.map(c => [c.point, im(c.de), im(c.a)]) : null;
  const chaine = (lire, i) => { const f = { bassin: ech(lire('bassin', i), taille) }; for (const [a, b] of ARBRE) f[b] = add(f[a], ech(unit(sub(lire(b, i), lire(a, i))), LONG[b])); return f; };
  const net = P.bassin.map((_, i) => chaine(med, i)), brut = P.bassin.map((_, i) => chaine((k, i) => P[k][i], i));
  if (!ap) { // pas de contacts fournis : pied bas et lent
    ap = []; const sol = mediane(net.map(f => Math.min(f.chg[1], f.chd[1]))) - RAYON.chg;
    for (const k of ['pig', 'pid']) { const c = 'ch' + k[2]; let de = -1; for (let i = 0; i <= m; i++) { const pris = i < m && net[i][c][1] - sol < RAYON.chg + .07 && norme(sub(net[Math.min(m - 1, i + 1)][c], net[Math.max(0, i - 1)][c])) * fps / 2 < 1.2; if (pris && de < 0) de = i; if (!pris && de >= 0) { if (i - de > fps * .06) ap.push([k, im(de), im(i - 1)]); de = -1; } } }
  }
  const h = ap.length ? mediane(ap.flatMap(([k, a, b]) => { const r = []; for (let i = a; i <= b; i++) r.push(net[Math.min(m - 1, Math.round(i / IPS * fps))][k][1] - RAYON[k]); return r; })) : 0;
  const appuis = Array.from({ length: n }, () => []); for (const [k, a, b] of ap) for (let i = a; i <= b; i++) if (!appuis[i].some(x => x.k === k)) appuis[i].push({ k, debut: i === a });
  // 3. passage à 60 images/s : cibles pour le solveur (brutes, pesées par la confiance), état de départ (nettoyé)
  const points = [], etats = [], rotules = [];
  for (let i = 0; i < n; i++) {
    const x = Math.min(m - 1, i / IPS * fps), a = Math.min(m - 2, Math.floor(x)), u = x - a, mel = (F, k) => add(ech(F[a][k], 1 - u), ech(F[a + 1][k], u)), f = {}, bas = [0, h, 0];
    for (const k of NOMS) {
      f[k] = sub(mel(net, k), bas); const c = W[k][a] * (1 - u) + W[k][a + 1] * u; if (c < .1) continue;
      const cible = sub(mel(brut, k), bas); if (k === 'bassin') points.push({ i, k, x: cible, s: .06 / c }); else points.push({ i, k, x: sub(cible, sub(mel(brut, 'bassin'), bas)), s: (/^(pi|ma|tete)/.test(k) ? .06 : .045) / c, libre: true });
    }
    const e = etatDepuisPoints(f); etats.push(e);
    // ce que les points ne montrent pas (torsion d'un membre tendu, bascule du bassin sous le buste) reste près du neutre ou du départ
    for (let b = 1; b < NB; b++) rotules.push({ i, b, q: b < 4 ? [1, 0, 0, 0] : [...e.slice(3 + 4 * b, 7 + 4 * b)], s: 1.2 });
  }
  // 4. là où une articulation va vite (un kick), on lisse moins
  const doux = etats.map((_, i) => { const A = etats[Math.max(0, i - 3)], B = etats[Math.min(n - 1, i + 3)], v = []; for (let b = 0; b < NB; b++) { const o = 3 + 4 * b; v.push(norme(qlog(qmul(qinv([...A.slice(o, o + 4)]), [...B.slice(o, o + 4)])))); } for (let q = EC; q < NE; q++) v.push(Math.abs(B[q] - A[q])); return v.map(x => .5 + Math.min(1.5, x * IPS / 6 / 8)); });
  return { n, etats, appuis, points, rotules, doux, robuste: true, vols: [] };
}
