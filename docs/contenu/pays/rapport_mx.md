# Questions nouvelles d'histoire et de géographie du Mexique (PocketSage)

Questions en espagnol du Mexique, programme SEP. Fichier : `mx_nouvelles.json` (liste JSON de 520 questions, même format que la clé `_nouvelles` de `data/savoirs/es.json`). Rien n'a été poussé ni modifié dans le dépôt.

## Convention des ids
Comme dans le dépôt pour l'Espagne : classes sans accent dans l'id (6E, 5E, 4E, 3E) et LY pour le lycée, ex. `HI-MX-6E-001`, `GE-MX-LY-025`. Le champ `classe` garde les accents (« 6ème », « Lycée »).

## Questions par classe
| Classe | Équivalent SEP | Historia | Geografía | Choix |
|---|---|---|---|---|
| GS | 3º preescolar | 15 | 15 | 3 |
| CP | 1º primaria | 20 | 20 | 3 |
| CE1 | 2º primaria | 25 | 25 | 3 |
| CE2 | 3º primaria | 25 | 25 | 4 |
| CM1 | 4º primaria | 25 | 25 | 4 |
| CM2 | 5º primaria | 25 | 25 | 4 |
| 6ème | 6º primaria | 25 | 25 | 4 |
| 5ème | 1º secundaria | 25 | 25 | 4 |
| 4ème | 2º secundaria | 25 | 25 | 4 |
| 3ème | 3º secundaria | 25 | 25 | 4 |
| Lycée | preparatoria | 25 | 25 | 4 |
| **Total** | | **260** | **260** | **520** |

Difficulté : 141 en 1, 294 en 2, 85 en 3. periode = 1 partout.

## Relecture
- **Relecteur indépendant par classe (11 relecteurs)** : 129 questions changées sur 520 (61 corrigées, 68 remplacées), aucune supprimée.
  - Par type : doublon entre classes 68, indice 30, forme (bonne réponse repérable) 14, fait 6, langue 4, réponse 3, niveau 2, sujet 2.
  - Par classe (corrigées / remplacées) : GS 5/0, CP 5/0, CE1 6/0, CE2 5/13, CM1 11/5, CM2 7/3, 6ème 5/7, 5ème 4/17, 4ème 7/6, 3ème 6/13, Lycée 2/2.
  - Règle des doublons : la question de la classe la plus haute est remplacée.
- **Re-vérification des 129 questions changées (2 nouveaux relecteurs)** : 16 retouches de plus (doublon 6, indice 4, fait 2, forme 2, langue 1, niveau 1), dont 4 sujets de remplacement choisis en double par des relecteurs travaillant en parallèle (Índice de Desarrollo Humano trois fois, capitale du Jalisco deux fois, Tula, climat méditerranéen). J'ai ensuite relu moi-même ces 16 dernières questions et réécrit un indice (HI-MX-CM1-006, le zéro maya).

## Exemples de vraies erreurs corrigées
- GE-MX-LY-021 : frontière Mexique–États-Unis « unos 3,000 km » corrigée en « unos 3,150 km » (SRE : 3,152 km).
- HI-MX-CM1-021 : le mauvais choix « Nueva Galicia » était défendable (royaume situé dans l'actuel Mexique).
- HI-MX-3E-011 : l'explication disait que le traité de La Mesilla avait fixé « casi toda la frontera » (faux, le río Bravo date de 1848).
- GE-MX-5E-011 : Usumacinta « río más caudaloso » imprécis, reformulé en système Grijalva-Usumacinta.

## Sujets écartés ou adoucis
- Rien après 1940 côté histoire politique ; aucun narcotrafic, élection, parti ou président récent.
- Révolution mexicaine (1910-1917), Constitution de 1917 et expropriation pétrolière de 1938 traitées de façon factuelle, sans violence.
- Retirées : T-MEC (accord en révision en 2026), Junípero Serra (personnage discuté).
- Golfe du Mexique : aucune question ne porte sur son nom (polémique de 2025), il n'apparaît qu'en mauvais choix ou en repère.

## Contrôle final par script
rep ∈ choix partout, 3 choix jusqu'au CE1 et 4 ensuite, choix tous différents, 520 ids uniques, tous les champs présents dans l'ordre du modèle, diff 1-3, periode 1, cat et type cohérents, aucun énoncé en double.

## Crédit
Estimation : environ 35 à 45 USD (4 rédacteurs, 11 relecteurs, 2 re-vérificateurs). Je ne vois pas le compteur exact ; Settings > Usage le donne.

## À noter
Certains faits ont été vérifiés en ligne (SRE, INEGI, Banxico, ONU), d'autres reposent sur des connaissances établies, formulés prudemment pour les chiffres qui changent (« más de », « uno de los mayores »).
