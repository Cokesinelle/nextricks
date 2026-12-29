/* Contrôles physiques, sur les 17 points seuls : le même calcul juge l'ancien et le nouveau moteur.
   node mesures.mjs [ids]      -> tableau ancien / nouveau (lu par le lecteur de l'appli) ; code de sortie 1 si une exigence casse
   node mesures.mjs --court    -> une ligne par figure */
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { IPS, G, OS, NOMS as TOUS, RAYON, PAIRES, morceau, proches, masses, centre, moment, sub, add, ech, dot, cross, norme, unit } from './corps.mjs';

/* contacts = [[point, première image, dernière image]] */
export function mesurer(im, contacts) {
  const NOMS = TOUS.filter(k => im[0][k]), n = im.length, dt = 1 / IPS, M = im.map(masses), cm = M.map(centre), L = M.slice(1).map((b, i) => moment(M[i], b, dt)), pris = i => contacts.some(([, a, b]) => i >= a && i <= b);
  const os = Math.max(...OS.filter(([a, b]) => im[0][a] && im[0][b]).map(([a, b]) => { const l = im.map(f => norme(sub(f[a], f[b]))), m = l.reduce((s, v) => s + v) / n; return Math.max(...l.map(v => Math.abs(v / m - 1))); }));
  let parabole = 0, derive = 0, vrille = 0, salto = 0, vols = [];
  for (let i = 1; i < n; i++) if (!pris(i) && pris(i - 1)) {
    let b = i; while (b < n && !pris(b)) b++; const a = i - 1; b = Math.min(b, n - 1);
    // meilleure chute libre passant par ces images (moindres carrés sur position et vitesse de départ)
    const y = []; for (let k = a; k <= b; k++) { const t = (k - a) * dt; y.push([t, add(cm[k], [0, G / 2 * t * t, 0])]); }
    const m = y.length, st = y.reduce((s, q) => s + q[0], 0) / m, sy = ech(y.reduce((s, q) => add(s, q[1]), [0, 0, 0]), 1 / m), v = ech(y.reduce((s, q) => add(s, ech(sub(q[1], sy), q[0] - st)), [0, 0, 0]), 1 / y.reduce((s, q) => s + (q[0] - st) ** 2, 0));
    for (const [t, p] of y) parabole = Math.max(parabole, norme(sub(p, add(sy, ech(v, t - st)))));
    const l = L.slice(a, b), mo = ech(l.reduce(add, [0, 0, 0]), 1 / l.length); derive = Math.max(derive, ...l.map(x => norme(sub(x, mo)) / norme(mo)));
    // tours : angle balayé par l'axe du buste (salto), et rotation autour de cet axe (vrille)
    let s = 0, w = 0; for (let k = a; k < b; k++) { const rep = f => { const y = unit(sub(f.cou, f.bassin)), z = unit(cross(sub(f.epg, f.epd), y)); return [y, z]; }, [y0, z0] = rep(im[k]), [y1, z1] = rep(im[k + 1]); const ax = cross(y0, y1), an = Math.atan2(norme(ax), dot(y0, y1)); s += an; // transporte z0 avec l'axe, puis angle restant
      const u = unit(ax), zt = an < 1e-9 ? z0 : add(add(ech(z0, Math.cos(an)), ech(cross(u, z0), Math.sin(an))), ech(u, dot(u, z0) * (1 - Math.cos(an)))); w += Math.atan2(dot(cross(zt, z1), y1), dot(zt, z1)); }
    salto += s / 2 / Math.PI; vrille += w / 2 / Math.PI; vols.push(+((b - a) * dt).toFixed(3)); i = b;
  }
  let glisse = 0; for (const [k, a, b] of contacts) for (let i = a; i <= Math.min(b, n - 1); i++) { const d = sub(im[i][k], im[a][k]); glisse = Math.max(glisse, Math.hypot(d[0], d[2])); }
  const sous = Math.max(0, ...im.flatMap(f => Object.keys(RAYON).map(k => RAYON[k] - f[k][1])));
  // morceaux du corps qui se traversent : de combien l'écart entre axes passe sous le minimum
  const croise = Math.max(0, ...im.flatMap(f => { const g = f.dos ? f : { ...f, dos: add(f.bassin, ech(sub(f.cou, f.bassin), .44)) }; return PAIRES.map(([p, q, r]) => r - norme(sub(...proches(...morceau(g, p), ...morceau(g, q))))); }));
  // secousse (dérivée de l'accélération), en milliers de m/s³ ; et accélération maximale du centre de masse en g
  const j3 = p => { const r = []; for (let i = 0; i < n - 3; i++) r.push(norme(add(sub(p(i + 3), p(i)), ech(sub(p(i + 1), p(i + 2)), 3))) / dt ** 3 / 1000); return r; };
  const tous = NOMS.flatMap(k => j3(i => im[i][k])).sort((a, b) => a - b), jc = Math.max(...j3(i => cm[i]));
  let force = 0; for (let i = 1; i < n - 1; i++) force = Math.max(force, norme(add(add(sub(cm[i + 1], cm[i]), sub(cm[i - 1], cm[i])), [0, G * dt * dt, 0])) / dt / dt / G);
  return { 'os %': os * 100, 'parabole mm': parabole * 1000, 'moment dérive %': derive * 100, 'glisse mm': glisse * 1000, 'sous le sol mm': sous * 1000, 'corps traversé mm': croise * 1000, 'secousse max': tous.at(-1), 'secousse 99%': tous[Math.floor(tous.length * .99)], 'secousse CM': jc, 'poussée max g': force, salto, vrille, 'vol s': vols.join('+') || 0 };
}
export const SEUILS = { 'os %': .1, 'parabole mm': 3, 'moment dérive %': 3, 'glisse mm': 3, 'sous le sol mm': 2, 'corps traversé mm': 15 };

