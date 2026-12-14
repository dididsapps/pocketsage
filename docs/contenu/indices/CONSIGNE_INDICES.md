# Passe « indices » — langues vivantes

Un contrôle externe (sondage de 30 questions de portugais) a trouvé ~40 % d'indices qui désignent encore la réponse.
Objectif : que AUCUN indice ne permette de trouver la réponse sans connaître la langue.

Un indice ne doit JAMAIS :
a) contenir la réponse, sa traduction, ou un mot qui n'apparaît que dans la réponse ;
b) la désigner par élimination (« ce n'est ni X ni Y », « pas le ballon ni l'équipe ») ;
c) la désigner par sa forme : nombre de lettres, pluriel, longueur, ponctuation, « le seul qui… », « commence par… » quand un seul choix commence ainsi ;
d) dire « mot pour mot », « comme en français », « ressemble au français », « presque pareil » quand un seul choix correspond ;
e) valoir aussi pour un distracteur (« il brille » pour soleil/lune/étoile ; « monte et descend » pour escalier/ascenseur) ;
f) traduire le mot-clé de l'énoncé de façon à rendre la réponse évidente.

Un bon indice aide à RAISONNER : situation d'usage, contexte, règle de grammaire énoncée sans l'appliquer à la question, famille de mots, image mentale.
Il est en français, court, adapté à l'âge (GS-CP : très simple). Pour le russe, l'ukrainien, le chinois et l'arabe, aucun caractère de la langue étrangère dans l'indice.

Vérifie aussi :
- la bonne réponse ne se repère pas à sa forme (nettement plus longue, seule avec « / », parenthèse, « ? ») → ajuste les choix (même forme, longueurs comparables) sans changer le sens ;
- l'énoncé ne contient pas la réponse ;
- aucun autre choix n'est défendable.

Sortie : `res_indices_<lg>.json` = liste des SEULES questions modifiées : {"id", "hint"?, "choix"?, "rep"?, "enonce"?, "note": "raison courte"} (rep doit rester strictement un des choix).
