-- =====================================================================
-- Les Petits Pas — 05 : test des RLS (Phase 4, étape 5, partie D)
-- Projet : lespetitspas (test). Rien n'est modifié : chaque test finit par rollback.
--
-- Mode d'emploi : dans SQL Editor > New query, collez UN bloc à la fois
-- (de « begin; » à « rollback; ») et cliquez sur Run. Le résultat s'affiche
-- dans Results. Au lieu de copier les UUID, le bloc les retrouve par e-mail.
-- =====================================================================


-- TEST 1 — Parent 1 : doit voir UNIQUEMENT Ana Maria et Sarah
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'dioumbokar+parent1@gmail.com'),
                    'role', 'authenticated')::text, true);
set local role authenticated;
select first_name, last_name, section from public.children;
rollback;


-- TEST 2 — Parent 2 : doit voir UNIQUEMENT Ilyès
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'dioumbokar+parent2@gmail.com'),
                    'role', 'authenticated')::text, true);
set local role authenticated;
select first_name, last_name, section from public.children;
rollback;


-- TEST 3 — Staff : doit voir les 3 enfants
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'dioumbokar+staff@gmail.com'),
                    'role', 'authenticated')::text, true);
set local role authenticated;
select first_name, last_name, section from public.children;
rollback;


-- TEST 4 (en plus) — Parent 1 essaie de saisir un événement :
-- doit ÉCHOUER avec « new row violates row-level security policy ».
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'dioumbokar+parent1@gmail.com'),
                    'role', 'authenticated')::text, true);
set local role authenticated;
insert into public.events (child_id, author_id, type)
values ((select id from public.children where first_name = 'Ana Maria'),
        (select auth.uid()), 'repas');
rollback;


-- TEST 5 (en plus) — Staff saisit un médicament pour Ilyès (sans autorisation) :
-- doit ÉCHOUER avec « new row violates row-level security policy ».
begin;
select set_config('request.jwt.claims',
  json_build_object('sub', (select id from auth.users where email = 'dioumbokar+staff@gmail.com'),
                    'role', 'authenticated')::text, true);
set local role authenticated;
insert into public.events (child_id, author_id, type, details)
values ((select id from public.children where first_name = 'Ilyès'),
        (select auth.uid()), 'medicament', '{"name": "Doliprane", "dose": "2,5 ml"}');
rollback;
