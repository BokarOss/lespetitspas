"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { requireRole } from "@/lib/auth";
import { MESSAGE_MAX } from "@/lib/messages";
import { notifyStaffOfMessage } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";

export type MessageFormState = { error?: string; sent?: boolean; childId?: string } | undefined;

// Envoi d'un message par un parent, pour l'un de SES enfants.
// Tout est revérifié ici ; la policy RLS messages_insert_parent_own_child
// est la dernière barrière (author_id = moi ET enfant rattaché).
export async function sendMessage(_prev: MessageFormState, formData: FormData): Promise<MessageFormState> {
  const { user } = await requireRole("parent");
  const childId = String(formData.get("child_id") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const keep = { childId };

  if (!childId) return { ...keep, error: "Choisissez l'enfant concerné." };
  if (!content) return { ...keep, error: "Écrivez votre message avant de l'envoyer." };
  if (content.length > MESSAGE_MAX) {
    return { ...keep, error: `Votre message ne doit pas dépasser ${MESSAGE_MAX} caractères.` };
  }

  const supabase = await createClient();
  const { data: link } = await supabase
    .from("family_members")
    .select("child_id")
    .eq("profile_id", user.id)
    .eq("child_id", childId)
    .maybeSingle();
  if (!link) return { ...keep, error: "Vous ne pouvez écrire que pour vos propres enfants." };

  // Statut « nouveau » par défaut (colonne status de la table messages).
  const { error } = await supabase.from("messages").insert({ child_id: childId, author_id: user.id, content });
  if (error) return { ...keep, error: "Le message n'a pas pu être envoyé. Réessayez dans un instant." };

  // US-15 : e-mail au staff, envoyé APRÈS la réponse au parent (after) :
  // le parent n'attend pas Resend, et un échec d'e-mail n'annule pas le message,
  // qui est déjà enregistré et visible dans /staff/messages.
  const sentAt = new Date();
  after(async () => {
    const result = await notifyStaffOfMessage({ parentId: user.id, childId, sentAt });
    if (result.error) console.error("[notification staff]", result.error, `(${result.sent} envoyé(s))`);
  });

  revalidatePath("/parent", "layout");
  revalidatePath("/staff", "layout");
  return { sent: true, childId };
}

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
