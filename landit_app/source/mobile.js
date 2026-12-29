(() => {
  const CLE = 'landit-vue', petit = matchMedia('(max-width:620px)');

  // Bouton visible seulement dans Nextricks.exe, seul capable de redimensionner sa fenêtre.
  const hote = window.chrome?.webview;
  if (!hote) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'vuebtn';
  b.innerHTML = '<svg class="vers-tel" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg><svg class="vers-pc" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="13" rx="1.5"/><path d="M9 21h6M12 17v4"/></svg>';
  const nommer = () => { b.title = petit.matches ? 'Vue PC' : 'Vue téléphone'; b.setAttribute('aria-label', b.title); };
  petit.addEventListener('change', nommer);
  nommer();
  b.addEventListener('click', () => {
    const vue = petit.matches ? 'pc' : 'telephone';
    try { localStorage.setItem(CLE, vue); } catch {}
    hote.postMessage(vue);
  });
  document.querySelector('.righttop').prepend(b);
  try { if (localStorage.getItem(CLE) === 'telephone') hote.postMessage('telephone'); } catch {}
})();
