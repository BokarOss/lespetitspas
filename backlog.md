# Product Backlog — Les Petits Pas

> Source : spécifications « Les Petits Pas » et phases du projet P7 (Notion OpenClassrooms).
> Statuts possibles : **À faire**, **En cours**, **Terminé**.
> Règle : l'agent IA met à jour la colonne Statut à chaque fois qu'une ligne démarre ou se termine (voir `AGENTS.md`).
> Entités du modèle de données (Phase 4) : `profiles`, `children`, `family_members`, `events`, `messages`.

## Phase 1 — Environnement de vibe coding

| ID | User Story | Entité | Critères d'acceptation | Statut | Contraintes / Dépendances | Description technique |
|---|---|---|---|---|---|---|
| ENV-01 | En tant que développeur, je veux un projet Next.js avec ShadCN afin de démarrer sur une base standard. | — | Projet créé avec `src/`, TypeScript, Tailwind ; ShadCN initialisé (Radix, preset Nova) ; `pnpm build` passe. | Terminé | — | `create-next-app` + `pnpm dlx shadcn@latest init`, gestionnaire pnpm. |
| ENV-02 | En tant que développeur, je veux trois environnements (local, staging, production) afin de ne jamais tester directement en production. | — | Branche `staging` déployée en Preview ; branche `main` déployée en Production ; local sur `localhost:3000`. | Terminé | ENV-01 | Repo GitHub `BokarOss/lespetitspas`, projet Vercel relié ; fusion staging → main par pull request uniquement. |
| ENV-03 | En tant que développeur, je veux deux bases Supabase reliées aux bons environnements afin de séparer test et données réelles. | — | `lespetitspas` utilisée en local et en Preview ; `lespetitspas-prod` utilisée en Production ; aucune clé secrète dans le code. | Terminé | ENV-02 | `.env.local` (ignoré par Git) ; variables Vercel `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` par environnement. |
| ENV-04 | En tant que chef de projet, je veux une page « Hello » en production afin de valider toute la chaîne de déploiement. | — | La page affiche « Bienvenue sur Les Petits Pas » en local, en Preview et en Production. | Terminé | ENV-02, ENV-03 | `src/app/page.tsx` ; PR #1 fusionnée dans `main`. |

## Phase 2 — Design

| ID | User Story | Entité | Critères d'acceptation | Statut | Contraintes / Dépendances | Description technique |
|---|---|---|---|---|---|---|
| DES-01 | En tant que chef de projet, je veux un prototype de l'interface fidèle aux spécifications afin de valider les écrans avant de coder. | — | 7 écrans (une route chacun) ; charte Nuage appliquée ; prototype publié par un lien public. | Terminé | Spécifications | Figma Make ; script dans `docs/design/script-figma-make.md` ; lien https://smoky-limb-33567625.figma.site |

## Phase 3 — Product Backlog et règles de l'IA

| ID | User Story | Entité | Critères d'acceptation | Statut | Contraintes / Dépendances | Description technique |
|---|---|---|---|---|---|---|
| DOC-01 | En tant que chef de projet, je veux un Product Backlog dans le repo afin de piloter tout le travail à réaliser. | — | `backlog.md` à la racine ; chaque ligne a ID, User Story, Entité, Critères d'acceptation, Statut, Contraintes / Dépendances, Description technique. | Terminé | Spécifications | Fichier Markdown versionné sur `staging` (`docs: add Product Backlog`). |
| DOC-02 | En tant que chef de projet, je veux un fichier `AGENTS.md` afin que l'IA connaisse le projet et tienne le backlog à jour seule. | — | `AGENTS.md` décrit la structure, les commandes, les conventions, des exemples et ce qu'il ne faut jamais modifier ; il contient la règle de mise à jour de `backlog.md` ; test réussi sur une ligne du backlog. | En cours | DOC-01 | Conserver le bloc `nextjs-agent-rules` généré par Next.js ; commit `docs: add AGENTS.md`. |

## Phase 4 — Données et authentification

