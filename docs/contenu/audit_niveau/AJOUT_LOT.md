# Nouvelles questions pour combler les manques (décembre 2026)

Recap après l'audit : peu de questions en CE1 histoire (19) et géographie (19), CE2 histoire (23), CP géographie/espace (11), CM2 histoire (36), anglais CM1 (27) et CM2 (22).

## Format (une question = un objet JSON)
{"id":"HI-CE1-701","classe":"CE1","cat":"📅","type":"Histoire","enonce":"…","rep":"…","choix":["…","…","…"],"diff":1,"hint":"…","expl":"…","periode":1}
- cat : HI → "📅" (type "Histoire") ; GE → "🌍" ; AN → "📚" ; SC → "🔬".
- ids : préfixe-classe-7xx, numérotés à partir de 701, sans trou.
- 3 choix (GS-CE1) ou 4 choix (CE2 et plus), une SEULE bonne réponse, rep strictement identique à un des choix, distracteurs plausibles, pas de choix en double.
- diff 1 à 3. hint : aide sans donner la réponse, ne cite pas la réponse. expl : 1 phrase qui explique la bonne réponse.
- periode 1 à 5 (1 = sept-oct, 2 = nov-déc, 3 = janv-fév, 4 = mars-avril, 5 = mai-juin) selon la progression habituelle de la classe : notions simples et début du programme en 1, notions de fin d'année en 4-5.
- Programme français officiel de la classe (cycle 2 « Questionner le monde : le temps, l'espace » pour CP-CE2 ; cycle 3 histoire-géo pour CM1-CM2 ; anglais : niveau A1 en CM1, A1-A2 en CM2, questions AN- rédigées en anglais avec choix en anglais ou en français selon l'usage, jamais de mot rare).
- Vocabulaire adapté à l'âge (CE1 = 7 ans). Faits exacts et à jour. Pas de violence détaillée, aucune allégation de santé.
- Ne pas reprendre une question déjà présente : vérifier avec grep dans /home/claude/pocketsage/index.html et /home/claude/pocketsage/js/questions-plus-data.js (mots clés de l'énoncé).
- Varier les sujets ; pas plus de 2 questions sur le même fait.

## Cycle 2 — repères
- Temps : jour/semaine/mois/saisons, calendrier, frise, passé/présent/futur, générations (parents, grands-parents), objets d'autrefois et d'aujourd'hui (école, éclairage, transports, communication), quelques grandes périodes repérées (Préhistoire, Antiquité, Moyen Âge…) sans dates précises en CE1 ; en CE2 : quelques repères (Lascaux, Gaulois, châteaux forts, Louis XIV, Révolution — juste les repères).
- Espace : se repérer (gauche/droite, devant/derrière, plan de la classe, du quartier), paysages (ville, campagne, montagne, mer), globe, continents et océans (nommer), la France sur une carte, sa capitale, quelques fleuves, Terre/Soleil, jour et nuit.

## CM2 histoire — repères
Le temps de la République (1792, 1848 suffrage universel masculin, IIIe République, Jules Ferry école gratuite laïque obligatoire 1881-1882, 1905 laïcité, droit de vote des femmes 1944), l'âge industriel (machine à vapeur, chemin de fer, usines, exode rural, travail des enfants), la France et les deux guerres mondiales (1914-1918 tranchées, Verdun, 11 novembre ; 1939-1945 Occupation, Résistance, de Gaulle, 8 mai 1945), la construction européenne (1957, euro 2002).
