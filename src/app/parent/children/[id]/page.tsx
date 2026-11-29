import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Heart } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { DayPicker } from "@/components/day-picker";
import { EventTimeline, type TimelineEvent } from "@/components/event-timeline";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { deName, initials } from "@/lib/children";
import { formatLongDay, isValidDay, parisDay, parisDayRange, shiftDay } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ date?: string }>;
};

type Child = { id: string; first_name: string; last_name: string; photo_url: string | null };

function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function ChildDay({ params, searchParams }: PageProps) {
  const { user } = await requireRole("parent");
  const [{ id }, { date }] = await Promise.all([params, searchParams]);

  // Vérification côté serveur : l'enfant doit être rattaché au parent connecté
  // (family_members), en plus des RLS. Sinon, retour à /parent avec un message.
  if (!UUID.test(id)) redirect("/parent?acces=refuse");
  const supabase = await createClient();
  const { data: link } = await supabase
    .from("family_members")
    .select("child:children(id, first_name, last_name, photo_url)")
    .eq("profile_id", user.id)
    .eq("child_id", id)
    .maybeSingle();

  const child = one<Child>(link?.child);
  if (!child) redirect("/parent?acces=refuse");

  const today = parisDay();
  const day = isValidDay(date) && date <= today ? date : today;
  const { start, end } = parisDayRange(day);

  // Du plus récent au plus ancien.
  const { data: events, error } = await supabase
    .from("events")
    .select("id, type, occurred_at, details, author_id")
    .eq("child_id", child.id)
    .gte("occurred_at", start)
    .lt("occurred_at", end)
    .order("occurred_at", { ascending: false })
    .order("created_at", { ascending: false });

  // Prénom du staff auteur : un parent ne peut pas lire la table profiles (RLS),
  // on passe par la fonction staff_first_names (docs/sql/07-staff-first-names.sql).
  const authorIds = [...new Set((events ?? []).map((e) => e.author_id).filter(Boolean))];
  const { data: authors } = authorIds.length
    ? await supabase.rpc("staff_first_names", { ids: authorIds })
    : { data: [] };
  const firstNames = new Map<string, string | null>(
    ((authors ?? []) as { id: string; first_name: string | null }[]).map((a) => [a.id, a.first_name]),
  );

  const timeline: TimelineEvent[] = (events ?? []).map((e) => ({
    id: e.id,
    type: e.type,
    occurredAt: e.occurred_at,
    details: e.details,
    authorFirstName: firstNames.get(e.author_id) ?? null,
  }));

  const emptyText =
    day === today
      ? `La journée ${deName(child.first_name)} n'a pas encore commencé. Les moments saisis par l'équipe apparaîtront ici.`
      : `Rien n'a été noté pour ${child.first_name} ce jour-là.`;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          {child.photo_url && <AvatarImage src={child.photo_url} alt="" />}
          <AvatarFallback className="bg-accent font-heading text-xl font-bold text-accent-foreground">
            {initials(child.first_name, child.last_name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold">La journée {deName(child.first_name)}</h1>
          <p className="text-muted-foreground">
            {child.first_name} {child.last_name}
          </p>
        </div>
      </div>

      <DayPicker
        basePath={`/parent/children/${child.id}`}
        day={day}
        previous={shiftDay(day, -1)}
        next={day < today ? shiftDay(day, 1) : null}
        today={today}
        label={formatLongDay(day)}
      />

      {error ? (
        <Card className="border-danger/30">
          <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
            <Heart aria-hidden className="size-8 text-danger" />
            <p className="font-medium">Oups, nous n&apos;arrivons pas à afficher cette journée pour le moment.</p>
            <p className="text-muted-foreground">Rechargez la page dans un instant. Si cela continue, contactez la crèche.</p>
          </CardContent>
        </Card>
      ) : (
        <EventTimeline events={timeline} emptyText={emptyText} />
      )}
    </div>
  );
}

function DaySkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Chargement de la journée">
      <div className="h-16 w-2/3 animate-pulse rounded-lg bg-muted" />
      <div className="h-11 animate-pulse rounded-lg border border-border bg-card" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-20 animate-pulse rounded-lg border border-border bg-card" />
      ))}
    </div>
  );
}

export default function Page(props: PageProps) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-8">
        <Link
          href="/parent"
          className="mb-3 inline-flex h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Mes enfants
        </Link>
        <Suspense fallback={<DaySkeleton />}>
          <ChildDay {...props} />
        </Suspense>
      </main>
    </>
  );
}
