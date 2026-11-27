-- =====================================================================
-- Les Petits Pas — 02 : création automatique du profil (Phase 4, étape 3)
-- À exécuter dans Supabase > SQL Editor > New query > Run, APRÈS 01-tables.sql
-- Projet : lespetitspas (test). Plus tard, rejoué tel quel sur lespetitspas-prod.
--
-- « Quand » un compte est créé dans auth.users,
-- « alors » une ligne est créée dans public.profiles avec le rôle parent.
-- =====================================================================

-- 1. La fonction : ce qui se passe à chaque nouveau compte.
--    security definer : elle s'exécute avec les droits de son créateur,
--    pour pouvoir écrire dans profiles malgré la RLS.
--    search_path = '' : protection recommandée par Supabase (noms complets obligatoires).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, first_name, last_name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    'parent'  -- rôle par défaut ; le staff est passé en « staff » à l'étape 5
  );
  return new;
end;
$$;

-- 2. Le trigger : branche la fonction sur la création d'un compte.
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