| ID | User Story | Entité | Critères d'acceptation | Statut | Contraintes / Dépendances | Description technique |
|---|---|---|---|---|---|---|
| DATA-01 | En tant que chef de projet, je veux un modèle de données conçu à partir des besoins afin que toute l'application repose sur une base cohérente. | profiles, children, family_members, events, messages | Rôle `staff` / `parent` dans `profiles` ; un enfant relié à une ou deux familles ; un seul type de table pour tous les événements ; auteur de chaque événement stocké. | Terminé | Spécifications | Conception avec une IA de discussion (pas l'agent de l'IDE) ; justification préparée pour la soutenance. |
| DATA-02 | En tant que développeur, je veux créer les tables par script SQL afin de pouvoir rejouer exactement la même structure en production. | profiles, children, family_members, events, messages | Tables visibles dans le Table Editor de `lespetitspas`, avec clés primaires et étrangères. | Terminé | DATA-01 | Script généré par l'IA, exécuté dans le SQL Editor (pas de création à la main, pas de « Generate query »). |
| DATA-03 | En tant que développeur, je veux qu'un profil soit créé automatiquement à chaque nouveau compte afin de connaître le rôle de chaque utilisateur. | profiles | Un utilisateur créé dans Authentication → une ligne apparaît dans `profiles` avec le rôle `parent` par défaut. | Terminé | DATA-02 | Trigger SQL sur `auth.users` → insertion dans `profiles`. |
| DATA-04 | En tant que parent, je veux que personne d'autre ne voie les données de mon enfant afin de protéger sa vie privée. | children, events, messages, family_members | RLS activée (« RLS enabled ») ; un parent ne lit que ses enfants, leurs événements et ses messages ; le staff accède à tout. | Terminé | DATA-03 | Policies RLS basées sur `profiles.role` et `family_members`. Une faille ici = critère de NoGo. |
| DATA-05 | En tant que testeur, je veux trois comptes et des enfants de test afin de vérifier les règles d'accès. | profiles, children, family_members | Comptes staff, parent 1, parent 2 (alias `+` de l'adresse du compte Resend) ; staff passé en rôle `staff` ; parent 1 ne voit pas les enfants du parent 2. | Terminé | DATA-04 | Création via Add user → Create new user (pas Invite) ; script SQL de jeu de test ; mêmes comptes pour Playwright. |
| DATA-06 | En tant que chef de projet, je veux documenter le modèle afin de pouvoir l'expliquer et le maintenir. | toutes | `docs/datamodel.md` décrit tables, colonnes, types, relations et règles RLS, avec un schéma. | Terminé | DATA-01 à DATA-05 | Fusion vers `main` par pull request. |
| DATA-07 | En tant que chef de projet, je veux la même structure en production afin que la vraie crèche dispose d'une base prête. | toutes | `lespetitspas-prod` contient les mêmes tables, trigger et RLS, sans les données de test. | Terminé | DATA-06 | Rejouer uniquement les scripts de structure dans le SQL Editor de `lespetitspas-prod`. |

## Phase 5 — Vue équipe

| ID | User Story | Entité | Critères d'acceptation | Statut | Contraintes / Dépendances | Description technique |
|---|---|---|---|---|---|---|
| US-01 | En tant qu'utilisateur, je veux me connecter avec mon email et mon mot de passe afin d'accéder à mon espace. | profiles | `/login` : message d'erreur explicite si identifiants faux ; redirection staff → `/staff`, parent → `/parent` ; bouton de déconnexion sur toutes les pages ; session conservée après rafraîchissement ; `/` sans session renvoie vers `/login`. | Terminé | DATA-03, DATA-05 | Clients Supabase navigateur et serveur (App Router) ; `NEXT_PUBLIC_APP_URL` dans `.env.local` ; protection des routes côté serveur. |
| US-02 | En tant que membre de l'équipe, je veux voir la liste des enfants avec recherche et filtre afin de trouver un enfant rapidement. | children | `/staff` : tous les enfants ; recherche par nom ; filtre Toutes / Bébés / Moyens / Grands ; clic → fiche enfant. | Terminé | US-01 | Lecture `children` ; composants ShadCN (Input, Tabs, Card). |
| US-03 | En tant que membre de l'équipe, je veux consulter la fiche d'un enfant afin de voir sa situation et sa journée d'un coup d'œil. | children, family_members, events, messages | `/staff/children/[id]` : allergies, autorisation médicament, parents rattachés, messages non lus, timeline du jour avec sélecteur de date et auteur de chaque événement. | Terminé | US-02 | Requêtes filtrées par `child_id` et par date. |
| US-04 | En tant que membre de l'équipe, je veux saisir un événement en quelques gestes afin de noter la journée sans papier. | events | Types repas (qualité), sieste (début / fin), activité (type), médicament, incident (gravité) ; l'événement apparaît aussitôt dans la timeline avec mon prénom. | Terminé | US-03 | Formulaire sur la fiche enfant ; insertion dans `events` avec `author_id`. |
| US-05 | En tant que directrice, je veux bloquer la saisie d'un médicament sans autorisation parentale afin d'éviter toute erreur. | events, children | Enfant sans autorisation → message clair et enregistrement bloqué ; avec autorisation → confirmation obligatoire avant d'enregistrer. | Terminé | US-04 | Contrôle côté interface et côté serveur ; cas testé explicitement. |
| US-06 | En tant que membre de l'équipe, je veux lire et traiter les messages des parents afin de ne rien oublier. | messages | `/staff/messages` : tri du plus récent au plus ancien ; statuts nouveau, lu, traité ; ouvrir un message le passe en « lu » ; bouton « traité ». | Terminé | US-01 | Mise à jour de `messages.status`. |
| US-07 | En tant que membre de l'équipe, je veux une interface utilisable sur téléphone afin de saisir debout, d'une main. | — | Tous les écrans de l'équipe lisibles à 390 px ; zones cliquables d'au moins 44 px. | Terminé | US-02 à US-06 | Tailwind responsive ; vérification en largeur mobile. |

