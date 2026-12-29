/* Entrée b : une figure écrite à la main. Voir GUIDE.md.
   Au sol on tape l'orientation du corps ; en vol elle est CALCULÉE : on cherche le moment cinétique (3 nombres, constants) qui,
   avec les formes demandées, amène le corps de l'orientation du décollage à celle de la réception avec le bon nombre de tours. */
import { NE, NB, EC, IPS, T, G, DEG, MASSES, POINTS, RAYON, poser, lieu, image, masses, centre, qmul, qinv, qexp, qlog, qmat, mapp, slerp, rx, ry, rz, add, sub, ech, dot, cross, norme, unit } from './corps.mjs';

// angles de pose -> quaternions, mêmes conventions que l'ancien bonhomme.js ([vers l'avant, écart, pli, torsion])
const tronc = ([a = 0, c = 0, t = 0]) => qmul(qmul(rx(a), rz(c)), ry(t));
const membre = (s, [a = 0, e = 0, , t = 0]) => qmul(qmul(rz(s * e), rx(-a)), ry(s * t));
export const lacet = ([y = 0, p = 0, r = 0]) => qmul(ry(y), qmul(rx(p), rz(r)));
// chaque piste : [champ de la pose, conversion, retard en s] ; les hanches partent, buste, épaules, coudes et genoux suivent
// le dos s'enroule de bas en haut : le ventre prend 45 % du mouvement du buste, le thorax le reste un peu plus tard
const part = u => v => tronc(v.map(x => x * u));
const PISTES = [['corps', lacet, 0], ['buste', part(.45), .01], ['buste', part(.55), .025], ['tete', tronc, .02], ['bg', v => membre(1, v), .03], ['bd', v => membre(-1, v), .03], ['jg', v => membre(1, v), 0], ['jd', v => membre(-1, v), 0],
  ['bg', v => v[2] * DEG, .045], ['bd', v => v[2] * DEG, .045], ['jg', v => v[2] * DEG, .015], ['jd', v => v[2] * DEG, .015], ['pg', v => v * DEG, 0], ['pd', v => v * DEG, 0]];
const REPOS = { corps: [0, 0, 0], buste: [6, 0, 0], tete: [0, 0, 0], bg: [38, 18, 95], bd: [48, 14, 105], jg: [20, 7, 14], jd: [-14, 8, 16], pg: 0, pd: 0 };

/* rotation en vol : formes locales connues, L constant -> orientations ; ordre 2 (point milieu) */
function voler(formes, q0, L, dt) {
  const Q = [q0]; let vrille = 0, salto = 0, w = [0, 0, 0];
  for (let i = 0; i < formes.length - 1; i++) {
    const { I, h } = formes[i];
    for (let t = 0; t < 2; t++) { const m = qmat(qmul(Q[i], qexp(ech(w, dt / 2)))), l = [0, 1, 2].map(a => m[a] * L[0] + m[3 + a] * L[1] + m[6 + a] * L[2]); w = resoudre3(I, sub(l, h)); }
    Q.push(qmul(Q[i], qexp(ech(w, dt))));
    const v = dot(w, formes[i].axe); vrille += v * dt; salto += norme(sub(w, ech(formes[i].axe, v))) * dt;
  }
  return { Q, vrille: vrille / 2 / Math.PI, salto: salto / 2 / Math.PI };
}
function resoudre3([a, b, c, d, e, f], [x, y, z]) { // symétrique [xx,xy,xz,yy,yz,zz]
  const A = d * f - e * e, B = c * e - b * f, C = b * e - c * d, D = a * A + b * B + c * C;
  return [(A * x + B * y + C * z) / D, (B * x + (a * f - c * c) * y + (b * c - a * e) * z) / D, (C * x + (b * c - a * e) * y + (a * d - b * b) * z) / D];
}
function formesVol(etats, dt) {
  const X = etats.map(e => { const l = Float64Array.from(e); l.set([0, 0, 0, 1, 0, 0, 0]); const c = poser(l), x = MASSES.map(q => lieu(c, q)), cm = x.reduce((a, p, k) => add(a, ech(p, MASSES[k][2])), [0, 0, 0]); return { x: x.map(p => sub(p, cm)), axe: unit(c.O[3]) }; });
  return X.slice(0, -1).map((A, i) => {
    const I = [0, 0, 0, 0, 0, 0]; let h = [0, 0, 0];
    MASSES.forEach(([, , m], k) => { const p = ech(add(A.x[k], X[i + 1].x[k]), .5), v = ech(sub(X[i + 1].x[k], A.x[k]), m / dt); h = add(h, cross(p, v)); I[0] += m * (p[1] ** 2 + p[2] ** 2); I[1] -= m * p[0] * p[1]; I[2] -= m * p[0] * p[2]; I[3] += m * (p[0] ** 2 + p[2] ** 2); I[4] -= m * p[1] * p[2]; I[5] += m * (p[0] ** 2 + p[1] ** 2); });
    return { I, h, axe: unit(add(A.axe, X[i + 1].axe)) };
  });
}
/* cherche L : départs répartis sur une sphère, Newton sur l'orientation d'arrivée, puis on garde la solution qui a le bon nombre de tours
   et, si « milieu » est donné, dont le corps est orienté à peu près ainsi à mi-vol (sert seulement à choisir entre deux solutions exactes) */
