/* node assembler.mjs -> sortie/mouvements.js (tous les textes compacts, pour l'appli), à partir des figures déjà calculées. */
import fs from 'node:fs'; import { toutes } from './toutes.mjs';
const S = new URL('sortie/', import.meta.url), tout = {}, manque = [];
const figs = await toutes();
for (const id of Object.keys(figs)) {
  const f = new URL(id + '.json', S); if (!fs.existsSync(f)) { manque.push(id); continue; } const j = JSON.parse(fs.readFileSync(f));
  // temps mort de fin : on s'arrête 0,25 s après le dernier mouvement visible (> 0,3 m/s), jamais avant le dernier appui
  const im = j.images, bouge = i => Object.keys(im[i]).some(k => Math.hypot(...im[i][k].map((v, q) => v - im[i - 1][k][q])) * j.fps > .3);
  let d = im.length - 1; while (d > Math.max(1, ...j.contacts.map(c => c.de)) && !bouge(d)) d--;
  tout[id] = { nom: j.nom, vue: j.vue, fin: +Math.min((im.length - 1) / j.fps, d / j.fps + .25).toFixed(3), ...(figs[id].fig.approx ? { approx: true } : {}), m: j.compact };
}
const t = 'const MOUVEMENTS = ' + JSON.stringify(tout) + ';\n'; fs.writeFileSync(new URL('mouvements.js', S), t);
console.log(`${Object.keys(tout).length} figures, ${(t.length / 1024).toFixed(0)} Ko` + (manque.length ? ` ; pas encore calculées : ${manque.join(' ')}` : ''));
