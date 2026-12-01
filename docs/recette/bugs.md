# Tableau de bugs — Les Petits Pas

Ce tableau ne recense que les **anomalies** trouvées pendant la recette (voir [`cahierrecette.md`](cahierrecette.md)), avec leur sévérité et leur suivi jusqu'à la correction. Il est tenu à jour par l'IA (règle dans `AGENTS.md`, section 2 ter) ; la sévérité et la priorité sont validées par B. Dioum.

## Sévérités

| Sévérité | Définition | Règle |
|---|---|---|
| **Bloquant** | Fonctionnalité inutilisable ou sécurité compromise | Corrigé **avant** la mise en production |
| **Majeur** | Fonctionnalité dégradée mais contournable | Corrigé en priorité (branche de correction, test, fusion) |
| **Mineur** | Problème esthétique ou cas extrême peu probable | Peut attendre |

Statuts : **Nouveau**, **En cours**, **Corrigé** (avec l'ID du commit ou de la PR de correction).

## Synthèse

| ID | Description | Page concernée | Sévérité | Statut | Correction | Scénario |
|---|---|---|---|---|---|---|
| BUG001 | Après une erreur de saisie, le formulaire d'événement est entièrement vidé | `/staff/children/[id]` (formulaire « Ajouter un événement ») | Majeur | Corrigé | commit `5646d0b` (branche `fix/bug001-bug002`, fusionnée dans `staging` par `037569c`) | SC11 |
| BUG002 | Heure au format « 23:35 » dans l'e-mail de notification staff | E-mail US-15 (`src/lib/notifications.ts`) | Mineur | Corrigé | commit `5646d0b` (branche `fix/bug001-bug002`, fusionnée dans `staging` par `037569c`) | SC26 |

Bugs ouverts : **0 bloquant, 0 majeur, 0 mineur**.

## Détail

### BUG001

| Champ | Valeur |
|---|---|
| Description | Après une erreur renvoyée par le serveur, tous les champs du formulaire d'événement sont vidés : il faut tout ressaisir. |
| Page concernée | `/staff/children/[id]`, formulaire « Ajouter un événement » (`src/app/staff/children/[id]/event-form.tsx`) |
| Comportement attendu | Le message d'erreur s'affiche **et** la saisie reste : on corrige seulement le champ fautif. |
| Comportement observé | Sieste de 14:00 à 13:00, qualité « Agitée », note « Garder ce texte » → message « L'heure de fin doit être après l'heure de début. », puis début, fin, qualité et note vides. Même chose pour tous les types d'événement. |
| Cause | Avec `<form action={…}>`, React 19 réinitialise le formulaire après chaque envoi, même quand l'action renvoie une erreur. |
| Sévérité | **Majeur** : la saisie reste possible (contournable en ressaisissant), mais l'équipe, debout et d'une main, perd du temps et risque d'abandonner la saisie. |
| Correction | Le formulaire envoie lui-même ses données (`onSubmit` + `startTransition(() => action(data))`), sans réinitialisation automatique. Après un enregistrement réussi, le formulaire se ferme comme avant. |
| Vérification | SC11 rejoué : après l'erreur, la saisie est conservée ; la sieste corrigée s'enregistre (« De 14 h 00 à 15 h 00 · Agitée »). Lint et build OK. |
| Statut | **Corrigé** — commit `5646d0b` (branche `fix/bug001-bug002`, fusionnée dans `staging` par `037569c`) |

### BUG002

| Champ | Valeur |
|---|---|
| Description | Dans l'e-mail « Nouveau message de … », l'heure est écrite « 23:35 ». |
| Page concernée | E-mail de notification staff (US-15), `src/lib/notifications.ts` |
| Comportement attendu | Format de la charte : « lundi 30 novembre à 23 h 35 ». |
| Comportement observé | « lundi 30 novembre à 23:35 ». |
| Sévérité | **Mineur** : problème de présentation, l'information reste juste. |
| Correction | L'heure utilise `formatTime()` de `src/lib/dates.ts`, comme dans l'application. |
| Vérification | Sortie de la nouvelle mise en forme pour l'envoi du 30/11 : « lundi 30 novembre à 23 h 35 ». E-mail réel vérifié sur staging le 01/12 : « mardi 1 décembre à 11 h 18 » (SC26 OK). |
| Statut | **Corrigé** — commit `5646d0b` (branche `fix/bug001-bug002`, fusionnée dans `staging` par `037569c`) |

## Points observés, non retenus comme bugs

| Observation | Pourquoi ce n'est pas un bug |
|---|---|
| En local, le lien de l'e-mail staff mène à `http://localhost:3000` alors que le serveur de test tourne sur le port 3200 | Valeur de `NEXT_PUBLIC_APP_URL` dans `.env.local`, prévue pour `pnpm dev` (port 3000). Sur staging et en production, l'adresse est calculée automatiquement (voir `appUrl()`). |
| Un message « TEST FRAUDE : message pour Ilyès depuis parent 1 » est rattaché à Sarah | Reste d'un test de la phase 6 : le script de test changeait la valeur du bouton radio, mais React a envoyé Sarah. La tentative réelle de fraude (SC18, par l'API) est refusée par la RLS. |
| Une page chargée dans un onglet caché reste sur son squelette de chargement | Comportement du navigateur pour les onglets en arrière-plan (affichage progressif suspendu). Le HTML complet est bien envoyé par le serveur ; la page s'affiche dès que l'onglet est visible. |
