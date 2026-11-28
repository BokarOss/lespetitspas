import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

// Client Supabase côté serveur (Server Components, Server Actions).
// Utilise uniquement la clé publique : les droits réels sont appliqués par la RLS.
export async function createClient() {
  // Cache Components : la session Supabase lit l'heure (Date.now()).
  // connection() garantit que ce code ne tourne qu'au moment de la requête,
  // jamais pendant le pré-rendu.
  await connection();
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Appelé depuis un Server Component : les cookies ne peuvent pas
            // être écrits ici. Le proxy rafraîchit la session à chaque requête.
          }
        },
      },
    },
  );
}
