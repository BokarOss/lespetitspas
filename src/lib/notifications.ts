import "server-only";
import { deName } from "@/lib/children";
import { formatTime } from "@/lib/dates";
import { appUrl, escapeHtml, sendEmail } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";

// US-15 : e-mail envoyé à chaque membre du staff quand un parent écrit un message.
// RGPD : l'e-mail dit seulement « il y a un message » (qui, pour quel enfant,
// quand). Le contenu du message n'y figure JAMAIS : un parent peut y parler de
// santé (fièvre, allergie…), et un e-mail passe par des serveurs tiers.
// Le contenu reste dans l'application, sur /staff/messages.
export async function notifyStaffOfMessage({
  parentId,
  childId,
  sentAt,
}: {
  parentId: string;
  childId: string;
  sentAt: Date;
}): Promise<{ sent: number; failed: number; error?: string }> {
  let admin: ReturnType<typeof createAdminClient>;
  try {
    admin = createAdminClient();
  } catch (e) {
    return { sent: 0, failed: 0, error: e instanceof Error ? e.message : "Configuration Supabase invalide" };
  }

  const [parentRes, childRes, staffRes] = await Promise.all([
    admin.from("profiles").select("first_name").eq("id", parentId).maybeSingle(),
    admin.from("children").select("first_name").eq("id", childId).maybeSingle(),
    admin.from("profiles").select("email").eq("role", "staff"),
  ]);
  const readError = parentRes.error ?? childRes.error ?? staffRes.error;
  if (readError) return { sent: 0, failed: 0, error: `Lecture Supabase impossible (code ${readError.code || "inconnu"})` };

  const recipients = (staffRes.data ?? []).map((s) => s.email).filter((e): e is string => Boolean(e));
  if (recipients.length === 0) return { sent: 0, failed: 0, error: "Aucun membre du staff avec un e-mail" };

  const parentName = parentRes.data?.first_name?.trim() || "un parent";
  const childName = childRes.data?.first_name?.trim() || "un enfant";
  const { subject, html, text } = staffEmail({ parentName, childName, sentAt });

  // Un e-mail par membre du staff : personne ne voit l'adresse des autres.
  const results = await Promise.all(recipients.map((to) => sendEmail({ to, subject, html, text })));
  const failed = results.filter((r) => !r.ok);
  return {
    sent: results.length - failed.length,
    failed: failed.length,
    error: failed[0] && !failed[0].ok ? failed[0].error : undefined,
  };
}

function staffEmail({ parentName, childName, sentAt }: { parentName: string; childName: string; sentAt: Date }) {
  const subject = `Nouveau message de ${parentName} pour ${childName}`;
  // BUG002 : heure au format de la charte (« 23 h 35 », pas « 23:35 »).
  const date = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(sentAt);
  const when = `${date} à ${formatTime(sentAt.toISOString())}`;
  const url = `${appUrl()}/staff/messages`;

  const text = [
    "Bonjour,",
    "",
    `${parentName} vient d'écrire à l'équipe au sujet ${deName(childName)} (${when}).`,
    "Pour des raisons de confidentialité, le message n'est pas recopié dans cet e-mail : lisez-le dans l'application.",
    "",
    `Ouvrir la messagerie : ${url}`,
    "",
    "Les Petits Pas",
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
            <p style="margin:0 0 16px;font-size:16px;line-height:1.5;">Bonjour,</p>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.5;">
              <strong>${e(parentName)}</strong> vient d'écrire à l'équipe au sujet ${e(deName(childName).replace(childName, ""))}<strong>${e(childName)}</strong>.
            </p>
            <p style="margin:0 0 24px;font-size:14px;line-height:1.5;color:#5B6675;">Envoyé ${e(when)}.</p>
            <p style="margin:0 0 24px;text-align:center;">
              <a href="${e(url)}" style="display:inline-block;background:#2A72B8;color:#FFFFFF;text-decoration:none;font-size:16px;font-weight:bold;padding:14px 24px;border-radius:8px;">
                Lire le message
              </a>
            </p>
            <hr style="border:none;border-top:1px solid #E3E8EF;margin:24px 0 16px;">
            <p style="margin:0;font-size:13px;line-height:1.5;color:#5B6675;">
              Pour des raisons de confidentialité, le contenu du message n'est pas recopié dans cet e-mail.
              Il reste dans l'application, accessible à l'équipe seulement.
            </p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}
