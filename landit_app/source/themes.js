(() => {
  const THEMES = [ // id, nom, pastille (fond, accent), couleur de barre
    ['violet', 'Violet', '#111019', '#a020f0', '#09080e'],
    ['ocean', 'Océan', '#0a131f', '#2fc4e8', '#050a12'],
    ['braise', 'Braise', '#1c0e0b', '#f0602c', '#0d0605'],
    ['foret', 'Forêt', '#0c1710', '#3f9a55', '#050b07'],
    ['or', 'Or', '#0b0a08', '#d4a93c', '#070605'],
    ['clair', 'Clair', '#fbf7ee', '#8b22d6', '#f2eee6']
  ];
  const CLE = 'landit-theme', racine = document.documentElement;
  const trouver = id => THEMES.find(t => t[0] === id) || THEMES[0];

  const boite = document.createElement('div');
  boite.className = 'themepick';
  boite.innerHTML = '<button type="button" class="themebtn" aria-label="Changer de thème" title="Thème" aria-expanded="false" aria-controls="themepanel"><i></i></button>' +
    '<div class="themepanel" id="themepanel" role="group" aria-label="Choix du thème" hidden>' +
    THEMES.map(([id, nom, fond, acc]) => `<button type="button" data-theme-id="${id}" aria-pressed="false"><i style="background:linear-gradient(90deg,${fond} 50%,${acc} 50%)"></i>${nom}</button>`).join('') +
    '</div>';
  document.querySelector('.righttop').prepend(boite);
  const bouton = boite.querySelector('.themebtn'), panneau = boite.querySelector('.themepanel');

  function appliquer(id) {
    const [theme, , , , barre] = trouver(id);
    racine.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = barre;
    panneau.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeId === theme));
    try { localStorage.setItem(CLE, theme); } catch {}
    document.dispatchEvent(new CustomEvent('landit:theme', { detail: { theme } }));
  }

  window.setTheme = id => {
    if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return appliquer(id);
    racine.classList.add('theming');
    document.startViewTransition(() => appliquer(id)).finished.finally(() => racine.classList.remove('theming'));
  };

  const ouvrir = oui => { panneau.hidden = !oui; bouton.setAttribute('aria-expanded', oui); };
  bouton.addEventListener('click', () => {
    ouvrir(panneau.hidden);
    if (!panneau.hidden) panneau.querySelector('[aria-pressed="true"]').focus();
  });
  panneau.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) window.setTheme(b.dataset.themeId);
  });
  document.addEventListener('pointerdown', e => { if (!boite.contains(e.target)) ouvrir(false); });
  boite.addEventListener('focusout', e => { if (e.relatedTarget && !boite.contains(e.relatedTarget)) ouvrir(false); });
  window.addEventListener('blur', () => ouvrir(false)); // clic dans l'iframe de la bibliothèque
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panneau.hidden) { ouvrir(false); bouton.focus(); }
  });

  let choix;
  try { choix = localStorage.getItem(CLE); } catch {}
  appliquer(choix);
})();
