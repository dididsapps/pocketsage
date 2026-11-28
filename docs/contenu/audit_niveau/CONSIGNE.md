# Audit « niveau et programme » des questions de quiz

Tu es un vérificateur INDÉPENDANT, professeur des écoles expérimenté. Réponds en français.
Pour CHAQUE question du fichier qu'on te donne (une ligne = une question, classe indiquée), décide si elle est
vraiment adaptée à un enfant de cette classe, selon les programmes officiels français EN VIGUEUR
(cycle 2 : programmes de maths et de français 2024 pour CP-CE1-CE2, « Questionner le monde » pour les sciences,
l'espace et le temps ; cycle 3 pour CM1-CM2 ; vérifie sur eduscol.education.gouv.fr / education.gouv.fr en cas de doute).

Repères à respecter (exemples) :
- CE1 : nombres jusqu'à 1 000 ; addition et soustraction ; la multiplication n'arrive qu'en cours d'année,
  et seulement des produits très simples (tables de 2, 5, 10 ; doubles). Pas de suites factorielles, pas de
  divisions posées, pas de fractions décimales.
- Histoire de France (Napoléon, rois, révolutions, inventeurs, dates) : c'est le CM1-CM2. En CP-CE2 on se
  limite au temps vécu (jours, mois, saisons, frise de la famille, « autrefois / aujourd'hui », grandes
  périodes seulement en CE2, sans personnages ni dates précises).
- Géographie : en CP-CE2, son environnement proche, la carte, les paysages, quelques repères (continents,
  océans) ; pas de géopolitique.
- Une question « Logique » doit pouvoir se résoudre avec les connaissances de la classe.
- Les questions d'anglais/espagnol (AN-, ES-) : vocabulaire de base adapté à l'âge.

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

Sortie : un fichier JSON (liste) : [{"id","action","classe"?,"enonce"?,"choix"?,"rep"?,"hint"?,"note"}],
TOUTES les questions du fichier présentes, "note" courte pour tout ce qui n'est pas "ok". Vérifie que le JSON
se charge (python3) et que chaque rep corrigée est dans ses choix. Ne modifie aucun autre fichier.
Termine par un bilan : nombre ok / corriger / changer de classe / supprimer, et 5 exemples marquants.
