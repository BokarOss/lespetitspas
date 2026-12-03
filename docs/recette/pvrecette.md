# PV de recette — Les Petits Pas

Procès-verbal de recette : il synthétise [`cahierrecette.md`](cahierrecette.md) et [`bugs.md`](bugs.md) pour décider si l'application peut être mise en production.

Ce document est préparé et tenu à jour par l'IA (règle dans `AGENTS.md`, section 2 quater). **La décision et sa justification appartiennent à B. Dioum**, qui les valide et signe le PV. La décision ci-dessous a été choisie par B. Dioum ; le texte de la justification a été rédigé par l'IA à sa demande.

## 1. Version

| Élément | Valeur |
|---|---|
| Date | 01/12/2026 |
| Version testée | branche `staging`, commit `fb802fb` (correctifs BUG001 et BUG002 inclus : `5646d0b`) |
| Environnements testés | Local (`pnpm dev`, base Supabase `lespetitspas`) ; staging https://lespetitspas-git-staging-letube.vercel.app pour les e-mails d'invitation (SC24, SC25) |
| Navigateurs | Chromium ordinateur et téléphone 375 px (recette manuelle et Playwright) ; WebKit seulement pour l'exemple d'installation ; Firefox non testé (ne démarre pas sur le poste) |
| Testeur | Claude (IA), pour B. Dioum |
| Campagne | 28 scénarios manuels (30/11/2026) + tests Playwright : 20 / 20 en local et 22 / 22 sur staging (01/12/2026) |

## 2. Fonctionnalités couvertes

| Fonctionnalité | Backlog | Scénarios | Playwright | Statut |
|---|---|---|---|---|
| Connexion, erreurs, session, déconnexion | US-01 | SC01, SC02, SC05 | SC01, SC02 | **OK** |
| Pages protégées et séparation staff / parent | US-01, DATA-04 | SC06, SC07 | SC06, SC07 | **OK** |
| Liste des enfants, recherche, filtre | US-02 | SC08 | SC01 | **OK** |
| Fiche enfant (allergies, autorisation, parents, timeline, date) | US-03 | SC09 | — | **OK** |
| Saisie des événements (repas, sieste, activité, incident) | US-04 | SC10, SC11 | SC10, BUG001 | **OK** (BUG001 corrigé) |
| Blocage médicament sans autorisation / confirmation obligatoire | US-05 | SC12, SC13 | SC12 | **OK** |
| Messagerie staff (tri, lu, traité, filtres) | US-06 | SC14 | — | **OK** |
| Écrans staff sur téléphone | US-07 | SC15 | projet `mobile` | **OK** |
| Accueil parent : uniquement ses enfants | US-08 | SC03, SC04 | SC03 | **OK** |
| Journée de l'enfant en lecture seule, jours précédents | US-09 | SC16 | — | **OK** |
| Envoi d'un message (500 caractères, confirmation) | US-10 | SC19, SC20 | SC19 | **OK** |
| Historique des messages du parent | US-11 | SC21 | — | **OK** |
| Isolation : URL d'un autre enfant | US-12 | SC17 | SC17 | **OK** |
| Isolation en base (RLS), y compris par l'API | DATA-04 | SC18 | — | **OK** |
| États vides | US-13 | SC22 | — | **OK** |
| Écrans parent sur téléphone | US-08 à US-11 | SC23 | projet `mobile` | **OK** |
| Invitation par e-mail et choix du mot de passe | US-14 | SC24, SC25 | — | **OK** (staging, 30/11) |
| Notification e-mail au staff, sans le contenu du message | US-15 | SC26 | — | **OK** (BUG002 corrigé, vérifié sur staging le 01/12) |
| Bonus : météo et conseils d'habillement | US-16 | SC27 | — | **OK** |
| Aucun secret dans le repo ni dans le navigateur | SEC-01 | SC28 | — | **OK** |

Bilan : **20 fonctionnalités sur 20 OK** ; 28 scénarios joués, 26 OK au premier passage puis 28 / 28 OK après correction ; tests Playwright 20 / 20 en local et 22 / 22 sur staging.

## 3. Bugs résiduels

| ID | Sévérité | Statut | Justification |
|---|---|---|---|
| — | — | — | **Aucun bug ouvert.** BUG001 (majeur) et BUG002 (mineur) sont corrigés par `5646d0b`, fusionné dans `staging` (`037569c`). BUG001 est rejoué (SC11) et couvert par un test Playwright de non-régression. |