const ICI = fileURLToPath(new URL('.', import.meta.url)), APPLI = ICI + '../landit_app/source/';
const charger = (fichiers, nom) => new Function(fichiers.map(f => fs.readFileSync(f, 'utf8')).join('\n') + `\nreturn ${nom}`)();
// contacts de l'ancien moteur : au sol, ses points d'appui sont ceux qui touchent ; en l'air si « air » > 0
function ancien(id) {
  const F = charger([APPLI + 'bonhomme.js', ICI + 'reference/anciennes_figures.js'], 'Figures'); if (!F.noms.includes(id)) return {}; const im = F.lire(id).images, contacts = [];
  for (const k of ['chg', 'chd']) for (let i = 0, a = -1; i <= im.length; i++) { const t = i < im.length && im[i].air < .003 && im[i][k][1] < .075; if (t && a < 0) a = i; if (!t && a >= 0) { if (i - a > 5) contacts.push([k, a, i - 1]); a = -1; } }
  return mesurer(im, contacts);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const Mouvement = charger([ICI + 'lecteur_mouvement.js'], 'Mouvement'), f = v => typeof v === 'number' ? +v.toFixed(v < 10 ? 2 : 0) : v; const args = process.argv.slice(2), court = args.includes('--court'), ids = args.filter(a => a !== '--court'); let casse = 0, total = 0;
  for (const nom of fs.readdirSync(ICI + 'sortie').filter(x => x.endsWith('.json')).map(x => x.slice(0, -5)).filter(x => !ids.length || ids.includes(x))) {
    const s = JSON.parse(fs.readFileSync(ICI + `sortie/${nom}.json`)), neuf = mesurer(Mouvement(s.compact).anim().images, s.contacts.map(c => [c.point, c.de, c.a])), vieux = court ? {} : ancien(nom); total += s.compact.length;
    if (court) console.log(nom.padEnd(16), Object.entries(neuf).map(([k, v]) => k + ' ' + f(v)).join(' | ')); else {
    console.log(`\n${nom} (${(s.compact.length / 1024).toFixed(1)} Ko)`); console.table(Object.fromEntries(Object.keys(neuf).map(k => [k, { ancien: f(vieux[k]), nouveau: f(neuf[k]), ...(SEUILS[k] ? { seuil: SEUILS[k] } : {}) }]))); }
    for (const k in SEUILS) if (!(neuf[k] <= SEUILS[k])) { casse++; console.log(`  RATÉ : ${k} = ${neuf[k]}`); }
  }
  console.log(casse ? `\n${casse} exigence(s) ratée(s)` : '\nToutes les exigences sont tenues', `- ${(total / 1024).toFixed(0)} Ko au total`); process.exitCode = casse ? 1 : 0;
}
