// Visite guidée de LandIt_Demo.exe (page ouverte avec ?demo). Inactive dans l'appli normale.
(() => {
  if (location.search !== '?demo') return;
  const cible = () => noeud('k-540').status === 'ready' ? 'k-540' : conseil().id;
  const voir = s => setTimeout(() => $(s)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 450);
  // chaque étape fait l'action elle-même, et ne casse rien si le présentateur l'a déjà faite à la main
  const ETAPES = [
    ['Bienvenue', 'La toute première ouverture. Le pratiquant crée son profil, ou essaie sans.', () => {}],
    ['Je crée mon profil', 'Un pseudo et un rôle : pratiquant, coach, salle ou organisateur.', () => {
      if (!ouverture) return;
      ouverture.nom ||= 'Alex'; etapeOuverture(1);
    }],
    ['Je coche ce que je sais faire', 'L’arbre démarre à son vrai niveau, pas à zéro.', () => {
      if (!ouverture) return;
      if (!ouverture.figures.size) ['hook', 'round', 'sidekick', '360', 'skip-hook', 'palmkick', 'tornado'].forEach(f => ouverture.figures.add('k-' + f));
      const champ = $('#ouvnom'); if (champ && !champ.value.trim()) champ.value = 'Alex';
      ouverture.nom ||= 'Alex'; etapeOuverture(2);
    }],
    ['Mon accueil', 'Mon objectif, la séance du jour et mes missions.', () => {
      if (ouverture) { ouverture.nom ||= 'Alex'; finirOuverture(true); } else go('home');
    }],
    ['L’arbre de compétences', 'Chaque figure montre ses prérequis. Glisse pour te déplacer, molette pour zoomer.', () => {
      state.selected = cible(); vueAPlacer = true; go('tree');
    }],
    ['Je valide une figure', 'Une figure réussie rapporte 10 points et débloque les suivantes.', () => {
      const id = cible();
      if (state.page !== 'tree') { state.selected = id; vueAPlacer = true; go('tree'); }
      if (noeud(id).status === 'ready') validerFigure(id);
    }],
    ['Je m’entraîne', 'Il coche les figures travaillées et règle ses répétitions.', () => {
      go('session');
      if (!Object.keys(state.brouillon).length) figuresSession().slice(0, 3).forEach((id, i) => reps(id, 6 + i * 3));
    }],
    ['Je termine ma session', 'La session est enregistrée, les points tombent et la série démarre.', () => {
      if (state.page !== 'session') go('session');
      terminerSession();
    }],
    ['Joko, l’assistant', 'Il dit quoi travailler et ce qu’il manque pour l’objectif. Réponses préparées, pas une IA.', () => joko()],
    ['Coachs et événements', 'Trouver un coach, un stage ou une battle. Ce sont des exemples pour l’instant.', () => {
      state.discoveryTab = 'coaches'; go('events');
    }],
    ['Mon profil et mes couleurs', 'Son profil, ses chiffres, et six thèmes. Ici, le thème Océan.', () => { go('pro'); setTheme('ocean'); }],
    ['Sur téléphone', 'La même appli et les mêmes points, dans la poche.', () => {
      setTheme('violet'); go('home');
      if (!petitEcran.matches) window.chrome?.webview?.postMessage('telephone');
    }],
    ['À toi d’essayer', 'La visite est finie : touche ce que tu veux. Prochaine étape du projet : les comptes en ligne.', () => go('home')]
  ];

  const g = document.createElement('aside');
  g.id = 'guide';
  g.setAttribute('aria-label', 'Visite guidée');
  document.body.append(g);
  let n = 0, replie = false;

  function afficher() {
    const fin = n === ETAPES.length - 1, [titre, texte] = ETAPES[n];
    g.innerHTML = replie
      ? '<button type="button" data-g="replier">Visite guidée</button>'
      : `<div class="g-haut"><span>Démo · ${n + 1} / ${ETAPES.length}</span><button type="button" data-g="replier">Masquer</button></div>
<div aria-live="polite"><b>${titre}</b><p>${texte}</p></div>
<div class="g-bas"><button type="button" data-g="avant" ${n ? '' : 'disabled'}>Retour</button><button type="button" class="plein" data-g="${fin ? 'debut' : 'apres'}">${fin ? 'Recommencer' : 'Suivant'}</button></div>`;
    g.classList.toggle('replie', replie);
  }
  // les messages de l'étape précédente ne doivent pas s'empiler
  const sansMessages = () => { $('#toast').replaceChildren(); $('#toast').style.display = 'none'; $('.mo-pile')?.replaceChildren(); };
  function aller(vers) {
    sansMessages();
    if (!ouverture) closeModal();
    if (vers > n) ETAPES[vers][2]();
    else {
      // retour en arrière : on repart de zéro et on rejoue jusqu'à l'étape voulue
      if (vers === 0 && petitEcran.matches) window.chrome?.webview?.postMessage('pc');
      setTheme('violet'); razDonnees();
      for (let i = 1; i <= vers; i++) { if (!ouverture) closeModal(); ETAPES[i][2](); }
      sansMessages();
    }
    n = vers;
    afficher();
  }
  g.addEventListener('click', e => {
    const quoi = e.target.closest('button')?.dataset.g;
    if (!quoi) return;
    if (quoi === 'replier') { replie = !replie; afficher(); }
    else aller(quoi === 'apres' ? n + 1 : quoi === 'avant' ? n - 1 : 0);
    (g.querySelector('.plein') || g.querySelector('button')).focus();
  });
  // sur téléphone le guide est en haut : la page descend d'autant
  new ResizeObserver(() => document.documentElement.style.setProperty('--guide-h', g.offsetHeight + 'px')).observe(g);
  document.documentElement.classList.add('demo');
  afficher();
})();
