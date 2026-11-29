"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Status = "lu" | "traite";

// Change le statut d'un message (staff uniquement).
// La base n'autorise que la colonne status, et seulement pour le staff (RLS).
async function setStatus(id: string, status: Status, onlyFrom?: "nouveau") {
  await requireRole("staff");
  const supabase = await createClient();
  let query = supabase.from("messages").update({ status }).eq("id", id);
  if (onlyFrom) query = query.eq("status", onlyFrom);
  const { error } = await query;
  if (error) return { error: "Le message n'a pas pu être mis à jour. Réessayez." };
  revalidatePath("/staff", "layout");
  return {};
}

// Ouvrir un message nouveau le passe en « lu » (un message déjà traité ne recule pas).
export async function markAsRead(id: string) {
  return setStatus(id, "lu", "nouveau");
}

export async function markAsTreated(id: string) {
  return setStatus(id, "traite");
}
