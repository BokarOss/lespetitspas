import "server-only";
import { deName } from "@/lib/children";
import { appUrl, escapeHtml, sendEmail } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";

export type InvitationResult =
  | { ok: true; emailId: string }
  | { ok: false; status: number; error: string };

// US-14 : invitation envoyée à un parent dès qu'il est rattaché à un enfant
// (ligne insérée dans family_members). Le compte du parent existe déjà
// (family_members.profile_id pointe vers profiles) : le lien Supabase sert à
// lui faire définir son mot de passe.
export async function sendParentInvitation(profileId: string, childId: string): Promise<InvitationResult> {
  let admin: ReturnType<typeof createAdminClient>;
  try {
    admin = createAdminClient();
  } catch (e) {
    return { ok: false, status: 500, error: e instanceof Error ? e.message : "Configuration Supabase invalide" };
  }

  const [{ data: parent, error: parentError }, { data: child, error: childError }] = await Promise.all([
    admin.from("profiles").select("email, first_name, role").eq("id", profileId).maybeSingle(),
    admin.from("children").select("first_name").eq("id", childId).maybeSingle(),
  ]);

  // Erreur de lecture (droits, réseau…) : on remonte le code Postgres seulement,
  // jamais le message brut, qui peut contenir des en-têtes (donc la clé).
  const readError = parentError ?? childError;
  if (readError) {
    return { ok: false, status: 500, error: `Lecture Supabase impossible (code ${readError.code || "inconnu"})` };
  }

  if (!parent?.email || !child) return { ok: false, status: 404, error: "Parent ou enfant introuvable" };
  if (parent.role !== "parent") return { ok: false, status: 422, error: "Ce profil n'est pas un parent" };

  // Lien de définition du mot de passe, généré par Supabase (aucun e-mail
  // envoyé par Supabase : on récupère seulement le jeton).
  const { data: link, error } = await admin.auth.admin.generateLink({
    type: "recovery",
    email: parent.email,
  });
  if (error || !link.properties?.hashed_token) {
    return { ok: false, status: 502, error: `Lien Supabase impossible (code ${error?.code ?? "jeton absent"})` };
  }

  // Le lien passe par notre route /auth/confirm, qui vérifie le jeton côté
  // serveur puis ouvre la page « Choisir mon mot de passe ».
  const params = new URLSearchParams({
    token_hash: link.properties.hashed_token,
    type: "recovery",
    next: "/mot-de-passe",
  });
  const actionUrl = `${appUrl()}/auth/confirm?${params}`;

  const { subject, html, text } = invitationEmail({
    parentFirstName: parent.first_name,
    childFirstName: child.first_name,
    actionUrl,
  });
  const sent = await sendEmail({ to: parent.email, subject, html, text });
  if (!sent.ok) return { ok: false, status: 502, error: sent.error };
  return { ok: true, emailId: sent.id };
}

function invitationEmail({
  parentFirstName,
  childFirstName,
  actionUrl,
}: {
  parentFirstName: string | null;
  childFirstName: string;
  actionUrl: string;
}) {
  const ofChild = deName(childFirstName); // « de Sarah » / « d'Ana Maria »
  const subject = `Vous êtes invité à suivre la journée ${ofChild} sur Les Petits Pas`;
  const hello = parentFirstName ? `Bonjour ${parentFirstName},` : "Bonjour,";

  const text = [
    hello,
    "",
    `La crèche Les Petits Pas vous invite à suivre la journée ${ofChild} dans son application.`,
    "Vous pourrez y voir ses repas, ses siestes et ses activités au fil de la journée, et écrire à l'équipe en un instant.",
    "",
    "Pour créer votre accès, choisissez votre mot de passe en ouvrant ce lien :",
    actionUrl,
    "",
    "Ce lien est personnel et valable pour une durée limitée. S'il a expiré, contactez la crèche.",
    "",
    "Vos données sont stockées de façon sécurisée et ne sont jamais partagées.",
    "",
    "L'équipe des Petits Pas",
  ].join("\n");

  const e = escapeHtml;
  const html = `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:0;background:#F4F8FC;font-family:Arial,Helvetica,sans-serif;color:#1F2A37;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F8FC;padding:24px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border-radius:12px;padding:28px 24px;">
          <tr><td>
            <p style="margin:0 0 20px;font-size:20px;font-weight:bold;color:#2A72B8;">Les Petits Pas</p>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.5;">${e(hello)}</p>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.5;">
              La crèche Les Petits Pas vous invite à suivre la journée ${e(ofChild)} dans son application.
            </p>
            <p style="margin:0 0 24px;font-size:16px;line-height:1.5;">
              Vous pourrez y voir ses repas, ses siestes et ses activités au fil de la journée,
              et écrire à l'équipe en un instant.
            </p>
            <p style="margin:0 0 24px;text-align:center;">
              <a href="${e(actionUrl)}" style="display:inline-block;background:#2A72B8;color:#FFFFFF;text-decoration:none;font-size:16px;font-weight:bold;padding:14px 24px;border-radius:8px;">
                Créer mon mot de passe
              </a>
            </p>
            <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#5B6675;">
              Ce lien est personnel et valable pour une durée limitée. S'il a expiré, contactez la crèche.
            </p>
            <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#5B6675;">
              Le bouton ne fonctionne pas ? Copiez ce lien dans votre navigateur :<br>
              <a href="${e(actionUrl)}" style="color:#2A72B8;word-break:break-all;">${e(actionUrl)}</a>
            </p>
            <hr style="border:none;border-top:1px solid #E3E8EF;margin:24px 0 16px;">
            <p style="margin:0;font-size:13px;line-height:1.5;color:#5B6675;">
              Vos données sont stockées de façon sécurisée et ne sont jamais partagées.
            </p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}
