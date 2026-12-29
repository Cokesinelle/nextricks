/* <demo-trick figure="k-540"> : lecteur 3D d'une figure (lecture, ralenti, temps, rotation au doigt, sens de vrille, agrandir). */
// Sens de vrille choisi sur cet appareil : d'origine, ou inversé (miroir) pour toutes les figures. Un pratiquant qui tourne
// de l'autre côté inverse tout son répertoire, y compris les figures qui iraient à contresens des autres.
const Vrille = (() => {
  const CLE = 'landit-vrille', lire = () => { try { return localStorage.getItem(CLE) === 'inverse'; } catch { return false; } };
  let inverse = lire();
  const majLecteurs = () => document.querySelectorAll('demo-trick').forEach(l => l.sens?.());
  addEventListener('storage', e => { if ((e.key === CLE || e.key === null) && lire() !== inverse) { inverse = !inverse; majLecteurs(); } });
  return {
    get inverse() { return inverse; },
    basculer() { inverse = !inverse; try { localStorage.setItem(CLE, inverse ? 'inverse' : 'origine'); } catch {} majLecteurs(); },
  };
})();

customElements.define('demo-trick', class extends HTMLElement {
  connectedCallback() {
    const id = this.getAttribute('figure'), nom = noeud(id).name, grand = this.hasAttribute('grand');
    const m = MOUVEMENTS[id];
    if (!m) return this.remove(); // pas de mouvement calculé : la fiche reste utilisable sans lecteur
    this.mouv = Mouvement(m.m); const tout = this.mouv.anim(); this.haut = tout.haut;
    this.n = Math.round(m.fin * Bonhomme.IMG); // this.i = instant, en images (pas forcément entier)
    this.tours = Bonhomme.tours(tout.images.slice(0, this.n + 1));
    this.inverse = Vrille.inverse; // la vue est en miroir elle aussi : même point de vue sur le pratiquant
    this.a = this.inverse ? -m.vue : m.vue; this.h = .16; this.vitesse = .5;
    this.joue = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.i = this.joue ? 0 : this.n * .55;
    // vignette : posé sur l'image, au-dessus des commandes (la barre y est pleine) ; en grand : dans la barre, pour ne rien cacher
    const sensBouton = `<button type="button" class="d3-vrille" data-a="vrille"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${Math.abs(this.tours) < .4 ? 'M12 3v18M8 7l-5 5 5 5zM16 7l5 5-5 5z' : 'M4 12a8 8 0 1 0 3-6.2M4 3v5h5'}"/></svg><span></span></button>`;
    this.innerHTML = `<canvas tabindex="0" role="img" aria-label="Animation 3D : ${nom}. Côté droit en couleur, côté gauche en noir. Flèches gauche et droite pour tourner la vue."></canvas>
      ${m.approx ? '<span class="d3-note">Approximation, à vérifier avec un coach</span>' : ''}
      <div class="d3-barre"><button type="button" data-a="jouer"></button><input type="range" min="0" max="${this.n}" step="1" aria-label="Moment du mouvement"><button type="button" data-a="vitesse" aria-label="Changer la vitesse"></button>${grand ? sensBouton : '<button type="button" data-a="grand" aria-label="Agrandir l’animation"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></button>'}</div>${grand ? '' : sensBouton}`;
    this.toile = this.querySelector('canvas');
    this.temps = this.querySelector('input');
    this.onclick = e => {
      const q = e.target.closest('[data-a]')?.dataset.a;
      if (q === 'jouer') { this.joue = !this.joue; }
      if (q === 'vitesse') this.vitesse = { .5: .25, .25: 1, 1: .5 }[this.vitesse];
      if (q === 'vrille') return Vrille.basculer(); // met à jour tous les lecteurs, celui-ci compris
      if (q === 'grand') { this.joue = false; openModal(`${entete("Mouvement en 3D", nom)}<demo-trick figure="${id}" grand></demo-trick><p class="muted">En couleur : côté droit. En noir : côté gauche. Glisse sur le bonhomme pour tourner autour.</p>`); }
      this.etat(); this.relancer();
    };
    this.temps.oninput = () => { this.joue = false; this.i = +this.temps.value; this.etat(); this.relancer(); };
    const t = this.toile;
    t.onpointerdown = e => { t.setPointerCapture(e.pointerId); this.prise = [e.clientX, e.clientY]; };
    t.onpointermove = e => {
      if (!this.prise) return;
      this.a += (e.clientX - this.prise[0]) * .012;
      this.h = Math.min(1.2, Math.max(0, this.h + (e.clientY - this.prise[1]) * .008));
      this.prise = [e.clientX, e.clientY]; this.relancer();
    };
    t.onpointerup = t.onpointercancel = () => { this.prise = null; };
    t.onkeydown = e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); this.a += s * .2; this.relancer(); } };
    this.vu = new IntersectionObserver(([x]) => { this.visible = x.isIntersecting; this.relancer(); });
    this.vu.observe(this);
    this.taille = new ResizeObserver(() => this.relancer());
    this.taille.observe(this);
    this.theme = new MutationObserver(() => this.relancer()); // en pause aussi, le bonhomme prend la nouvelle couleur
    this.theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    this.etat();
  }
  disconnectedCallback() { cancelAnimationFrame(this.boucle); this.boucle = 0; this.vu?.disconnect(); this.taille?.disconnect(); this.theme?.disconnect(); }
  etat() {
    const b = this.querySelector('[data-a=jouer]');
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${this.joue ? 'M8 5v14M16 5v14' : 'M7 4l13 8-13 8z'}"/></svg>`;
    b.setAttribute('aria-label', this.joue ? 'Mettre en pause' : 'Lire');
    this.querySelector('[data-a=vitesse]').textContent = { .25: '¼×', .5: '½×', 1: '1×' }[this.vitesse];
    // « Gauche » / « Droite » : le sens montré à l'écran ; sans vrille nette, « Miroir »
    const v = this.querySelector('.d3-vrille'), net = Math.abs(this.tours) >= .4;
    const sens = !net ? 'Miroir' : (this.tours > 0) !== this.inverse ? 'Gauche' : 'Droite';
    const nom = net ? `${sens} : sens de vrille. Inverser pour toutes les figures` : 'Miroir : inverser gauche et droite pour toutes les figures';
    v.querySelector('span').textContent = sens;
    v.setAttribute('aria-label', nom); v.title = nom;
    v.setAttribute('aria-pressed', this.inverse);
    v.toggleAttribute('data-retourne', net ? sens === 'Droite' : this.inverse); // flèche dans le sens affiché
  }
  sens() { // le choix a changé : mêmes instant, vitesse et lecture/pause ; la vue passe en miroir avec la figure
    if (!this.mouv || this.inverse === Vrille.inverse) return;
    this.inverse = Vrille.inverse; this.a = -this.a;
    this.etat(); this.relancer();
  }
  relancer() { if (this.visible && !this.boucle) { this.avant = 0; this.boucle = requestAnimationFrame(t => this.image(t)); } }
  image(t) {
    this.boucle = 0;
    const L = this.toile.clientWidth, H = this.toile.clientHeight;
    if (!L || !this.visible) return;
    if (this.joue && this.avant) this.i = (this.i + Math.min(.1, (t - this.avant) / 1000) * Bonhomme.IMG * this.vitesse) % this.n;
    this.avant = t;
    const d = Math.min(2, devicePixelRatio || 1), g = this.toile.getContext('2d'), css = getComputedStyle(this.toile);
    if (this.toile.width !== Math.round(L * d) || this.toile.height !== Math.round(H * d)) { this.toile.width = Math.round(L * d); this.toile.height = Math.round(H * d); }
    g.setTransform(d, 0, 0, d, 0, 0);
    // corps recalculé à l'instant exact, avec 14 images de chaque côté pour la caméra : fluide même au ralenti
    const images = Array.from({ length: 29 }, (_, k) => { const f = this.mouv.a((this.i + k - 14) / Bonhomme.IMG); return this.inverse ? Bonhomme.miroir(f) : f; });
    Bonhomme.peindre(g, L, H, { haut: this.haut, images }, 14, { a: this.a, h: this.h }, { droite: css.color, fond: css.backgroundColor });
    this.temps.value = this.i;
    if (this.joue) this.boucle = requestAnimationFrame(x => this.image(x));
  }
});
