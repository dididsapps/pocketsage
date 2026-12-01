# Audit niveau — Lycée et Sup

À lire avec CONSIGNE.md (même format de sortie). Différences pour le lycée :

- Classe « Lycée » = Seconde, Première ou Terminale (programmes 2019 de la voie générale, tronc commun + spécialités courantes : maths, physique-chimie, SVT, SES, HGGSP, philosophie en Terminale). Classe « Sup » = niveau adulte / université / culture générale pointue.
- Pour chaque question : réponse exacte et unique, rep strictement égal à un des choix, pas de choix en double, indice exact qui ne donne pas la réponse, orthographe, faits à jour (vérifier sur le web les chiffres, dates et records douteux).
- Niveau : redescendre en « 3ème » (ou plus bas) une question clairement au programme du collège et trop facile pour le lycée ; monter en « Sup » une question hors de tout programme de lycée ou réservée à des spécialistes. Ne pas monter en Sup une notion de spécialité de Terminale.
- Pas de champ `periode` pour le lycée et Sup (trois années mélangées) : ne pas en mettre.
- Doublons : même question ou même fait demandé deux fois → supprimer la moins bonne (citer l'id gardé dans la note).
- Questions AN-/ES- : en anglais / espagnol, niveau B1-B2 pour le lycée.
- Sortie : res_<FICHIER>.json = liste COMPLÈTE de toutes les questions du fichier : [{id, action: ok|corriger|supprimer, enonce?, choix?, rep?, hint?, expl?, classe?, note}]. Ne mettre dans une correction que les champs modifiés.