export function chercherMoment(formes, q0, q1, { salto = 0, vrille = 0, milieu, moment }, dt, couches = []) {
  const lat = mapp(qmat(q0), [1, 0, 0]), T = formes.length * dt, qm = milieu && lacet(milieu);
  const ecart = L => { const r = voler(formes, q0, L, dt); return { r, e: qlog(qmul(qinv(q1), r.Q.at(-1))) }; };
  const departs = moment ? [moment] : [];
  if (!moment) for (const taille of [.12, .3, .6, .9, 1.3]) for (let k = 0; k < 24; k++) { const y = 1 - 2 * (k + .5) / 24, r = Math.sqrt(1 - y * y), f = k * 2.39996; departs.push(ech([r * Math.cos(f), y, r * Math.sin(f)], taille * .7 / T)); }
  let mieux = null;
  for (let L of departs) {
    let { r, e } = ecart(L), ok = norme(e);
    for (let t = 0; t < 25 && ok > 1e-6; t++) {
      const J = [0, 1, 2].map(a => { const h = [0, 0, 0]; h[a] = 1e-5; return ech(sub(ecart(add(L, h)).e, e), 1e5); }), M = (a, b) => dot(J[a], J[b]), l = 1e-3 * (M(0, 0) + M(1, 1) + M(2, 2)) * Math.min(1, ok);
      const d = resoudre3([M(0, 0) + l, M(0, 1), M(0, 2), M(1, 1) + l, M(1, 2), M(2, 2) + l], J.map(j => -dot(j, e))); let k = Math.min(1, .4 / norme(d)), avance = false;
      for (; k > 1e-2; k /= 2) { const n = ecart(add(L, ech(d, k))); if (norme(n.e) < ok) { L = add(L, ech(d, k)); ({ r, e } = n); ok = norme(e); avance = true; break; } }
      if (!avance) break;
    }
    const note = ok + Math.abs(r.vrille - vrille) * 2 + Math.abs(r.salto - Math.abs(salto)) * 2 + (Math.abs(salto) > .7 && dot(L, lat) * salto < 0 ? 3 : 0) + (qm ? norme(qlog(qmul(qinv(qm), r.Q[r.Q.length >> 1]))) : 0) + norme(L) * .03
      + couches.reduce((s, [i, y]) => s + Math.abs(mapp(qmat(r.Q[i]), formes[Math.min(i, formes.length - 1)].axe)[1] - y) * 1.5, 0);
    if (process.env.SOLUTIONS) { const h = r.Q.filter((_, k) => k % 6 === 0).map(q => mapp(qmat(q), [0, 1, 0]).map(v => v.toFixed(1)).join(' ')).join(' | '); console.log(note.toFixed(2), 'écart', ok.toFixed(2), 'L', L.map(v => v.toFixed(2)).join(' '), 'salto', r.salto.toFixed(2), 'vrille', r.vrille.toFixed(2), 'tête :', h); }
    if (!mieux || note < mieux.note) mieux = { L, note, ecart: ok, ...r };
  }
  return mieux;
}

