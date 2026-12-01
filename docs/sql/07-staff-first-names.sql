-- 07 — Prénom de l'auteur d'un événement, lisible par les parents (Phase 6, US-09)
--
-- Pourquoi : la policy profiles_select_self_or_staff (03-rls.sql) ne laisse un
-- parent lire que son propre profil. Il ne peut donc pas lire le prénom du
-- membre de l'équipe qui a saisi un événement.
-- Plutôt que d'ouvrir la table profiles (e-mails, rôles) aux parents, cette
-- fonction renvoie SEULEMENT l'id et le prénom des comptes staff demandés.
-- Les profils des autres parents ne sont jamais renvoyés.
--
-- À exécuter une fois dans le SQL Editor (projet de test, puis prod).

create or replace function public.staff_first_names(ids uuid[])
returns table (id uuid, first_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.first_name
  from public.profiles p
  where p.id = any (ids)
    and p.role = 'staff';
$$;

revoke execute on function public.staff_first_names(uuid[]) from public, anon;
grant execute on function public.staff_first_names(uuid[]) to authenticated;

-- Vérification (doit renvoyer le prénom « Équipe » du compte staff) :
-- select * from public.staff_first_names(array(select id from public.profiles where role = 'staff'));
