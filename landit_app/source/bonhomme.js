/* Bonhomme 3D : un squelette calculé image par image, dessiné sur un canvas, sans bibliothèque.
   Repère : y vers le haut, z devant le bonhomme, x vers SA gauche. Angles en degrés.
   Pose : y lacet (+ = tourne à gauche), p salto (+ avant, - arrière), r bascule (+ à droite), w vrille autour du corps,
   b/l/t buste (avant, côté, torsion) ; la/ra bras et lj/rj jambes = [vers l'avant, écart, pliure]. */
const Bonhomme = (() => {
  const RAD = Math.PI / 180, IMG = 60;
  const T = { cuisse: .44, tibia: .43, pied: .17, buste: .5, tete: .23, bras: .28, avant: .26, hanche: .1, epaule: .18 };
  const mul = (a, b) => [0, 3, 6].flatMap(i => [0, 1, 2].map(j => a[i] * b[j] + a[i + 1] * b[j + 3] + a[i + 2] * b[j + 6]));
  const app = (m, [x, y, z]) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const rx = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const ry = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const rz = d => { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, -s, 0, s, c, 0, 0, 0, 1]; };

  const REPOS = { y: 0, p: 0, r: 0, w: 0, b: 6, l: 0, t: 0, la: [38, 18, 95], ra: [48, 14, 105], lj: [20, 7, 14], rj: [-14, 8, 16] };
  const CLES = ['y', 'p', 'r', 'w', 'b', 'l', 't', 'la', 'ra', 'lj', 'rj'];
  const aplatir = o => CLES.flatMap(k => o[k]);

  // articulations autour du bassin
  function squelette(v) {
    const [y, p, r, w, b, l, t] = v, R = mul(mul(mul(ry(y), rx(p)), rz(r)), ry(w));
    const C = mul(mul(mul(R, rx(b)), rz(l)), ry(t)), o = { bassin: [0, 0, 0] };
    o.cou = app(C, [0, T.buste, 0]);
    o.tete = plus(o.cou, app(C, [0, T.tete, .03]));
    o.nuque = plus(o.tete, app(C, [0, .03, -.13]));
    [['g', 1, 7, 13], ['d', -1, 10, 16]].forEach(([c, s, ib, ij]) => {
      const A = mul(mul(C, rz(s * v[ib + 1])), rx(-v[ib])), J = mul(mul(R, rz(s * v[ij + 1])), rx(-v[ij]));
      o['ep' + c] = app(C, [s * T.epaule, T.buste - .05, 0]);
      o['co' + c] = plus(o['ep' + c], app(A, [0, -T.bras, 0]));
      o['ma' + c] = plus(o['co' + c], app(mul(A, rx(-v[ib + 2])), [0, -T.avant, 0]));
      const G = mul(J, rx(Math.max(0, v[ij + 2])));
      o['ha' + c] = app(R, [s * T.hanche, -.02, 0]);
      o['ge' + c] = plus(o['ha' + c], app(J, [0, -T.cuisse, 0]));
      o['ch' + c] = plus(o['ge' + c], app(G, [0, -T.tibia, 0]));
      o['_' + c] = G;
    });
    return o;
  }
  const APPUIS = ['chg', 'chd', 'mag', 'mad', 'geg', 'ged', 'tete', 'cou', 'bassin'], RAYON = { chg: .06, chd: .06, mag: .04, mad: .04, geg: .07, ged: .07, tete: .13, cou: .12, bassin: .13 };
  const sol = o => Math.max(...APPUIS.map(k => RAYON[k] - o[k][1]));

  // valeurs entre deux poses clés, sans dépassement
  function courbe(cles, t) {
    let i = 0;
    while (i < cles.length - 2 && t > cles[i + 1].t) i++;
    const A = cles[i], B = cles[i + 1], h = B.t - A.t, u = Math.min(1, Math.max(0, (t - A.t) / h));
    return A.v.map((a, k) => {
      const pente = j => {
        if (j === 0 || j === cles.length - 1) return 0;
        const g = (cles[j].v[k] - cles[j - 1].v[k]) / (cles[j].t - cles[j - 1].t), d = (cles[j + 1].v[k] - cles[j].v[k]) / (cles[j + 1].t - cles[j].t);
        return g * d <= 0 ? 0 : Math.sign(g) * Math.min(3 * Math.abs(g), 3 * Math.abs(d), Math.abs(g + d) / 2);
      };
      const u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * pente(i) + (3 * u2 - 2 * u3) * B.v[k] + (u3 - u2) * h * pente(i + 1);
    });
  }

  /* figure = { cles: [[durée depuis la précédente, changements], …], sauts: [[clé de départ, clé d'arrivée, hauteur, avancée]] }
     Au sol, le point d'appui ne glisse pas ; en l'air, le bassin suit une parabole. */
  function calculer(fig) {
    let t = 0, o = REPOS;
    const cles = fig.cles.map(([d, ch]) => { t += d; o = { ...o, ...ch }; return { t, v: aplatir(o) }; });
    const n = Math.round(t * IMG), images = [], sauts = (fig.sauts || []).map(([a, b, h, av = 0]) => ({ a: cles[a].t, b: cles[b].t, h, av, v0: cles[a].v, v1: cles[b].v }));
    let x = 0, z = 0, avant = null, saut = null, enLair = false;
    for (let i = 0; i <= n; i++) {
      const tt = i / IMG, v = courbe(cles, tt), s = squelette(v), j = sauts.find(q => tt > q.a && tt < q.b), base = sol(s);
      let h = base;
      if (j) {
        if (saut !== j) { saut = j; j.y0 = sol(squelette(j.v0)); j.y1 = sol(squelette(j.v1)); j.cap = 0; }
        const u = (tt - j.a) / (j.b - j.a);
        h = Math.max(base, j.y0 + (j.y1 - j.y0) * u + 4 * j.h * u * (1 - u));
        z += j.av / ((j.b - j.a) * IMG);
      } else if (avant && !enLair) {
        const bas = APPUIS.filter(k => RAYON[k] - s[k][1] > base - .025);
        // l'appui est le point au sol qui bouge le moins (une jambe qui balaie glisse, elle ne porte pas)
        const d = bas.map(k => [s[k][0] - avant[k][0], s[k][2] - avant[k][2]]).sort((p, q) => Math.hypot(...p) - Math.hypot(...q))[0];
        x -= d[0]; z -= d[1];
      }
      avant = s; enLair = !!j;
      const f = { air: h - base };
      for (const k in s) if (k[0] !== '_') f[k] = [s[k][0] + x, s[k][1] + h, s[k][2] + z];
      // pied à plat près du sol, pointé quand la jambe est levée
      for (const c of ['g', 'd']) {
        const leve = Math.min(1, Math.max(0, (f['ch' + c][1] - .09) / .25));
        f['pi' + c] = plus(f['ch' + c], app(mul(s['_' + c], rx(leve * 55)), [0, -.03, T.pied]));
      }
      images.push(f);
    }
    return { images, duree: t, haut: Math.max(...images.map(f => Math.max(f.tete[1] + .15, f.pig[1], f.pid[1], f.mag[1], f.mad[1]))) };
  }

  // stickman : côté droit à la couleur du thème, côté gauche noir, tête et tronc neutres ; fond clair, sinon le noir ne se voit pas
  const EPAIS = .062;
  const MEMBRES = [['corps', 'bassin', 'dos', 'cou', 'tete']].concat(...['g', 'd'].map(c => [[c, 'cou', 'ep' + c, 'co' + c, 'ma' + c], [c, 'bassin', 'ha' + c, 'ge' + c, 'ch' + c, 'pi' + c]]));

  // miroir gauche/droite exact : x (vers SA gauche) change de signe et les membres changent de côté,
  // pour que 'd' reste la jambe et le bras droits du personnage (donc en couleur).
  const miroir = f => {
    const o = { air: f.air };
    for (const k in f) if (k !== 'air') {
      const c = /^(ch|pi|ha|ge|ep|co|ma)([gd])$/.exec(k), [x, y, z] = f[k];
      o[c ? c[1] + (c[2] === 'g' ? 'd' : 'g') : k] = [-x, y, z];
    }
    return o;
  };

  // sens d'une figure, en tours (+ = vers SA gauche) : vrille autour de son corps + rotation vue de dessus
  function tours(images) {
    const moins = (a, b, k = 1) => a.map((v, i) => v - b[i] * k), scal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const unite = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
    // repère du corps : sa gauche (d'une hanche à l'autre), son haut (le buste), son avant
    const repere = f => { const g = unite(moins(f.hag, f.had)), b = moins(f.dos, f.bassin), h = unite(moins(b, g, scal(b, g))); return [g, h, vect(g, h)]; };
    let somme = 0, A = repere(images[0]);
    for (let i = 1; i < images.length; i++) {
      const B = repere(images[i]), w = [0, 1, 2].map(j => (vect(A[0], B[0])[j] + vect(A[1], B[1])[j] + vect(A[2], B[2])[j]) / 2);
      somme += scal(w, unite(moins(A[1], B[1], -1))) + w[1];
      A = B;
    }
    return somme / (2 * Math.PI);
  }

  // cam = { a : tour, h : hauteur de vue }
  function peindre(g, L, H, anim, i, cam, { droite = '#8a2be2', fond = '#f3f0f8' } = {}) {
    const TRAIT = { d: droite, g: '#111111', corps: '#8f8b99', fond };
    const im = anim.images, f = im[i], ca = Math.cos(cam.a), sa = Math.sin(cam.a), ch = Math.cos(cam.h), sh = Math.sin(cam.h);
    // la vue suit le bassin en douceur
    let cx = 0, cz = 0, nb = 0;
    for (let k = Math.max(0, i - 14); k <= Math.min(im.length - 1, i + 14); k++) { cx += im[k].bassin[0]; cz += im[k].bassin[2]; nb++; }
    cx /= nb; cz /= nb;
    const champ = Math.max(2.05, anim.haut + .28), ech = Math.min(H / champ, L / 1.9), P = ([x, y, z]) => {
      const X = x - cx, Z = z - cz, X1 = X * ca + Z * sa, Z1 = Z * ca - X * sa, Y = y - champ / 2 + .17, Y2 = Y * ch - Z1 * sh, Z2 = Z1 * ch + Y * sh, k = 6 / (6 - Z2);
      return [L / 2 + X1 * ech * k, H / 2 - Y2 * ech * k, Z2, ech * k];
    };
    g.globalAlpha = 1; g.fillStyle = TRAIT.fond; g.fillRect(0, 0, L, H);
    g.lineCap = g.lineJoin = 'round';
    // sol
    g.strokeStyle = TRAIT.corps;
    [.55, 1.1].forEach((r, k) => { g.globalAlpha = .5 - k * .2; g.lineWidth = 1.5; g.beginPath(); for (let q = 0; q <= 40; q++) { const w = P([cx + Math.cos(q / 20 * Math.PI) * r, 0, cz + Math.sin(q / 20 * Math.PI) * r]); g.lineTo(w[0], w[1]); } g.stroke(); });
    g.globalAlpha = Math.max(.06, .22 - f.bassin[1] * .1); g.fillStyle = '#000'; g.beginPath();
    for (let q = 0; q <= 24; q++) { const r = .34 + f.air * .1, w = P([f.bassin[0] + Math.cos(q / 12 * Math.PI) * r, 0, f.bassin[2] + Math.sin(q / 12 * Math.PI) * r]); g.lineTo(w[0], w[1]); }
    g.fill();
    // du plus loin au plus près ; un liseré couleur du fond détache les membres qui se croisent
    g.globalAlpha = 1;
    const traits = MEMBRES.map(([cote, ...pts]) => { const p = pts.map(k => P(f[k])); return { cote, p, z: p.reduce((t, q) => t + q[2], 0) / p.length }; }).sort((a, b) => a.z - b.z);
    for (const { cote, p } of traits) {
      const e = EPAIS * p[0][3];
      const trait = (pts, couleur, l) => { g.beginPath(); pts.forEach(q => g.lineTo(q[0], q[1])); g.strokeStyle = couleur; g.lineWidth = l; g.stroke(); };
      if (cote !== 'corps') trait(p.slice(2), TRAIT.fond, e * 1.7); // pas de liseré à l'attache, sinon le corps paraît coupé
      trait(p, TRAIT[cote], e);
      if (cote === 'corps') { const t = p.at(-1); g.fillStyle = TRAIT.corps; g.beginPath(); g.arc(t[0], t[1], .125 * t[3], 0, 7); g.fill(); }
    }
  }
  return { calculer, peindre, miroir, tours, IMG };
})();
