import "server-only";
import { createClient } from "@supabase/supabase-js";

// Client Supabase « admin » : utilise la clé secrète SUPABASE_SERVICE_ROLE_KEY,
// qui ignore la RLS. Réservé au serveur (import "server-only" : le build échoue
// si un composant client l'importe). À utiliser seulement pour les tâches
// d'administration, ici la génération des liens d'invitation.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Variables Supabase admin manquantes (SUPABASE_SERVICE_ROLE_KEY).");

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
