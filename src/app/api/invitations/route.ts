import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { sendParentInvitation } from "@/lib/invitations";

// Déclencheur de US-14 : un « Database Webhook » Supabase appelle cette route
// à chaque INSERT dans family_members (voir docs/invitations.md).
// Protégée par un secret partagé : en-tête « Authorization: Bearer <INVITATION_WEBHOOK_SECRET> ».

type WebhookPayload = {
  type?: string;
  table?: string;
  record?: { profile_id?: string; child_id?: string } | null;
};

function isAuthorized(request: NextRequest) {
  const secret = process.env.INVITATION_WEBHOOK_SECRET;
  if (!secret) return false;
  const received = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return received.length === expected.length && timingSafeEqual(received, expected);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const payload = (await request.json().catch(() => null)) as WebhookPayload | null;
  if (payload?.type !== "INSERT" || payload.table !== "family_members") {
    return NextResponse.json({ skipped: "Seuls les INSERT sur family_members déclenchent une invitation" });
  }

  const profileId = payload.record?.profile_id ?? "";
  const childId = payload.record?.child_id ?? "";
  if (!UUID.test(profileId) || !UUID.test(childId)) {
    return NextResponse.json({ error: "profile_id ou child_id invalide" }, { status: 400 });
  }

  const result = await sendParentInvitation(profileId, childId);
  if (!result.ok) {
    console.error("[invitation]", result.error);
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ sent: true, emailId: result.emailId });
}