export function preparerFigure(fig) {
  const dt = 1 / IPS, n = Math.round(fig.duree * IPS) + 1, ap = Array.from({ length: n }, () => []);
  for (const [k, de, a] of fig.appuis) for (let i = Math.round(de * IPS); i <= Math.min(n - 1, Math.round(a * IPS)); i++) ap[i].push({ k, debut: i === Math.round(de * IPS) });
  // deux poses au même instant n'en font qu'une
  const fusion = []; for (const [t, p] of fig.poses.slice().sort((a, b) => a[0] - b[0])) { const d = fusion.at(-1); if (d && t - d[0] < .02) Object.assign(d[1], p); else fusion.push([t, { ...p }]); }
  const poses = fusion.map(([t, p]) => [t, { ...p, bg: p.bg || p.b, bd: p.bd || p.b, jg: p.jg || p.j, jd: p.jd || p.j, pg: p.pg ?? p.p, pd: p.pd ?? p.p }]);
  const etats = Array.from({ length: n }, () => { const e = new Float64Array(NE); return e; }), rotules = [], charnieres = [];
  PISTES.forEach(([champ, conv, retard], j) => {
    let cles = poses.filter(([, p]) => p[champ] != null).map(([t, p]) => [t && t < fig.duree - .01 ? t + retard : t, conv(p[champ]), p.vers?.[champ[1]] && champ[0] === 'j' ? .25 : p.precis || 1]);
    if (!cles.length || cles[0][0] > 0) cles.unshift([0, conv(REPOS[champ]), 1]);
    const air = i => !ap[i].length;
    if (j === 0) cles.forEach((c, k) => { if (k) { const d = norme(qlog(qmul(qinv(cles[k - 1][1]), c[1]))) / DEG; if (d > 170 && !ap.slice(Math.round(cles[k - 1][0] * IPS), Math.round(c[0] * IPS)).some(a => !a.length)) throw Error(`${fig.nom} : plus de 170° entre deux poses au sol (t=${c[0]}), ajouter une pose intermédiaire`); } });
    for (let i = 0, k = 0; i < n; i++) {
      const t = i * dt; while (k < cles.length - 2 && t > cles[k + 1][0]) k++;
      const A = cles[k], B = cles[k + 1] || A, u = A === B ? 0 : Math.min(1, Math.max(0, (t - A[0]) / (B[0] - A[0])));
      const pres = Math.min(...cles.map(c => Math.abs(c[0] - t) * IPS)) <= .51, cle = cles.reduce((a, c) => Math.abs(c[0] - t) < Math.abs(a[0] - t) ? c : a);
      if (j < NB) { const q = slerp(A[1], B[1], u); etats[i].set(q, 3 + 4 * j); if (j || !air(i)) rotules.push({ i, b: j, q, s: pres ? (j ? .06 : .05) / cle[2] : j ? .45 : .6 }); }
      else { const v = A[1] + (B[1] - A[1]) * u; etats[i][EC + j - NB] = v; charnieres.push({ i, h: j - NB, v, s: pres && j < NB + 4 ? .07 / cle[2] : .5 }); }
    }
  });
  // une pose « precis » est une frappe : on laisse claquer la hanche, le genou et la cheville de cette jambe (moins de lissage autour)
  const doux = Array.from({ length: n }, () => Array(NB + 6).fill(1));
  for (const [t, p] of poses) if (p.precis > 1) for (const [c, k] of [['g', 0], ['d', 1]]) if (p['j' + c]) for (let i = 0; i < n; i++) { const f = 1 + 2 * Math.max(0, 1 - Math.abs(i - t * IPS) / 15); for (const j of [6 + k, NB + 2 + k, NB + 4 + k]) doux[i][j] = Math.max(doux[i][j], f); }
  // intentions en l'air : couche = inclinaison du buste (0 debout, 90 à plat, 180 tête en bas) ; vers = direction de la jambe tendue dans la salle, [lacet, hauteur]
  const ecarts = [], couches = [];
  for (const [t, p] of poses) {
    const i = Math.round(t * IPS); if (p.couche != null) { const y = Math.cos(p.couche * DEG); couches.push([i, y]); for (const d of [-1, 0, 1]) ecarts.push({ i: i + d, a: 'bassin', b: 'cou', v: [null, y * .49, null], s: .02 }); }
    for (const c in p.vers) { const [l, h] = p.vers[c].map(x => x * DEG), v = ech([Math.sin(l) * Math.cos(h), Math.sin(h), Math.cos(l) * Math.cos(h)], T.cuisse + T.tibia); for (const d of [-1, 0, 1]) ecarts.push({ i: i + d, a: 'ha' + c, b: 'ch' + c, v, s: .07 }); }
  }
  // orientation en vol, un vol à la fois
  const vols = [];
  for (let i = 1; i < n; i++) if (!ap[i].length && ap[i - 1].length) {
    let b = i; while (b < n && !ap[b].length) b++;
    const a = i - 1, morceau = etats.slice(a, b + 1), F = formesVol(morceau, dt), q = k => [...etats[k].slice(3, 7)], sol = chercherMoment(F, q(a), q(b), fig.vols?.[vols.length] || fig.vol || {}, dt, couches.filter(([i]) => i > a && i < b).map(([i, y]) => [i - a, y]));
    sol.Q.forEach((x, k) => { if (k && k < b - a) etats[a + k].set(x, 3); });
    vols.push({ a, b, moment: sol.L, vrille: sol.vrille, salto: sol.salto, ecart: sol.ecart }); i = b;
  }
  // position de départ : appuis immobiles au sol, parabole en l'air
  const bas = i => { const c = poser(etats[i]), h = Math.max(...Object.keys(RAYON).map(k => RAYON[k] - lieu(c, POINTS[k])[1])); return h; };
  let anc = {};
  for (let i = 0; i < n; i++) {
    const e = etats[i], vol = vols.find(v => i > v.a && i <= v.b);
    if (vol) {
      const cm = k => { const l = Float64Array.from(etats[k]); l[0] = l[1] = l[2] = 0; return centre(masses(image(l))); };
      const h0 = etats[vol.a][1] + cm(vol.a)[1], h1 = bas(vol.b) + cm(vol.b)[1], u = (i - vol.a) / (vol.b - vol.a), Tv = (vol.b - vol.a) * dt, av = fig.avance?.[vols.indexOf(vol)] || [0, 0], p0 = add([etats[vol.a][0], 0, etats[vol.a][2]], cm(vol.a));
      const c = cm(i); e[0] = p0[0] + av[0] * u - c[0]; e[2] = p0[2] + av[1] * u - c[2]; e[1] = h0 + (h1 - h0) * u + G / 2 * Tv * Tv * u * (1 - u) - c[1]; anc = {};
      if (i < vol.b) continue;
    } else {
      e[1] = bas(i); const c = poser(e), tenus = ap[i].filter(p => anc[p.k]);
      const d = tenus.length ? ech(tenus.reduce((s, p) => add(s, sub(anc[p.k], lieu(c, POINTS[p.k]))), [0, 0, 0]), 1 / tenus.length) : i ? [etats[i - 1][0], 0, etats[i - 1][2]] : [0, 0, 0]; e[0] += d[0]; e[2] += d[2];
    }
    const c = poser(e); anc = Object.fromEntries(ap[i].map(p => [p.k, anc[p.k] || lieu(c, POINTS[p.k])]));
  }
  const moments = []; for (const v of vols) if (v.b - v.a > 14) for (let i = v.a + 1; i < v.b; i++) moments[i] = ech(v.moment, dt);
  return { n, etats, appuis: ap, rotules, charnieres, ecarts, vols, moments, doux, repos: true };
}
