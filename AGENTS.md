# AGENTS.md — Les Petits Pas

Mode d'emploi du projet pour l'agent IA. Lis ce fichier en entier au début de chaque session, avant d'écrire du code.

## 1. Le projet

Application web de la crèche associative « Les Petits Pas » (30 enfants, 3 sections : Bébés, Moyens, Grands). Elle remplace les fiches papier :

- **l'équipe (rôle `staff`)** saisit les événements de la journée de chaque enfant (repas, sieste, activité, médicament, incident) et traite les messages des parents ;
- **les parents (rôle `parent`)** consultent la journée de leurs enfants, en lecture seule, et écrivent à l'équipe.

Interface entièrement en français, pensée d'abord pour téléphone (l'équipe l'utilise debout, d'une main).

Documents de référence, à lire avant toute fonctionnalité :

- `backlog.md` : le Product Backlog, la liste de tout ce qui est à construire (ID, User Story, critères d'acceptation, statut) ;
- `docs/design/script-figma-make.md` : la charte « Nuage » et la description des 7 écrans ;
- prototype de référence : https://smoky-limb-33567625.figma.site

## 2. Product Backlog : règle de mise à jour (obligatoire)

`backlog.md` doit toujours refléter l'état réel du projet. **Tu le mets à jour toi-même, sans attendre qu'on te le demande.**

1. **Avant de commencer** une tâche, retrouve la ligne correspondante dans `backlog.md` (par son ID, par exemple `US-01`) et relis ses critères d'acceptation et ses dépendances.
2. **Au démarrage**, passe la colonne Statut de cette ligne de « À faire » à « En cours ».
3. **À la fin**, quand tous les critères d'acceptation sont remplis et que `pnpm lint` et `pnpm build` passent, passe le Statut à « Terminé ».
4. Si seulement une partie des critères est remplie, laisse « En cours » et dis clairement ce qu'il reste.
5. Si la tâche demandée n'existe pas dans le backlog, ajoute une ligne dans la bonne phase (nouvel ID à la suite, les 7 colonnes remplies, statut « En cours »), puis signale-le.
6. Les seuls statuts autorisés sont : **À faire**, **En cours**, **Terminé** (avec accents, sans autre variante).
7. Dans ta réponse finale, indique toujours quelle ligne tu as modifiée et son nouveau statut, par exemple : « backlog.md : US-01 → Terminé ».

Ne modifie jamais les colonnes ID, User Story ou Critères d'acceptation d'une ligne existante sans l'accord explicite de l'utilisateur : ce sont des décisions produit.

## 2 bis. Cahier de recette : règle de mise à jour (obligatoire)

`docs/recette/cahierrecette.md` liste les scénarios de recette (SC01, SC02…) avec, pour chacun : objectif, prérequis, étapes, résultat attendu, résultat obtenu, commentaire.

1. **À chaque scénario joué**, ou **dès qu'un comportement de l'application change**, mets à jour `docs/recette/cahierrecette.md` : colonne « Résultat obtenu » de la synthèse et fiche détaillée (**OK**, **KO** ou **Bloquant**), commentaire, et capture d'écran si KO (dans `docs/recette/captures/`).
2. Un scénario KO renvoie vers le bug correspondant de `docs/recette/bugs.md`.
3. Ajoute une ligne à « Historique des campagnes » à la fin de chaque campagne (date, environnement, nombre de scénarios OK / KO / Bloquant).
4. Ne supprime ni ne réécris un scénario sans l'accord de l'utilisateur : c'est lui qui garde la main sur les scénarios. Tu peux en proposer de nouveaux.
5. Puis propose le commit : `git add docs/recette/ && git commit -m "docs: maj cahier de recette"`.

## 2 ter. Tableau de bugs : règle de mise à jour (obligatoire)

`docs/recette/bugs.md` recense uniquement les anomalies (BUG001, BUG002…).

1. **À chaque bug détecté ou corrigé**, mets à jour `docs/recette/bugs.md` : description en une phrase, page concernée, comportement attendu, comportement observé, sévérité (**Bloquant**, **Majeur** ou **Mineur**), statut (**Nouveau**, **En cours** ou **Corrigé**) et ID du commit ou de la PR de correction.
2. Propose la sévérité ; c'est l'utilisateur qui la valide, ainsi que la priorité.
3. Un bug **Bloquant** ou **Majeur** se corrige sur une branche dédiée (`fix/bugXXX-…`), créée depuis `staging`, testée, puis fusionnée dans `staging` avec l'accord de l'utilisateur.
4. Mets aussi à jour le scénario concerné dans `docs/recette/cahierrecette.md` (KO, puis OK une fois rejoué).
5. Puis propose le commit : `git add docs/recette/ && git commit -m "docs: maj tableau de bugs"`.

## 2 quater. PV de recette : règle de mise à jour (obligatoire)

Génère et maintiens `docs/recette/pvrecette.md` en synthétisant `docs/recette/cahierrecette.md` et `docs/recette/bugs.md` :

1. **Version** : date, version testée (commit), environnements, navigateurs, testeur.
2. **Fonctionnalités couvertes** : chaque fonctionnalité avec ses scénarios, ses tests Playwright et son statut (OK / KO).
3. **Bugs résiduels** : bugs non corrigés, avec leur sévérité et leur justification.
4. **Risques connus** : ce qui pourrait poser problème en production.
5. **Laisse vides la ligne « Décision » et la « Justification »** : la décision Go / Go conditionnel / NoGo et son argumentation appartiennent à l'utilisateur, qui tranche et signe. Ne propose pas de décision à sa place.
6. Mets le PV à jour après chaque campagne de recette, chaque bug corrigé ou chaque risque levé, puis propose le commit : `git add docs/recette/ && git commit -m "docs: maj PV de recette"`.

## 3. Stack

- **Next.js 16** (App Router, dossier `src/`, TypeScript, Turbopack) : voir le bloc « This is NOT the Next.js you know » en bas de ce fichier.
- **React 19**.
- **Tailwind CSS 4** : styles dans `src/app/globals.css`, pas de fichier `tailwind.config`.
- **ShadCN UI** (style `radix-nova`, icônes `lucide-react`).
- **Supabase** : authentification e-mail / mot de passe, base PostgreSQL, sécurité par RLS (Row Level Security).
- **Resend** : envoi d'e-mails (phase 7).
- **Vercel** : hébergement et déploiement automatique.
- **pnpm** : gestionnaire de paquets. N'utilise jamais `npm` ni `yarn`.

## 4. Structure du projet

```
lespetitspas/
├── AGENTS.md                # ce fichier
├── backlog.md               # Product Backlog (à tenir à jour)
├── docs/
│   └── design/              # charte et script Figma Make
├── public/                  # images et fichiers statiques
├── src/
│   ├── app/                 # routes (App Router)
│   │   ├── layout.tsx       # mise en page commune, polices
│   │   ├── globals.css      # Tailwind et couleurs de la charte
│   │   ├── login/           # /login
│   │   ├── staff/           # /staff, /staff/children/[id], /staff/messages
│   │   └── parent/          # /parent, /parent/children/[id], /parent/messages/new
│   ├── components/
│   │   └── ui/              # composants ShadCN (générés)
│   └── lib/
│       ├── utils.ts         # fonction cn() de ShadCN
│       └── supabase/        # clients Supabase (navigateur et serveur)
└── supabase/                # migrations SQL et seed (phase 4)
```

Les dossiers `login/`, `staff/`, `parent/`, `lib/supabase/` et `supabase/` sont prévus et seront créés au fil des phases.

Routes de l'application :

| Route | Rôle | Contenu |
|---|---|---|
| `/login` | tous | connexion e-mail / mot de passe |
| `/staff` | staff | liste des enfants, recherche, filtre par section |
| `/staff/children/[id]` | staff | fiche enfant, timeline du jour, ajout d'événement |
| `/staff/messages` | staff | messages des parents, statuts nouveau / lu / traité |
| `/parent` | parent | ses enfants uniquement |
| `/parent/children/[id]` | parent | journée de l'enfant, lecture seule |
| `/parent/messages/new` | parent | écrire à l'équipe (500 caractères max) et historique |

`/` sans session redirige vers `/login`. Un parent qui tape une URL `/staff…` est renvoyé vers `/parent`.

## 5. Commandes : exécuter, tester, builder

| Action | Commande |
|---|---|
| Installer les dépendances | `pnpm install` |
| Lancer en local | `pnpm dev`, puis ouvrir http://localhost:3000 |
| Vérifier le code (lint) | `pnpm lint` |
| Builder comme en production | `pnpm build` |
| Ajouter un composant ShadCN | `pnpm dlx shadcn@latest add <composant>` |
| Lancer les tests end-to-end | `pnpm exec playwright test` (démarre `pnpm dev` ; comptes `E2E_*` dans `.env.local`) |
| Voir le rapport des tests | `pnpm exec playwright show-report` |
| Lancer les tests sur staging | `E2E_BASE_URL=<URL de staging>` + `VERCEL_AUTOMATION_BYPASS_SECRET` dans l'environnement, puis `pnpm exec playwright test` (jamais sur la production) |

Avant de déclarer une tâche terminée :

1. `pnpm lint` et `pnpm build` passent sans erreur ;
2. la page est vérifiée dans le navigateur en local, en largeur téléphone (390 px) et ordinateur ;
3. le statut est mis à jour dans `backlog.md` (section 2).

## 6. Environnements et Git

| Environnement | Branche | URL | Base Supabase |
|---|---|---|---|
| Local | (ta branche) | http://localhost:3000 | `lespetitspas` (test) |
| Staging (Preview) | `staging` | https://lespetitspas-git-staging-letube.vercel.app | `lespetitspas` (test) |
| Production | `main` | https://lespetitspas-virid.vercel.app | `lespetitspas-prod` |

- On travaille sur `staging`. Ne jamais commiter ni pousser directement sur `main`.
- `staging` → `main` uniquement par une pull request relue.
- Ne commite et ne pousse que lorsque l'utilisateur le demande.
- Messages de commit courts en anglais, au format Conventional Commits : `feat:`, `fix:`, `docs:`, `chore:`, `test:`. Exemple : `feat: add login page (US-01)`.

## 7. Conventions de style et patterns

- **Langue** : tout le texte visible est en français (accents corrects, guillemets « »). Noms de variables, de fichiers et de tables en anglais.
- **Composants** : Server Components par défaut. `"use client"` seulement quand il faut de l'interactivité (formulaire, compteur, filtre).
- **Écritures en base** : par des Server Actions (`"use server"`), jamais par une clé secrète côté navigateur.
- **Sécurité** : chaque règle d'accès est appliquée deux fois : dans l'interface (redirection) **et** dans la base (RLS). L'interface seule ne suffit jamais.
- **Règle de construction des écrans (obligatoire)** : tous les écrans sont construits avec les composants ShadCN (`src/components/ui/`, ajoutés avec `pnpm dlx shadcn@latest add <composant>`) et respectent la charte « Nuage » ci-dessous, déjà configurée dans `src/app/globals.css`. Utilise les couleurs du thème (`bg-primary`, `text-muted-foreground`, `border-border`…) plutôt que des couleurs écrites en dur.
- **UI** : réutiliser les composants de `src/components/ui/` avant d'en créer un nouveau. Combiner les classes avec `cn()` de `@/lib/utils`.
- **Clients Supabase** : `@/lib/supabase/server` dans les Server Components et Server Actions ; `@/lib/supabase/client` seulement dans un Client Component qui en a besoin. Schéma exact des tables : `docs/datamodel.md`.
- **Imports** : toujours par l'alias `@/` (par exemple `@/components/ui/button`), jamais par `../../`.
- **Charte « Nuage »** (détails dans `docs/design/script-figma-make.md`) :
  - principale `#2A72B8` (texte blanc) ; bleu clair `#E6F3FC` (texte `#1F5F99`) ;
  - fond de page `#F4F7FA` ; cartes `#FFFFFF`, bordure `#DDE3EA` ;
  - texte `#1F2A37`, texte secondaire `#5B6B7C` ;
  - succès `#2F7D5B`, attention `#C2410C`, danger `#B42318` ;
  - sections : Bébés `#CFE8F7`, Moyens `#D9E2F5`, Grands `#D7ECE6` ;
  - polices : Nunito (titres), Inter (textes) ;
  - coins arrondis 12 px, zones cliquables d'au moins 44 px de haut.
- **Messages d'erreur** : explicites et en français, par exemple « E-mail ou mot de passe incorrect. » Ne jamais afficher une erreur technique brute à l'utilisateur.
- **Dates et heures** : format français, heures sans secondes (`12 h 10`).

## 8. Exemples concrets à reproduire

**Exemple 1 : demande d'une fonctionnalité**

> Utilisateur : « Construis la page de login, c'est la ligne US-01 du Product Backlog. »

Ce que fait l'agent :

1. lit la ligne `US-01` dans `backlog.md` et passe son Statut à « En cours » ;
2. crée `src/app/login/page.tsx` avec les composants ShadCN (champ, bouton, carte) aux couleurs de la charte ;
3. branche la connexion Supabase, affiche « E-mail ou mot de passe incorrect. » en cas d'échec, redirige un `staff` vers `/staff` et un `parent` vers `/parent` ;
4. lance `pnpm lint` et `pnpm build`, vérifie la page dans le navigateur ;
5. passe `US-01` à « Terminé » dans `backlog.md` ;
6. termine sa réponse par : « backlog.md : US-01 → Terminé ».

**Exemple 2 : modification d'une ligne du backlog**

Avant :

```
| US-01 | En tant qu'utilisateur, je veux me connecter … | profiles | … | À faire | DATA-03, DATA-05 | … |
```

Après le démarrage de la tâche :

```
| US-01 | En tant qu'utilisateur, je veux me connecter … | profiles | … | En cours | DATA-03, DATA-05 | … |
```

Seule la colonne Statut change. Le reste de la ligne reste identique.

**Exemple 3 : composant aux couleurs de la charte**

```tsx
import { Button } from "@/components/ui/button";

export function SendButton() {
  return (
    <Button className="h-11 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
      Envoyer
    </Button>
  );
}
```

## 9. Ce qu'il ne faut JAMAIS modifier ni faire

- **Ne jamais commiter de secret.** `.env.local` et tous les fichiers `.env*` restent hors de Git.
- **La clé `service_role` de Supabase** n'apparaît jamais dans le code, dans GitHub, ni dans une variable `NEXT_PUBLIC_…`. Elle reste uniquement dans les variables d'environnement serveur de Vercel.
- **Ne pas toucher** à la base `lespetitspas-prod` ni aux variables Vercel de Production sans demande explicite. Ne jamais toucher à un autre projet Supabase que `lespetitspas` et `lespetitspas-prod`.
- **Ne pas modifier** à la main les fichiers générés : `pnpm-lock.yaml`, `next-env.d.ts`, `src/components/ui/*` (on les régénère avec la commande ShadCN).
- **Ne pas supprimer** le bloc `nextjs-agent-rules` en bas de ce fichier.
- **Ne pas désactiver la RLS** sur une table, même pour « tester vite ».
- **Ne pas ajouter** d'écran que les spécifications excluent : pas d'écran d'inscription, pas de création d'enfant (les enfants sont créés par script SQL), pas d'écran d'invitation des parents.
- **Ne pas changer** la stack (framework, gestionnaire de paquets, librairie UI) sans accord.
- **Ne jamais pousser sur `main`** ni fusionner une pull request sans accord.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
