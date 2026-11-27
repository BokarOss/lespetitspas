-- =====================================================================
-- Les Petits Pas — 01 : création des tables (Phase 4, étape 2)
-- À exécuter dans Supabase > SQL Editor > New query > Run
-- Projet : lespetitspas (test). Plus tard, rejoué tel quel sur lespetitspas-prod.
-- Script de STRUCTURE uniquement : aucune donnée de test ici.
-- =====================================================================

-- 1. profiles : un profil par compte Supabase Auth, avec son rôle.
--    L'id est le même que celui de auth.users (relation 1-1).
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null default 'parent' check (role in ('staff', 'parent')),
  first_name  text,
  last_name   text,
  email       text,
  created_at  timestamptz not null default now()
);

-- 2. children : les enfants de la crèche (créés par script, pas par l'application).
create table public.children (
  id                  uuid primary key default gen_random_uuid(),
  first_name          text not null,
  last_name           text not null,
  birth_date          date not null,
  section             text not null check (section in ('bebes', 'moyens', 'grands')),
  allergies           text,
  medication_allowed  boolean not null default false,
  photo_url           text,
  created_at          timestamptz not null default now()
);

-- 3. family_members : lien parent <-> enfant (table de liaison).
--    Une ligne = un parent + un enfant. Un enfant peut avoir deux parents,
--    un parent peut avoir plusieurs enfants. Le couple est unique (clé primaire double).
create table public.family_members (
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  child_id    uuid not null references public.children (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (profile_id, child_id)
);

-- 4. events : tous les événements de la journée, dans UNE seule table.
--    "type" dit de quel événement il s'agit ; "details" (jsonb) range
--    les informations propres à chaque type, par exemple :
--      repas      {"quality": "bien_mange", "comment": "..."}
--      sieste     {"start": "12:45", "end": "14:30"}
--      activite   {"kind": "peinture", "description": "..."}
--      medicament {"name": "...", "dose": "...", "authorization_checked": true}
--      incident   {"severity": "legere", "description": "..."}
create table public.events (
  id           uuid primary key default gen_random_uuid(),
  child_id     uuid not null references public.children (id) on delete cascade,
  author_id    uuid not null references public.profiles (id),
  type         text not null check (type in ('repas', 'sieste', 'activite', 'medicament', 'incident')),
  occurred_at  timestamptz not null default now(),
  details      jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);

-- 5. messages : messages envoyés par les parents à l'équipe.
create table public.messages (
  id          uuid primary key default gen_random_uuid(),
  child_id    uuid not null references public.children (id) on delete cascade,
  author_id   uuid not null references public.profiles (id) on delete cascade,
  content     text not null check (char_length(content) between 1 and 500),
  status      text not null default 'nouveau' check (status in ('nouveau', 'lu', 'traite')),
  created_at  timestamptz not null default now()
);

-- Index : accélèrent les lectures les plus fréquentes de l'application.
create index events_child_day_idx     on public.events (child_id, occurred_at desc);
create index messages_created_idx     on public.messages (created_at desc);
create index messages_child_idx       on public.messages (child_id);
create index family_members_child_idx on public.family_members (child_id);
