// node fins.mjs : pose finale des 68 figures (talon levé, corps en déséquilibre, vitesse), secousse max hors appuis
import fs from 'node:fs'; import { toutes } from './toutes.mjs';
const r = [];
for (const id of Object.keys(await toutes())) {
  const { images: I, fps } = JSON.parse(fs.readFileSync(new URL(`sortie/${id}.json`, import.meta.url))), f = I.at(-1), a = I.at(-2);
  const v = Math.max(...Object.keys(f).map(k => Math.hypot(...f[k].map((x, i) => x - a[k][i])) * fps));
  const talon = ['g', 'd'].map(c => f['ch' + c][1] - f['pi' + c][1]);
  r.push({ id, talon: +Math.max(...talon).toFixed(2), v: +v.toFixed(2), duree: +(I.length / fps).toFixed(2) });
}
console.log('talon haut :', r.sort((x, y) => y.talon - x.talon).slice(0, 30).map(x => `${x.id} ${x.talon}`).join(', '));
console.log('vitesse > .2 :', r.filter(x => x.v > .2).map(x => `${x.id} ${x.v}`).join(', '));
