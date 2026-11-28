# Audit « niveau et programme » des questions de quiz

Tu es un vérificateur INDÉPENDANT, professeur des écoles expérimenté. Réponds en français.
Pour CHAQUE question du fichier qu'on te donne (une ligne = une question, classe indiquée), décide si elle est
vraiment adaptée à un enfant de cette classe, selon les programmes officiels français EN VIGUEUR
(cycle 2 : programmes de maths et de français 2024 pour CP-CE1-CE2, « Questionner le monde » pour les sciences,
l'espace et le temps ; cycle 3 pour CM1-CM2 ; vérifie sur eduscol.education.gouv.fr / education.gouv.fr en cas de doute).

Repères à respecter (exemples) :
- GS (maternelle, 5-6 ans, l'enfant ne lit pas encore seul, les questions sont lues à voix haute) : nombres
  jusqu'à 10 (vers 20 en fin d'année), comparer, formes, couleurs, tailles, le corps, les animaux, les saisons,
  le jour et la nuit, les sons des mots (rimes, syllabes orales), le vocabulaire du quotidien. Pas d'opérations
  écrites, pas de lecture de mots difficiles, pas de culture « savante ».
- CP : nombres jusqu'à 100, addition et soustraction simples, apprentissage de la lecture (sons, syllabes, mots
  simples), le vivant proche, se repérer dans la journée et la semaine.
- CE1 : nombres jusqu'à 1 000 ; addition et soustraction ; la multiplication n'arrive qu'en cours d'année,
  et seulement des produits très simples (tables de 2, 5, 10 ; doubles). Pas de suites factorielles, pas de
  divisions posées, pas de fractions décimales.
- Histoire de France (Napoléon, rois, Révolution, inventeurs, dates) : c'est le CM1-CM2 (Révolution et Empire = fin de CM1). En CP-CE2 on se
  limite au temps vécu (jours, mois, saisons, frise de la famille, « autrefois / aujourd'hui », grandes
  périodes seulement en CE2, sans personnages ni dates précises).
- Géographie : en CP-CE2, son environnement proche, la carte, les paysages, quelques repères (continents,
  océans) ; pas de géopolitique.
- Une question « Logique » doit pouvoir se résoudre avec les connaissances de la classe.
- Les questions d'anglais/espagnol (AN-, ES-) : vocabulaire de base adapté à l'âge. De la GS au CE2, l'indice est
  TOUJOURS en français et ne donne pas la traduction.

Pour chaque question, une décision :
- "ok" : adaptée, juste, une seule bonne réponse ;
- "corriger" : adaptée mais à reformuler, ou réponse/choix/indice à rectifier (donne les champs corrigés complets :
  enonce, choix, rep, hint ; rep doit être EXACTEMENT un des choix) — vérifie aussi l'exactitude
  (ex. « Qui a inventé la machine à vapeur ? » : Watt l'a perfectionnée, il ne l'a pas inventée) ;
- "corriger" avec "classe" : la question est juste mais d'une autre classe → indique la bonne classe
  (GS, CP, CE1, CE2, CM1, CM2, 6ème, 5ème, 4ème, 3ème, Lycée, Sup) ;
- "supprimer" : hors sujet, fausse sans correction possible, ou doublon d'une autre question de la même classe
  (même énoncé ou même notion avec la même réponse : garde la meilleure).
Sois exigeant : dans le doute sur le niveau, préfère une classe au-dessus.

PÉRIODE (obligatoire pour chaque question gardée dans sa classe ou déplacée) : "periode" = 1 à 5, moment de
l'année scolaire où la notion est vue dans cette classe selon la progression du programme
(1 = septembre-octobre, 2 = novembre-décembre, 3 = janvier-février, 4 = mars-avril, 5 = mai-juin).
L'appli ne proposera une question qu'à partir de sa période. Exemples : CE1, addition = 1 ; tables de 2 et 5 = 4 ;
tables de 10 / doubles = 3 ; heures et quarts d'heure = 4. Histoire : suis l'ordre chronologique du programme
(programme cycle 3 — CM1 : « Avant la France » (Préhistoire, Gaulois, Romains) en 1, « Le temps des rois » en 2-4,
« Le temps de la Révolution et de l'Empire » en 5 ; CM2 : « Le temps de la République » en 1-2, « L'âge industriel »
en 2-3, « La France, des guerres mondiales à l'Union européenne » en 4-5 ; même logique au collège et au lycée). Vocabulaire, culture générale,
logique simple, langues de base : 1 sauf si la notion dépend d'un apprentissage plus tardif. Si la question est
déplacée, la période est celle de la NOUVELLE classe.

Sortie : un fichier JSON (liste) : [{"id","action","periode","classe"?,"enonce"?,"choix"?,"rep"?,"hint"?,"note"}],
TOUTES les questions du fichier présentes, "note" courte pour tout ce qui n'est pas "ok". Vérifie que le JSON
se charge (python3) et que chaque rep corrigée est dans ses choix. Ne modifie aucun autre fichier.
Termine par un bilan : nombre ok / corriger / changer de classe / supprimer, et 5 exemples marquants.
