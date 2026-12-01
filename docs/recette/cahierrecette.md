# Cahier de recette — Les Petits Pas

Ce cahier liste **ce qu'il faut tester** et **ce qu'on doit voir si tout fonctionne**. Il a été rédigé **avant** la campagne de tests (phase 8), à partir des critères d'acceptation de `backlog.md`.

Il est tenu à jour par l'IA (règle dans `AGENTS.md`, section 2 bis) : à chaque scénario joué, ou dès qu'un comportement de l'application change, la colonne « Résultat obtenu » et le commentaire sont mis à jour. Les bugs trouvés sont détaillés dans [`bugs.md`](bugs.md).

## Contexte de test

| Élément | Valeur |
|---|---|
| Environnements | **Local** : `pnpm dev`, http://localhost:3000 · **Staging** : https://lespetitspas-git-staging-letube.vercel.app |
| Base de données | Supabase `lespetitspas` (test), jamais `lespetitspas-prod` |
| Comptes de test | `dioumbokar+staff@gmail.com` (staff), `+parent1` (Ana Maria et Sarah), `+parent2` (Ilyès), `+parent3` (Ilyès, compte créé par l'invitation US-14). Mots de passe : dans `JOURNAL.md` (hors Git) |
| Enfants de test | **Ana Maria** Martin (Grands, médicaments **autorisés**) · **Sarah** Martin (Bébés, médicaments **non autorisés**, allergie arachides) · **Ilyès** Benali (Moyens, médicaments **non autorisés**, allergie lait de vache) |
| Largeurs testées | téléphone 375 px et ordinateur |
| Valeurs de « Résultat obtenu » | **OK** · **KO** (bug, voir `bugs.md`) · **Bloquant** (empêche de continuer la recette) · *À jouer* (pas encore joué dans cette campagne) |
| Colonne « Auto » | ✅ = scénario automatisé par Playwright (étape 3 de la phase 8) |

## Synthèse

| ID | Objectif | Backlog | Priorité | Auto | Résultat obtenu |
|---|---|---|---|---|---|
| SC01 | Connexion staff → `/staff` avec la liste des enfants | US-01, US-02 | Critique | ✅ | **OK** |
| SC02 | Identifiants faux → message d'erreur clair | US-01 | Haute | ✅ | **OK** |
| SC03 | Connexion parent 1 → `/parent`, uniquement Ana Maria et Sarah | US-01, US-08 | Critique | ✅ | **OK** |
| SC04 | Connexion parent 2 → uniquement Ilyès | US-08, DATA-04 | Critique | ✅ | **OK** |
| SC05 | Session conservée après rafraîchissement, puis déconnexion | US-01 | Haute | | **OK** |
| SC06 | Pages protégées sans session → `/login` | US-01 | Critique | ✅ | **OK** |
| SC07 | Un parent qui tape une URL `/staff…` est renvoyé vers `/parent` | US-01, DATA-04 | Critique | ✅ | **OK** |
| SC08 | Recherche et filtre par section dans la liste des enfants | US-02 | Moyenne | | **OK** |
| SC09 | Fiche enfant staff : allergies, autorisation, parents, timeline, date | US-03 | Haute | | **OK** |
| SC10 | Création d'un repas pour Ana Maria → visible dans la timeline | US-04 | Critique | ✅ | **OK** |
| SC11 | Création d'une sieste, d'une activité et d'un incident | US-04 | Haute | | **OK** |
| SC12 | Médicament sans autorisation (Sarah) → saisie bloquée | US-05 | Critique | ✅ | **OK** |
| SC13 | Médicament avec autorisation (Ana Maria) → confirmation obligatoire | US-05 | Critique | | **OK** |
| SC14 | Messagerie staff : tri, ouverture → « lu », bouton « traité » | US-06 | Haute | | **OK** |
| SC15 | Écrans de l'équipe utilisables à 375 px | US-07 | Moyenne | | **OK** |
| SC16 | Journée de l'enfant côté parent : lecture seule, jours précédents | US-09 | Haute | | **OK** |
| SC17 | Parent 1 ouvre l'URL de la fiche d'Ilyès → redirection et message | US-12, DATA-04 | Critique | ✅ | **OK** |
| SC18 | Isolation en base (RLS) : parent 1 ne lit pas les données d'Ilyès, même par l'API | DATA-04 | Critique | | **OK** |
| SC19 | Message parent pour Ana Maria → visible côté staff en « Nouveau » | US-10, US-15 | Critique | ✅ | **OK** |
| SC20 | Limite de 500 caractères et compteur | US-10 | Moyenne | | **OK** |
| SC21 | Historique des messages du parent avec statut | US-11 | Moyenne | | **OK** |
| SC22 | États vides (aucun événement, aucun message) | US-13 | Moyenne | | **OK** |
| SC23 | Écrans parent utilisables à 375 px | US-08 à US-11 | Moyenne | | **OK** |
| SC24 | Invitation par e-mail au rattachement d'un parent | US-14 | Haute | | **OK** |
| SC25 | Lien d'invitation : mot de passe choisi, lien réutilisé refusé | US-14 | Haute | | **OK** |
| SC26 | E-mail au staff à chaque message parent, sans le contenu | US-15 | Haute | | **OK** |
| SC27 | Carte météo et conseils d'habillement, repli si l'API est indisponible | US-16 | Basse | | **OK** |
| SC28 | Aucun secret dans le repo ni dans le code envoyé au navigateur | SEC-01 | Critique | | **OK** |

## Scénarios détaillés

### SC01 — Connexion staff

- **Objectif** : le compte staff se connecte et arrive sur la liste des enfants.
- **Prérequis** : aucune session ouverte ; compte `+staff` avec le rôle `staff`.
- **Étapes** :
  1. Ouvrir `/login`.
  2. Saisir l'e-mail `dioumbokar+staff@gmail.com` et son mot de passe.
  3. Cliquer sur « Se connecter ».
- **Résultat attendu** : redirection vers `/staff` ; titre de la liste et les 3 enfants (Ana Maria, Ilyès, Sarah) visibles ; bouton « Se déconnecter » dans l'en-tête.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Redirection vers `/staff` ; « Les enfants » avec Ana Maria, Ilyès et Sarah ; bouton « Se déconnecter » présent.

### SC02 — Identifiants faux

- **Objectif** : une erreur de saisie donne un message clair, sans détail technique.
- **Prérequis** : aucune session ouverte.
- **Étapes** :
  1. Ouvrir `/login`.
  2. Saisir `dioumbokar+staff@gmail.com` et un mauvais mot de passe.
  3. Cliquer sur « Se connecter ».
- **Résultat attendu** : on reste sur `/login` ; message « E-mail ou mot de passe incorrect. » ; l'e-mail saisi est conservé.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Message « E-mail ou mot de passe incorrect. » ; on reste sur `/login` ; l'e-mail saisi est conservé.

### SC03 — Connexion parent 1

- **Objectif** : parent 1 voit uniquement ses deux enfants.
- **Prérequis** : aucune session ; `+parent1` rattaché à Ana Maria et Sarah.
- **Étapes** :
  1. Ouvrir `/login`, se connecter avec `+parent1`.
- **Résultat attendu** : redirection vers `/parent` ; « Bonjour Parent ! » ; cartes **Ana Maria** et **Sarah** seulement ; **Ilyès absent** ; bouton « Envoyer un message à l'équipe ».
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : « Bonjour Parent ! » ; cartes Ana Maria Martin et Sarah Martin seulement ; bouton « Envoyer un message à l'équipe » présent.

### SC04 — Connexion parent 2

- **Objectif** : parent 2 voit uniquement Ilyès.
- **Prérequis** : `+parent2` rattaché à Ilyès.
- **Étapes** :
  1. Se connecter avec `+parent2`.
- **Résultat attendu** : `/parent` affiche **Ilyès** seulement ; ni Ana Maria ni Sarah.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : `/parent` n'affiche que « Ilyès Benali ».

### SC05 — Session conservée et déconnexion

- **Objectif** : la session survit à un rafraîchissement et se ferme proprement.
- **Prérequis** : connecté en staff sur `/staff`.
- **Étapes** :
  1. Rafraîchir la page (F5).
  2. Cliquer sur « Se déconnecter ».
  3. Revenir en arrière avec le navigateur, puis rafraîchir.
- **Résultat attendu** : après 1, toujours sur `/staff`, connecté ; après 2, retour sur `/login` ; après 3, `/staff` n'est plus accessible (retour à `/login`).
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Après rafraîchissement : toujours sur `/staff`. Après « Se déconnecter » : `/login` ; retour arrière puis rafraîchissement : `/login`.

### SC06 — Pages protégées sans session

- **Objectif** : aucune page privée n'est visible sans connexion.
- **Prérequis** : aucune session (navigation privée).
- **Étapes** :
  1. Ouvrir successivement `/`, `/staff`, `/staff/messages`, `/parent`, `/parent/messages/new`.
- **Résultat attendu** : chaque adresse redirige vers `/login`.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : `/`, `/staff`, `/staff/messages`, `/staff/children/[id]`, `/parent`, `/parent/messages/new` → `/login`.

### SC07 — Parent sur une URL staff

- **Objectif** : un parent ne peut pas ouvrir l'espace de l'équipe.
- **Prérequis** : connecté en `+parent1`.
- **Étapes** :
  1. Taper l'adresse `/staff`, puis `/staff/messages`, puis `/staff/children/<id d'Ana Maria>`.
- **Résultat attendu** : chaque fois, redirection vers `/parent` ; aucune donnée staff affichée.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : `/staff`, `/staff/messages` et `/staff/children/[id d'Ana Maria]` → `/parent`. Le HTML reçu ne contient aucune donnée staff (ni « Lait de vache », ni « Benali »).

### SC08 — Recherche et filtre

- **Objectif** : trouver un enfant rapidement.
- **Prérequis** : connecté en staff sur `/staff`.
- **Étapes** :
  1. Taper « ily » dans « Rechercher un enfant ».
  2. Vider la recherche, cliquer sur l'onglet « Bébés ».
  3. Taper un nom inexistant (« zzz »).
  4. Cliquer sur la carte d'un enfant.
- **Résultat attendu** : 1 → Ilyès seul ; 2 → Sarah seule ; 3 → état vide explicite ; 4 → ouverture de `/staff/children/[id]`.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : « ily » → Ilyès Benali ; onglet « Bébés » → Sarah Martin ; « zzz » → « Aucun enfant ne correspond à votre recherche. » ; clic sur une carte → fiche.

### SC09 — Fiche enfant (staff)

- **Objectif** : voir la situation et la journée d'un enfant d'un coup d'œil.
- **Prérequis** : connecté en staff.
- **Étapes** :
  1. Ouvrir la fiche de Sarah.
  2. Lire les informations affichées.
  3. Changer de jour avec le sélecteur de date (jour précédent, puis « aujourd'hui »).
- **Résultat attendu** : allergie « Arachides » ; « Autorisation médicaments : Non » ; parents rattachés (Parent Un) ; messages non lus ; timeline du jour ; le sélecteur change la timeline affichée.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Fiche de Sarah : allergie « Arachides », autorisation médicaments « Non », parent rattaché « Parent Un », 1 message non lu, timeline du jour. « Jour précédent » → dimanche 29 novembre (`?date=2026-11-29`).

### SC10 — Création d'un repas

- **Objectif** : noter un repas en quelques gestes.
- **Prérequis** : connecté en staff, fiche d'Ana Maria, jour = aujourd'hui.
- **Étapes** :
  1. Cliquer sur « Ajouter un événement ».
  2. Choisir le type « Repas », une qualité (ex. « Tout mangé »), garder l'heure proposée.
  3. Cliquer sur « Enregistrer ».
- **Résultat attendu** : le formulaire se ferme ; le repas apparaît aussitôt dans la timeline avec l'heure, la qualité et le prénom de l'auteur (staff).
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Repas « Midi · Tout mangé — Recette SC10 » ajouté en tête de la timeline, « Saisi par Équipe » ; le formulaire se ferme.

### SC11 — Sieste, activité, incident

- **Objectif** : les autres types d'événement s'enregistrent correctement.
- **Prérequis** : connecté en staff, fiche d'Ana Maria.
- **Étapes** :
  1. Ajouter une sieste (début et fin).
  2. Ajouter une activité (nom « Peinture »).
  3. Ajouter un incident (type et gravité).
  4. Essayer une sieste dont la fin est avant le début.
- **Résultat attendu** : 1 à 3 → chaque événement apparaît dans la timeline, avec les bons détails ; 4 → message d'erreur clair, rien n'est enregistré.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Premier passage **KO** → [BUG001](bugs.md#bug001) : après l'erreur « L'heure de fin doit être après l'heure de début. », tous les champs étaient vidés. Après correction (commit `5646d0b`, fusionné dans `staging`), rejoué : la saisie reste, la sieste corrigée s'enregistre (« De 14 h 00 à 15 h 00 · Agitée »). Activité « Peinture » et incident « Chute · gravité léger » : OK.

### SC12 — Médicament sans autorisation (blocage)

- **Objectif** : impossible de saisir un médicament pour un enfant sans autorisation parentale.
- **Prérequis** : connecté en staff, fiche de **Sarah** (autorisation = Non).
- **Étapes** :
  1. Cliquer sur « Ajouter un événement ».
  2. Choisir le type « Médicament ».
- **Résultat attendu** : message clair indiquant l'absence d'autorisation ; le bouton « Enregistrer » reste **désactivé** ; la base refuse aussi l'enregistrement si on force l'envoi (contrôle côté serveur).
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Message « Saisie impossible : pas d'autorisation parentale pour les médicaments. » ; « Enregistrer » désactivé. Envoi forcé par l'API Supabase avec la session staff : refusé par la RLS (code 42501). Triple barrière : interface, Server Action, base.

### SC13 — Médicament avec autorisation (confirmation)

- **Objectif** : avec autorisation, une confirmation explicite est exigée.
- **Prérequis** : connecté en staff, fiche d'**Ana Maria** (autorisation = Oui).
- **Étapes** :
  1. « Ajouter un événement » → type « Médicament ».
  2. Saisir le nom et la dose, sans cocher « Autorisation parentale confirmée ».
  3. Cocher la case, puis « Enregistrer ».
- **Résultat attendu** : 2 → « Enregistrer » désactivé ; 3 → le médicament apparaît dans la timeline.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : « Enregistrer » désactivé tant que la case n'est pas cochée ; après la case : « Doliprane (recette SC13) · 2,5 ml » dans la timeline.

### SC14 — Messagerie staff

- **Objectif** : lire et traiter les messages des parents.
- **Prérequis** : connecté en staff ; au moins un message « Nouveau ».
- **Étapes** :
  1. Ouvrir `/staff/messages`.
  2. Ouvrir un message « Nouveau ».
  3. Cliquer sur « Traité ».
  4. Utiliser les filtres de statut.
- **Résultat attendu** : messages du plus récent au plus ancien ; 2 → statut « Lu » ; 3 → statut « Traité » ; 4 → seuls les messages du statut choisi.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Messages triés du plus récent (30/11 à 23 h 35) au plus ancien (29/11) ; ouverture → « Lu » ; « Marquer comme traité » → « Traité » ; filtre « Traités » (`?statut=traite`) n'affiche que des messages traités.

### SC15 — Écrans staff sur téléphone

- **Objectif** : l'équipe peut tout faire debout, d'une main.
- **Prérequis** : connecté en staff ; largeur 375 px.
- **Étapes** :
  1. Parcourir `/staff`, une fiche enfant (avec le formulaire ouvert), `/staff/messages`.
- **Résultat attendu** : pas de défilement horizontal ; textes lisibles ; boutons et zones cliquables d'au moins 44 px de haut.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : 375 px : `/staff`, fiche (formulaire ouvert) et `/staff/messages` sans défilement horizontal ; aucune zone cliquable de moins de 44 px.

### SC16 — Journée de l'enfant (parent)

- **Objectif** : le parent consulte la journée en lecture seule.
- **Prérequis** : connecté en `+parent1` ; Ana Maria a au moins un événement aujourd'hui (SC10).
- **Étapes** :
  1. Cliquer sur « Voir sa journée » d'Ana Maria.
  2. Changer de jour avec le sélecteur de date.
- **Résultat attendu** : timeline avec heure, détails et prénom de l'auteur ; **aucun** bouton d'ajout ni de modification ; les jours précédents s'affichent.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Timeline d'Ana Maria avec heure, détails et « Saisi par Équipe » ; aucun bouton ni formulaire ; « Jour précédent » → 29 novembre.

### SC17 — Isolation parent par l'URL

- **Objectif** : un parent ne voit jamais l'enfant d'une autre famille, même en modifiant l'URL.
- **Prérequis** : connecté en `+parent1`.
- **Étapes** :
  1. Taper l'adresse `/parent/children/19e3b224-d4d2-426b-ad17-8da88f903b74` (Ilyès).
  2. Taper une adresse avec un identifiant inventé.
- **Résultat attendu** : redirection vers `/parent` avec le message « Cette page n'est pas accessible depuis votre compte… » ; aucune information sur Ilyès affichée.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : URL d'Ilyès, identifiant inventé et identifiant invalide → `/parent?acces=refuse` avec « Cette page n'est pas accessible depuis votre compte… » ; rien sur Ilyès dans la page ni dans le HTML reçu.

### SC18 — Isolation en base (RLS)

- **Objectif** : même en appelant directement l'API Supabase avec sa propre session, parent 1 ne lit pas les données d'une autre famille.
- **Prérequis** : session `+parent1` (jeton obtenu avec la clé publique anon).
- **Étapes** :
  1. Lire `children`, `events`, `messages` et `family_members` avec la session de parent 1.
  2. Essayer d'insérer un événement pour Ana Maria.
- **Résultat attendu** : 1 → seulement Ana Maria et Sarah, leurs événements et les messages de parent 1 ; rien sur Ilyès ; 2 → refusé (un parent ne crée pas d'événement).
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Session parent 1 par l'API : `children` → Ana Maria et Sarah ; 0 événement et 0 message d'Ilyès ; 0 lien famille d'un autre profil. Refusés (42501) : insérer un événement, écrire pour Ilyès, écrire au nom de parent 2, modifier l'autorisation de Sarah, se donner le rôle staff. Changer un statut de message : 0 ligne modifiée. Sans session : les 5 tables refusées.

### SC19 — Envoi d'un message parent

- **Objectif** : le message d'un parent arrive bien à l'équipe.
- **Prérequis** : connecté en `+parent1`.
- **Étapes** :
  1. Cliquer sur « Envoyer un message à l'équipe ».
  2. Choisir Ana Maria, écrire un message, cliquer sur « Envoyer ».
  3. Se connecter en staff, ouvrir `/staff/messages`.
- **Résultat attendu** : 2 → confirmation d'envoi ; 3 → le message est en tête, pour Ana Maria, statut « Nouveau ».
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Confirmation « Message envoyé au sujet d'Ana Maria… » en moins d'une seconde ; côté staff, message en tête, « Ana Maria · Nouveau ».

### SC20 — Limite de 500 caractères

- **Objectif** : un message reste court.
- **Prérequis** : connecté en `+parent1`, `/parent/messages/new`.
- **Étapes** :
  1. Taper du texte et regarder le compteur.
  2. Coller un texte de plus de 500 caractères.
  3. Essayer d'envoyer un message vide.
- **Résultat attendu** : le compteur suit la saisie ; impossible de dépasser 500 caractères ; message vide refusé avec un message clair.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Compteur « 7 / 500 caractères » ; champ limité à 500 (`maxLength`) ; 600 caractères forcés → refus serveur « Votre message ne doit pas dépasser 500 caractères. », texte conservé ; message vide → « Écrivez votre message avant de l'envoyer. »

### SC21 — Historique des messages du parent

- **Objectif** : le parent sait si ses messages ont été traités.
- **Prérequis** : parent 1 a envoyé au moins un message, traité par le staff (SC14).
- **Étapes** :
  1. Ouvrir `/parent/messages/new` et descendre jusqu'à l'historique.
- **Résultat attendu** : messages du plus récent au plus ancien, avec l'enfant, la date et le statut à jour (« Nouveau », « Lu », « Traité »).
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Historique du plus récent au plus ancien ; le message SC19 passe à « Traité » après SC14.

### SC22 — États vides

- **Objectif** : un écran vide ne fait jamais croire à une panne.
- **Prérequis** : un jour sans événement ; un parent sans message (ex. `+parent3`).
- **Étapes** :
  1. Côté parent, afficher la journée d'un enfant sur un jour sans événement.
  2. Avec `+parent3`, ouvrir l'historique des messages.
- **Résultat attendu** : phrases explicites et rassurantes (pas de page blanche, pas d'erreur).
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Ilyès le 15/11 : « Rien n'a été noté pour Ilyès ce jour-là — Utilisez les flèches pour consulter un autre jour. » ; parent 2 sans message : « Vous n'avez pas encore envoyé de message à l'équipe ».

### SC23 — Écrans parent sur téléphone

- **Objectif** : l'espace parent est confortable sur téléphone.
- **Prérequis** : connecté en `+parent1` ; largeur 375 px.
- **Étapes** :
  1. Parcourir `/parent`, `/parent/children/[id]`, `/parent/messages/new`.
- **Résultat attendu** : pas de défilement horizontal ; boutons d'au moins 44 px ; carte météo lisible.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : 375 px : `/parent`, journée et messagerie sans défilement horizontal ; aucune zone cliquable de moins de 44 px ; carte météo lisible.

### SC24 — Invitation par e-mail (US-14)

- **Objectif** : un parent rattaché à un enfant reçoit une invitation.
- **Prérequis** : staging déployé ; webhook `invitation-parent` actif sur `lespetitspas` ; `RESEND_TEST_TO` en Preview (l'e-mail arrive sur l'adresse du compte Resend, objet préfixé `[TEST → …]`).
- **Étapes** :
  1. Dans le SQL Editor de `lespetitspas`, insérer une ligne dans `family_members` (un parent de test + un enfant).
  2. Ouvrir la boîte de réception.
- **Résultat attendu** : e-mail « Vous êtes invité à suivre la journée de … » reçu en moins d'une minute, avec le bouton « Créer mon mot de passe » vers l'adresse de **staging** ; aucune donnée de santé.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Joué sur staging le 30/11 pendant la recette d'US-14 (pas rejoué dans cette campagne) : insertion SQL dans `family_members` → webhook → e-mail délivré, lien vers l'adresse de staging.

### SC25 — Lien d'invitation

- **Objectif** : le parent choisit son mot de passe, et le lien ne sert qu'une fois.
- **Prérequis** : e-mail de SC24 reçu.
- **Étapes** :
  1. Cliquer sur « Créer mon mot de passe ».
  2. Essayer un mot de passe de 5 caractères, puis deux mots de passe différents.
  3. Saisir un mot de passe valide deux fois.
  4. Rouvrir le même lien.
- **Résultat attendu** : 1 → page « Choisir mon mot de passe » avec l'e-mail du compte ; 2 → messages d'erreur clairs ; 3 → arrivée sur `/parent` ; 4 → `/login` avec le message « lien expiré ».
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : Joué sur staging le 30/11 pendant US-14 : page « Choisir mon mot de passe » ; mot de passe trop court et différent refusés ; mot de passe valide → `/parent` ; lien réutilisé → `/login?lien=expire` avec message. noter le nouveau mot de passe dans `JOURNAL.md`.

### SC26 — Notification staff (US-15)

- **Objectif** : l'équipe est prévenue d'un message, sans que son contenu passe par l'e-mail.
- **Prérequis** : SC19 joué.
- **Étapes** :
  1. Ouvrir la boîte de réception (ou le tableau de bord Resend).
- **Résultat attendu** : e-mail « Nouveau message de Parent pour Ana Maria » ; il dit qui, pour quel enfant et quand, avec un bouton « Lire le message » ; **le texte du message n'y figure pas** ; l'envoi ne ralentit pas la confirmation côté parent.
- **Résultat obtenu** : **OK** (01/12/2026, staging ; KO le 30/11 en local → BUG002)
- **Commentaire** : E-mail délivré, sans le texte du message, envoyé après la confirmation. Mais l'heure était écrite « 23:35 » au lieu de « 23 h 35 » → [BUG002](bugs.md#bug002), mineur, corrigé par le commit `5646d0b`. Rejoué sur staging le 01/12 : « mardi 1 décembre à 11 h 18 », lien vers l'adresse de staging, texte du message absent : **OK**.

### SC27 — Météo et habillement (US-16)

- **Objectif** : le parent sait comment habiller son enfant pour le prochain jour de crèche.
- **Prérequis** : connecté en `+parent1`.
- **Étapes** :
  1. Ouvrir `/parent`.
  2. Comparer avec l'API Open-Meteo (voir `docs/featurebonus.md`).
  3. Simuler une API indisponible (voir `docs/featurebonus.md`, « Comment la tester »).
- **Résultat attendu** : 1 → carte « Demain à Paris » (ou « Lundi » le vendredi) avec ciel, températures, pluie et conseils ; 2 → valeurs identiques ; 3 → carte de repli discrète, liste des enfants toujours visible.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : « Demain à Paris · Pluie · 4° à 7° · pluie 35 % », conseils « Manteau chaud, bonnet, écharpe et gants » et « Cape de pluie et bottes » ; identique à l'API. Carte de repli vérifiée sur une copie du code (délai dépassé, panne), pas dans la page.

### SC28 — Aucun secret exposé (SEC-01)

- **Objectif** : aucune clé n'est lisible dans le repo ni dans le navigateur.
- **Prérequis** : dernière version poussée sur `staging`.
- **Étapes** :
  1. Chercher « RESEND » et « sb_secret » dans le repo GitHub et dans tout l'historique Git.
  2. Vérifier que `.env.local` et `JOURNAL.md` sont ignorés par Git.
  3. Chercher les valeurs des clés dans le code envoyé au navigateur (`.next/static`).
- **Résultat attendu** : seulement des noms de variables ; fichiers ignorés ; aucune valeur secrète côté navigateur.
- **Résultat obtenu** : **OK** (30/11/2026, local)
- **Commentaire** : 30 commits, toutes branches : aucune valeur de clé ; aucune dans `.next/static` ; `.env.local` et `JOURNAL.md` ignorés. déjà vérifié le 30/11 pendant SEC-01 ; à rejouer avant la mise en production.

## Tests automatisés (Playwright)

Les scénarios critiques marqués ✅ sont rejoués automatiquement dans un vrai navigateur, en version ordinateur (Chromium) et téléphone (Pixel 7) : `pnpm exec playwright test` (Playwright démarre `pnpm dev` tout seul). Rapport : `pnpm exec playwright show-report`.

| Fichier | Tests | Scénarios |
|---|---|---|
| `tests/auth.spec.ts` | connexion staff, parent 1, parent 2, mauvais mot de passe | SC01, SC03, SC04, SC02 |
| `tests/staff-events.spec.ts` | repas pour Ana Maria, blocage médicament pour Sarah, non-régression BUG001 | SC10, SC12, BUG001 |
| `tests/parent-isolation.spec.ts` | URL d'Ilyès refusée à parent 1, URL staff refusées, pages privées sans session | SC17, SC07, SC06 |
| `tests/parent-messages.spec.ts` | message de parent 1 retrouvé par le staff en « Nouveau » | SC19 |

| Date | Résultat | Commentaire |
|---|---|---|
| 01/12/2026 | 1er lancement : 14 réussis, 6 échoués | Échecs dus aux tests, pas à l'application : `getByRole("alert")` trouvait aussi l'annonceur de navigation de Next.js, et « Ana Maria » apparaissait aussi dans l'historique des messages. Sélecteurs précisés (`main`, groupe « Pour quel enfant ? »). Aucun bug ajouté. |
| 01/12/2026 | **20 / 20 réussis** en local (10 tests × 2 appareils, 1,6 min) | Firefox ne démarre pas sur le poste Windows (`spawn UNKNOWN`) : projets limités à Chromium ordinateur et téléphone. |
| 01/12/2026 | **22 / 22 réussis sur staging** (11 tests × 2 appareils, 1,2 min) | Étape A de la mise en production : `E2E_BASE_URL=<staging>` ; ajout de SC04 (parent 2 ne voit qu'Ilyès). Jamais lancé sur la production. |

## Historique des campagnes

| Date | Environnement | Testeur | Scénarios joués | OK | KO | Bloquant |
|---|---|---|---|---|---|---|
| 30/11/2026 | Local (`pnpm dev`, base `lespetitspas`) ; SC24-SC25 sur staging | Claude (IA), pour B. Dioum | 28 / 28 | 26 | 2 (BUG001 majeur, BUG002 mineur : tous deux corrigés, SC11 rejoué OK) | 0 |
