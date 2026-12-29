# Défauts connus, signalés par les auteurs des figures (à vérifier, pas à croire sur parole)
## Lot 1
- k-lotus : proche de la vidéo doubleleg ; nom à confirmer ; approx.
## Lot 5
- k-spyder : bien à plat, mais tourne environ 40° de trop à la réception.
- k-gainer : version flash, réception droite ; écart sur le côté peu marqué en milieu de vol.
## Lot 6
- k-dragonfly : jambes pas assez groupées, corps trop droit tête en bas (vidéo d'un tourneur à droite : miroir).
- k-mcdirty : buste pas assez penché après la réception, vrille décalée vers 60 % du vol.
- k-raiz : léger retard des jambes au départ. k-sideswipe : buste vers le fond après la réception. k-swipe-knife : buste trop redressé au hook final.
## Lot 7
- k-cork / cork : jamais comparés de près à la vidéo.
- triple : 3,07 vrilles ; corps trop tendu à la fin, la vidéo est groupée (tourneur à droite : miroir).
- k-cheat-plate, k-afrotwist : inventés, approx. k-coindrop : approx ; pivot sur une épaule fixe, se relève assis sans appui des hanches.
## Lot 8
- k-900-snapu, À REPRENDRE EN PREMIER : la jambe du kick reste sous l'horizontale (-14°) alors qu'elle monte haut en vidéo ; le buste penche du mauvais côté. Il faut un autre moment cinétique, pas plus d'angle de hanche.
- k-double-snapu : réception moins fléchie que la vidéo. k-snapu-hyper, k-snapuknife : fin déduite, approx.
- k-blaster : main GAUCHE au sol d'après la vidéo (la fiche dit droite).
## Lot 9
- base, k-base : seuil moment raté (4,55 % pour 3) ; piste : salto -7 au décollage (1,2 s), 14 au contact (1,7 s).
- round, bhs, back, k-palmkick : pas de comparaison fine à la vidéo. k-round : fin de garde figée.
## Lot 10
- k-machine : jambe gauche un peu trop haute ; réception DROITE probable d'après la vidéo (la fiche dit gauche).
- k-reversao : garder tol: { corps: .001 }. k-compasso : pieds qui se croisent vers 0,44 s. k-hook : fin de garde figée.
- k-sidekick : direction corrigée en dernier, planche non revue. k-balav : pied à 5-9 cm du sol.
- k-balar : jambe GAUCHE, talon en premier (la fiche dit droite, « déduit »).
## Outils et pièges
- `tours` accepte aussi `moment: [x, y, z]` : impose la solution de départ (non documenté).
- `plongee()` de renversees.mjs dépend des instants de l'élan `triche`.
- Outils de travail temporaires, non fournis dans ce dépôt : `node cmp.mjs out.png <id>` (vidéo + même vue + vue à 90°), `node fit.mjs <id>` ; ils lisent figures/renversees.mjs ou sortie/, PAS retouches/. Ne pas utiliser set.mjs.
- Autres outils temporaires, non fournis (appuis sur les mains) : ang.mjs, vue.mjs, croise.mjs (parties qui se traversent).

## Confirmé par le trickeur référent
- k-balar (26/12) : tourneur à gauche, jambe GAUCHE, talon en premier. La fiche (droite) est fausse.
- k-flik (26/12) : le Flik-Flak N'EST PAS le Gainer Triple. Kicks DROITE, GAUCHE, DROITE pour un tourneur à gauche, sur l'axe de VRILLE (corps debout), SANS salto.
- Gainer Triple : gainer sur l'axe de SALTO avec trois kicks, DROITE, GAUCHE, DROITE pour un tourneur à gauche. Pas de fiche dans l'arbre.
- k-coindrop (26/12) : il se RELÈVE à la fin (pas de toupie sur le dos).
- k-flik (26/12) : 90° de rotation SEULEMENT, les trois kicks répartis également dessus.
- k-flik (26/12, suite) : 110° MAXIMUM ; kicks plus à l'HORIZONTALE, au minimum en biais, d'en bas à droite à en bas à gauche.
- k-flik (26/12, suite) : buste LÉGÈREMENT penché au 2e kick.
- k-flik : VALIDÉ par le trickeur référent le 26/12 (réception pied gauche), ne plus y toucher.
- k-stabnife (26/12) : pas de kick droit avant le hook gauche.

## Mise à jour du 26/12
- k-900-swipe : refait en kick VERTICAL (lot11.mjs), la version tête en bas est retirée ; détails plus bas.
- k-900-snapu : buste couché à 57° au kick (18° avant) ; la jambe du kick était déjà haute, la note est périmée. Sans vidéo, approx.
- k-coindrop : toupie sur le dos supprimée, il se relève directement. Sans vidéo, approx.

## 900 Hyper et 900 Swipe (lot 11)
- Règle de l'utilisateur (26/12) : même mouvement ; seule différence, la jambe de frappe après la frappe. Hyper : elle se replie. Swipe : elle reste tendue jusqu'à la réception. Toute retouche se fait dans la fonction commune kick900.
- Kick vertical, calé sur la vidéo Loopkicks « Cheat 900 Hyper » : jambe droite, réception droite, vol 0,55 s. Aucune vidéo du 900 Swipe : reste approx.
- En vol, buste à 15-17° en moyenne, 29-30° au plus juste après le kick (vidéo : environ 40°, tenu plus droit exprès).
- Écarts dus à la seule physique de la jambe : cap 12° au plus, buste 7° au plus. Vrille : pointe après le kick (Hyper 4,4 tours/s, Swipe 4,0).
- La frappe demande la jambe à 70°, on obtient environ 50° (pied à 2 m). Sur la vidéo elle monte un peu plus haut.
- Autres kicks au buste très couché en vol, NON touchés, à juger (maximum) : 540 et Lazyboy 88-90°, 900 Snapu 86°, 720 Double 81°, 1080 76°, Jacknife et 1620 73°, Swing 900 70°, 720 68°, 1440 66°, 1260 53°, Tornado 51°.

## RÈGLE des kicks en round : hyper et swipe (utilisateur, 26/12, à suivre pour toute nouvelle figure)
- La règle ne vise que les kicks en round de la jambe DROITE en vrille à gauche (de la jambe GAUCHE en vrille à droite). Pas de version miroir dans les données : le lecteur s'en charge.
- En vrille à gauche, un kick de la jambe GAUCHE est HORS RÈGLE : ce n'est PAS une erreur (et de même la jambe droite en vrille à droite). Ne JAMAIS changer la jambe de frappe d'une figure pour cette raison.
- Hyper : réception sur la jambe de frappe, qui se replie après la frappe.
- Swipe : même mouvement que le Hyper, mais la jambe de frappe reste tendue jusqu'au sol.
- Le repli et la jambe tendue restent propres aux hypers et aux swipes : ne pas les imposer aux autres kicks.
- Le nom « hyper » ne suffit pas : TRANCHÉ par l'utilisateur, le 360 Hyper (Pop 360, jambe gauche) n'est PAS concerné. Le laisser tel quel.
- Modèle : kick900 dans retouches/lot11.mjs (900 Hyper et 900 Swipe).

Inventaire au 26/12 (mesuré dans sortie/) : toutes les figures qui vrillent tournent à gauche ; 900 Hyper, 900 Swipe, Snapu Hyper conformes. Aucune jambe de frappe à changer.
Tranché le 26/12/2026 : Snapuswipe, à laisser comme il est (inversé ; frappe droite, jambe repliée, réception gauche).
Hors règle : Sideswipe (inversé, déjà jambe droite tendue et réception droite), Swipe Knife (finit par un hook gauche).
