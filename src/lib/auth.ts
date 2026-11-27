import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type Role = "staff" | "parent";

// Lit le rôle dans la table profiles (créée en phase 4, DATA-02 / DATA-03).
// Par défaut, un compte est « parent » : c'est le rôle le moins privilégié.
export async function getRole(
  supabase: SupabaseClient,
  userId: string,
): Promise<Role> {
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  return data?.role === "staff" ? "staff" : "parent";
}

export function homeFor(role: Role) {
  return role === "staff" ? "/staff" : "/parent";
}

// Utilisateur connecté et son rôle. Sans session : retour à /login.
// À appeler dans un composant placé sous <Suspense> (Cache Components).
export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const role = await getRole(supabase, user.id);
  return { user, role };
}

// Garde de route : un utilisateur qui n'a pas le bon rôle est renvoyé chez lui.
export async function requireRole(expected: Role) {
  const { user, role } = await requireUser();
  if (role !== expected) redirect(homeFor(role));
  return { user, role };
}