## Phase 6 — Vue parent et messagerie

| ID | User Story | Entité | Critères d'acceptation | Statut | Contraintes / Dépendances | Description technique |
|---|---|---|---|---|---|---|
| US-08 | En tant que parent, je veux voir uniquement mes enfants afin d'accéder vite à leur journée. | children, family_members, events | `/parent` : prénom, photo ou initiales, dernier événement du jour, bouton d'envoi de message ; parent 1 ne voit jamais les enfants du parent 2. | Terminé | US-01, DATA-04 | Lecture filtrée par les RLS. |
| US-09 | En tant que parent, je veux consulter la journée de mon enfant afin de savoir comment elle s'est passée. | events | `/parent/children/[id]` : timeline en lecture seule, sélecteur de date pour les jours précédents, prénom de l'auteur de chaque événement. | Terminé | US-08 | Même composant de timeline que US-03, sans formulaire. |
| US-10 | En tant que parent, je veux envoyer un message rapide à l'équipe afin de signaler une allergie, une mauvaise nuit ou un changement d'horaire. | messages | `/parent/messages/new` : choix de l'enfant ; 500 caractères maximum avec compteur ; confirmation d'envoi ; message visible côté équipe avec le statut « nouveau ». | Terminé | US-08 | Insertion dans `messages` ; commentaire `// TODO Phase 7 : envoyer un email Resend au staff ici`. |
| US-11 | En tant que parent, je veux retrouver mes messages envoyés afin de savoir s'ils ont été traités. | messages | Historique du plus récent au plus ancien, avec statut. | Terminé | US-10 | Lecture `messages` filtrée par l'auteur. |
| US-12 | En tant que parent, je ne dois pas pouvoir voir l'enfant d'une autre famille, même en modifiant l'URL. | children, family_members | Accès à `/parent/children/[id]` d'un autre enfant → redirection vers `/parent` avec un message clair. | Terminé | US-09, DATA-04 | Vérification côté serveur en plus des RLS. Une faille ici = NoGo. |
| US-13 | En tant que parent, je veux un message clair quand rien n'est encore saisi afin de ne pas croire à une panne. | events, messages | États vides affichés : pas d'événement aujourd'hui, pas de message envoyé. | Terminé | US-09, US-11 | Composants d'état vide. |

## Phase 7 — Services externes et bonus

