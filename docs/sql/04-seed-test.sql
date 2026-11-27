-- =====================================================================
-- Les Petits Pas — 04 : données de test (Phase 4, étape 5, partie B)
-- À exécuter dans Supabase > SQL Editor > New query > Run, APRÈS 03-rls.sql
-- et APRÈS avoir créé les 3 comptes dans Authentication > Users.
-- Projet : lespetitspas (test) UNIQUEMENT. À NE PAS rejouer sur lespetitspas-prod.
--
-- Le script fait 3 choses, dans l'ordre du Notion :
--   1. passe le compte +staff en rôle staff ;
--   2. crée Ana Maria, Sarah et Ilyès dans children ;
--   3. relie +parent1 à Ana Maria et Sarah, +parent2 à Ilyès (family_members).
-- Les UUID des comptes sont retrouvés seuls à partir des e-mails (auth.users).
-- Il peut être relancé sans créer de doublons.
-- =====================================================================

do $$
declare
  staff_id    uuid;
  parent1_id  uuid;
  parent2_id  uuid;
  ana_id      uuid;
  sarah_id    uuid;
  ilyes_id    uuid;
begin
  -- 0. Retrouver les 3 comptes par leur e-mail.
  select id into staff_id   from auth.users where email = 'dioumbokar+staff@gmail.com';
  select id into parent1_id from auth.users where email = 'dioumbokar+parent1@gmail.com';
  select id into parent2_id from auth.users where email = 'dioumbokar+parent2@gmail.com';

  if staff_id is null or parent1_id is null or parent2_id is null then
    raise exception 'Il manque un compte : créez +staff, +parent1 et +parent2 dans Authentication > Users.';
  end if;

  -- 1. Passer le compte staff en rôle staff.
  update public.profiles set role = 'staff', first_name = 'Équipe', last_name = 'Les Petits Pas'
  where id = staff_id;

  update public.profiles set first_name = 'Parent', last_name = 'Un'   where id = parent1_id;
  update public.profiles set first_name = 'Parent', last_name = 'Deux' where id = parent2_id;

  -- 2. Créer les 3 enfants (s'ils n'existent pas déjà).
  --    Ana Maria : autorisation médicaments = OUI ; Sarah et Ilyès : NON.
  select id into ana_id from public.children where first_name = 'Ana Maria' and last_name = 'Martin';
  if ana_id is null then
    insert into public.children (first_name, last_name, birth_date, section, allergies, medication_allowed)
    values ('Ana Maria', 'Martin', '2023-05-20', 'grands', null, true)
    returning id into ana_id;
  end if;

  select id into sarah_id from public.children where first_name = 'Sarah' and last_name = 'Martin';
  if sarah_id is null then
    insert into public.children (first_name, last_name, birth_date, section, allergies, medication_allowed)
    values ('Sarah', 'Martin', '2025-09-14', 'bebes', 'Arachides', false)
    returning id into sarah_id;
  end if;

  select id into ilyes_id from public.children where first_name = 'Ilyès' and last_name = 'Benali';
  if ilyes_id is null then
    insert into public.children (first_name, last_name, birth_date, section, allergies, medication_allowed)
    values ('Ilyès', 'Benali', '2024-08-02', 'moyens', 'Lait de vache', false)
    returning id into ilyes_id;
  end if;

  -- 3. Liens parent <-> enfant.
  insert into public.family_members (profile_id, child_id) values
    (parent1_id, ana_id),
    (parent1_id, sarah_id),
    (parent2_id, ilyes_id)
  on conflict do nothing;
end;
$$;

-- Vérification : doit afficher 3 lignes (Ana Maria et Sarah → +parent1, Ilyès → +parent2).
select c.first_name, c.section, c.medication_allowed, p.email as parent
from public.children c
left join public.family_members fm on fm.child_id = c.id
left join public.profiles p on p.id = fm.profile_id
order by c.first_name;
