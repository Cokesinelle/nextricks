// toutes les figures écrites : { id: { fig, famille } }, un fichier par famille dans figures/
import fs from 'node:fs';
export async function toutes() {
  const D = new URL('figures/', import.meta.url), r = {};
  for (const f of fs.readdirSync(D).filter(f => f.endsWith('.mjs')).sort()) {
    const famille = f.slice(0, -4); let l;
    try { l = (await import(new URL(f, D))).default; } catch (e) { console.warn(`figures/${f} ignoré : ${e.message}`); continue; } // un fichier en cours d'écriture ne bloque pas les autres familles
    for (const id in l) { if (r[id]) throw Error(`« ${id} » est écrit deux fois : ${r[id].famille} et ${famille}`); r[id] = { fig: l[id], famille }; }
  }
  // retouches/lotN.mjs : un relecteur = un fichier ; sa version remplace celle de la famille
  const R = new URL('retouches/', import.meta.url), vu = {};
  for (const f of fs.existsSync(R) ? fs.readdirSync(R).filter(f => f.endsWith('.mjs')).sort() : []) {
    let l; try { l = (await import(new URL(f, R))).default; } catch (e) { console.warn(`retouches/${f} ignoré : ${e.message}`); continue; }
    for (const id in l) { if (vu[id]) throw Error(`« ${id} » est retouché deux fois : ${vu[id]} et ${f}`); vu[id] = f; r[id] = { fig: l[id], famille: r[id]?.famille ?? f.slice(0, -4) }; }
  }
  // pieds à plat à la fin : sinon la pointe tendue du kick reste demandée jusqu'à la dernière image
  for (const { fig } of Object.values(r)) { const d = fig.poses?.reduce((a, b) => b[0] >= a[0] ? b : a)[1]; if (d && d.p == null) { d.pg ??= -6; d.pd ??= -6; } }
  return r;
}
