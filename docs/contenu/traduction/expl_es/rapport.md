# Explications espagnoles des Savoirs (LG, MA, SC) — rapport

Source : `data/savoirs/es.json` du dépôt dididsapps/pocketsage (commit 616e497), lecture seule, rien poussé. Clé `_nouvelles` ignorée.

## Chiffres
- Questions sans `expl` : **2 157** (MA 775, LG 709, SC 673).
- Explications livrées : **2 155**, en 6 fichiers `expl_es_lot01.json` … `expl_es_lot06.json` (399, 400, 400, 400, 399, 157), format `{"ID": "explicación…"}`.
- Questions sans explication (signalées) : **2** — LG-CE1-008 et SC-CM2-026.
- Vérifié : chaque id livré existe dans es.json et n'y avait pas d'`expl` ; aucun doublon ; aucune décimale avec un point.

## Méthode
- Rédaction à partir de la question ESPAGNOLE (prénoms, villes, mots, alphabet à 27 lettres), en s'inspirant de l'`expl` française d'index.html sans traduire mot à mot.
- 35 questions présentes en espagnol mais supprimées en français (doublons, donc sans `expl` FR) ont été rédigées de zéro, par exemple MA-GS-007 et LG-6-097. Si vous les supprimez aussi en espagnol, leurs explications sont simplement inutiles.
- Un relecteur indépendant par lot de 400 (justesse, niveau, espagnol), puis une seconde relecture des explications corrigées.

## Corrections du relecteur : 25 (seconde relecture : 23 validées, 2 retouchées)
- Lot 1 : 13 (11 analogies de 2.º commençant par « Igual, », ambigu en Espagne → « Del mismo modo, » ; LG-6-098 série « 12; 6; 3; 1,5 » ; LG-CE1-040 « el doble »).
- Lot 2 : 3 (LG-CM2-076 « ningún número entero » ; LG-GS-052 piège du lápiz ; LG-CM1-112 formulation).
- Lot 3 : 3 (MA-CE2-041 : pièce de 25 céntimos inexistante — erreur aussi dans l'expl FR ; MA-CE2-028 règle ; MA-CE1-106 calque).
- Lot 4 : 4 (MA-LY-092 convexa/cóncava, convention variable en Espagne → « curvada hacia arriba / abajo » ; MA-LY-040 ; MA-LY-010 ; MA-LY-027).
- Lot 5 : 1 (SC-CP-083 osezno).
- Lot 6 : 1 (SC-GS-094 alas).

## Questions signalées (détail dans questions_signalees.json)
Sans explication :
- **LG-CE1-008** (cygnes) : l'indice dit que des cygnes noirs existent, donc « falsa » se défend autant que « probable pero no segura ». Même défaut en FR. Explication prête pour après correction.
- **SC-CM2-026** (formule de l'eau) : le choix « OH₂ » décrit la même molécule que H₂O. Remplacer par « HO₂ » ou « H₃O ». Explication prête.

Explication fournie, mais question à revoir :
- **LG-CE1-001** (ballenas) : le raisonnement de l'énoncé est fautif (« todos los mamíferos amamantan » ne permet pas de conclure). Proposé : « Solo los mamíferos amamantan a sus crías ». Probablement aussi en FR.
- **LG-CM2-032** : « 3 vestidos y 4 pantalones » est bizarre → « 3 camisetas ».
- **SC-GS-128** : le choix « el boniato » (orange, allongé) peut faire hésiter → « la patata ».
- **SC-CM1-030** : parle encore de la France (juste telle quelle ; en Espagne la réponse serait l'éolien).
- **MA-LY-040** : l'indice cite la « fórmula de König-Huygens », nom français → « fórmula abreviada de la varianza ».

## Crédit consommé
Estimation : environ 35 à 45 USD de crédit promo Claude Duet (12 rédacteurs/relecteurs de ~200 000 tokens chacun environ, plus la seconde relecture). Aucune limite rencontrée.
