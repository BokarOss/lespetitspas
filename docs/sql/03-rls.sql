-- =====================================================================
-- Les Petits Pas — 03 : sécurité des données, RLS (Phase 4, étape 4)
-- À exécuter dans Supabase > SQL Editor > New query > Run, APRÈS 02-trigger-profiles.sql
-- Projet : lespetitspas (test). Plus tard, rejoué tel quel sur lespetitspas-prod.
--
-- Règles :
--   - staff  : voit tous les enfants, événements et messages ; saisit les
--              événements ; change le statut des messages.
--   - parent : voit UNIQUEMENT ses enfants (via family_members), leurs
--              événements et ses propres messages ; écrit des messages ;
--              ne saisit jamais d'événement.
--   - anon (non connecté) : ne voit rien.
--   - Un événement « medicament » est refusé si l'enfant n'a pas
--     l'autorisation (medication_allowed = false).
-- =====================================================================

-- 0. La RLS est activée sur toutes les tables (déjà fait à la création,
--    on le réaffirme : sans policy, une table RLS ne renvoie rien).
alter table public.profiles       enable row level security;
alter table public.children       enable row level security;
alter table public.family_members enable row level security;
alter table public.events         enable row level security;
alter table public.messages       enable row level security;

-- 1. Fonctions d'aide.
--    security definer : elles lisent profiles / family_members sans
--    redéclencher la RLS (évite une boucle infinie de policies).
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'staff'
  );
$$;

create or replace function public.is_parent_of(target_child uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.family_members
    where profile_id = (select auth.uid()) and child_id = target_child
  );
$$;

revoke execute on function public.is_staff()           from public, anon;
revoke execute on function public.is_parent_of(uuid)   from public, anon;
grant  execute on function public.is_staff()           to authenticated;
grant  execute on function public.is_parent_of(uuid)   to authenticated;

-- 2. Droits d'accès (GRANT) : uniquement pour les utilisateurs connectés.
--    Les nouvelles tables n'en ont aucun par défaut ; les policies ci-dessous
--    filtrent ensuite ligne par ligne. Rien n'est accordé à anon.
grant select                 on public.profiles       to authenticated;
grant select                 on public.children       to authenticated;
grant select                 on public.family_members to authenticated;
grant select, insert         on public.events         to authenticated;
grant select, insert         on public.messages       to authenticated;
grant update (status)        on public.messages       to authenticated;  -- seule la colonne statut est modifiable

-- 3. profiles : chacun voit son profil ; le staff voit tous les profils.
create policy "profiles_select_self_or_staff"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));

-- 4. children : le staff voit tout ; un parent ne voit que ses enfants.
--    Pas d'insert / update / delete : les enfants sont créés par script SQL.
create policy "children_select_staff_or_parent"
  on public.children for select to authenticated
  using ((select public.is_staff()) or public.is_parent_of(id));

-- 5. family_members : un parent voit ses propres liens ; le staff voit tout.
create policy "family_members_select_self_or_staff"
  on public.family_members for select to authenticated
  using (profile_id = (select auth.uid()) or (select public.is_staff()));

-- 6. events
--    Lecture : staff, ou parent de l'enfant.
create policy "events_select_staff_or_parent"
  on public.events for select to authenticated
  using ((select public.is_staff()) or public.is_parent_of(child_id));

--    Écriture : staff uniquement, en son propre nom, et règle médicament.
create policy "events_insert_staff_only"
  on public.events for insert to authenticated
  with check (
    (select public.is_staff())
    and author_id = (select auth.uid())
    and (
      type <> 'medicament'
      or exists (
        select 1 from public.children c
        where c.id = child_id and c.medication_allowed
      )
    )
  );

-- 7. messages
--    Lecture : le staff voit tout ; un parent voit les messages qu'il a écrits.
create policy "messages_select_staff_or_author"
  on public.messages for select to authenticated
  using ((select public.is_staff()) or author_id = (select auth.uid()));

--    Écriture : un parent, en son propre nom, pour l'un de ses enfants.
create policy "messages_insert_parent_own_child"
  on public.messages for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and public.is_parent_of(child_id)
  );

--    Statut (nouveau / lu / traité) : staff uniquement.
create policy "messages_update_status_staff"
  on public.messages for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
