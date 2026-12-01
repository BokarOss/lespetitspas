-- =====================================================================
-- Les Petits Pas — 08 : lecture serveur pour les e-mails (Phase 7, US-14 / US-15)
-- À exécuter dans Supabase > SQL Editor > New query > Run.
-- Projet : lespetitspas (test), puis rejoué tel quel sur lespetitspas-prod.
--
-- Les e-mails (invitation parent, notification staff) sont préparés côté
-- serveur avec la clé secrète (rôle service_role). Ce rôle n'a aucun droit
-- sur nos tables : 03-rls.sql ne donne des droits qu'à « authenticated ».
-- On lui donne seulement la LECTURE des deux tables nécessaires :
--   - profiles : e-mail et prénom du parent, liste des membres du staff ;
--   - children : prénom de l'enfant.
-- Aucune écriture, aucune autre table. La clé secrète reste côté serveur
-- (variable SUPABASE_SERVICE_ROLE_KEY, jamais dans le code ni dans Git).
-- =====================================================================

grant select on public.profiles to service_role;
grant select on public.children to service_role;
