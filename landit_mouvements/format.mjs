/* Écriture du format compact lu par lecteur_mouvement.js : coefficients d'une B-spline cubique (accélérations continues), 60 par seconde,
   arrondis à l'entier, puis différences secondes en octets variables et base64 : 6 à 8 Ko pour 2,5 secondes. */
import { NE, EC } from './corps.mjs';
export const ECH = j => j < 3 ? 5000 : j < EC ? 6000 : 4000;
export function compacter(etats) {
  const K = etats.map(e => Float64Array.from(e)), n = K.length;
  // un quaternion et son opposé sont la même orientation : on garde le signe continu
  for (let i = 1; i < n; i++) for (let b = 0; b < 7; b++) { const o = 3 + 4 * b; if ([0, 1, 2, 3].reduce((s, a) => s + K[i][o + a] * K[i - 1][o + a], 0) < 0) for (let a = 0; a < 4; a++) K[i][o + a] *= -1; }
  // coefficients : (c[i-1] + 4 c[i] + c[i+1]) / 6 = valeur ; bords doublés
  const C = K.map(k => Float64Array.from(k)), o = [];
  for (let j = 0; j < NE; j++) {
    for (let t = 0; t < 40; t++) for (let i = 0; i < n; i++) C[i][j] = (6 * K[i][j] - C[Math.max(0, i - 1)][j] - C[Math.min(n - 1, i + 1)][j]) / 4;
    let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = Math.round(C[i][j] * ECH(j)), d = v - 2 * a + b; b = a; a = v; let z = d < 0 ? -2 * d - 1 : 2 * d; while (z > 127) { o.push(z & 127 | 128); z >>= 7; } o.push(z); }
  }
  return Buffer.from(o).toString('base64');
}
