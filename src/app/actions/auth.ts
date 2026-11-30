"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRole, homeFor } from "@/lib/auth";

export type LoginState = { error?: string; email?: string } | undefined;

export async function signIn(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Merci de saisir votre e-mail et votre mot de passe.", email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { error: "E-mail ou mot de passe incorrect.", email };
  }

  redirect(homeFor(await getRole(supabase, data.user.id)));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export type PasswordState = { error?: string } | undefined;

const PASSWORD_MIN = 8;

// Page « Choisir mon mot de passe » (lien d'invitation US-14) : le parent est
// déjà connecté par le lien, il définit son mot de passe puis arrive chez lui.
export async function setPassword(
  _prev: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < PASSWORD_MIN) {
    return { error: `Votre mot de passe doit contenir au moins ${PASSWORD_MIN} caractères.` };
  }
  if (password !== confirm) {
    return { error: "Les deux mots de passe ne sont pas identiques." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Votre lien a expiré. Contactez la crèche pour recevoir une nouvelle invitation." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return {
      error:
        error.code === "same_password"
          ? "Choisissez un mot de passe différent de l'ancien."
          : "Le mot de passe n'a pas pu être enregistré. Réessayez dans un instant.",
    };
  }

  redirect(homeFor(await getRole(supabase, user.id)));
}
