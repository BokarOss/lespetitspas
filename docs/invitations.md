# Invitation des parents (US-14)

Quand un parent est rattaché à un enfant (nouvelle ligne dans `family_members`), il reçoit un e-mail avec un lien pour choisir son mot de passe.

## Fonctionnement

```
INSERT dans family_members (SQL Editor)
  → Database Webhook Supabase « invitation-parent »
  → POST {APP_URL}/api/invitations  (en-tête Authorization: Bearer INVITATION_WEBHOOK_SECRET)
  → supabase.auth.admin.generateLink({ type: "recovery" })   (clé SUPABASE_SERVICE_ROLE_KEY)
  → e-mail envoyé par l'API Resend                            (RESEND_API_KEY, RESEND_FROM_EMAIL)
  → le parent clique → /auth/confirm (vérifie le jeton) → /mot-de-passe → /parent
```

| Fichier | Rôle |
|---|---|
| `src/app/api/invitations/route.ts` | Reçoit le webhook, vérifie le secret, ne traite que les `INSERT` sur `family_members`. |
| `src/lib/invitations.ts` | Lit le parent et l'enfant, génère le lien Supabase, rédige et envoie l'e-mail. |
| `src/lib/email.ts` | Appel à l'API Resend. |
| `src/lib/supabase/admin.ts` | Client Supabase avec la clé secrète, réservé au serveur (`server-only`). |
| `src/app/auth/confirm/route.ts` | Vérifie le jeton du lien et ouvre la session. Lien expiré → `/login?lien=expire`. |
| `src/app/mot-de-passe/` | Page « Choisir mon mot de passe » (8 caractères minimum, confirmation). |

Contenu de l'e-mail : objet « Vous êtes invité à suivre la journée de [prénom] sur Les Petits Pas », courte présentation, bouton « Créer mon mot de passe », mention RGPD. Aucune donnée de santé.

## Variables d'environnement

| Variable | Où |
|---|---|
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | `.env.local` + Vercel (Production, Preview) |
| `SUPABASE_SERVICE_ROLE_KEY` | `.env.local` (clé test) + Vercel (Preview : clé test, Production : clé prod) |
| `NEXT_PUBLIC_APP_URL` | `.env.local` seulement : sert à construire le lien de l'e-mail. Sur Vercel, inutile : Preview utilise `VERCEL_BRANCH_URL`, Production `VERCEL_PROJECT_PRODUCTION_URL` (variables système) |
| `INVITATION_WEBHOOK_SECRET` | `.env.local` + Vercel + en-tête du webhook Supabase (même valeur des deux côtés) |
| `RESEND_TEST_TO` | `.env.local` + Vercel **Preview** seulement, jamais Production : adresse du compte Resend |

Aucune de ces valeurs n'est écrite dans le code ni dans Git.

## Créer le webhook dans Supabase

Supabase > projet > **Database** > **Webhooks** > **Create a new hook** :

- Name : `invitation-parent`
- Table : `family_members`, Events : **Insert** uniquement
- Type : **HTTP Request**, Method : **POST**
- URL : `https://<domaine de l'application>/api/invitations`
- HTTP Headers : `Authorization` = `Bearer <INVITATION_WEBHOOK_SECRET>`

L'URL doit être joignable par Supabase. Les déploiements Preview (staging) sont protégés par l'authentification Vercel et répondent 401 : on ajoute alors un troisième en-tête `x-vercel-protection-bypass` = clé créée dans Vercel > Settings > Deployment Protection > Protection Bypass for Automation. Timeout du webhook : 10000 ms (le premier appel réveille la fonction Vercel).

Webhook en place sur le projet test (30/11) : URL de staging, testé de bout en bout (INSERT dans `family_members` → e-mail reçu en quelques secondes). À recréer sur `lespetitspas-prod` avec l'URL de production après la fusion dans `main`, ainsi que le script `08-service-role-emails.sql`.

Diagnostic : `select created, status_code, left(content::text, 300), error_msg from net._http_response order by created desc limit 5;`

## Tester sans webhook

Avec le serveur local lancé, simuler l'appel du webhook (le secret est lu dans `.env.local`, jamais affiché) :

```bash
SECRET=$(grep '^INVITATION_WEBHOOK_SECRET=' .env.local | cut -d= -f2-)
curl -X POST http://localhost:3200/api/invitations \
  -H "Authorization: Bearer $SECRET" -H "Content-Type: application/json" \
  -d '{"type":"INSERT","table":"family_members","record":{"profile_id":"<id parent>","child_id":"<id enfant>"}}'
```

Avec l'expéditeur `onboarding@resend.dev`, Resend n'accepte que l'adresse exacte du compte : même les alias `+parent1` sont refusés (erreur 403, constaté le 30/11). En local et en Preview, `RESEND_TEST_TO` redirige donc chaque e-mail vers l'adresse du compte, et l'objet commence par `[TEST → vrai destinataire]`. En production, avec un domaine vérifié dans Resend, cette variable est absente et l'e-mail part au vrai parent.
