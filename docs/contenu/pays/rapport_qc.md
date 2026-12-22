# Questions d'histoire-géo du Québec — rapport

Fichier : qc_nouvelles.json (une liste JSON, toutes classes). Contrôles par script : JSON valide, ids uniques, rep dans les choix, 3 choix jusqu'au CE1 et 4 ensuite, position de la bonne réponse mélangée (choix chiffrés laissés dans l'ordre).
Ids : HI-QC-<classe>-NNN et GE-QC-<classe>-NNN, code de classe sans accent comme pour les autres pays (GS, CP, CE1, CE2, CM1, CM2, 6E, 5E, 4E, 3E, LY).

## Choix faits (à changer si tu préfères)
- Programme : Programme de formation de l'école québécoise (PFEQ) et Progression des apprentissages en univers social (primaire), géographie et histoire au secondaire (Histoire du Québec et du Canada en secondaire 3-4).
- Correspondance des classes : GS = maternelle 5 ans, CP = 1re année, CE1 = 2e, CE2 = 3e, CM1 = 4e, CM2 = 5e, 6ème = 6e année, 5ème = secondaire 1, 4ème = secondaire 2, 3ème = secondaire 3, Lycée = secondaire 4-5.
- Volume : environ 20 + 20 par classe comme la Belgique et la Suisse, moins en GS et CP.
- Exclus : référendums, souveraineté, crise d'Octobre, conscription, lois et tensions linguistiques, crise d'Oka, pensionnats autochtones. Premières Nations et Inuit nommés avec les termes actuels.

## Nombre de questions (histoire / géographie)

| Classe | Québec |
|---|---|
| GS | 6 / 8 |
| CP | 12 / 14 |
| CE1 | 20 / 20 |
| CE2 | 20 / 20 |
| CM1 | 23 / 20 |
| CM2 | 21 / 20 |
| 6ème | 21 / 21 |
| 5ème | 21 / 22 |
| 4ème | 21 / 20 |
| 3ème | 22 / 22 |
| Lycée | 20 / 20 |
| **Total** | **414** |

## Corrections des relecteurs

Un relecteur indépendant par classe (11 relecteurs), puis une seconde relecture de toutes les questions corrigées.

- Première relecture : 109 questions corrigées (indice 51, question remplacée 21, réponse repérable à sa forme 14, fait 13, langue 5, doublon 3, deux bonnes réponses 2). Les doublons entre classes ont été remplacés par des questions nouvelles.
- Seconde relecture : 5 retouches (4 indices trop directs, 1 indice reformulé plus neutre).

Exemples de faits rectifiés : la Nouvelle-Écosse avait aussi une île et une partie du continent (deux bonnes réponses), la fusion de Saguenay en 2002 réunit plus de trois anciennes villes, environ 3,6 millions de plans d'eau au Québec, « sagamité » est un mot algonquien, Port-Royal n'a pas été un établissement durable, Baie-James datée « dans les années 1970 », lieu d'arrivée de Cabot en 1497 discuté, marée qui s'éteint au lac Saint-Pierre.

## Crédit consommé

Environ 15 à 20 USD pour toute la tâche, sur le crédit promotionnel Claude Duet (estimation : la tâche Belgique-Suisse-Luxembourg-Monaco, 1 127 questions, a coûté environ 37 USD).

Rien n'a été poussé ni modifié dans le dépôt.

---

# Moulinette — questions d'histoire-géo du Québec (414)

Vérification indépendante faite par Claude (22/12/2026) sur `qc_nouvelles.json`, après les 11 relectures déjà faites côté Duet. Rien n'a été intégré ni poussé dans le dépôt.

## Résultat
- **414 questions relues une à une** (réponse, niveau, indice, explication). **Aucune erreur de fond.**
- **Contrôles par script** : JSON valide, 414 ids uniques, `rep` toujours dans les `choix`, pas de choix en double, 3 choix jusqu'au CE1 et 4 ensuite, bonne réponse répartie sur toutes les positions (103 / 113 / 115 / 83), aucune explication de plus de 35 mots, aucun énoncé en double.
- **Faits vérifiés sur le web** : Nord-du-Québec = 54 % de la superficie terrestre (« un peu plus de la moitié » juste) ; Oratoire Saint-Joseph (« plus haute église du Canada », source Encyclopédie canadienne) ; messe de Cartier à l'île aux Coudres le 7/09/1535 ; mont Mégantic bien dans les Appalaches estriennes.
- Environ 150 autres faits (dates, chiffres, noms) cohérents avec les programmes et les sources officielles.

## 6 retouches appliquées (`qc_nouvelles_verifie.json`)
| Id | Problème | Correction |
|---|---|---|
| GE-QC-GS-008 | Réponse « gants » alors que l'explication décrit une moufle (doigts ensemble) | Réponse « Des moufles chaudes pour les mains », explication ajustée |
| HI-QC-GS-004 | Indice « trois grosses boules de neige », nombre non vérifiable | « de grosses boules de neige empilées » |
| HI-QC-5E-006, GE-QC-6E-012 | « Micmacs » dans les choix | « Mi'gmaq » (terme actuel) |
| HI-QC-5E-003 | Explication « Micmacs (Mi'gmaq) » | « Mi'gmaq (Micmacs) » |
| GE-QC-CM1-002 | « toute la moitié nord » alors que le Bouclier couvre la majeure partie du Québec | « tout le nord du Québec » |
| HI-QC-LY-020 | « moins de dix ans après » (vrai à quelques jours près) | « une dizaine d'années après » |

## Remarques laissées telles quelles (choix de rédaction)
- GE-QC-CP-001 et GE-QC-4E-011 : la réponse « Québec » est déjà dans l'énoncé (« du Québec »). Acceptable, mais un enfant peut répondre par écho.
- HI-QC-CP-011 (pont de glace, difficulté 3 en CP) et quelques difficulté 3 en CE1 : un peu hauts pour l'âge, mais l'indice aide.
- Oratoire Saint-Joseph : « plus haute » est exact, « plus grande » l'est aussi (sources différentes).

## Reste à faire pour intégrer
`tools/integrer_questions.py`, puis `tools/verif_questions.py`, bump de version, commit et push (nécessite un accès en écriture au dépôt), puis les MP3 se génèrent par le workflow « Quiz — MP3 manquants ».