Bugs bloquants ouverts : **0** · majeurs ouverts : **0** · mineurs ouverts : **0**.

## 4. Risques connus

| # | Risque | Impact | Action prévue |
|---|---|---|---|
| R1 | **Expéditeur Resend non vérifié** : avec `onboarding@resend.dev`, Resend n'envoie qu'à l'adresse du compte (erreur 403 pour les autres, constaté le 30/11). | En production, les invitations (US-14) et les notifications staff (US-15) **ne partiront pas** aux vraies adresses. | Vérifier un domaine dans Resend et changer `RESEND_FROM_EMAIL` en Production. |
| R2 | ~~Base de production pas encore complète~~ | Levé le 03/12 : scripts `07`, `08` et `09` rejoués sur `lespetitspas-prod`, webhook `invitation-parent` créé, 3 comptes et 3 enfants de démonstration en place. 3 tests de production OK (équipe crée un repas ; Camille Martin ne voit qu'Ana Maria et Sarah ; Karim Benali ne voit qu'Ilyès et l'accès aux autres enfants est refusé). | — |
| R3 | **Clé `service_role` de Production invérifiable** : variable de type Secret dans Vercel, valeur non réaffichable. | Si la clé de test y avait été collée, les e-mails de production liraient la mauvaise base (échec). | Vérifier par un envoi réel après la mise en production. |
| R4 | ~~BUG002 pas encore revérifié sur un vrai e-mail~~ | Levé le 01/12 : e-mail reçu sur staging au format « 11 h 18 ». | — |
| R5 | **Tests automatiques GitHub sans secrets** : le workflow Playwright échoue tant que les 6 secrets ne sont pas ajoutés au dépôt. | Pas de contrôle automatique à chaque push. | Ajouter les secrets (Settings → Secrets and variables → Actions). |
| R6 | **Couverture navigateur partielle** : Firefox et Safari réels non testés. | Faible : application standard (Next.js, sans API propre à un navigateur). | Tester sur un iPhone réel lors de la démonstration. |
| R7 | **Météo placée à Paris** (`CRECHE_LOCATION`), adresse réelle de la crèche inconnue. | Prévisions approximatives si la crèche est ailleurs. | Mettre les coordonnées GPS réelles. |
| R8 | **Données de test** : la recette et Playwright créent des événements et messages `[E2E]` / « Recette » dans la base de **test**. | Aucun en production (base séparée). | Nettoyage possible de la base de test, sans urgence. |

## 5. Décision

**Décision :** Go conditionnel

## 6. Justification

Rappel des règles du projet :

| Décision | Conditions |
|---|---|
| **Go** | 0 bug bloquant, 0 bug majeur non corrigé, tous les scénarios MVP passent |
| **Go conditionnel** | 1 ou 2 bugs mineurs documentés, la sécurité est assurée, la fonctionnalité principale marche |
| **NoGo** | il reste un bug bloquant, ou une faille de sécurité RLS, ou une fonctionnalité MVP manquante |

**Justification :**

La campagne de recette du 30/11 et du 01/12/2026 couvre les 20 fonctionnalités du MVP (vue équipe, vue parent, messagerie, e-mails, bonus météo), et toutes sont OK. Les 28 scénarios ont été joués, et les 20 tests Playwright réussissent sur ordinateur et sur téléphone. Les deux bugs trouvés, BUG001 (majeur) et BUG002 (mineur), sont corrigés, testés et fusionnés dans staging : il ne reste aucun bug ouvert, ni bloquant, ni majeur, ni mineur. La sécurité est assurée. Un parent ne voit que ses enfants, que ce soit par l'interface, par l'URL ou directement par l'API (RLS vérifiée). La saisie d'un médicament sans autorisation parentale est bloquée à trois niveaux. Aucun secret n'est présent dans le dépôt. La mise en production est donc justifiée. Je la rends conditionnelle à cause du risque R1 : tant qu'aucun domaine n'est vérifié dans Resend, les invitations et les notifications ne peuvent pas partir vers de vraies adresses. **Condition** : vérifier un domaine dans Resend et mettre à jour `RESEND_FROM_EMAIL` avant d'inviter de vrais parents. La préparation de la base de production (R2) est terminée : le 03/12/2026, les 3 tests en production (https://lespetitspas-virid.vercel.app) sont OK, y compris le refus d'accès d'un parent à l'enfant d'un autre.

---

Signé : ____________________ (B. Dioum), le ___ / ___ / 2026
