# Modèle de données — Les Petits Pas

Base PostgreSQL hébergée sur Supabase. Deux projets ont la **même structure** :

- `lespetitspas` : base de test (local et staging), avec les données de test ;
- `lespetitspas-prod` : base de production, sans données de test.

Les scripts SQL sont dans [`docs/sql/`](sql/), à exécuter dans l'ordre dans Supabase > SQL Editor.

## Schéma

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "crée (trigger)"
    PROFILES ||--o{ FAMILY_MEMBERS : "est parent dans"
    CHILDREN ||--o{ FAMILY_MEMBERS : "a pour parents"
    CHILDREN ||--o{ EVENTS : "a vécu"
    PROFILES ||--o{ EVENTS : "a saisi"
    CHILDREN ||--o{ MESSAGES : "concerne"
    PROFILES ||--o{ MESSAGES : "a écrit"

    AUTH_USERS {
        uuid id PK
        text email
    }
    PROFILES {
        uuid id PK "= auth.users.id"
        text role "staff | parent (défaut parent)"
        text first_name
        text last_name
        text email
        timestamptz created_at
    }
    CHILDREN {
        uuid id PK
        text first_name
        text last_name
        date birth_date
        text section "bebes | moyens | grands"
        text allergies
        boolean medication_allowed "défaut false"
        text photo_url
        timestamptz created_at
    }
    FAMILY_MEMBERS {
        uuid profile_id PK, FK
        uuid child_id PK, FK
        timestamptz created_at
    }
    EVENTS {
        uuid id PK
        uuid child_id FK
        uuid author_id FK
        text type "repas | sieste | activite | medicament | incident"
        timestamptz occurred_at
        jsonb details
        timestamptz created_at
    }
    MESSAGES {
        uuid id PK
        uuid child_id FK
        uuid author_id FK
        text content "1 à 500 caractères"
        text status "nouveau | lu | traite"
        timestamptz created_at
    }
```

## Tables

| Table | Rôle | Points clés |
|---|---|---|
| `profiles` | Un profil par compte Supabase Auth, avec son rôle. | Relation 1-1 avec `auth.users`. Créé automatiquement par le trigger `on_auth_user_created` avec le rôle `parent` ; le staff est passé en `staff` par script. |
| `children` | Les enfants de la crèche. | Créés par script SQL, jamais par l'application. `medication_allowed` dit si l'équipe peut donner un médicament. |
| `family_members` | Lien parent ↔ enfant. | Clé primaire double (`profile_id`, `child_id`) : un parent peut avoir plusieurs enfants, un enfant deux parents. |
| `events` | Tous les événements de la journée, dans une seule table. | `type` dit de quel événement il s'agit ; `details` (jsonb) range les informations propres à chaque type. |
| `messages` | Messages des parents à l'équipe. | 500 caractères maximum ; statut `nouveau` → `lu` → `traite`. |

Contenu de `events.details` selon le type :

| `type` | Exemple de `details` |
|---|---|
| `repas` | `{"moment": "midi", "quality": "tout", "note": "..."}` — moment : matin, midi, gouter ; quality : tout, moitie, peu, rien |
| `sieste` | `{"start": "12:45", "end": "14:30", "quality": "calme", "note": "..."}` — quality : calme, agitee, reveil_precoce |
| `activite` | `{"name": "Peinture", "note": "..."}` |
| `medicament` | `{"name": "...", "dose": "...", "authorization_checked": true}` |
| `incident` | `{"kind": "chute", "severity": "leger", "note": "..."}` — kind : chute, morsure, fievre, autre ; severity : leger, modere, urgent |

L'heure de l'événement est dans `occurred_at` (pour une sieste : son heure de début). `note` est toujours facultative.

Les suppressions sont en cascade : supprimer un enfant supprime ses liens, ses événements et ses messages.

## Sécurité (RLS)

La RLS est activée sur les 5 tables. Les droits ne sont donnés qu'aux utilisateurs connectés (`authenticated`), jamais aux visiteurs anonymes (`anon`). Deux fonctions d'aide, `is_staff()` et `is_parent_of(child_id)`, évitent de répéter les règles.

| Table | Staff | Parent |
|---|---|---|
| `profiles` | lit tous les profils | lit son propre profil |
| `children` | lit tous les enfants | lit uniquement ses enfants |
| `family_members` | lit tous les liens | lit ses propres liens |
| `events` | lit tout ; saisit en son nom | lit les événements de ses enfants ; ne saisit jamais |
| `messages` | lit tout ; change uniquement le statut | lit les messages qu'il a écrits ; écrit pour l'un de ses enfants |

Règle médicament : la base refuse un événement `medicament` si l'enfant a `medication_allowed = false`.

## Scripts

| Ordre | Fichier | Contenu | Base de prod |
|---|---|---|---|
| 1 | [`01-tables.sql`](sql/01-tables.sql) | tables et index | oui |
| 2 | [`02-trigger-profiles.sql`](sql/02-trigger-profiles.sql) | création automatique du profil | oui |
| 3 | [`03-rls.sql`](sql/03-rls.sql) | droits et policies RLS | oui |
| 4 | [`04-seed-test.sql`](sql/04-seed-test.sql) | rôle staff, 3 enfants, liens parents | **non** (test seulement) |
| 5 | [`05-test-rls.sql`](sql/05-test-rls.sql) | vérification des RLS (rollback) | **non** |
| 7 | [`07-staff-first-names.sql`](sql/07-staff-first-names.sql) | prénom des auteurs staff lisible par les parents (fonction, sans ouvrir `profiles`) | oui |
| 8 | [`08-service-role-emails.sql`](sql/08-service-role-emails.sql) | lecture de `profiles` et `children` par la clé secrète, côté serveur, pour les e-mails (Phase 7) | oui |
| 9 | [`09-seed-demo-prod.sql`](sql/09-seed-demo-prod.sql) | données de **démonstration** : 3 comptes `+…prod`, 3 enfants fictifs, liens parent-enfant (Phase 8, étape G) | **production seulement** |
