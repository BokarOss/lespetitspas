import { createBrowserClient } from "@supabase/ssr";

// Client Supabase côté navigateur (Client Components).
// Utilise uniquement la clé publique : les droits réels sont appliqués par la RLS.
// Les écritures passent de préférence par des Server Actions (voir AGENTS.md).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
