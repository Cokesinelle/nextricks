// Tire de index.html la version à publier sur claude.ai : en_ligne/index.html (lancer build.mjs avant).
import fs from 'node:fs';
import assert from 'node:assert';
const ici = p => new URL(p, import.meta.url);
const reBiblio = /(legacyLanditB64\s*=\s*["'`])([A-Za-z0-9+/=\s]+)(["'`])/;
// claude.ai écrit lui-même data-theme sur la page : Nextricks utilise un autre nom.
const themes = t => t.replace(/data-theme(?!-id)/g, 'data-teinte').replace(/dataset\.theme\b/g, 'dataset.teinte');
// confirm() y est ignoré : un second appui dans les 5 s vaut confirmation.
const confirmer = "<script>(()=>{let m='',t=0;window.confirm=q=>{const ok=q===m&&Date.now()-t<5000;m=ok?'':q;t=Date.now();if(!ok)toast(q+' Appuie encore une fois pour confirmer.');return ok}})()</script>";

let page = fs.readFileSync(ici('index.html'), 'utf8');
const b64 = page.match(reBiblio)[2];
let biblio = themes(Buffer.from(b64, 'base64').toString('utf8')).replace('<head>', () => '<head>' + confirmer);
assert(biblio.includes(confirmer));
page = themes(page.replace(b64, '@@BIBLIO@@'))
  .replace(/<title>.*?<\/title>/, '<title>Nextricks</title>\n<meta name="claude:search" content="Application de tricking en français : arbre de 68 figures avec prérequis, personnage 3D animé pour chaque figure, bibliothèque, objectifs et progression. Six thèmes de couleur, version téléphone et ordinateur. Prototype avec des données d\'exemple.">')
  .replace('@@BIBLIO@@', () => Buffer.from(biblio, 'utf8').toString('base64'));
assert(page.includes('claude:search') && !/data-theme(?!-id)/.test(page));
fs.mkdirSync(ici('en_ligne'), { recursive: true });
fs.writeFileSync(ici('en_ligne/index.html'), page);
console.log('écrit : en_ligne/index.html, ' + Math.round(page.length / 1024) + ' Ko');
