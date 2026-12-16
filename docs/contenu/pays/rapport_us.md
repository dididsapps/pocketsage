# Questions d'histoire et de géographie des États-Unis — rapport

**520 questions nouvelles** en anglais américain (260 History, 260 Geography), dans `us_nouvelles.json` (liste JSON, même format que `_nouvelles` de es.json). Rien n'a été poussé ni modifié dans le dépôt.

## Questions par classe

| Classe | History | Geography | Corrigées 1re relecture | Doublons entre classes remplacés | Corrigées 2e relecture | Retouches finales |
|---|---|---|---|---|---|---|
| GS (Kindergarten) | 15 | 15 | 5 | 0 | 0 | 0 |
| CP (1st grade) | 20 | 20 | 5 | 0 | 0 | 0 |
| CE1 (2nd) | 25 | 25 | 12 | 0 | 0 | 1 |
| CE2 (3rd) | 25 | 25 | 10 | 0 | 4 | 0 |
| CM1 (4th) | 25 | 25 | 26 | 4 | 6 | 4 |
| CM2 (5th) | 25 | 25 | 13 | 0 | 1 | 0 |
| 6ème (6th) | 25 | 25 | 9 | 4 | 1 | 0 |
| 5ème (7th) | 25 | 25 | 10 | 2 | 3 | 0 |
| 4ème (8th) | 25 | 25 | 17 | 1 | 2 | 0 |
| 3ème (9th) | 25 | 25 | 15 | 0 | 4 | 0 |
| Lycée (10th-12th) | 25 | 25 | 28 | 0 | 7 | 0 |

## Corrections

- **1re relecture** (un relecteur indépendant par classe) : 150 questions corrigées sur 520 : indice 109, réponse devinable à sa forme 17, fait 13, nom contesté (golfe, Denali) 6, doublon 2, neutralité 2, niveau 1.
- **Doublons entre classes** : 11 questions remplacées (même question posée dans deux classes : source du Mississippi, Corps of Discovery, Motor City, parc national le plus visité, Grandes Plaines, régions des États-Unis CE2/CM1).
- **2e relecture** (deux relecteurs, uniquement les 154 questions modifiées) : 28 questions retouchées encore, dont 4 remplacées (doublons ou réponse trop facile à deviner) ; surtout des indices.
- **Retouches finales** : 5 questions (énoncés qui donnaient l'année 1492 ou « Baseball », réponse d'une autre question ; un dernier doublon homard du Maine remplacé par Cape Cod).
- **Contrôle automatique final** : ids uniques (HI-US-/GE-US-<classe>-NNN, codes GS CP CE1 CE2 CM1 CM2 6E 5E 4E 3E LY), `rep` toujours dans `choix`, 3 choix jusqu'au CE1 et 4 ensuite, diff 1-3, periode 1, aucun indice ne contient la réponse, aucun énoncé en double.

## Choix à noter

- **cat** : 📜 pour History comme tu l'as demandé (en.json utilise 📅 pour l'histoire britannique).
- **Noms contestés** : « Gulf of Mexico » (rebaptisé « Gulf of America » par l'État fédéral en 2025) et « Denali » / « Mount McKinley » n'apparaissent nulle part ; les questions les contournent (« the gulf south of Louisiana », « North America's highest peak »).
- **Sujets politiques** : aucune élection, aucun président depuis 1990, rien sur les armes ni l'immigration. Les amendements sur le droit de vote (14e, 15e, 19e, Voting Rights Act 1965) sont traités comme faits historiques.
- Doublons évités avec en.json : capitale Washington, rivière du Grand Canyon, plus grand Grand Lac, chutes du Niagara, Mayflower, etc.
- Points laissés tels quels par les relecteurs, à ton jugement : penny à l'effigie de Lincoln (frappe arrêtée fin 2025, pièce toujours en circulation) en CP ; climat de Seattle « marine west coast » (3ème) ; tourisme première industrie de Hawaï (5ème).

## Crédit

Environ 35 à 45 USD de crédit promo Claude Duet (estimation : 5 rédacteurs, 11 relecteurs, 2 seconds relecteurs). Le montant exact est dans Settings > Usage.
