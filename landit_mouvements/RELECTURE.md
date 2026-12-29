# Relecture des 68 figures LandIt

LandIt est une appli de tricking. Cliquer un trick montre un bonhomme 3D qui le fait. Le trickeur référent a refusé la première version (courbes, axes, fluidité) et validé le nouveau moteur sur 4 figures. Les 68 figures ont maintenant une première version. But : que chacune ressemble VRAIMENT au trick et soit fluide.

Dossier : `landit_mouvements`. Lire `GUIDE.md` en entier, puis les fiches de tes figures dans `reference/figures.json` (sans le préfixe `k-`).

## Méthode, pour chaque figure de ton lot
1. Vidéo Loopkicks si elle existe (vidéos gardées sur le poste de travail, non fournies dans ce dépôt). Images avec ffmpeg. Attention : ralentis, et tourneurs à gauche (miroir).
2. Planche de face ET avec `--tourne 1.57`, comparée à la vidéo : pied d'appel, sens et nombre de tours, axe du corps, quelle jambe frappe et quand, hauteur, réception, bras, élan.
3. Fluidité : pas d'à-coup, pas de membre qui saute ou se retourne, pas de pose figée en l'air, pas de temps mort.
4. Corriger, recalculer, remesurer, regarder à nouveau. S'arrêter quand c'est bon : ne pas retoucher ce qui est déjà juste. Au plus 6 essais par figure ; ensuite garder la meilleure et le dire.

## Où écrire
- Seulement dans `retouches/lotN.mjs` (N = ton lot) : `export default { 'k-xxx': figure({…}) }`. Copier la définition depuis `figures/*.mjs` (et les petites fonctions locales dont elle dépend), puis la modifier. Cette version remplace l'originale. N'y mettre que les figures réellement changées.
- Imports depuis `../briques.mjs`, etc.
- Images de travail : dans un dossier temporaire hors du dépôt, `relecture/lotN/`.

## Interdits
- Ne pas modifier `figures/`, `solveur.mjs`, `corps.mjs`, `figure.mjs`, `briques.mjs`, `toutes.mjs` ni les autres lots : une dizaine d'agents travaillent en même temps. Un défaut du moteur se signale dans le rendu.
- Ne pas lancer `assembler.mjs` ni `essai.mjs`. Ne pas calculer les figures d'un autre lot.
- `node calculer.mjs <tes figures> --en 1` : le PC est partagé avec les autres agents et une capture vidéo sur la carte graphique. Pas de Chrome.
- Ne rien supprimer hors de ton dossier de travail. Rien copier de Tricking 0, rien télécharger de YouTube ou TikTok. Ne pas lancer d'autres agents.
- Garder `approx: true` tant qu'aucune source sûre (vidéo ou fiche fiable) ne confirme le mouvement. Ne pas inventer : dire « non vérifiable ».

## Rendu (30 lignes au plus)
Une ligne par figure : `id | déjà bon / corrigé / encore faux | comparé à une vidéo, à la fiche ou à rien | ce qui a changé ou reste faux | seuils tenus oui/non`. Puis défauts du moteur, et questions pour le trickeur référent s'il y en a.
