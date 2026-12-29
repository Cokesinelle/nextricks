/* Le solveur : moindres carrés (Gauss-Newton amorti) sur TOUTE la trajectoire à la fois.
   Inconnues : 33 degrés de liberté par image. Chaque exigence est un résidu divisé par sa tolérance :
   en l'air (aucun appui) le centre de masse accélère de -g et le moment cinétique ne change pas ; au sol l'appui ne glisse pas
   et la poussée passe dans les appuis ; partout, vitesses et accélérations articulaires varient en douceur.
   Une image ne parle qu'à ses 3 voisines : la matrice est une bande, un pas coûte ~0,1 s.

   pb = { n, etats[n], appuis[n] = [{ k:'pid', debut }], rotules:[{i,b,q,s}], charnieres:[{i,h,v,s}], points:[{i,k,x,s,libre}], ecarts:[{i,a,b,v:[x|null,…],s}] (vecteur a->b voulu), doux[n], moments[n] = élan voulu, repos, robuste } (s = tolérance) */
import { ND, NB, DC, EC, IPS, G, MASSES, POINTS, RAYON, BUTEE, MORCEAUX, PAIRES, morceau, proches, poser, lieu, deriver, bouger, depassements, qmul, qinv, qexp, qlog, add, sub, ech, dot, cross, norme } from './corps.mjs';

const LB = 4 * ND, g0 = G / IPS / IPS;
export const TOL = { chute: 1e-5, moment: 1.5e-6, glisse: 1e-4, hauteur: 5e-4, sous: 4e-4, butee: .03, elan: 3e-3, repos: 1e-3, secousse: .009, accel: .05, secCM: .0009, equilibre: .05, pousse: 3e-4, corps: .004 };
const rotule = (e, b) => [e[3 + 4 * b], e[4 + 4 * b], e[5 + 4 * b], e[6 + 4 * b]];
const BAS = Object.keys(RAYON), J0 = [0, 1, 2];
// point du polygone d'appui le plus proche de p (Frank-Wolfe, 2D)
function dansAppui(S, p) {
  let x = S[0].slice();
  for (let t = 0; t < 40; t++) {
    const d = [x[0] - p[0], x[1] - p[1]], s = S.reduce((a, b) => b[0] * d[0] + b[1] * d[1] < a[0] * d[0] + a[1] * d[1] ? b : a), v = [s[0] - x[0], s[1] - x[1]], vv = v[0] ** 2 + v[1] ** 2;
    const u = vv < 1e-12 ? 0 : Math.min(1, Math.max(0, -(d[0] * v[0] + d[1] * v[1]) / vv)); if (u < 1e-6) break;
    x = [x[0] + u * v[0], x[1] + u * v[1]];
  }
  return x;
}