| ID | User Story | Entité | Critères d'acceptation | Statut | Contraintes / Dépendances | Description technique |
|---|---|---|---|---|---|---|
| EXT-01 | En tant que développeur, je veux configurer Resend et les clés secrètes afin d'envoyer des emails en toute sécurité. | — | Test curl réussi ; variables `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NEXT_PUBLIC_APP_URL`, `SUPABASE_SERVICE_ROLE_KEY` dans `.env.local` et dans Vercel (Production / Preview). | Terminé | Compte Resend | Expéditeur `onboarding@resend.dev` (n'envoie qu'à l'adresse du compte Resend et à ses alias `+`). |
| US-14 | En tant que parent, je veux recevoir une invitation par email dès que je suis rattaché à un enfant afin de créer mon compte. | family_members | Rattachement en base → email d'invitation reçu, avec le lien de définition du mot de passe Supabase. | Terminé | EXT-01, DATA-05 | Déclencheur sur `family_members` ; API Resend ; aucun écran d'invitation côté équipe. |
| US-15 | En tant que membre de l'équipe, je veux être prévenu par email d'un nouveau message de parent afin de réagir vite. | messages | Nouveau message → email de notification reçu par l'équipe ; message visible dans `/staff/messages` avec le statut « nouveau ». | Terminé | EXT-01, US-10 | Server Action `sendMessage` + `after()` → `src/lib/notifications.ts` ; un e-mail par membre du staff ; RGPD : contenu du message jamais recopié dans l'e-mail (qui, pour quel enfant, quand + lien `/staff/messages`). |
| US-16 | En tant que parent, je veux une fonctionnalité bonus utile au quotidien. | à définir | Fonctionnalité choisie (livre du soir, météo, sorties, présences ou récapitulatif) déployée ; écran, stockage et composant associés ; `docs/featurebonus.md` explique quoi, pourquoi et comment tester. | Terminé | US-09 | Choix : **Météo et habillement**. API Open-Meteo (sans clé, aucun secret) appelée côté serveur, cache 1 h ; carte « Demain à … » sur `/parent` (`src/components/weather-card.tsx`, `src/lib/weather.ts`) ; pas de stockage en base. Cas limites gérés (délai 5 s, panne, donnée manquante). Voir `docs/featurebonus.md`. |
| SEC-01 | En tant que chef de projet, je veux qu'aucun secret ne soit dans le repo afin de livrer un projet sûr. | — | Recherche « RESEND » et clés Supabase sur GitHub : uniquement des noms de variables ; toutes les clés sont présentes dans Vercel pour staging et production. | Terminé | EXT-01 | Si une clé fuit : l'invalider immédiatement sur le service. Vérifié le 30/11 : aucune valeur secrète dans les 28 commits (toutes branches) ni dans `.next/static` ; `.env*` et `JOURNAL.md` ignorés ; Vercel : clés en Production et Preview, `RESEND_TEST_TO` en Preview seulement. Clé test exposée dans des logs le 30/11 (jamais dans Git) : remplacée. |

## Phase 8 — Tests, recette et mise en production

| ID | User Story | Entité | Critères d'acceptation | Statut | Contraintes / Dépendances | Description technique |
|---|---|---|---|---|---|---|
| QA-01 | En tant que chef de projet, je veux un cahier de recette afin de savoir quoi tester et ce qui passe. | — | `docs/recette/cahierrecette.md` : scénarios numérotés, étapes, résultat attendu et résultat obtenu ; tenu à jour par l'IA. | Terminé | Phases 5 à 7 | Règle ajoutée dans `AGENTS.md`. |
| QA-02 | En tant que chef de projet, je veux un tableau de bugs afin de suivre les anomalies jusqu'à leur correction. | — | `docs/recette/bugs.md` : page concernée, sévérité (dont « bloquant »), statut ; tenu à jour par l'IA. | Terminé | QA-01 | Règle ajoutée dans `AGENTS.md`. |
| QA-03 | En tant que développeur, je veux des tests Playwright sur les parcours critiques afin de vérifier automatiquement que rien ne casse. | — | `playwright.config.ts` (webServer `pnpm dev`, `http://localhost:3000`) ; tests dans `tests/` sur les 7 routes et les comptes de test ; `pnpm exec playwright test` passe. | Terminé | QA-01, DATA-05 | `pnpm create playwright` ; workflow `.github/workflows/playwright.yml`. |
| QA-04 | En tant que chef de projet, je veux un PV de recette afin de décider Go, Go conditionnel ou NoGo. | — | PV argumenté à partir du cahier de recette, des bugs et des tests ; aucun bug bloquant ni faille de sécurité ouverts pour un Go. | Terminé | QA-01 à QA-03 | Fichier dans `docs/recette/`. |
| QA-05 | En tant que crèche, je veux l'application en production afin de l'utiliser au quotidien. | toutes | Fusion staging → main par pull request ; l'URL de production s'ouvre en navigation privée ; aucune clé dans le repo. | Terminé | QA-04, DATA-07 | Déploiement Vercel Production relié à `lespetitspas-prod`. PR #3, #4 et #5 fusionnées ; 3 tests de production OK et page de connexion ouverte en navigation privée le 03/12. |
