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
  // Clé collée avec un retour à la ligne ou un espace : on refuse sans jamais
  // recopier la valeur dans le message (elle finirait dans les logs).
  if (/\s/.test(key)) throw new Error("SUPABASE_SERVICE_ROLE_KEY contient un espace ou un retour à la ligne.");

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
