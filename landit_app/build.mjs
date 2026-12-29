// Assemble source/ en index.html (page unique embarquée dans LandIt.exe).
// node build.mjs           -> construit index.html
// node build.mjs decouper  -> recrée source/ depuis original.html (écrase page.html et biblio.html)
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';

const ici = path.dirname(fileURLToPath(import.meta.url));
const f = (...p) => path.join(ici, ...p);
const lire = p => fs.readFileSync(p, 'utf8');
const lireSiPresent = p => fs.existsSync(p) ? lire(p) : '';
const reLegacy = /(legacyLanditB64\s*=\s*["'`])([A-Za-z0-9+/=\s]+)(["'`])/;

const remplir = (texte, images) => texte.replace(/@@IMG_(\d+)@@/g, (_, i) => images[i]);
const avant = (texte, balise, ajout) => {
  const i = texte.lastIndexOf(balise);
  assert(i >= 0, balise + ' introuvable');
  return texte.slice(0, i) + ajout + texte.slice(i);
};
const ajouter = (html, noms) => {
  const css = noms.map(n => lireSiPresent(f('source', n + '.css'))).filter(Boolean).join('\n');
  const js = noms.map(n => lireSiPresent(f('source', n + '.js'))).filter(Boolean);
  if (css) html = avant(html, '</head>', `<style>\n${css}\n</style>\n`);
  for (const j of js) html = avant(html, '</body>', `<script>\n${j}\n</script>\n`);
  return html;
};
const assembler = (page, biblio, images) =>
  remplir(page, images).replace('@@BIBLIO@@', () => Buffer.from(remplir(biblio, images), 'utf8').toString('base64'));

if (process.argv[2] === 'decouper') {
  const original = lire(f('original.html'));
  const images = [];
  const vider = t => t.replace(/data:[^"')\s]{200,}/g, d => {
    let i = images.indexOf(d);
    if (i < 0) i = images.push(d) - 1;
    return `@@IMG_${i}@@`;
  });
  const biblio = Buffer.from(original.match(reLegacy)[2], 'base64').toString('utf8');
  const page = vider(original.replace(reLegacy, '$1@@BIBLIO@@$3'));
  const biblioVide = vider(biblio);
  assert.equal(assembler(page, biblioVide, images), original, 'le réassemblage doit redonner la page d’origine');
  fs.mkdirSync(f('source'), { recursive: true });
  fs.writeFileSync(f('source', 'page.html'), page);
  fs.writeFileSync(f('source', 'biblio.html'), biblioVide);
  fs.writeFileSync(f('source', 'images.json'), JSON.stringify(images));
  console.log('découpé, réassemblage identique à l’original');
} else {
  const images = JSON.parse(lire(f('source', 'images.json')));
  // Visite guidée (?demo) : stockage provisoire en mémoire et base vidéo à part, les vraies données ne sont ni lues ni touchées.
  // Thème posé avant le premier affichage, pour éviter un éclair violet au démarrage.
  const amorce = "<script>try{if(location.search==='?demo'){const m=new Map,b=window.indexedDB;Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(String(k))??null,setItem:(k,v)=>{m.set(String(k),String(v))},removeItem:k=>{m.delete(String(k))},clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}});Object.defineProperty(window,'indexedDB',{value:{open:(n,v)=>b.open('demo-'+n,v),deleteDatabase:n=>b.deleteDatabase('demo-'+n)}})}const t=localStorage.getItem('landit-theme');if(['ocean','braise','foret','or','clair'].includes(t))document.documentElement.dataset.theme=t}catch{}</script>";
  // Moteur des figures, lu directement à sa source : relancer landit_mouvements/assembler.mjs puis ce fichier suffit.
  const MOTEUR = ['../../landit_mouvements/lecteur_mouvement', '../../landit_mouvements/sortie/mouvements'];
  for (const m of MOTEUR) assert(fs.existsSync(f('source', m + '.js')), m + '.js introuvable');
  const page = ajouter(lire(f('source', 'page.html')).replace('<head>', '<head>' + amorce), ['themes', 'motion', 'arbre', 'mobile', 'telephone', 'dessins', 'bonhomme', ...MOTEUR, 'lecteur', 'demo']);
  assert(page.includes(amorce), 'amorce du thème absente');
  const biblio = ajouter(lire(f('source', 'biblio.html')), ['biblio']);
  const sortie = process.argv[2] ? path.resolve(process.argv[2]) : f('index.html');
  fs.writeFileSync(sortie, assembler(page, biblio, images));
  console.log('construit : ' + sortie);
}