export function resoudre(pb, { tours = 60, tol = {}, bavard } = {}) {
  const { n } = pb, S = { ...TOL, ...(pb.robuste && { corps: .0015 }), ...tol }, dures = ['chute', 'moment', 'glisse', 'hauteur', 'sous'], N = n * ND, H = new Float64Array(N * LB), B = new Float64Array(N);
  let etats = pb.etats.map(e => Float64Array.from(e)), cout = 0, assemble = true;
  const idx = new Int32Array(LB), val = new Float64Array(LB);
  // une ligne : somme(val·d) = -r, à la tolérance s
  const ligne = (m, r, s, robuste) => {
    let w = 1 / (s * s); const q = r * r * w;
    if (robuste) { cout += Math.log(1 + q / 9) * 9; w /= 1 + q / 9; } else cout += q;
    if (!assemble) return;
    for (let a = 0; a < m; a++) { const i = idx[a], v = w * val[a]; if (!v) continue; B[i] -= v * r; for (let b = 0; b < m; b++) if (idx[b] <= i) H[i * LB + i - idx[b]] += v * val[b]; }
  };
  const points = Array.from({ length: n }, () => []), rot = Array.from({ length: n }, () => []), cha = Array.from({ length: n }, () => []);
  const ecarts = Array.from({ length: n }, () => []); pb.ecarts?.forEach(p => ecarts[p.i].push(p));
  pb.points?.forEach(p => points[p.i].push(p)); pb.rotules?.forEach(p => rot[p.i].push(p)); pb.charnieres?.forEach(p => cha[p.i].push(p));

  function parcourir(E) { // coût, et si `assemble` la matrice
    cout = 0; if (assemble) { H.fill(0); B.fill(0); }
    // 1. par image : squelette, points de masse, centre de masse et sa dérivée
    const im = E.map(e => {
      const c = poser(e), x = MASSES.map(q => lieu(c, q)), cm = [0, 0, 0], D = [], Jc = J0.map(() => new Float64Array(ND));
      MASSES.forEach(([, , m], k) => { for (const a of J0) cm[a] += m * x[k][a]; });
      if (assemble) MASSES.forEach(([seg, , m], k) => { const l = []; deriver(c, seg, x[k], (d, v) => { l.push([d, v]); for (const a of J0) Jc[a][d] += m * v[a]; }); D.push(l); });
      return { c, x, cm, D, Jc };
    });
    // 2. moment cinétique entre i et i+1, et dérivées
    const L = [];
    for (let i = 0; i < n - 1; i++) {
      const a = im[i], b = im[i + 1], dc = sub(b.cm, a.cm), mc = ech(add(a.cm, b.cm), .5), l = [0, 0, 0], Ja = J0.map(() => new Float64Array(ND)), Jb = J0.map(() => new Float64Array(ND));
      MASSES.forEach(([, , m], k) => {
        const D = sub(b.x[k], a.x[k]), M = sub(ech(add(a.x[k], b.x[k]), .5), mc), u = cross(M, D), Dr = ech(sub(D, dc), .5);
        for (const q of J0) l[q] += m * u[q];
        if (assemble) for (const [T, s, J] of [[a.D[k], -1, Ja], [b.D[k], 1, Jb]]) for (const [d, v] of T) { const p = cross(v, Dr), r = cross(M, v); for (const q of J0) J[q][d] += m * (p[q] + s * r[q]); }
      });
      L.push({ l, Ja, Jb });
    }
    // une contrainte sur la position d'un point : direction dir, résidu r
    const surPoint = (i, seg, x, dir, r, s, signe = 1, m = 0) => { if (assemble) deriver(im[i].c, seg, x, (d, v) => { idx[m] = i * ND + d; val[m++] = signe * dot(v, dir); }); if (r != null) ligne(m, r, s); return m; };
    const AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let i = 0; i < n; i++) {
      const { c } = im[i], ap = pb.appuis[i];
      // 3. chute libre ou poussée au sol
      if (i && i < n - 1) {
        const A = im[i - 1], C = im[i], Z = im[i + 1], acc = J0.map(a => A.cm[a] - 2 * C.cm[a] + Z.cm[a]);
        const surAcc = (a, k) => { let m = 0; if (assemble) for (const [f, s, j] of [[A, 1, i - 1], [C, -2, i], [Z, 1, i + 1]]) for (let d = 0; d < ND; d++) { idx[m] = j * ND + d; val[m++] = k * s * f.Jc[a][d]; } return m; };
        const dL = sub(L[i].l, L[i - 1].l);
        const surDL = q => { let m = 0; if (assemble) for (let d = 0; d < ND; d++) { idx[m] = (i - 1) * ND + d; val[m++] = -L[i - 1].Ja[q][d]; idx[m] = i * ND + d; val[m++] = L[i].Ja[q][d] - L[i - 1].Jb[q][d]; idx[m] = (i + 1) * ND + d; val[m++] = L[i].Jb[q][d]; } return m; };
        if (!ap.length) for (const a of J0) { ligne(surAcc(a, 1), acc[a] + (a === 1 ? g0 : 0), S.chute); ligne(surDL(a), dL[a], S.moment); if (pb.moments?.[i]) { let m = 0; if (assemble) for (let d = 0; d < ND; d++) { idx[m] = i * ND + d; val[m++] = L[i].Ja[a][d]; idx[m] = (i + 1) * ND + d; val[m++] = L[i].Jb[a][d]; } ligne(m, L[i].l[a] - pb.moments[i][a], S.elan); } }
        else {
          if (acc[1] < -g0 * .9) ligne(surAcc(1, 1), acc[1] + g0 * .9, S.pousse); // le sol pousse, il ne tire pas
          // la poussée doit sortir du polygone d'appui : dL = (p - cm) × F, composantes horizontales
          const F = [acc[0], acc[1] + g0, acc[2]], sol = ap.flatMap(({ k }) => (k[0] === 'm' ? [k] : ['ch' + k[2], 'pi' + k[2]]).map(q => { const x = lieu(c, POINTS[q]); return [x[0], x[2]]; }));
          const Fy = Math.max(F[1], g0 * .3), p = dansAppui(sol, [C.cm[0] + (dL[2] - C.cm[1] * F[0]) / Fy, C.cm[2] - (dL[0] + C.cm[1] * F[2]) / Fy]), r = [p[0] - C.cm[0], -C.cm[1], p[1] - C.cm[2]], M = cross(r, F);
          for (const q of [0, 2]) {
            let m = surDL(q);
            if (assemble) { // dF par les trois images (rangées déjà dans l'ordre d, on complète), dcm par l'image i
              const bras = J0.map(a => cross(r, AXES[a])[q]), lev = J0.map(a => cross(AXES[a], F)[q]);
              for (let d = 0; d < ND; d++) for (const [f, s, o] of [[A, 1, 0], [C, -2, 1], [Z, 1, 2]]) for (const a of J0) val[3 * d + o] -= s * bras[a] * f.Jc[a][d] - (o === 1 ? lev[a] * f.Jc[a][d] : 0);
            }
            ligne(m, dL[q] - M[q], S.equilibre * g0);
          }
        }
      }
      // le centre de masse n'est pas secoué au sol ; au décollage et à la réception, un peu plus de liberté
      if (i && i < n - 2 && (ap.length || pb.appuis[i + 1].length)) {
        const k = [i - 1, i, i + 1, i + 2].every(j => pb.appuis[j].length) ? 1 : 1.3;
        for (const a of J0) { let m = 0, r = 0; for (const [s, j] of [[-1, i - 1], [3, i], [-3, i + 1], [1, i + 2]]) { r += s * im[j].cm[a]; if (assemble) for (let d = 0; d < ND; d++) { idx[m] = j * ND + d; val[m++] = s * im[j].Jc[a][d]; } } ligne(m, r, S.secCM * k); }
      }
      // 4. appuis : hauteur exacte, immobile d'une image à l'autre
      for (const { k, debut } of ap) {
        const P = POINTS[k], x = lieu(c, P); surPoint(i, P[0], x, AXES[1], x[1] - RAYON[k], S.hauteur);
        if (!debut && i) { const y = lieu(im[i - 1].c, P); for (const a of [0, 2]) { const m = surPoint(i - 1, P[0], y, AXES[a], null, 0, -1); surPoint(i, P[0], x, AXES[a], x[a] - y[a], S.glisse, 1, m); } }
      }
      // 5. rien sous le sol, rien à travers le corps
      for (const k of BAS) { const P = POINTS[k], x = lieu(c, P); if (x[1] < RAYON[k]) surPoint(i, P[0], x, AXES[1], x[1] - RAYON[k], S.sous); }
      const f = {}; for (const k in MORCEAUX) for (const p of MORCEAUX[k].slice(0, 2)) f[p] ||= lieu(c, POINTS[p]);
      for (const [p, q, r] of PAIRES) {
        const [x, y] = proches(...morceau(f, p), ...morceau(f, q)), d = sub(x, y), l = norme(d); if (l >= r) continue;
        const dir = ech(d, 1 / (l || 1)); surPoint(i, MORCEAUX[q][3], y, dir, l - r, S.corps, -1, surPoint(i, MORCEAUX[p][3], x, dir, null, 0));
      }
      // intentions : direction d'un membre, inclinaison du buste (la physique garde la main)
      for (const { a, b, v, s } of ecarts[i]) { const A = POINTS[a], B = POINTS[b], x = lieu(c, A), y = lieu(c, B); v.forEach((w, q) => { if (w != null) surPoint(i, B[0], y, AXES[q], y[q] - x[q] - w, s, 1, surPoint(i, A[0], x, AXES[q], null, 0, -1)); }); }
      // 6. butées des articulations
      for (let b = 1; b < NB; b++) { const q = rotule(E[i], b); depassements(b, q).forEach((r, k) => { if (r <= 0) return; for (const a of J0) { const h = [0, 0, 0]; h[a] = 1e-5; idx[a] = i * ND + 3 + 3 * b + a; val[a] = (depassements(b, qmul(q, qexp(h)))[k] - r) / 1e-5; } ligne(3, r, S.butee); }); }
      BUTEE.forEach(([bas, haut], h) => { const v = E[i][EC + h], r = v < bas ? v - bas : v > haut ? v - haut : 0; if (r) { idx[0] = i * ND + DC + h; val[0] = 1; ligne(1, r, S.butee / 5); } });
      // 7. poses visées
      for (const { b, q, s } of rot[i]) { const r = qlog(qmul(qinv(q), rotule(E[i], b))); for (const a of J0) { idx[0] = i * ND + 3 + 3 * b + a; val[0] = 1; const [p, t] = [(a + 1) % 3, (a + 2) % 3]; idx[1] = i * ND + 3 + 3 * b + p; val[1] = -r[t] / 2; idx[2] = i * ND + 3 + 3 * b + t; val[2] = r[p] / 2; ligne(3, r[a], s); } }
      for (const { h, v, s } of cha[i]) { idx[0] = i * ND + DC + h; val[0] = 1; ligne(1, E[i][EC + h] - v, s); }
      for (const { k, x: y, s, libre } of points[i]) { const P = POINTS[k], x = libre ? sub(lieu(c, P), c.O[0]) : lieu(c, P); // libre : par rapport au bassin
        for (const a of J0) { let m = 0; if (assemble) deriver(c, P[0], libre ? add(x, c.O[0]) : x, (d, v) => { if (libre && d < 3) return; idx[m] = i * ND + d; val[m++] = v[a]; }); ligne(m, x[a] - y[a], s, pb.robuste); } }
    }
    // 8. fluidité : secousse et accélération des articulations (vitesses dans le repère du segment, donc sans perdre un tour)
    for (let b = 0; b < NB; b++) {
      const w = []; for (let i = 0; i < n - 1; i++) w.push(qlog(qmul(qinv(rotule(E[i], b)), rotule(E[i + 1], b))));
      const mettre = (m, i, s, a) => { const v = w[i], p = (a + 1) % 3, t = (a + 2) % 3; for (const [j, z] of [[i + 1, 1], [i, -1]]) { const o = j * ND + 3 + 3 * b; idx[m] = o + a; val[m++] = s * z; idx[m] = o + p; val[m++] = -s * v[t] / 2; idx[m] = o + t; val[m++] = s * v[p] / 2; } return m; };
      if (pb.repos) for (const i of [0, 1, n - 3, n - 2]) for (const a of J0) ligne(mettre(0, i, 1, a), w[i][a], S.repos); // immobile au début et à la fin
      for (let i = 0; i < n - 2; i++) {
        const air = b === 0 && ![0, 1, 2, 3].some(j => pb.appuis[Math.min(n - 1, i + j)].length), k = (pb.doux?.[i]?.[b] ?? 1) * (air ? 8 : 1); // en l'air, c'est la physique qui décide du bassin
        for (const a of J0) {
          ligne(mettre(mettre(0, i, -1, a), i + 1, 1, a), w[i + 1][a] - w[i][a], S.accel * k);
          if (i < n - 3) ligne(mettre(mettre(mettre(0, i, 1, a), i + 1, -2, a), i + 2, 1, a), w[i][a] - 2 * w[i + 1][a] + w[i + 2][a], S.secousse * k);
        }
      }
    }
    if (pb.repos) for (let h = 0; h < 6; h++) for (const i of [0, 1, n - 3, n - 2]) { idx[0] = i * ND + DC + h; val[0] = -1; idx[1] = idx[0] + ND; val[1] = 1; ligne(2, E[i + 1][EC + h] - E[i][EC + h], S.repos); }
    for (let h = 0; h < 6; h++) for (let i = 0; i < n - 2; i++) {
      const v = j => E[j][EC + h], k = pb.doux?.[i]?.[NB + h] ?? 1; J0.forEach(q => { idx[q] = (i + q) * ND + DC + h; val[q] = [1, -2, 1][q]; }); ligne(3, v(i) - 2 * v(i + 1) + v(i + 2), S.accel * k);
      if (i < n - 3) { [0, 1, 2, 3].forEach(q => { idx[q] = (i + q) * ND + DC + h; val[q] = [-1, 3, -3, 1][q]; }); ligne(4, v(i + 3) - 3 * v(i + 2) + 3 * v(i + 1) - v(i), S.secousse * 1.6 * k); }
    }
    return cout;
  }

  // Cholesky en bande : L stockée comme H (diagonale en colonne 0)
  function cholesky(A, b) {
    for (let i = 0; i < N; i++) {
      const i0 = Math.max(0, i - LB + 1);
      for (let j = i0; j <= i; j++) {
        let s = A[i * LB + i - j]; const oi = i * LB + i, oj = j * LB + j;
        for (let k = Math.max(i0, j - LB + 1); k < j; k++) s -= A[oi - k] * A[oj - k];
        if (i === j) { if (!(s > 0)) return null; A[i * LB] = Math.sqrt(s); } else A[oi - j] = s / A[j * LB];
      }
    }
    const x = Float64Array.from(b);
    for (let i = 0; i < N; i++) { let s = x[i]; for (let k = Math.max(0, i - LB + 1); k < i; k++) s -= A[i * LB + i - k] * x[k]; x[i] = s / A[i * LB]; }
    for (let i = N - 1; i >= 0; i--) { x[i] /= A[i * LB]; for (let k = Math.max(0, i - LB + 1); k < i; k++) x[k] -= A[i * LB + i - k] * x[i]; }
    return x;
  }

  // les lois physiques sont d'abord souples, puis serrées en 4 étapes : on arrive au bout sans se coincer
  let c0 = 0, total = 0; const fin = { ...S };
  for (const [mou, essais] of [[1000, tours], [100, tours >> 1], [10, tours >> 1], [1, tours]]) {
    for (const k of dures) S[k] = fin[k] * mou;
    let lam = mou === 1000 ? 1 : 1e-2; c0 = parcourir(etats);
    for (let it = 0, petits = 0; it < essais; it++, total++) {
      const Hc = Float64Array.from(H); for (let i = 0; i < N; i++) Hc[i * LB] += lam * (i % ND < 3 ? 100 : 1);
      const d = cholesky(Hc, B); if (!d) { lam = lam * 10 + 1; continue; }
      let grand = 0; for (const v of d) grand = Math.max(grand, Math.abs(v));
      const k = Math.min(1, .5 / grand), pas = k < 1 ? d.map(v => v * k) : d, essai = etats.map((e, i) => bouger(e, pas, i * ND));
      assemble = false; const c1 = parcourir(essai); assemble = true;
      if (bavard) console.log(`  ${mou} ${it} coût ${c0.toExponential(3)} -> ${c1.toExponential(3)} λ=${lam.toExponential(0)} pas ${grand.toFixed(4)}`);
      if (c1 < c0) { petits = (c0 - c1) / c0 < 2e-3 ? petits + 1 : 0; etats = essai; c0 = c1; lam = Math.max(1e-4, lam / 5); parcourir(etats); if (petits > 2) break; }
      else { lam = lam * 6 + 1e-3; if (lam > 1e7) break; }
    }
  }
  return { etats, cout: c0, pas: total };
}
