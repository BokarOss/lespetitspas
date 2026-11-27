# Script Figma Make — Les Petits Pas (charte Nuage)

> Phase 2 : script rédigé avec l'IA à partir des spécifications, à relire et corriger avant de le coller dans Figma Make.
> Charte « Nuage » : absente des supports OpenClassrooms, définie ici par B. Dioum (choix documenté, à faire valider par le mentor).
>
> **Livrable Phase 2 — prototype public :** https://smoky-limb-33567625.figma.site
> Corrections demandées après relecture : chargement de la police Nunito, date affichée sur les jours passés, heures des messages sans les secondes.

---

## Prompt à coller dans Figma Make

Conçois le prototype d'une application web responsive, pensée d'abord pour téléphone (390 px) puis tablette (820 px) et ordinateur (1280 px), pour la crèche associative « Les Petits Pas ». La crèche accueille 30 enfants de 3 mois à 3 ans, répartis en 3 sections : Bébés, Moyens, Grands. L'application remplace les fiches papier : l'équipe saisit les événements de la journée de chaque enfant, les parents consultent la journée de leur enfant et envoient des messages à l'équipe. Interface entièrement en français.

### Charte graphique « Nuage » (couleurs froides, calmes, rassurantes)

- Couleur principale (boutons, liens, éléments actifs) : bleu ciel soutenu #2A72B8, texte blanc dessus.
- Bleu ciel clair (fonds de mise en avant, badges, bulles) : #E6F3FC, texte dessus #1F5F99.
- Fond de page : gris très clair #F4F7FA. Cartes : blanc #FFFFFF, bordure #DDE3EA, ombre douce.
- Texte principal : #1F2A37. Texte secondaire : #5B6B7C.
- Couleurs d'état : succès #2F7D5B, attention #C2410C, danger #B42318.
- Couleurs de section (pastilles) : Bébés #CFE8F7, Moyens #D9E2F5, Grands #D7ECE6.
- Polices : « Nunito » (titres, arrondie et douce), « Inter » (textes et formulaires).
- Coins arrondis 12 px (cartes) et 999 px (pastilles, avatars). Espacements aérés, grandes zones cliquables (au moins 44 px de haut) : l'équipe utilise l'app debout, d'une main, toute la journée.
- Style sobre et lisible, inspiré de composants ShadCN (boutons, cartes, champs, onglets, badges, menus). Pas d'illustrations chargées. Contrastes conformes WCAG AA.

### Éléments communs

- En-tête sur toutes les pages connectées : logo « Les Petits Pas » (petit nuage), nom de la personne connectée et bouton « Se déconnecter » toujours visible.
- Navigation de l'espace équipe : « Enfants » et « Messages » (avec un compteur de messages nouveaux).
- Navigation de l'espace parent : « Mes enfants » et « Écrire à l'équipe ».

### Écran 1 — Connexion (/login)

- Champs e-mail et mot de passe, bouton « Se connecter ».
- Exemple d'état d'erreur explicite sous le formulaire : « E-mail ou mot de passe incorrect. »
- Pas de bouton d'inscription : les parents arrivent par un lien d'invitation reçu par e-mail ; l'écran de définition du mot de passe est fourni par Supabase (ne pas le dessiner).
- Après connexion, un membre de l'équipe va vers /staff, un parent vers /parent.

### Écran 2 — Espace équipe : liste des enfants (/staff)

- Champ de recherche par nom (prénom ou nom).
- Filtre par section avec 4 onglets ou pastilles : Toutes, Bébés, Moyens, Grands.
- Liste de cartes enfant : photo ou initiales, prénom et nom, âge, pastille de section, icône d'alerte si allergie, badge du nombre de messages non lus. Un clic ouvre la fiche enfant.
- Pas de bouton « Ajouter un enfant » : les enfants sont créés directement en base.

### Écran 3 — Espace équipe : fiche enfant (/staff/children/[id])

