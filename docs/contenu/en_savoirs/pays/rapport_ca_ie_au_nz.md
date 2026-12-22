# Questions nouvelles d'histoire-géo : Canada, Irlande, Australie, Nouvelle-Zélande

PocketSage Academy. Dépôt dididsapps/pocketsage lu en lecture seule (commit d722b06) ; rien n'a été poussé.

## Contenu du zip
- `ca_nouvelles.json`, `ie_nouvelles.json`, `au_nouvelles.json`, `nz_nouvelles.json` : une liste JSON par pays, même structure que les entrées US/UK de la clé `_nouvelles` de `data/savoirs/en.json` (clés id, classe, cat, type, enonce, rep, choix, diff, hint, expl, periode).
- Ids : `HI-<PAYS>-<classe>-001` (History, 📜) et `GE-<PAYS>-<classe>-001` (Geography, 🌍), classes GS, CP, CE1, CE2, CM1, CM2, 6E, 5E, 4E, 3E, LY, comme pour les questions US.

## Nombre de questions (Histoire + Géo), identique pour les 4 pays
| GS | CP | CE1 | CE2 | CM1 | CM2 | 6ème | 5ème | 4ème | 3ème | Lycée | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 10+10 | 15+15 | 20+20 | 20+20 | 20+20 | 20+20 | 20+20 | 20+20 | 20+20 | 20+20 | 20+20 | **410** |

Total : **1 640 questions**. 3 choix jusqu'au CE1, 4 ensuite ; diff 1 à 3 ; periode 1.

## Choix faits par défaut
- Anglais de chaque pays (orthographe canadienne ; britannique pour l'Irlande, l'Australie et la Nouvelle-Zélande ; mots māori avec macrons), unités métriques.
- Programmes : Ontario (Canada), Primary SESE / Junior et Senior Cycle (Irlande), Australian Curriculum v9 HASS, Aotearoa NZ Histories / Social Sciences.
- Exclus : toutes les guerres et batailles des XXe-XXIe siècles (dont Gallipoli/ANZAC, Vimy), 1916, guerre civile, partition et Irlande du Nord politique, référendums, dirigeants récents ; pensionnats autochtones (Canada), Stolen Generations et frontier wars (Australie), guerres de Nouvelle-Zélande et débats actuels sur le Traité. Peuples autochtones traités avec leurs noms officiels actuels et les noms doubles officiels (Uluru, Aoraki / Mount Cook, etc.).
- Aucun doublon avec les questions UK/US existantes (liste vérifiée par chaque relecteur).

## Relectures
- **1re relecture** : un relecteur indépendant par pays et par classe (44 relecteurs). Questions corrigées ou remplacées : Australie 130, Nouvelle-Zélande 145, Canada 75, Irlande 103 (total 453). Surtout des indices qui donnaient la réponse (214) et des bonnes réponses repérables à leur forme (113) ; aussi faits (57), doublons (46), niveau (8), réponse défendable en double (5), sujets à éviter (5), langue (5).
- **2e relecture** des 453 questions corrigées, un relecteur par pays : 39 nouvelles retouches (AU 9, NZ 12, CA 11, IE 7), dont des doublons créés par des relecteurs travaillant en parallèle (toboggan trois fois au Canada, danse irlandaise deux fois, etc.).
- **Contrôles automatiques** : JSON valide, 410 ids uniques par pays, rep toujours dans choix, nombre de choix correct, aucun énoncé en double.

## Points à vérifier par toi
- **Canada** : trois batailles des XVIIIe-XIXe siècles gardées, sur un ton factuel (Plaines d'Abraham 1759, Laura Secord 1813, Tecumseh 1812) ; Grand Dérangement des Acadiens (HI-CA-5E-002) ; Viola Desmond ; John A. Macdonald premier PM (XIXe).
- **Irlande** : Famine (sans détail pénible), Land Acts, mot « boycott » (1880), rapport Whitaker 1958 ; malt pour la bière et le whiskey (GE-IE-CE2-020) ; quelques questions pointues en 3ème (Ellen Hutchins, Agnes Clerke, Kay McNulty).
- **Australie** : formulations prudentes gardées (« thought to be among… » pour Brewarrina, « often called » pour le film Kelly Gang de 1906, plaque de Hartog, Daintree).
- **Nouvelle-Zélande** : loi sur la langue māori de 1987 (HI-NZ-LY-016), à retirer si tu la juges trop récente ; Auckland « often described » comme plus grande ville polynésienne.
- Chiffres arrondis (populations, parts urbaines, exportations) : vérifiés en 2026, ils peuvent bouger.

## Crédit
Environ 100 USD estimés pour l'ensemble (4 rédacteurs, 44 relecteurs, 4 secondes relectures). Ce n'est qu'une estimation : le chiffre réel est dans Réglages > Utilisation. La rédaction a été interrompue le 16/12 par la limite de 5 h du forfait et reprise le 22/12 sur ton « Reprendre ».
