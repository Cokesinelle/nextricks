/* Contrôle de l'entrée a : on abîme une figure connue (30 images/s, autre taille, bruit, points aberrants, bras caché, appuis décalés d'une image)
   et on vérifie que le solveur la retrouve et respecte la physique. node test_piste.mjs k-cork */
import fs from 'node:fs'; import assert from 'node:assert';
import { NOMS, image, sub, ech, add, norme } from './corps.mjs'; import { preparerPiste } from './piste.mjs'; import { resoudre } from './solveur.mjs'; import { mesurer, SEUILS } from './mesures.mjs';
for (const nom of process.argv.slice(2).length ? process.argv.slice(2) : ['k-cork', 'k-540']) {
  const { images: vrai, contacts } = JSON.parse(fs.readFileSync(new URL(`sortie/${nom}.json`, import.meta.url)));
  let g = 7; const al = () => (g = (g * 16807) % 2147483647) / 2147483647, bruit = s => s * Math.sqrt(-2 * Math.log(al())) * Math.cos(6.283 * al());
  const images = [], confiance = []; let derive = [0, 0, 0];
  for (let i = 0; i < vrai.length; i += 2) {
    const f = {}, c = {}; derive = add(ech(derive, .9), [bruit(.012), bruit(.008), bruit(.012)]);
    for (const k of NOMS) { const cache = /^(co|ma)d$/.test(k) && i > 60 && i < 84, faux = al() < .02; if (k === 'dos') continue; f[k] = add(add(ech(vrai[i][k], 1.08), derive), [0, 0, 0].map(() => bruit(faux ? .25 : .03))); c[k] = cache ? 0 : faux ? .5 : .9; if (cache) f[k] = null; }
    images.push(f); confiance.push(c);
  }
  const pb = preparerPiste({ fps: 30, images, confiance, contacts: contacts.map((c, j) => ({ point: c.point, de: Math.round(c.de / 2) + (j % 2 && c.de ? 1 : 0), a: Math.round(c.a / 2) })) });
  const r = resoudre(pb), S = r.etats.map(image), rms = F => { let s = 0, q = 0; F.forEach((f, i) => { for (const k of NOMS) if (!/^(co|ma)d$/.test(k)) { s += norme(sub(sub(f[k], f.bassin), sub(vrai[i][k], vrai[i].bassin))) ** 2; q++; } }); return Math.sqrt(s / q) * 100; };
  const depart = rms(pb.etats.map(image)), fin = rms(S), m = mesurer(S, contacts.map(c => { const l = pb.appuis.map((a, i) => a.some(x => x.k === c.point) && i >= c.de - 3 && i <= c.a + 3 ? i : -1).filter(i => i >= 0); return [c.point, l[0], l.at(-1)]; }));
  console.log(`${nom} : écart à la vérité (hors bras caché) ${depart.toFixed(1)} cm avant, ${fin.toFixed(1)} cm après`, Object.entries(m).map(([k, v]) => k + ' ' + (+v).toFixed(2)).join(' | '));
  if (process.env.DETAIL) { const e = (i, k) => norme(sub(sub(S[i][k], S[i].bassin), sub(vrai[i][k], vrai[i].bassin))) * 100; console.log(NOMS.map(k => k + ' ' + (S.reduce((s, _, i) => s + e(i, k), 0) / S.length).toFixed(1)).join('  ')); console.log(S.map((_, i) => i % 6 ? '' : i + ':' + (NOMS.reduce((s, k) => s + e(i, k), 0) / 17).toFixed(1)).join(' ')); }
  assert(fin < 4.5 && fin < depart, 'figure mal retrouvée'); for (const k in SEUILS) assert(m[k] <= SEUILS[k], `${k} = ${m[k]}`);
}
console.log('piste : ok');
