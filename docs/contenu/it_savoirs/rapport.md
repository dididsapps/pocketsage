# PocketSage : version italienne — rapport final (22/12/2026)

Dépôt dididsapps/pocketsage lu en lecture seule (commit d722b06). Rien n'a été poussé ni modifié.

## 1. Savoirs traduits (it_lot01..09.json)
Source : la version actuelle de l'appli (index.html et js/questions-plus-data.js, corrections FR déjà appliquées) pour les ids de docs/contenu/traduction/savoirs_FR_01..09.json.
Format : {id: {enonce, choix, rep, hint, expl}}, comme es_lotNN.json. Toutes les questions ont leur explication.

| Lot | Questions | Adaptations | Erreurs FR signalées |
|---|---|---|---|
| 01 | 291 | 16 | 5 |
| 02 | 298 | 6 | 4 |
| 03 | 297 | 18 | 5 |
| 04 | 291 | 16 | 9 |
| 05 | 297 | 14 | 4 |
| 06 | 299 | 19 | 1 |
| 07 | 297 | 20 | 2 |
| 08 | 296 | 15 | 0 |
| 09 | 246 | 11 | 9 |
| **Total** | **2 612** | **135** | **39** |

- 36 ids de savoirs_FR ne sont plus dans l'appli (supprimés par la relecture FR) : non traduits, liste dans questions_supprimees_de_l_appli.json.
- Aucune question laissée sans traduction : les questions liées au français (lettres, anagrammes, cartes à 32, pile ou face…) sont adaptées (adaptations.json).
- Relecture indépendante des 9 lots : 82 corrections (64 de langue, 11 d'indice, 5 de forme, 2 de sens), puis seconde relecture des 81 questions corrigées : 7 retouches (bonne réponse repérable à l'accord ou à l'article). Aucune erreur de calcul ni de réponse trouvée.
- Contrôle automatique final : tous les ids présents, rep toujours dans choix, même nombre de choix qu'en FR.

## 2. Histoire-géo de l'Italie (it_nouvelles.json)
522 questions nouvelles, format de la clé "_nouvelles" de es.json, programme Indicazioni nazionali.
GS 16 HI + 16 GE ; CP 20 + 20 ; CE1 à Lycée 25 + 25 par classe. Ids HI-IT-<classe>-NNN / GE-IT-<classe>-NNN (6E, 5E, 4E, 3E, LY). 3 choix jusqu'au CE1, 4 ensuite ; diff 1-3 ; periode 1. Pas de guerres mondiales, fascisme ni politique récente.
- Relecteur indépendant par classe : environ 85 corrections (41 indices qui donnaient la réponse, 15 doublons entre classes remplacés, 12 faits, 10 de forme, 4 d'explication, 4 de langue, 1 réponse), puis seconde relecture des corrigées et des doublons : 8 retouches.
- Faits mis à jour : l'Italie a 62 sites UNESCO depuis juillet 2026 (la Chine 61) ; ce chiffre changera à la session de juillet 2027 (GE-IT-LY-010). Eau douce « circa il 2,5% » (GE-IT-3E-019). Rencontre de Teano écrite « presso Teano », le lieu exact étant discuté.
- Contrôle final : 522 ids uniques, rep toujours dans choix, choix sans doublon.

## 3. Points à décider
- Indices des suites de nombres qui donnent la règle (« ×2 ! », « −10 ogni volta ! ») : réécrits dans le lot 04 seulement, laissés tels quels ailleurs comme en français. À harmoniser si vous le souhaitez, en FR aussi.
- Erreurs de la source française : 39, dans erreurs_source_FR.json (surtout des indices qui donnent la réponse ; SC-CE2-054 a deux bonnes réponses, écrire « photovoltaïque » ; MA-5E-017 parle de cm² pour un périmètre ; SC-CP-078 dit « cocon » au lieu de « chrysalide »).
- Questions « Sup » (lot 09, niveau université) traduites comme en FR.

## 4. Ce qui existe en français et pas en italien (non fait)
- Fiches de révision (data/fiches/FR) : version ES faite pour MA, QM, SC (396 fiches, ~30 USD).
- Questions de langue italienne pour enfants italiens (équivalent de « Lengua » espagnol, ~30 par classe) : ~10-15 USD.
- data/ccm/FR : à examiner.
- Interface : data/i18n/it.json existe déjà.

## Fichiers
it_lot01..09.json, it_nouvelles.json, adaptations.json, erreurs_source_FR.json, questions_supprimees_de_l_appli.json, journal_relectures.json (toutes les corrections, par relecteur), rapport.md.

## Crédit
Environ 55 USD au total (estimation : ~35 USD le 16/12, ~20 USD pour les relectures du 22/12).
