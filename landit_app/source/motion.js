// Motion Nextricks : enveloppe les fonctions globales de la page. Sans ce fichier, tout reste visible et utilisable.
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const NET = 'cubic-bezier(.16,1,.3,1)', LAND = 'cubic-bezier(.22,1.25,.36,1)', ELAN = 'cubic-bezier(.5,0,.75,0)';
  const main = document.getElementById('main');
  const tous = (s, r = main) => [...r.querySelectorAll(s)];
  // fill "backwards" : rien ne reste appliqué après l'animation
  const anime = (el, images, o) => calme.matches ? null : el.animate(images, { fill: 'backwards', easing: NET, duration: 340, ...o });
  const arrive = (el, delay = 0, x = 0) => anime(el, { opacity: 0, translate: x ? `${x}px 0` : '0 18px', offset: 0 }, { delay, easing: LAND });
  const souris = matchMedia('(hover: hover) and (pointer: fine)');
  const creer = (balise, classe, parent) => {
    const e = document.createElement(balise);
    e.className = classe;
    e.setAttribute('aria-hidden', 'true');
    parent?.append(e);
    return e;
  };

  // --- chiffres et barres, joués quand ils deviennent visibles ---
  function compte(el, depart = 0) {
    const fin = el.dataset.moFin ?? el.textContent, m = fin.match(/\d+/); // seul le premier nombre compte : « 5 / 7 » garde son 7
    if (!m || calme.matches) return;
    el.dataset.moFin = fin;
    let debut, ecrit;
    const ecrire = v => el.textContent = ecrit = fin.replace(m[0], v);
    const pas = t => {
      if (el.textContent !== ecrit) return void delete el.dataset.moFin; // la page a écrit autre chose : on s'efface
      debut ??= t;
      const p = Math.min(1, (t - debut) / 500);
      if (p < 1) { ecrire(Math.round(depart + (m[0] - depart) * (1 - (1 - p) ** 3))); requestAnimationFrame(pas); }
      else { el.textContent = fin; delete el.dataset.moFin; }
    };
    ecrire(depart);
    requestAnimationFrame(pas);
  }
  const rang = (el, groupe) => [...el.closest(groupe).querySelectorAll(el.tagName + '.' + el.classList[0])].indexOf(el);
  const vue = new IntersectionObserver(es => es.forEach(({ isIntersecting, target: el }) => {
    if (!isIntersecting) return;
    vue.unobserve(el);
    if (el.matches('.progress i')) anime(el, { scale: '0 1', offset: 0 }, { duration: 500 });
    else if (el.matches('.chartbars i')) anime(el, { scale: '1 0', offset: 0 }, { duration: 420, delay: [...el.closest('.chartbars').querySelectorAll('.barcol')].indexOf(el.parentNode) * 40, easing: LAND });
    else if (el.matches('.mo-courbe')) anime(el, [{ clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% -2% -10% 0)' }], { duration: 500, delay: 250 });
    else if (el.matches('.day')) anime(el, [{ opacity: .15, scale: .5, filter: 'brightness(1)' }, { opacity: 1, scale: 1.12, filter: 'brightness(1.8)', offset: .6 }, { opacity: 1, scale: 1, filter: 'brightness(1)' }],
      { delay: rang(el, '.week') * 90, duration: 380 });
    else compte(el);
  }));
  const remplit = (r = main) => !calme.matches && tous('.progress i, .chartbars i, .mo-courbe, .day.on, .stat, .branchrow > b, .branchrow > span:last-child, .listrow > b:last-child', r)
    .forEach(el => { if (!('moFin' in el.dataset)) vue.observe(el); });

  // un chiffre déjà vu qui change évolue depuis son ancienne valeur
  const memo = new Map();
  function suit() {
    tous('.stat, .branchrow > :last-child, .listrow > b:last-child, .listrow > .pill').forEach(el => {
      const nom = el.matches('.stat') ? el.nextElementSibling : el.parentElement.firstElementChild;
      const cle = `${state.page}|${el.closest('#procontent') ? document.querySelector('.tabs button.active')?.textContent : ''}|${el.matches('.pill') ? state.discoveryTab : nom?.textContent.replace(/\d+/g, '')}`;
      const val = el.dataset.moFin ?? el.textContent, avant = memo.get(cle);
      memo.set(cle, val);
      if (avant === undefined || avant === val || !/\d/.test(val)) return;
      vue.unobserve(el);
      const mot = s => s.replace(/\d+/g, '');
      if (mot(avant) === mot(val)) compte(el, +(avant.match(/\d+/)?.[0] ?? 0)); // « 1 événement » -> « 4 événements » : simple pulsation
      anime(el, [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 400 });
    });
  }
  document.addEventListener('landit:donnees', () => requestAnimationFrame(() => { graphes(); suit(); }));

  // --- graphiques : courbe tracée par-dessus les barres, valeur au survol ou au clavier ---
  function graphes() {
    tous('.chartbars').forEach(g => {
      const cols = [...g.querySelectorAll('.barcol')];
      if (!cols.length || g.querySelector('.mo-courbe')) return;
      cols.forEach(c => {
        const v = parseFloat(c.querySelector('i')?.style.height);
        if (isNaN(v)) return;
        c.dataset.v = c.dataset.val ?? Math.round(v);
        c.style.setProperty('--h', v + '%');
        c.tabIndex = 0;
        c.setAttribute('role', 'img');
        c.setAttribute('aria-label', c.dataset.nom ?? `${c.textContent.trim()} : ${Math.round(v)}`);
      });
      const W = g.offsetWidth, H = g.offsetHeight; // .chartbars et .barcol sont positionnés : offsets relatifs
      if (!W || cols.some(c => !c.dataset.v)) return;
      const pts = cols.map(c => `${(c.offsetLeft + c.offsetWidth / 2) / W * 100},${(c.offsetTop + c.querySelector('i').offsetTop) / H * 100}`);
      g.insertAdjacentHTML('beforeend', `<svg class="mo-courbe" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}"/></svg>`);
    });
  }

  // --- entrée des blocs en cascade ---
  const blocs = r => [...r.children].flatMap(c => c.id === 'procontent' ? blocs(c) : c.matches('.grid, .eventgrid, .rolegrid, .tree-layout') ? [...c.children] : [c]);
  // les blocs sous la ligne de flottaison restent visibles et ne s'animent qu'en entrant à l'écran
  const devoile = new IntersectionObserver(es => es.forEach(({ isIntersecting, target: el }) => {
    if (!isIntersecting) return;
    devoile.unobserve(el);
    anime(el, { opacity: 0, translate: '0 28px', scale: .98, offset: 0 }, { duration: 420 });
  }), { rootMargin: '0px 0px -24px' });
  function cascade(els, base = 0, x = 0) {
    if (calme.matches) return;
    let i = 0;
    els.forEach(el => el.getBoundingClientRect().top + scrollY > innerHeight ? devoile.observe(el) : arrive(el, base + Math.min(i++, 8) * 40, x));
  }

  // --- arbre : chemin des prérequis et énergie qui le parcourt ---
  function ascendants(id, vus = new Set()) {
    if (vus.has(id)) return vus;
    vus.add(id);
    nodes.find(n => n.id === id)?.deps.forEach(d => ascendants(d, vus));
    return vus;
  }
  const yDe = id => nodes.find(n => n.id === id)?.y ?? 83;
  function chemin(id) {
    const g = main.querySelector('.treecanvas svg.lines g');
    if (!g || !nodes.some(n => n.id === id)) return;
    const set = ascendants(id);
    tous('.node').forEach(n => n.classList.toggle('mo-dim', !set.has(n.dataset.node)));
    tous('.mo-flux', g).forEach(p => p.remove());
    // sans data-de (tracé unique découpé), le lien se retrouve par ses coordonnées
    const bouts = p => {
      if (p.dataset.de) return [p.dataset.de, p.dataset.vers];
      const [x1, y1, x2, y2] = (p.getAttribute('d').match(/[\d.]+/g) || []).map(Number);
      return [nodes.find(n => n.x === x1 && n.y === y1)?.id, nodes.find(n => n.x === x2 && n.y === y2)?.id];
    };
    const actifs = tous('path', g).filter(p => {
      const [de, vers] = bouts(p), actif = set.has(de) && set.has(vers);
      p.classList.toggle('mo-actif', actif);
      p.classList.toggle('mo-dim', !actif && !!vers);
      return actif;
    });
    if (calme.matches) return;
    actifs.forEach(p => {
      const flux = p.cloneNode();
      flux.removeAttribute('data-de');
      flux.removeAttribute('data-vers');
      flux.setAttribute('class', 'mo-flux');
      flux.setAttribute('pathLength', 1);
      g.append(flux);
      const y = p.dataset.de ? yDe(p.dataset.de) : +p.getAttribute('d').match(/[\d.]+/g)[1];
      const a = anime(flux, [{ strokeDashoffset: .25, opacity: 1 }, { strokeDashoffset: -1, opacity: 1 }], { duration: 500, delay: (83 - y) * 5, iterations: 2, easing: 'linear', fill: 'forwards' });
      a.onfinish = () => flux.remove();
    });
  }
  function arbre() {
    const g = main.querySelector('.treecanvas svg.lines g');
    if (!g) return;
    if (!calme.matches) {
      // un <path> par lien (si la page n'en fournit qu'un) pour les tracer du bas vers le haut
      if (!g.querySelector('path[data-de]')) g.innerHTML = tous('path', g).flatMap(p => p.getAttribute('d').split(/(?=M)/)).map(d => `<path d="${d.trim()}"/>`).join('');
      tous('path', g).forEach(p => {
        const y = p.dataset.de ? yDe(p.dataset.de) : +p.getAttribute('d').match(/[\d.]+/g)[1];
        p.setAttribute('pathLength', 1);
        anime(p, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 420, delay: 100 + (83 - y) * 5 });
      });
      tous('.node').forEach(n => arrive(n, 80 + (83 - parseFloat(n.style.top)) * 5));
    }
    chemin(state.selected);
  }

  // --- arbre : au survol, au focus ou à l'appui, tout sauf le chemin de la figure s'assombrit ---
  // Un voile dans la carte ; les cases du chemin et une copie de leurs traits passent au-dessus (arbre.css).
  // Souris et clavier : le temps du survol ou du focus. Doigt : jusqu'à un appui à côté ou la fermeture de la fiche.
  const racine = document.documentElement;
  let allume = null, tenu = null, vise = null, attente = 0, sortie = 0, finie = 0, muette = false, doigt = false, ou = '';
  const cadreArbre = () => main.querySelector('.arbre-page');
  const feuille = () => ficheOuverte && innerWidth <= 900; // fiche en bas de l'écran, ouverte
  const attendre = () => { clearTimeout(attente); clearTimeout(sortie); attente = sortie = 0; vise = null; };
  // net : sans fondu, quand l'écran vient d'être redessiné
  function eclairer(id, net) {
    attendre();
    clearTimeout(finie);
    const p = cadreArbre(), hote = p?.querySelector('.carte, .petit-arbre');
    if (!hote?.querySelector(`.node[data-node="${id}"]`)) return eteindre(true);
    const traits = hote.querySelector(':scope>svg.lines'), set = ascendants(id);
    if (!hote.querySelector(':scope>.ar-voile')) {
      creer('div', 'ar-voile', hote);
      const copie = traits.cloneNode(false);
      copie.setAttribute('class', 'ar-traits');
      hote.append(copie);
    }
    // « a=b » (double) : les deux figures se nourrissent, ce n'est pas un prérequis
    const liens = tous('path[data-de]:not(.double)', traits).filter(l => set.has(l.dataset.de) && set.has(l.dataset.vers));
    // copies nues (sans la classe ni le tracé animé de l'original) : d'abord toutes les lueurs, puis les traits
    const copier = (l, halo) => {
      const c = l.cloneNode();
      ['class', 'pathLength', 'style'].forEach(a => c.removeAttribute(a));
      if (halo) c.setAttribute('class', 'halo');
      return c;
    };
    hote.querySelector(':scope>.ar-traits').replaceChildren(...liens.map(l => copier(l, true)), ...liens.map(l => copier(l)));
    tous('.node', hote).forEach(n => {
      n.classList.toggle('ar-lit', set.has(n.dataset.node));
      n.classList.toggle('ar-lui', n.dataset.node === id);
    });
    p.classList.add('ar-chemin');
    if (!net) void p.offsetWidth; // le voile part de zéro : le fondu a lieu
    p.classList.add('ar-chemin-on');
    racine.classList.add('bx-ombre'); // en-tête et barre du bas, comme dans la bibliothèque (page.html)
    allume = id;
  }
  function tenir(id, net) { tenu = id; eclairer(id, net); }
  function eteindre(net) {
    attendre();
    tenu = null;
    const p = cadreArbre();
    if (allume) racine.classList.remove('bx-ombre');
    else if (!net) return; // déjà éteint : le fondu en cours se termine
    clearTimeout(finie);
    allume = null;
    if (!p) return;
    p.classList.remove('ar-chemin-on');
    const fin = () => {
      p.classList.remove('ar-chemin');
      tous('.ar-voile, .ar-traits', p).forEach(e => e.remove());
      tous('.ar-lit', p).forEach(n => n.classList.remove('ar-lit', 'ar-lui'));
    };
    if (net || calme.matches) fin(); else finie = setTimeout(fin, 200);
  }
  // le délai laisse passer d'une figure à sa voisine sans que le voile clignote
  const quitter = () => {
    clearTimeout(attente);
    attente = 0;
    vise = null;
    if (allume && !tenu && !sortie) sortie = setTimeout(() => eteindre(), 280);
  };
  function survol(e) {
    if (e.pointerType === 'touch' || muette || e.buttons || feuille() || !cadreArbre()) return;
    const id = e.target.closest?.('.arbre-page .node')?.dataset.node;
    if (!id) return quitter();
    if (id === vise) return;
    attendre();
    tenu = null;
    if (id === allume) return;
    vise = id;
    attente = setTimeout(() => eclairer(id), allume ? 60 : 130);
  }
  document.addEventListener('pointerover', survol);
  document.addEventListener('pointerdown', e => {
    doigt = e.pointerType === 'touch';
    if (!doigt && !tenu && !e.target.closest?.('.arbre-page .node')) eteindre();
  }, true);
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const ici = e.screenX + ',' + e.screenY;
    // glisser la carte n'allume rien, et éteint le survol en cours
    if (e.buttons && aGlisse) { muette = true; if (!tenu) eteindre(); }
    if (ici !== ou && muette && !e.buttons) { muette = false; survol(e); }
    ou = ici;
  });
  racine.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') quitter(); });
  // molette : la carte bouge sous la souris, qui ne compte plus avant d'avoir bougé
  document.addEventListener('wheel', e => {
    if (!e.target.closest?.('#cartevue')) return;
    muette = true;
    if (!tenu) eteindre();
  }, { passive: true });
  // après un glissement, le clic est arrêté avant d'arriver ici (page.html)
  document.addEventListener('click', e => {
    if (e.target.closest?.('.consigne')) muette = true; // la carte remonte sous la souris : elle n'allume rien
    if (!e.detail || !e.target.closest?.('.arbre-page .treecanvas') || e.target.closest('.carte-outils')) return;
    const id = e.target.closest('.node')?.dataset.node;
    if (!id) { if (!feuille()) eteindre(); }
    else if (doigt) tenir(id);
    else muette = true; // la carte se recentre : le chemin reste tant que la souris ne bouge pas
  });
  document.addEventListener('focusin', e => {
    const id = e.target.closest?.('.arbre-page .node')?.dataset.node;
    // le focus donné par un clic sur une case n'est pas « visible » : il ne change rien
    if (!id) { if (allume && !tenu) eteindre(); }
    else if (e.target.matches(':focus-visible')) { muette = true; if (!feuille()) tenu = null; eclairer(id); }
  });
  document.addEventListener('keydown', e => {
    doigt = false;
    if (e.key === 'Escape') eteindre();
  });
  addEventListener('blur', () => { if (!tenu) eteindre(); });
  const ficheBase = window.montrerFiche;
  window.montrerFiche = oui => {
    const etait = ficheOuverte;
    ficheBase(oui);
    if (!cadreArbre()) return;
    if (oui && (doigt || innerWidth <= 900)) {
      tenir(state.selected);
      if (innerWidth <= 900) centrer(state.selected, true);
    } else if (!oui && etait) {
      eteindre();
      if (innerWidth <= 900) centrer(state.selected, true);
    }
  };
  // écran redessiné (validation, objectif, changement d'onglet) : le chemin tenu au doigt reste
  const dessinBase = window.render;
  window.render = () => {
    const garde = tenu;
    eteindre(true);
    dessinBase();
    if (garde && garde === state.selected && cadreArbre()) tenir(garde, true);
  };

  // --- filtres : les cartes glissent vers leur nouvelle place (FLIP) ---
  const cartes = () => tous('.eventgrid > :not(.empty), #coachlist > :not(.empty)');
  const cleCarte = c => c.dataset.event ? 'e' + c.dataset.event : c.dataset.coach ? 'c' + c.dataset.coach : c.querySelector('h3')?.textContent;
  const releve = () => new Map(cartes().map(c => [cleCarte(c), c.getBoundingClientRect()]));
  function glisse(avant) {
    const apres = cartes();
    if (calme.matches || [...avant.keys()].join() === apres.map(cleCarte).join()) return; // même liste : rien ne bouge
    apres.forEach(c => {
      const a = avant.get(cleCarte(c)), r = c.getBoundingClientRect();
      if (a) anime(c, { translate: `${a.left - r.left}px ${a.top - r.top}px`, offset: 0 }, { duration: 380 });
      else anime(c, { opacity: 0, scale: .9, offset: 0 }, { duration: 300 });
    });
  }

  const clavier = () => tous('.event').forEach(e => { e.tabIndex = 0; e.setAttribute('role', 'button'); });
  main.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.event:not([data-event])')) { e.preventDefault(); e.target.click(); }
  });

  // --- indicateur de menu ---
  const navs = ['#topnav', '#mobilebar'].map(s => {
    const nav = document.querySelector(s), ind = document.createElement('i');
    ind.className = 'mo-ind';
    ind.setAttribute('aria-hidden', 'true');
    nav.append(ind);
    return { nav, ind, haut: s === '#mobilebar' };
  });
  const place = () => navs.forEach(({ nav, ind, haut }) => {
    const b = nav.querySelector('button.active');
    if (!b || !b.offsetWidth) return void (ind.style.opacity = 0);
    ind.style.opacity = 1;
    // barre du haut trop étroite : l'onglet actif est ramené à l'écran, sans bouger la page
    if (!haut && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2;
    ind.style.translate = `${b.offsetLeft}px ${haut ? 0 : b.offsetTop + b.offsetHeight - 2}px`;
    ind.style.scale = `${b.offsetWidth / 100} 1`;
  });
  const ro = new ResizeObserver(place);
  navs.forEach(n => ro.observe(n.nav));
  document.fonts.ready.then(place);
  document.documentElement.classList.add('mo-nav');

  // --- transition de page : l'ancienne page sort en fantôme pendant que la nouvelle est déjà là (aucune attente) ---
  function fantome(sens) {
    document.querySelectorAll('.mo-ghost').forEach(g => g.remove());
    if (calme.matches) return;
    const r = main.getBoundingClientRect(), g = main.cloneNode(true);
    tous('iframe', g).forEach(f => f.remove());
    tous('[id]', g).forEach(e => e.removeAttribute('id'));
    g.removeAttribute('id');
    g.classList.add('mo-ghost');
    g.inert = true;
    g.setAttribute('aria-hidden', 'true');
    Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
    document.body.append(g);
    g.animate({ opacity: [1, 0], translate: ['0 0', `${-sens * 56}px 0`] }, { duration: 140, easing: ELAN, fill: 'forwards' });
    setTimeout(() => g.remove(), 140);
  }

  let page = state.page, onglet = state.discoveryTab;
  const ordre = tous('button[data-page]', document.getElementById('topnav')).map(b => b.dataset.page);
  const entre = (delai, sens = 0) => { graphes(); cascade(blocs(main), delai, sens * 48); arbre(); suit(); remplit(); };
  const renderBase = window.render;
  window.render = () => {
    const change = state.page !== page, autreOnglet = state.discoveryTab !== onglet;
    const sens = enRetour ? -1 : Math.sign(ordre.indexOf(state.page) - ordre.indexOf(page)) || 1; // retour : la page revient de la gauche
    const avant = !change && !autreOnglet && releve();
    if (change) fantome(sens);
    vue.disconnect();
    devoile.disconnect();
    renderBase();
    page = state.page;
    onglet = state.discoveryTab;
    clavier();
    place();
    if (change) { entre(70, sens); icone(); }
    else {
      graphes();
      if (avant) glisse(avant);
      else if (page === 'events') {
        const b = blocs(main);
        cascade(b.slice(b.indexOf(main.querySelector('.discovery-switch')) + 1));
      }
      chemin(state.selected);
      suit();
    }
    biblio();
  };

  // scrollTo « smooth » de go() ignore la préférence de mouvement réduit
  const goBase = window.go;
  window.go = p => { goBase(p); if (calme.matches) scrollTo({ top: 0, behavior: 'instant' }); };

  for (const nom of ['renderEventsList', 'renderCoachList']) {
    const base = window[nom];
    window[nom] = (...a) => { const avant = releve(); base(...a); clavier(); glisse(avant); suit(); };
  }

  const proBase = window.proTab;
  window.proTab = (t, b) => {
    proBase(t, b);
    graphes();
    const zone = document.getElementById('procontent');
    cascade(blocs(zone));
    suit();
    remplit(zone);
  };

  const selectBase = window.selectNode;
  window.selectNode = id => {
    const change = id !== state.selected; // la recherche rappelle selectNode à chaque frappe
    selectBase(id);
    if (!change) return;
    chemin(id);
    if (tenu) tenir(id); // recherche, flèches, « Mon parcours » : le chemin suit la figure choisie
    anime(main.querySelector(`.node[data-node="${id}"]`), [.94, 1.14, 1].map(s => ({ transform: `translate(-50%,-50%) scale(${s})` })), { duration: 380 });
    [...document.getElementById('nodedetail').children].forEach((el, i) => anime(el, { opacity: 0, translate: '10px 0', offset: 0 }, { delay: i * 25, duration: 250 }));
  };

  // --- modale : sortie animée ; la fiche d'événement part de sa carte et y retourne ---
  const fond = document.getElementById('modalback'), modale = document.getElementById('modal');
  let tFerme, origine = null;
  const carteEvent = id => main.querySelector(`[data-event="${id}"]`) || main.querySelector(`.event[onclick*="eventDetail(${id})"]`);
  const visible = el => { const r = el?.getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < innerHeight ? r : null; };
  const vers = r => {
    const m = modale.getBoundingClientRect();
    return { translate: `${r.left + r.width / 2 - m.left - m.width / 2}px ${r.top + r.height / 2 - m.top - m.height / 2}px`, scale: `${r.width / m.width} ${r.height / m.height}`, opacity: .3 };
  };
  const repos = () => { clearTimeout(tFerme); fond.classList.remove('mo-closing'); modale.getAnimations().forEach(a => a.cancel()); };
  const openBase = window.openModal, closeBase = window.closeModal;
  window.openModal = (...a) => { repos(); origine = null; fond.classList.remove('mo-depuis'); openBase(...a); };
  const eventBase = window.eventDetail;
  window.eventDetail = id => {
    const r = visible(carteEvent(id));
    eventBase(id);
    origine = id;
    if (!r || calme.matches) return;
    fond.classList.add('mo-depuis');
    modale.animate([vers(r), { translate: '0 0', scale: '1 1', opacity: 1 }], { duration: 360, easing: NET });
  };
  window.closeModal = (...a) => {
    const ouverte = fond.classList.contains('show');
    const r = ouverte && origine !== null && !calme.matches ? visible(carteEvent(origine)) : null;
    const cible = r && vers(r);
    closeBase(...a);
    if (!ouverte || calme.matches) return;
    fond.classList.add('mo-closing');
    fond.classList.toggle('mo-depuis', !!cible);
    if (cible) modale.animate([{ translate: '0 0', scale: '1 1', opacity: 1 }, cible], { duration: 220, easing: NET, fill: 'forwards' });
    origine = null;
    tFerme = setTimeout(repos, cible ? 220 : 180);
  };

  // --- notifications : la dernière reste dans #toast, les précédentes s'empilent au-dessus, chacune avec sa barre de temps ---
  const toastBase = window.toast, t = document.getElementById('toast');
  t.setAttribute('role', 'status');
  const pile = creer('div', 'mo-pile', document.body);
  pile.removeAttribute('aria-hidden');
  const barre = h => h.querySelector('.mo-temps')?.getAnimations()[0];
  const veille = h => {
    const pause = () => barre(h)?.pause(), reprend = () => { if (!h.matches(':hover, :focus-within')) barre(h)?.play(); };
    h.addEventListener('pointerenter', pause);
    h.addEventListener('focusin', pause);
    h.addEventListener('pointerleave', reprend);
    h.addEventListener('focusout', () => setTimeout(reprend));
  };
  veille(t);
  const cache = () => { t.style.display = 'none'; t.textContent = ''; t.getAnimations().forEach(a => a.cancel()); };
  // un bouton de notification utilisé la fait disparaître
  document.addEventListener('click', e => {
    const h = e.target.closest?.('.toast button')?.closest('.toast');
    if (!h) return;
    const montre = t.style.display;
    h.dataset.use = '1';
    setTimeout(() => {
      // le bouton d'une ancienne notification ne doit pas fermer la plus récente
      if (h !== t) { h.remove(); if (t.textContent) t.style.display = montre; }
      else if (h.dataset.use) { delete h.dataset.use; cache(); }
    });
  }, true);
  window.toast = (...args) => {
    t.getAnimations().forEach(a => a.cancel());
    if (t.style.display === 'block' && t.childNodes.length && !t.dataset.use) {
      const vieux = creer('div', 'toast mo-vieux');
      vieux.removeAttribute('aria-hidden');
      vieux.append(...t.childNodes);
      veille(vieux);
      pile.append(vieux);
      while (pile.children.length > 2) pile.firstChild.remove();
      anime(vieux, { translate: '0 24px', offset: 0 }, { duration: 260 });
    }
    delete t.dataset.use;
    toastBase(...args);
    clearTimeout(window.tt);
    const duree = args[1]?.faire || t.querySelector('button') ? 7000 : 3000;
    const i = creer('i', 'mo-temps', t);
    i.animate({ scale: ['1 1', '0 1'] }, { duration: duree, fill: 'forwards' }).onfinish = () => {
      const h = i.parentNode;
      if (h !== t) return h?.remove();
      const a = anime(t, { opacity: 0, translate: '0 10px' }, { duration: 200, easing: ELAN, fill: 'forwards' });
      a ? a.onfinish = cache : cache();
    };
    anime(t, { opacity: 0, translate: '0 18px', offset: 0 }, { easing: LAND, duration: 300 });
    pile.style.setProperty('--mo-haut', t.offsetHeight + 'px');
  };

  // --- icônes du menu téléphone ---
  const gestes = {
    home: [{ translate: '0 0', scale: 1 }, { translate: '0 -9px', scale: 1.25 }, { translate: '0 -2px', scale: 1 }],
    tree: [{ rotate: '0deg' }, { rotate: '180deg', scale: 1.3 }, { rotate: '360deg' }],
    events: [{ scale: '1 1' }, { scale: '-1 1.2' }, { scale: '1 1' }],
    progress: [{ translate: '0 -2px' }, { translate: '7px -10px', scale: 1.2 }, { translate: '0 -2px' }],
    pro: [{ rotate: '0deg', scale: 1 }, { rotate: '-20deg', scale: 1.35 }, { rotate: '15deg' }, { rotate: '0deg', scale: 1 }]
  };
  function icone() {
    const el = document.querySelector(`#mobilebar button[data-page="${state.page}"] span`);
    if (el) anime(el, gestes[state.page], { duration: 460 });
  }

  // --- chargement de la bibliothèque : voile animé jusqu'au chargement de l'iframe (4 s au pire) ---
  function biblio() {
    const f = document.getElementById('legacyLandit');
    if (!f || calme.matches || f.parentNode.querySelector('.mo-charge')) return;
    const voile = creer('div', 'mo-charge', f.parentNode);
    voile.innerHTML = '<b><i></i><i></i><i></i></b><span>Chargement de la bibliothèque</span>';
    voile.style.top = f.offsetTop + 'px';
    const fini = () => {
      const a = anime(voile, { opacity: 0 }, { duration: 240, fill: 'forwards' });
      a ? a.onfinish = () => voile.remove() : voile.remove();
    };
    f.addEventListener('load', fini, { once: true });
    setTimeout(fini, 4000);
  }

  // --- onde au clic ---
  function onde(b, x, y) {
    if (calme.matches) return;
    const r = b.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.classList.add('mo-hote');
    const o = creer('span', 'mo-onde', b);
    Object.assign(o.style, { width: d + 'px', height: d + 'px', left: (x ?? r.left + r.width / 2) - r.left - d / 2 + 'px', top: (y ?? r.top + r.height / 2) - r.top - d / 2 + 'px' });
    o.animate({ scale: [0, 1], opacity: [.35, 0] }, { duration: 450, easing: NET }).onfinish = () => o.remove();
  }
  const BOUTONS = '.btn,.rolebtn,.tabs button,.discovery-switch button,.topnav button,.themepanel button';
  let dernier = [innerWidth / 2, innerHeight / 3];
  document.addEventListener('pointerdown', e => {
    dernier = [e.clientX, e.clientY];
    const b = e.target.closest(BOUTONS);
    if (b) onde(b, e.clientX, e.clientY);
  }, true);
  document.addEventListener('click', e => {
    const b = !e.detail && e.target.closest(BOUTONS); // activation au clavier
    if (!b) return;
    const r = b.getBoundingClientRect();
    dernier = [r.left + r.width / 2, r.top + r.height / 2];
    onde(b);
  }, true);

  // --- objectif défini : petite célébration (24 éclats) ---
  let fete = 0;
  function celebre(id) {
    if (calme.matches || performance.now() - fete < 700) return;
    fete = performance.now();
    document.querySelectorAll('.mo-eclat').forEach(e => e.remove());
    const n = id && visible(main.querySelector(`.node[data-node="${id}"]`));
    const [x, y] = n ? [n.left + n.width / 2, n.top + n.height / 2] : dernier;
    const couleurs = ['--purple', '--logo-vif', '--green', '--amber'];
    for (let i = 0; i < 25; i++) {
      const e = creer('i', i ? 'mo-eclat' : 'mo-eclat mo-halo', document.body);
      e.style.left = x + 'px';
      e.style.top = y + 'px';
      e.style.setProperty('--c', `var(${couleurs[i % 4]})`);
      const a = i / 24 * Math.PI * 2, d = 55 + (i % 3) * 28;
      e.animate(i ? [{ translate: '0 0', scale: 1, rotate: '0deg', opacity: 1 }, { opacity: 1, offset: .7 }, { translate: `${Math.cos(a) * d}px ${Math.sin(a) * d + 24}px`, scale: .2, rotate: '220deg', opacity: 0 }]
        : [{ scale: .2, opacity: 1 }, { scale: 1.6, opacity: 0 }], { duration: 500, easing: NET, fill: 'forwards' }).onfinish = () => e.remove();
    }
  }
  document.addEventListener('landit:objectif', e => requestAnimationFrame(() => celebre(e.detail?.id)));
  const toastAnime = window.toast;
  window.toast = (...a) => { toastAnime(...a); if (/^(nouvel )?objectif (enregistré|ajouté|défini|:)/i.test(a[0])) celebre(state.page === 'tree' ? state.selected : null); };

  // --- relief, lumière sur les cartes et profondeur du fond (souris seulement, une fois par image) ---
  const profond = creer('div', 'mo-fond', document.body);
  let carte = null, rect = null, point = null;
  const relache = () => {
    if (!carte) return;
    carte.style.transform = '';
    carte.querySelector(':scope > .mo-lumiere')?.remove();
    carte.classList.remove('mo-lit');
    carte = null;
  };
  function relief() {
    const e = point;
    point = null;
    profond.style.translate = `${(.5 - e.clientX / innerWidth) * 24}px ${(.5 - e.clientY / innerHeight) * 18}px`;
    let c = e.target.closest?.('#main .card, #main .rolecard');
    if (c?.querySelector('input, select, textarea, iframe')) c = null;
    if (c !== carte) {
      relache();
      if (!c) return;
      carte = c;
      rect = null;
      c.classList.add('mo-lit');
      const l = creer('i', 'mo-lumiere');
      c.prepend(l);
    }
    if (!c) return;
    rect ??= c.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width, y = (e.clientY - rect.top) / rect.height;
    c.style.setProperty('--mx', x * 100 + '%');
    c.style.setProperty('--my', y * 100 + '%');
    const max = rect.width > 700 || rect.height > 600 ? 1 : 3.5; // une grande carte bouge moins
    c.style.transform = `perspective(900px) rotateX(${(.5 - y) * max}deg) rotateY(${(x - .5) * max}deg) translateY(-3px)`;
  }
  document.addEventListener('pointermove', e => {
    if (!souris.matches || calme.matches || e.pointerType === 'touch') return;
    if (!point) requestAnimationFrame(relief);
    point = e;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', relache);
  addEventListener('scroll', () => rect = null, { passive: true });

  // --- thème : onde lumineuse depuis le bouton. Pas de startViewTransition : il fige la page et perd les clics ---
  const themeBase = window.setTheme;
  let finTheme, vague;
  if (themeBase) window.setTheme = id => {
    if (calme.matches) return themeBase(id);
    const racine = document.documentElement;
    racine.classList.add('theming');
    clearTimeout(finTheme);
    finTheme = setTimeout(() => racine.classList.toggle('theming', false), 420);
    const natif = document.startViewTransition;
    document.startViewTransition = undefined; // themes.js applique alors le thème directement
    try { themeBase(id); } finally { document.startViewTransition = natif; }
    const r = document.querySelector('.themebtn')?.getBoundingClientRect();
    const x = r ? r.left + r.width / 2 : innerWidth, y = r ? r.top + r.height / 2 : 0;
    const rayon = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    vague ??= creer('div', 'mo-onde-theme', document.body);
    Object.assign(vague.style, { left: x - rayon + 'px', top: y - rayon + 'px', width: 2 * rayon + 'px', height: 2 * rayon + 'px' });
    vague.getAnimations().forEach(a => a.cancel());
    vague.animate([{ scale: 0, opacity: 1 }, { opacity: .8, offset: .55 }, { scale: 1.15, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.3,.1,.3,1)' });
  };

  // --- ouverture : le logo se dessine, une fois par lancement, 900 ms, passable ---
  function ouverture() {
    try {
      if (calme.matches || document.hidden || sessionStorage.getItem('landit-ouverture')) return false;
      sessionStorage.setItem('landit-ouverture', '1');
      const voile = creer('div', '', document.body);
      voile.id = 'mo-intro';
      voile.innerHTML = [...document.querySelectorAll('.official-brand svg')].map(s => s.outerHTML).join('');
      voile.querySelectorAll('defs').forEach(d => d.remove()); // les dégradés de l'en-tête servent aux deux
      voile.querySelectorAll('svg:first-child path').forEach(p => p.setAttribute('pathLength', 1));
      const passe = () => {
        voile.remove();
        removeEventListener('keydown', passe, true);
        main.getAnimations({ subtree: true }).forEach(a => { if (a.effect.getTiming().iterations !== Infinity) a.finish(); });
      };
      voile.addEventListener('pointerdown', passe);
      addEventListener('keydown', passe, true);
      setTimeout(() => { voile.remove(); removeEventListener('keydown', passe, true); }, 900);
      return true;
    } catch { document.getElementById('mo-intro')?.remove(); return false; }
  }

  document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('mo-pause', document.hidden));

  clavier();
  const intro = ouverture();
  place();
  entre(intro ? 640 : 0);
})();
