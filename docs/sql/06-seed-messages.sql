-- =====================================================================
-- Les Petits Pas — 06 : messages de test (Phase 5, étape 5)
-- À exécuter dans Supabase > SQL Editor > New query > Run
-- Projet : lespetitspas (test) UNIQUEMENT. À NE PAS rejouer sur lespetitspas-prod.
--
-- Script du Notion adapté à notre modèle : la colonne de l'auteur
-- s'appelle author_id (et non sender_id).
-- La vue parent (Phase 6) n'existe pas encore : on simule 2 messages de parent 1.
-- =====================================================================

insert into public.messages (child_id, author_id, content, status)
select c.id, u.id, 'Bonjour, Ana Maria a un peu toussé cette nuit, surveillez-la.', 'nouveau'
from public.children c, auth.users u
where c.first_name = 'Ana Maria'
  and u.email = 'dioumbokar+parent1@gmail.com';

insert into public.messages (child_id, author_id, content, status)
select c.id, u.id, 'Sarah a une nouvelle allergie aux fruits à coque, merci d''y faire attention.', 'nouveau'
from public.children c, auth.users u
where c.first_name = 'Sarah'
  and u.email = 'dioumbokar+parent1@gmail.com';

-- Vérification : doit afficher les 2 messages avec le statut « nouveau ».
select m.created_at, c.first_name as enfant, m.status, m.content
from public.messages m
join public.children c on c.id = m.child_id
order by m.created_at desc;
