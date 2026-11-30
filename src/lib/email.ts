import "server-only";

// Envoi d'un e-mail par l'API Resend (https://resend.com/docs/api-reference/emails/send-email).
// La clé RESEND_API_KEY et l'expéditeur RESEND_FROM_EMAIL viennent des variables
// d'environnement, jamais du code.
export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return { ok: false, error: "RESEND_API_KEY ou RESEND_FROM_EMAIL manquante" };

  // Mode test : tant que l'expéditeur est onboarding@resend.dev, Resend refuse
  // (403) toute adresse autre que celle du compte, alias « + » compris.
  // RESEND_TEST_TO (local et Preview seulement, jamais en Production) redirige
  // alors chaque e-mail vers cette adresse ; le vrai destinataire est rappelé
  // dans l'objet.
  const recipients = Array.isArray(to) ? to : [to];
  const testTo = process.env.RESEND_TEST_TO;
  const finalTo = testTo ? [testTo] : recipients;
  const finalSubject = testTo ? `[TEST → ${recipients.join(", ")}] ${subject}` : subject;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `Les Petits Pas <${from}>`,
        to: finalTo,
        subject: finalSubject,
        html,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok || !body.id) return { ok: false, error: `Resend ${res.status} : ${body.message ?? "erreur inconnue"}` };
    return { ok: true, id: body.id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erreur réseau" };
  }
}

// Échappe le texte inséré dans le HTML d'un e-mail (prénoms, extraits…).
export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// URL publique de l'application (sans « / » final).
// Sur un déploiement Preview (staging), l'adresse de la branche fournie par
// Vercel, pour que les liens des e-mails de test ouvrent bien staging.
export function appUrl() {
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL) {
    return `https://${process.env.VERCEL_BRANCH_URL}`;
  }
  // En Production, sans NEXT_PUBLIC_APP_URL, on prend le domaine de production
  // fourni par Vercel (variable système), jamais localhost.
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url =
    process.env.NEXT_PUBLIC_APP_URL ?? (production ? `https://${production}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}
