/* node calculer.mjs k-540 k-cork      -> calcule ces figures (écrit sortie/<id>.json, rien d'autre)
   node calculer.mjs --famille mains   -> toutes celles de figures/mains.mjs ; sans rien : toutes
   node calculer.mjs piste.json        -> une piste capturée (entrée a)
   --en 2 : nombre de calculs à la fois (2 par défaut). Ensuite : node assembler.mjs */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { IPS, NOMS, image, sub, norme } from './corps.mjs'; import { preparerFigure } from './figure.mjs'; import { preparerPiste } from './piste.mjs';
import { resoudre } from './solveur.mjs'; import { compacter } from './format.mjs'; import { mesurer, SEUILS } from './mesures.mjs'; import { toutes } from './toutes.mjs';
const S = fileURLToPath(new URL('sortie/', import.meta.url)), args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
fs.mkdirSync(S, { recursive: true });

async function calculer(a) {
  const t0 = Date.now(), capture = a.endsWith('.json'), nom = capture ? path.basename(a, '.json') : a, fig = capture ? JSON.parse(fs.readFileSync(a)) : (await toutes())[a]?.fig;
  if (!fig) throw Error(`Figure inconnue : ${a}`);
  const pb = capture ? preparerPiste(fig) : preparerFigure(fig), r = resoudre(pb, { tol: fig.tol, bavard: process.env.BAVARD }), images = r.etats.map(image), contacts = [];
  pb.appuis.forEach((l, i) => l.forEach(({ k, debut }) => { const c = !debut && contacts.findLast(c => c.point === k); if (c) c.a = i; else contacts.push({ point: k, de: i, a: i }); }));
  const m = mesurer(images, contacts.map(c => [c.point, c.de, c.a]));
  fs.writeFileSync(S + nom + '.json', JSON.stringify({ fps: IPS, nom: fig.nom || nom, vue: fig.vue ?? .6, images: images.map(f => Object.fromEntries(NOMS.map(k => [k, f[k].map(v => +v.toFixed(4))]))), contacts, mesures: m, compact: compacter(r.etats) }));
  const l = [`${nom} : ${((Date.now() - t0) / 1000).toFixed(1)} s, coût ${r.cout.toFixed(0)}, ` + Object.entries(m).map(([k, v]) => k + ' ' + (typeof v === 'number' ? v.toFixed(v < 10 ? 2 : 0) : v)).join(' | ')];
  for (const v of pb.vols) { l.push(`   vol ${(v.a / IPS).toFixed(2)}-${(v.b / IPS).toFixed(2)} s : moment ${v.moment.map(x => x.toFixed(2)).join(' ')}, prévu salto ${v.salto.toFixed(2)} vrille ${v.vrille.toFixed(2)}`); if (v.ecart > .35) l.push(`   ATTENTION : aucun moment cinétique n'amène à la réception demandée (écart ${(v.ecart * 57.3).toFixed(0)}°), changer les tours ou l'orientation de réception`); }
  // intentions : ce qui était demandé, ce que la physique a permis
  for (const { i, a, b, v } of (pb.ecarts || []).filter((_, k) => k % 3 === 1)) { const d = sub(images[i][b], images[i][a]), n = norme(d); l.push(v[0] == null ? `   buste à ${(i / IPS).toFixed(2)} s : ${(Math.acos(d[1] / n) * 57.3).toFixed(0)}° de la verticale, demandé ${(Math.acos(v[1] / .49) * 57.3).toFixed(0)}°` : `   jambe ${a[2]} à ${(i / IPS).toFixed(2)} s : hauteur ${(Math.asin(d[1] / n) * 57.3).toFixed(0)}°, demandé ${(Math.asin(v[1] / .87) * 57.3).toFixed(0)}° ; écart de direction ${(Math.acos(Math.min(1, (d[0] * v[0] + d[1] * v[1] + d[2] * v[2]) / n / .87)) * 57.3).toFixed(0)}°`); }
  for (const k in SEUILS) if (!(m[k] <= SEUILS[k])) l.push(`   RATÉ : ${k} = ${m[k].toFixed(2)} (seuil ${SEUILS[k]})`);
  console.log(l.join('\n'));
}

const un = opt('--un'), en = +(opt('--en') || 2), famille = opt('--famille');
if (un) { try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch {} await calculer(un); }
else {
  const file = args.length ? args : Object.entries(await toutes()).filter(([, f]) => !famille || f.famille === famille).map(([k]) => k), t0 = Date.now(), total = file.length;
  if (!total) throw Error(`Rien à calculer${famille ? ` : pas de famille « ${famille} »` : ''}`);
  await Promise.all(Array.from({ length: en }, async () => { for (let a; (a = file.shift());) await new Promise(ok => spawn(process.execPath, [fileURLToPath(import.meta.url), '--un', a], { stdio: 'inherit' }).on('exit', c => { if (c) { process.exitCode = 1; console.log(`${a} : ÉCHEC`); } ok(); })); }));
  console.log(`${total} figure(s) en ${((Date.now() - t0) / 1000).toFixed(0)} s. Pour l'appli : node assembler.mjs`);
}
