/* Le dessin de l'appli, avec le dos en deux morceaux pour les nouveaux mouvements (BonhommeDos) et tel quel pour les anciens (Bonhomme).
   Les anciennes animations n'ont pas le point « dos » : leur tronc va du bassin au cou. */
import fs from 'node:fs';
const D = new URL('.', import.meta.url), A = new URL('../landit_app/source/', D), lire = (b, f) => fs.readFileSync(new URL(f, b), 'utf8');
const TRONC = "'bassin', 'dos', 'cou', 'tete'";
export function script() {
  const b = lire(A, 'bonhomme.js'); if (!b.includes(TRONC)) throw Error('bonhomme.js a changé : le tronc est introuvable');
  return [b.replace(TRONC, "'bassin', 'cou', 'tete'"), b.replace('const Bonhomme =', 'const BonhommeDos ='), lire(D, 'reference/anciennes_figures.js'), lire(D, 'lecteur_mouvement.js'), lire(D, 'sortie/mouvements.js')].join('\n');
}
