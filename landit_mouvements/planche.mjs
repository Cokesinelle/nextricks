/* node planche.mjs image.png back k-540 …  [--ancien] [--n 16] [--de .3 --a 1.6] : planche d'images avec le dessin de l'appli (Edge sans fenêtre). */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { script } from './dessin.mjs';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : +args.splice(i, 2)[1]; };
const N = opt('--n', 16), de = opt('--de', 0), fin = opt('--a', 99), tourne = opt('--tourne', 0), i = args.indexOf('--ancien'), vieux = i >= 0 && !!args.splice(i, 1), [sortie, ...ids] = args, L = 118, Ht = 150;
const frais = {}; for (const id of ids) { const f = new URL(`sortie/${id}.json`, import.meta.url); if (fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f)); frais[id] = { nom: j.nom, vue: j.vue ?? 0, m: j.compact }; } }
const js = script() + `\nObject.assign(MOUVEMENTS, ${JSON.stringify(frais)});`; // toujours le dernier calcul, sans passer par assembler
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'planche-'));
fs.writeFileSync(tmp + '/p.html', `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#14101c;color:#fff;font:13px sans-serif}p{margin:0;height:16px}canvas{display:block}</style><body><script>${js}
const c={peau:'#dcc8ee',haut:'#59d3f2',bas:'#b04bf2',vif:'#d08bff'};
for(const id of ${JSON.stringify(ids)})for(const v of ${vieux ? '[1,0]' : '[0]'}){const p=document.createElement('p');document.body.append(p);const cv=document.createElement('canvas');cv.width=${N * L};cv.height=${Ht};document.body.append(cv);const g=cv.getContext('2d');
try{const a=v?Figures.lire(id):Mouvement(MOUVEMENTS[id].m).anim(),vue=(v?a.vue:MOUVEMENTS[id].vue)+${tourne},t0=v?a.duree*.12:${de},t1=v?a.duree*.88:Math.min(a.duree,${fin});p.textContent=(v?'ANCIEN ':'')+id+' '+t0.toFixed(2)+' à '+t1.toFixed(2)+' s';for(let k=0;k<${N};k++){const t=document.createElement('canvas');t.width=${L};t.height=${Ht};const s=t0+(t1-t0)*k/${N - 1};(v?Bonhomme:BonhommeDos).peindre(t.getContext('2d'),${L},${Ht},a,Math.min(a.images.length-1,Math.round(s*60)),{a:vue,h:.16},c);g.drawImage(t,k*${L},0);g.fillStyle='#887';g.fillText(s.toFixed(2),k*${L}+4,12)}}catch(e){p.textContent=id+' ERREUR '+e.message}}</script>`);
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
execFileSync(edge, ['--headless', '--user-data-dir=' + tmp + '/profil', `--window-size=${N * L},${ids.length * (vieux ? 2 : 1) * (Ht + 16)}`, '--screenshot=' + path.resolve(sortie), 'file:///' + tmp.replaceAll('\\', '/') + '/p.html'], { stdio: 'ignore', timeout: 60000 });
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} // Edge peut garder le profil ouvert un instant
