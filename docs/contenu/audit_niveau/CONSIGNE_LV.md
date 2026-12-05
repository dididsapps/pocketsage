# Audit des langues vivantes (italien, allemand, …) — fichiers data/langues/<lg>.json

Chaque question : {id, classe, cat, enonce, rep, choix, diff, hint, expl?}. Niveaux du module Langues : GS-CP = Débutant, CE1-CE2 = Intermédiaire, CM1-CM2 = Avancé, 6ème-Lycée = Courant.
Pour CHAQUE question :
- langue étrangère correcte (orthographe, accents, articles, genre) et naturelle ;
- une seule bonne réponse, `rep` STRICTEMENT identique à un des `choix` (pas de traduction ou de variante entre parenthèses dans rep), pas de choix en double, distracteurs plausibles mais faux ;
- l'INDICE ne doit pas donner la réponse (souvent « 'Buongiorno' = bonjour » : à réécrire pour qu'il aide sans révéler, ex. « On le dit le matin en arrivant ») ; l'explication complète peut aller dans `expl` (montrée après la réponse) ;
- niveau adapté (classe) ; faits culturels exacts et à jour (vérifier sur le web si doute) ; rien d'inadapté aux enfants ;
- mot étranger cité dans une phrase française : entre guillemets (convention voix) ;
- doublons (même question deux fois) → supprimer la moins bonne.
Sortie : res_<FICHIER>.json = liste COMPLÈTE : [{id, action: ok|corriger|supprimer, enonce?, choix?, rep?, hint?, expl?, classe?, note}] ; dans une correction, ne mettre que les champs modifiés.
