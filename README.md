# Nextricks

Une appli de tricking en français : un arbre de 68 figures avec leurs prérequis, un personnage 3D animé pour chaque figure, une bibliothèque, des objectifs et ta progression. Plusieurs thèmes de couleur, version ordinateur et version téléphone.

C'est un prototype : les coachs, les événements, les messages et les factures affichés sont des données d'exemple.

En ligne : <https://nextricks.pages.dev>

L'appli s'appelait LandIt au début. Des noms en `landit` restent exprès (dossiers, icône, projet Windows, clés de sauvegarde) : ne les renomme pas, sinon le build casse ou les données déjà enregistrées ne sont plus retrouvées.

Il n'y a pas de serveur : tes données restent sur ton appareil. Les polices viennent de Google Fonts, donc sans internet l'appli utilise les polices de l'appareil.

## Construire la page

Il faut [Node.js](https://nodejs.org) (version 24 conseillée). Rien d'autre à installer.

```
cd landit_app
node build.mjs
```

Cela fabrique `landit_app/index.html`, une seule page qui contient toute l'appli. Ce fichier n'est pas dans le dépôt : on le refait à chaque fois.

## Construire l'exe Windows

Il faut le [SDK .NET 8](https://dotnet.microsoft.com/download/dotnet/8.0). La page doit être construite avant, car l'exe l'embarque.

```
cd landit_app
node build.mjs
dotnet publish LandIt.csproj -c Release -o dist
```

L'exe est `landit_app/dist/LandIt.exe` (la fenêtre s'appelle Nextricks). Pour l'utiliser, il faut le « .NET 8 Desktop Runtime » et « WebView2 Runtime » sur le PC.

Pour la visite guidée, renomme une copie de l'exe en `LandIt_Demo.exe` : elle garde ses données à part.

## Tester

**La page** : ouvre `landit_app/index.html` dans Chrome. Vérifie au moins l'accueil, l'arbre, une figure animée, la bibliothèque, un changement de thème et la vue téléphone. Ajoute `?demo` à la fin de l'adresse pour la visite guidée.

**L'exe** : lance `LandIt.exe` et refais les mêmes vérifications. Attention, il utilise les données déjà enregistrées sur ton PC.

**Les figures** :

```
cd landit_mouvements
node mesures.mjs --court
node test_piste.mjs
```

Le premier contrôle la physique des 68 figures et doit finir par « Toutes les exigences sont tenues ». Le second doit finir par « piste : ok ». Une figure peut réussir ces contrôles et être fausse : regarde-la aussi dans l'appli.

`planche.mjs`, `essai.mjs` et `mesures.mjs` sans `--court` ont besoin d'un dossier `landit_mouvements/reference/` qui n'est pas dans ce dépôt : ils ne marchent pas ici.

## Modifier une figure

Lis d'abord [le guide](landit_mouvements/GUIDE.md). Une retouche se fait dans `landit_mouvements/retouches/lotN.mjs`, puis (exemple avec le 540) :

```
cd landit_mouvements
node calculer.mjs k-540
node assembler.mjs
cd ../landit_app
node build.mjs
```

Envoie aussi les fichiers changés dans `landit_mouvements/sortie/`.

## Les dossiers

Garde `landit_app` et `landit_mouvements` côte à côte : la construction de l'appli lit le moteur à cet endroit.

| Dossier ou fichier | Contenu |
|---|---|
| `landit_app/source/` | L'appli : page, styles, bibliothèque, lecteur 3D, images. **C'est ici qu'on modifie.** |
| `landit_app/source/rangs/` | Les 7 emblèmes de rang et le script qui les intègre |
| `landit_app/build.mjs` | Assemble `source/` et le moteur en `index.html` |
| `landit_app/Program.cs`, `LandIt.csproj`, `landit.ico` | La fenêtre Windows qui affiche la page |
| `landit_app/site/` | Réglages du site en ligne (`_headers`) |
| `landit_app/en_ligne.mjs` | Fabrique une variante à publier sur claude.ai |
| `landit_app/POINTS.md` | La liste de 50 améliorations |
| `landit_mouvements/figures/`, `retouches/` | La description des figures ; une retouche remplace l'originale |
| `landit_mouvements/*.mjs`, `lecteur_mouvement.js` | Le moteur physique, ses outils et le lecteur |
| `landit_mouvements/sortie/` | Les figures déjà calculées, et `mouvements.js` utilisé par l'appli |
| `landit_mouvements/GUIDE.md`, `RELECTURE.md`, `DEFAUTS_CONNUS.md` | Comment écrire une figure, la relire, et ce qui reste faux |

Certaines notes parlent de vidéos, d'outils ou de dossiers de travail qui ne sont pas fournis dans ce dépôt.

## Proposer un changement

Les règles, valables pour tout le monde, sans exception :

- Jamais de modification directe sur la version principale (`main`) : toujours une branche, puis une PR.
- Une PR doit être approuvée par une autre personne que son auteur avant la fusion.
- Pas de push forcé sur `main`, et on ne supprime pas `main`.
- Aucune donnée privée dans les fichiers ni dans les commits : e-mail, mot de passe, chemin de PC, identifiant de compte.

GitHub applique les trois premières règles tout seul. La dernière dépend de chacun : le dépôt est public, tout ce qui est envoyé est visible.

Les étapes :

1. **Branche** : une copie de travail à part, pour essayer ton changement sans toucher à `main` (`git switch -c mon-changement`).
2. **Pull request (PR)** : sur GitHub, après avoir envoyé ta branche, tu demandes à l'ajouter à `main` en expliquant ce qui change et comment tu l'as testé.
3. **Relecture** : quelqu'un d'autre lit et essaie tes changements, puis dit oui ou demande des corrections.
4. **Fusion** : une fois la relecture bonne, la branche est ajoutée à `main`.

Fusionner ne met pas le site à jour : la publication se fait à part.
