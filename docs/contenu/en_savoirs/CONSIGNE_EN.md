# Adaptation anglaise (langue maternelle) — maths, logique, sciences

Public : enfants ANGLOPHONES scolarisés au Royaume-Uni (programme anglais). La question garde son id et son niveau ;
on écrit sa version anglaise (anglais britannique), adaptée à la vie d'un enfant britannique.

Équivalence d'âge (pour juger le niveau, pas à écrire dans les questions) :
GS = Year 1 · CP = Year 2 · CE1 = Year 3 · CE2 = Year 4 · CM1 = Year 5 · CM2 = Year 6 · 6ème = Year 7 · 5ème = Year 8 · 4ème = Year 9 · 3ème = Year 10 · Lycée = Years 11-13.

Adapter, pas seulement traduire :
- nombres : point décimal (3.5), séparateur de milliers virgule (12,000) ; « 1 000 » → « 1,000 » ;
- argent : euros → livres (£, pence) en gardant des calculs du même niveau ; prix réalistes au Royaume-Uni ;
- unités : système métrique (comme à l'école anglaise) ; « miles » seulement pour des distances routières si naturel ;
- dates et heures : format britannique (5 March, 3:45 pm ou 15:45) ;
- vocabulaire scolaire UK : maths, times tables, number bonds, column addition, KS ; « classe de CP » → « Year 2 » ;
- prénoms : garder s'ils sont neutres, sinon prénoms courants au Royaume-Uni ; contexte français (baguette, Paris comme ville de l'élève) → contexte britannique quand c'est le décor, mais garder la France si c'est le sujet ;
- jeux de mots, syllabes, rimes, lettres : refaire avec des mots anglais (ex. « combien de syllabes dans 'girafe' » → un mot anglais adapté, en comptant à l'anglaise) ;
- « table de Pythagore » → « multiplication grid ».

Règles de qualité (comme la moulinette) : une seule bonne réponse, `rep` STRICTEMENT identique à un des `choix`, pas de choix en double, indice (hint) qui aide sans donner la réponse, expl juste, faits exacts, niveau adapté, rien d'inadapté aux enfants.
Si une question ne peut pas s'adapter (purement liée au français : orthographe française, homophones…), mets "omettre": true avec une raison.

Sortie : `tr_<lot>.json` = {"<id>": {"enonce": …, "choix": […], "rep": …, "hint": …, "expl": … (si l'original en a)}, …} — une entrée par question du lot.
