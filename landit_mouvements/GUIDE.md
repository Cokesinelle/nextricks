# Écrire une figure LandIt

On décrit l'appui, le vol et quelques poses ; le solveur trouve la rotation, la hauteur et le trajet qui respectent la physique.
Avant d'écrire : lire la figure dans `reference/figures.json` (temps de vol, tours, jambe de réception) et regarder la vidéo image par image.

## 1. Écrire
Un fichier par famille dans `figures/` : `verticales`, `renversees`, `mains`, `sol_et_bases`. Un agent = une famille = un fichier. L'identifiant est celui de l'appli.

```js
'k-540': figure({ nom: '540', elan: ['triche', { corps: [, -44, 20] }], vol: .53, tours: { vrille: .75, salto: .5 },
  air: [FRAPPES.round('d', .44, [255, 78]), [.44, { couche: 82 }], [.7, { couche: 86, jd: [40, 40, 8] }]],
  rec: ['d', { corps: [632, 60, 0], buste: 12, libre: [44, 24, 84], fin: 630, fente: -1 }] }),
```
- `elan` : `triche` (appel droit), `swing` (appel gauche), `pop` (deux pieds avec vrille), `saut` (deux pieds droit devant), `skip` (appel droit), `course` (fente gauche, pour les mains). Le 2e terme change la pose de décollage ; une case vide garde la valeur de l'élan.
- `vol` en secondes ; `tours` = salto (+ avant, - arrière) et vrille, en tours. Ils servent à choisir entre plusieurs solutions exactes, pas à forcer.
- `air` : briques (`FRAPPES.round/hook/croissant(jambe, p, [lacet, hauteur])`, `FRAPPES.double(p)`, `serrer(p)`, `ouvrir(p)`) et poses `[p, {…}]`, p = part du vol de 0 à 1. Deux poses au même p se complètent, la dernière gagne.
- `rec` : `'g'`, `'d'` ou `'deux'`, puis `corps` (lacet TOTAL, tours compris), `buste`, `jambe` (qui porte), `libre`, `fin` (où il regarde debout), `amorti`, `fente: -1` (la jambe libre se pose devant), `pose` et `apres` (retouches au contact et 0,19 s après).
- Figure qui passe par les mains : `suite: { duree, appuis, poses }` en secondes après l'élan (voir `round`), ou tout à la main avec `duree`, `appuis`, `vols`, `poses` (voir `bhs`, `k-palmkick`).

### Champs d'une pose (degrés)
| Champ | Valeurs |
|---|---|
| `corps` | [lacet + à gauche, salto + en avant, bascule + à droite]. Au sol seulement : en vol il est calculé |
| `buste`, `tete` | [avant, côté + à droite, torsion + à gauche] |
| `bg bd` (`b` = les deux) | [vers l'avant, écart, pli du coude, torsion]. 180 = bras en haut |
| `jg jd` (`j`) | [vers l'avant, écart, pli du genou, torsion] |
| `pg pd` (`p`) | pointe de pied, 40 = tendue |
| `precis` | 1.6 = pose à tenir de près, et la jambe a le droit de claquer |
| `couche` | en vol : inclinaison du buste, 0 debout, 90 à plat, 180 tête en bas |
| `vers: { d: [lacet, hauteur] }` | en vol : où pointe la jambe dans la salle. Lacet 0 = devant au départ, 90 = sa gauche |

Appuis : `pig pid` (pieds), `mag mad` (mains). Un pied posé n'a pas le droit de glisser.

## 2. Calculer, mesurer, regarder
```
node calculer.mjs k-540                     une figure, environ 10 s
node calculer.mjs --famille mains --en 2    une famille, 2 calculs à la fois
node assembler.mjs                          refait sortie/mouvements.js (une seule personne, à la fin)
node mesures.mjs k-540 --court              seuils tenus ? (code de sortie 1 sinon)
node planche.mjs image.png k-540 --n 16 --de 0.9 --a 1.8 --tourne 1.57
node essai.mjs                              page ancien / nouveau
```
`planche` lit le dernier calcul de chaque figure, pas besoin d’assembler. Toujours regarder de face ET avec `--tourne 1.57`, à côté de la vidéo.
Seuils : parabole 3 mm, moment 3 %, glisse 3 mm, sous le sol 2 mm, corps traversé 15 mm. Une figure peut tenir tous les seuils et être fausse : seule la planche le dit.

Le calcul affiche ce que la physique a permis : « jambe d : hauteur 52°, demandé 66° ». `prévu salto / vrille` doit ressembler à `tours`.

## 3. Pièges et remèdes
- **ATTENTION, aucun moment cinétique…** : l'arrivée est impossible depuis ce décollage. Vérifier d'abord le lacet total de `rec`, puis le salto et la bascule du décollage, puis `tours`.
- **Le corps tourne à l'envers ou fait un tour de trop** : `SOLUTIONS=1 node calculer.mjs id` liste les solutions ; ajuster `tours` ou ajouter `couche` à mi-vol.
- **Kick trop bas** : ne pas monter seulement l'angle de la hanche. Garder la jambe encore haute à la réception (`libre`), accorder `vers` avec la pose de la jambe, pencher le buste (`couche`) et la réception. Tornado : 39° -> 51° ainsi.
- **`couche` et `vers` sont des souhaits** : on obtient souvent 10 à 20° de moins. Lire la ligne affichée, pas la demande.
- **Vrille** : bras serrés = plus vite, bras ouverts = moins vite. Régler `serrer`/`ouvrir` avant de toucher aux tours.
- **« Plus de 170° entre deux poses au sol »** : ajouter une pose intermédiaire.
- Ne pas toucher à `solveur.mjs`, `corps.mjs`, ni aux briques existantes pendant que d'autres écrivent : une brique changée change toutes les figures qui l'utilisent. Retoucher par `elan: [nom, {…}]`, `pose`, `apres`.

## 4. Dessin
Le personnage est un stickman (`landit_app/source/bonhomme.js`) : droite en violet, gauche en noir, tronc gris passant par le point `dos`.
L'appli lit `lecteur_mouvement.js` et `sortie/mouvements.js` directement : après `assembler`, relancer `build.mjs` dans `landit_app`.

## 5. Piste filmée
`node calculer.mjs <dossier de capture>/540.json` écrit `sortie/540.json` (nom du fichier, donc pas celui de l'appli) ; `assembler` l'ignore, `mesures.mjs` sans identifiant la compte. Contrôle : `node test_piste.mjs`.
