/* Lecteur des mouvements calculés, à inclure dans l'appli. M = Mouvement(texte) ; M.a(t) = les points du corps à l'instant t (en s), M.anim() = { images, duree, haut } pour Bonhomme.peindre. */
const Mouvement = texte => {
  const NE = 41, IPS = 60, ech = j => j < 3 ? 5000 : j < 35 ? 6000 : 4000, d = [];
  { let z = 0, k = 1; for (const c of atob(texte)) { const o = c.charCodeAt(0); z += (o & 127) * k; if (o > 127) k *= 128; else { d.push(z % 2 ? -(z + 1) / 2 : z / 2); z = 0; k = 1; } } }
  const n = d.length / NE, duree = (n - 1) / IPS;
  for (let j = 0; j < NE; j++) for (let i = 1, o = j * n; i < n; i++) d[o + i] += 2 * d[o + i - 1] - (i > 1 ? d[o + i - 2] : 0); // différences secondes -> valeurs
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  // point p + rotation q du vecteur v
  const va = (p, [w, x, y, z], [a, b, c]) => { const i = 2 * (y * c - z * b), j = 2 * (z * a - x * c), k = 2 * (x * b - y * a); return [p[0] + a + w * i + y * k - z * j, p[1] + b + w * j + z * i - x * k, p[2] + c + w * k + x * j - y * i]; };
  const plie = r => [Math.cos(r / 2), Math.sin(r / 2), 0, 0];
  function etat(t) { // B-spline cubique
    const x = Math.min(n - 1, Math.max(0, t * IPS)), i = Math.min(n - 2, Math.floor(x)), u = x - i, w = [(1 - u) ** 3 / 6, (3 * u ** 3 - 6 * u * u + 4) / 6, (-3 * u ** 3 + 3 * u * u + 3 * u + 1) / 6, u ** 3 / 6], e = [];
    for (let j = 0; j < NE; j++) { let s = 0; for (let k = 0; k < 4; k++) s += w[k] * d[j * n + Math.min(n - 1, Math.max(0, i - 1 + k))]; e.push(s / ech(j)); }
    return e;
  }
  function a(t) {
    const e = etat(t), q = b => { const v = e.slice(3 + 4 * b, 7 + 4 * b), l = Math.hypot(...v); return v.map(c => c / l); };
    const R = q(0), V = mul(R, q(1)), C = mul(V, q(2)), H = mul(C, q(3)), f = { bassin: e.slice(0, 3) };
    f.dos = va(f.bassin, V, [0, .22, 0]); f.cou = va(f.dos, C, [0, .28, 0]); f.tete = va(f.cou, H, [0, .23, .03]); f.nuque = va(f.tete, H, [0, .03, -.13]);
    [['g', 1, 0], ['d', -1, 1]].forEach(([c, s, k]) => {
      const B = mul(C, q(4 + k)), J = mul(R, q(6 + k)), G = mul(J, plie(e[37 + k]));
      f['ep' + c] = va(f.dos, C, [s * .18, .23, 0]); f['co' + c] = va(f['ep' + c], B, [0, -.28, 0]); f['ma' + c] = va(f['co' + c], mul(B, plie(-e[35 + k])), [0, -.26, 0]);
      f['ha' + c] = va(f.bassin, R, [s * .1, -.02, 0]); f['ge' + c] = va(f['ha' + c], J, [0, -.44, 0]); f['ch' + c] = va(f['ge' + c], G, [0, -.43, 0]);
      f['pi' + c] = va(f['ch' + c], mul(G, plie(e[39 + k])), [0, -.03, .17]);
    });
    f.air = Math.max(0, Math.min(f.chg[1] - .06, f.chd[1] - .06, f.pig[1] - .03, f.pid[1] - .03, f.mag[1] - .04, f.mad[1] - .04));
    return f;
  }
  const anim = () => { const images = Array.from({ length: Math.round(duree * 60) + 1 }, (_, i) => a(i / 60)); return { images, duree, haut: Math.max(...images.map(f => Math.max(f.tete[1] + .15, f.pig[1], f.pid[1], f.mag[1], f.mad[1]))) }; };
  return { duree, a, anim };
};