- Résumé en haut : photo ou initiales, prénom, nom, section, âge ; allergies (mises en évidence) ; autorisation médicament (Oui / Non, bien visible) ; parents rattachés (prénom, nom, e-mail).
- Bloc « Messages non lus » de cet enfant, avec lien vers la messagerie.
- Timeline du jour : sélecteur de date (aujourd'hui par défaut, flèches jour précédent / suivant). Chaque événement affiche l'heure, une icône de type, le détail et le prénom du membre de l'équipe qui l'a saisi. Afficher aussi un état vide : « Aucun événement ce jour-là ».
- Bouton bien visible « Ajouter un événement » qui ouvre un formulaire (panneau ou feuille glissante sur mobile), utilisable en quelques touches :
  - Choix du type en gros boutons : Repas, Sieste, Activité, Médicament, Incident.
  - Repas : qualité (Tout mangé, Bien mangé, Peu mangé, Rien mangé) et commentaire facultatif.
  - Sieste : heure de début et heure de fin.
  - Activité : type (peinture, sortie parc, éveil musical, autre) et description.
  - Médicament : nom, dose, heure, et case obligatoire « J'ai vérifié l'autorisation parentale ». Si l'enfant n'a pas d'autorisation, afficher un message bloquant en rouge : « Saisie impossible : pas d'autorisation parentale pour les médicaments. » et le bouton Enregistrer désactivé.
  - Incident : gravité (Légère, Modérée, Grave, avec couleurs d'état) et description.
  - Heure pré-remplie avec l'heure actuelle, modifiable. Boutons « Enregistrer » et « Annuler ».

### Écran 4 — Espace équipe : messagerie (/staff/messages)

- Liste des messages reçus des parents, du plus récent au plus ancien.
- Chaque message : enfant concerné, parent auteur, date et heure, début du texte, statut en badge : « Nouveau » (bleu), « Lu » (gris), « Traité » (vert).
- Filtre par statut (Tous, Nouveaux, Lus, Traités).
- Au clic, le message s'affiche en entier et passe en « Lu » ; bouton « Marquer comme traité ».

### Écran 5 — Espace parent : mes enfants (/parent)

- Uniquement les enfants du parent connecté (souvent 1 ou 2).
- Carte par enfant : photo ou initiales, prénom, dernier événement de la journée (ex. « 12 h 10 — Repas : bien mangé »), bouton « Voir sa journée » et bouton « Envoyer un message à l'équipe ».

### Écran 6 — Espace parent : journée de l'enfant (/parent/children/[id])

- Prénom et photo ou initiales de l'enfant.
- Timeline du jour en lecture seule, avec sélecteur de date pour consulter les jours précédents (pas les jours futurs).
- Chaque événement : heure, icône, détail et « saisi par » suivi du prénom du membre de l'équipe.
- État vide : « Pas encore d'événement aujourd'hui ».
- Bouton « Envoyer un message à l'équipe ».

### Écran 7 — Espace parent : écrire à l'équipe (/parent/messages/new)

- Choix de l'enfant concerné (liste déroulante, pré-remplie si on vient de la fiche d'un enfant).
- Zone de texte libre, 500 caractères maximum, avec compteur visible « 0 / 500 » qui passe en orange près de la limite et bloque au-delà.
- Exemples d'aide sous le champ : allergie, mauvaise nuit, changement d'horaire.
- Bouton « Envoyer » et confirmation « Message envoyé à l'équipe ».
- En dessous, historique des messages envoyés par ce parent, du plus récent au plus ancien, avec leur statut (Nouveau, Lu, Traité).

### Données d'exemple

Utilise des données fictives réalistes : enfants Léa Martin (Bébés, allergie aux arachides, autorisation médicament : oui), Noah Petit (Moyens, autorisation médicament : non), Inès Diallo (Grands) ; membres de l'équipe Sophie et Karim ; parents Julie Martin et Thomas Petit. Pour la fiche de Léa, une journée avec 5 événements (arrivée, repas, sieste 12 h 45 – 14 h 30, peinture, médicament).

### Ce qu'il ne faut PAS dessiner

- Pas d'écran de création d'enfant ni d'écran d'invitation des parents (automatique par e-mail).
- Pas d'écran d'inscription ni de réinitialisation du mot de passe (écran Supabase).
- Pas de fonctionnalité bonus à ce stade.

---

## Grille de relecture (spécifications → script)

| Spécification | Où dans le script |
|---|---|
| Connexion e-mail / mot de passe, erreur explicite, redirection par rôle | Écran 1 |
| Déconnexion accessible depuis toutes les pages | Éléments communs |
| Liste des enfants, recherche par nom, filtre par section | Écran 2 |
| Pas d'écran de création d'enfant | Écran 2 et « À ne pas dessiner » |
| Fiche enfant : allergies, autorisation médicament, parents, messages non lus | Écran 3 |
| Timeline du jour avec sélecteur de date | Écrans 3 et 6 |
| Événements : repas (qualité), sieste (horaires), activité, médicament, incident (gravité) | Écran 3, formulaire |
| Médicament bloqué sans autorisation parentale | Écran 3, Médicament |
| Auteur de chaque événement affiché | Écrans 3 et 6 |
| Messagerie équipe triée du plus récent, statuts nouveau / lu / traité | Écran 4 |
| Parent : liste de ses enfants (prénom, photo ou initiales, dernier événement, bouton message) | Écran 5 |
| Parent : envoi de message (enfant, 500 caractères, compteur) et historique | Écran 7 |
| Routes /login, /staff, /staff/children/[id], /staff/messages, /parent, /parent/children/[id], /parent/messages/new | Écrans 1 à 7 |
| Usage téléphone ou tablette, debout | Charte (zones cliquables), responsive |
| Charte Nuage traduite en tokens (couleurs, polices) | Charte graphique |
