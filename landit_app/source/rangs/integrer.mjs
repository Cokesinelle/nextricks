// Met les 7 emblèmes de rang dans ../images.json (indices 5 à 11, repérés @@IMG_5@@…@@IMG_11@@ dans ../biblio.css).
// Pour changer un emblème : remplacer son rang-N.png ici (1 = Fondation … 7 = Légende, fond transparent), puis
//   node integrer.mjs        et reconstruire avec build.mjs.
// Les 7 partagent le même cadre octogonal. Le script repère ce cadre (ses grands côtés droits) et le pose exactement
// au même endroit et à la même taille pour les 7 : un ornement qui dépasse en haut (Légende) ne le rétrécit pas.
// Tout ce qui est hors du cadre et de cet ornement est coupé (franges de détourage).
// Rien à installer : Chrome fait la découpe et la réduction.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ici = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(ici, '..', 'images.json');
const COTE = 128, QUALITE = .9;                       /* image embarquée ; affichée à 44 px au plus */
const CADRE = { x: 2, y: 4, l: 124, h: 120 };         /* place du cadre octogonal dans l'image, la même pour les 7 */
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const w = ms => new Promise(r => setTimeout(r, ms));
const entrees = [1, 2, 3, 4, 5, 6, 7].map(n => 'data:image/png;base64,' + fs.readFileSync(path.join(ici, `rang-${n}.png`)).toString('base64'));
const images = JSON.parse(fs.readFileSync(SOURCE, 'utf8'));
if (images.length !== 5 && images.length !== 12) throw new Error('images.json a changé (' + images.length + ' entrées) : vérifier les indices');

/* exécuté dans Chrome */
async function emblème(src, COTE, QUALITE, CADRE) {
  const im = new Image(); im.src = src; await im.decode();
  const W = im.naturalWidth, H = im.naturalHeight;
  let c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, W, H).data, plein = (i, j) => d[(j * W + i) * 4 + 3] >= 128;
  const lignes = new Array(H).fill(0), colonnes = new Array(W).fill(0);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (plein(i, j)) { lignes[j]++; colonnes[i]++; }
  /* le cadre : première et dernière ligne (colonne) qui portent un grand côté droit */
  const seuil = W * .3, T = lignes.findIndex(v => v >= seuil), L = colonnes.findIndex(v => v >= seuil);
  const B = H - 1 - [...lignes].reverse().findIndex(v => v >= seuil), R = W - 1 - [...colonnes].reverse().findIndex(v => v >= seuil);
  if (T < 0 || L < 0) throw new Error('cadre octogonal introuvable');
  /* coins à 45° : leur taille se lit 4 lignes sous le bord haut */
  let g = 0; while (!plein(g, T + 4)) g++;
  let dr = W - 1; while (!plein(dr, T + 4)) dr--;
  const coin = ((g - L) + (R - dr)) / 2 + 4;
  /* ornement au-dessus du cadre, s'il y en a un */
  let haut = T, a = W, b = 0, surface = 0;
  for (let j = 0; j < T - 6; j++) for (let i = 0; i < W; i++) if (plein(i, j)) { surface++; haut = Math.min(haut, j); a = Math.min(a, i); b = Math.max(b, i); }
  const m = 1.5, l = L - m, t = T - m, r = R + 1 + m, bas = B + 1 + m, k = coin;
  x.globalCompositeOperation = 'destination-in';
  x.beginPath();
  [[l + k, t], [r - k, t], [r, t + k], [r, bas - k], [r - k, bas], [l + k, bas], [l, bas - k], [l, t + k]].forEach((p, n) => n ? x.lineTo(...p) : x.moveTo(...p));
  x.closePath();
  if (surface > 500) x.rect(a - 3, haut - 3, b - a + 7, t - haut + 4);
  x.fill();
  /* réduction par moitiés (plus nette qu'en une fois), puis pose du cadre à sa place */
  let sx = CADRE.l / (R + 1 - L), sy = CADRE.h / (B + 1 - T), f = 1;
  while (sx * f * 2 < 1) { const p = document.createElement('canvas'); p.width = Math.round(c.width / 2); p.height = Math.round(c.height / 2); const y = p.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, p.width, p.height); c = p; f *= 2; }
  const o = document.createElement('canvas'); o.width = o.height = COTE;
  const z = o.getContext('2d'); z.imageSmoothingQuality = 'high';
  z.drawImage(c, CADRE.x - L * sx, CADRE.y - T * sy, W * sx, H * sy);
  return { cadre: [R + 1 - L, B + 1 - T], depasse: Math.round((T - haut) * sy * 10) / 10, url: o.toDataURL('image/webp', QUALITE) };
}

const port = 9611, profil = fs.mkdtempSync(path.join(os.tmpdir(), 'rangs-'));
const navigateur = spawn(chrome, ['--headless=new', '--disable-gpu', '--remote-debugging-port=' + port, '--user-data-dir=' + profil, 'about:blank'], { stdio: 'ignore' });
try {
  let t;
  for (let i = 0; i < 60 && !t; i++) { await w(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch {} }
  const s = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise(r => s.onopen = r);
  let n = 0; const q = {};
  s.onmessage = e => { const m = JSON.parse(e.data); if (m.id) q[m.id](m.result); };
  const ev = x => new Promise((ok, ko) => {
    q[++n] = r => r.exceptionDetails ? ko(new Error(r.exceptionDetails.exception?.description)) : ok(r.result.value);
    s.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: x, returnByValue: true, awaitPromise: true } }));
  });
  const rangs = [];
  for (let k = 0; k < 7; k++) {
    const r = await ev(`(${emblème})(${[entrees[k], COTE, QUALITE, CADRE].map(v => JSON.stringify(v))})`);
    rangs.push(r.url);
    console.log(`rang-${k + 1} : cadre source ${r.cadre.join(' x ')} posé en ${CADRE.l} x ${CADRE.h}, ornement au-dessus ${r.depasse} px, ${(r.url.length / 1024).toFixed(1)} Ko`);
  }
  fs.writeFileSync(SOURCE, JSON.stringify([...images.slice(0, 5), ...rangs]));
  console.log('total : ' + (rangs.join('').length / 1024).toFixed(1) + ' Ko, écrit dans images.json');
  s.close();
} finally {
  navigateur.kill(); await w(800);
  try { fs.rmSync(profil, { recursive: true, force: true }); } catch {}
}
process.exit(0);
