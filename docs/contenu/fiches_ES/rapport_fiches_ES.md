# Fiches de révision PocketSage adaptées pour l'Espagne : rapport

Date : 15 décembre 2026. Source : dépôt dididsapps/pocketsage, data/fiches/FR et modèle data/fiches/EN (lecture seule, rien poussé).

## Ce qui est livré
Un fichier par classe (GS.json … 3E.json), même nom et même structure que data/fiches/EN/ : JSON compact, mêmes codes de matière, mêmes id, même ordre, mêmes clés dans le même ordre, 3 questions de quiz par fiche. À déposer dans data/fiches/ES/ (il faudra aussi ajouter ES à la liste des langues de fiches dans js/fiches.js).

Matières : comme le modèle EN. De la GS à la 6e : MA et QM/SC. De la 5e à la 3e, le FR n'a pas de « SC » : j'ai pris PC, SVT et TE, comme la version anglaise.

| Classe | Équivalent en Espagne | Fiches | Détail |
|---|---|---|---|
| GS | Infantil 5 años | 23 | MA 11, QM 12 |
| CP | 1.º Primaria | 23 | MA 12, QM 11 |
| CE1 | 2.º Primaria | 30 | MA 15, QM 15 |
| CE2 | 3.º Primaria | 30 | MA 15, QM 15 |
| CM1 | 4.º Primaria | 40 | MA 23, SC 17 |
| CM2 | 5.º Primaria | 31 | MA 17, SC 14 |
| 6E | 6.º Primaria | 26 | MA 14, SC 12 |
| 5E | 1.º ESO | 46 | MA 16, PC 10, SVT 10, TE 10 |
| 4E | 2.º ESO | 74 | MA 28, PC 16, SVT 13, TE 17 |
| 3E | 3.º ESO | 73 | MA 32, PC 13, SVT 15, TE 13 |
| **Total** | | **396** | |

Noms de matière : Matemáticas ; Descubrimiento del entorno (GS) ; Conocimiento del Medio (CP à 6e) ; Física y Química ; Biología y Geología ; Tecnología y Digitalización. Axes : intitulés LOMLOE (Sentido numérico, de la medida, espacial, algebraico, estocástico ; Cultura científica, Sociedades y territorios, Tecnología y digitalización ; saberes básicos de chaque matière d'ESO).

## Adaptation
- Espagnol d'Espagne, tutoiement, ¿ ? et ¡ !. Vocabulaire scolaire espagnol : llevadas, minuendo/sustraendo, prueba de la división, m.c.m. et m.c.d., jerarquía de las operaciones, ortoedro, regla de tres, regla de Laplace, catetos, índice de variación, operadores mecánicos…
- Notation : virgule décimale, 12 500 (4500 sans espace), ×, « 12 : 3 », 25 %, euros (3,50 €), heures « las 17:40 ».
- Prénoms, lieux et exemples espagnols (Lucía, Hugo, Sevilla, Bilbao, churros, lince ibérico, La Palma 2021, AEMET, contenedores amarillo/azul/verde…).
- Astuces utilisées en Espagne : el cocodrilo pour < et >, los amigos del 10, « la Luna es mentirosa », las tres erres, compter les secondes entre l'éclair et le tonnerre puis diviser par 3. Les autres astuces sont nouvelles et ne se présentent pas comme traditionnelles.
- Chaque calcul a été refait par l'auteur, puis par le relecteur. Dans les quiz, rep est toujours égal à l'un des choix, il n'y a qu'une bonne réponse, et les questions qui reprenaient un exemple de la fiche ont de nouveaux nombres.
- Contrôle automatique sur les 396 fiches : 0 erreur (structure, id, rep dans les choix, choix en double, monnaie ou point décimal anglais). Les 8 alertes restantes ont été vérifiées : ce sont des faux positifs (le 10 des puissances de dix, 25 °C).

## Relecture
Un relecteur indépendant par classe (justesse, niveau, langue), puis un second relecteur indépendant sur toutes les fiches corrigées.

| Classe | Fiches corrigées | Lignes de correction | Reprises en 2e relecture |
|---|---|---|---|
| GS | 5 | 5 (4 langue, 1 fait) | 0 |
| CP | 3 | 7 (5 quiz, 2 langue) | 1 |
| CE1 | 2 | 2 (1 fait, 1 langue) | 0 |
| CE2 | 5 | 6 (4 langue, 1 fait, 1 quiz) | 1 |
| CM1 | 4 | 8 (7 langue, 1 notation) | 0 |
| CM2 | 4 | 4 (3 langue, 1 fait) | 0 |
| 6E | 3 | 6 (4 langue, 1 quiz, 1 fait) | 0 |
| 5E | 3 | 3 (3 langue) | 0 |
| 4E | 2 | 3 (1 fait, 1 quiz, 1 axe) | 0 |
| 3E | 7 | 8 (4 langue, 3 quiz, 1 fait) | 0 |
| **Total** | **38** | **52** | **2** |

Corrections les plus importantes :
- REV-QM-CP-24 : question sur les lacets à deux bonnes réponses (genou, mais aussi coude et poignet), réécrite.
- REV-MA-CE2-23 : « un paquete de 1 kg de arroz y mil granitos de 1 g » était faux (un grain de riz pèse environ 0,02 g), remplacé par des trombones.
- REV-MA-CE1-22 : « restas llevando » désigne en Espagne une autre méthode (compensation), astuce réécrite.
- REV-SC-CM2-01 : « el hierro pesa más que la madera » corrigé en « a igual tamaño ».
- REV-SC-6E-07 : ordre pollinisation, fécondation, graines rétabli.
- REV-MA-4E-26 : réduction « la moitié / un tiers » ambiguë (aire ou longueurs), précisée en razón 1/2 et 1/3.
- REV-MA-3E-03 : « parte decimal » faux dans le piège de l'écriture scientifique, corrigé.
- REV-MA-CP-21, REV-MA-6E-01, REV-MA-3E-24 : quiz qui recopiaient un exemple, nouveaux nombres.
- Reprises en 2e relecture : « en cuclillas » (CP-24) et une question maladroite sur la symétrie (CE2-25).
Le détail complet (avant / après / raison) est dans corrections_relecture.json.

## Points à décider
- Programme espagnol décalé : la trigonométrie (REV-MA-3E-28), le cosinus (REV-MA-4E-27), les inéquations (REV-MA-3E-11) et la génétique (REV-SVT-3E-04 à 08) se voient plutôt en 4.º ESO. Je les ai gardées, adaptées, sous les mêmes id.
- REV-MA-4E-23 : la réciproque de Thalès est peu enseignée en Espagne.
- REV-MA-6E-10 : isósceles défini comme « deux côtés égaux », usage de Primaria en Espagne (le FR dit « au moins deux »).
- REV-MA-CM1-19 : « un carré est un rectangle particulier », juste en maths, mais certains manuels espagnols séparent les deux.

## Crédit consommé
Environ 30 USD (estimation : 30 sessions de rédaction et de relecture, environ 5,5 millions de jetons, surtout de la relecture des sources). Aucune limite rencontrée, et rien ne m'a signalé de sortie du crédit promo Claude Duet. Le compteur exact est dans Réglages > Utilisation.
