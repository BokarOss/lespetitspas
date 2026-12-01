import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, MessageCircle, TriangleAlert, X } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { DayPicker } from "@/components/day-picker";
import { EventTimeline, type TimelineEvent } from "@/components/event-timeline";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { formatAge, initials, sectionLabel, SECTION_BADGE, type Section } from "@/lib/children";
import { formatLongDay, formatShortDateTime, isValidDay, parisDay, parisDayRange, parisTime, shiftDay } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { EventForm } from "./event-form";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ date?: string }>;
};

type Person = { first_name: string | null; last_name: string | null; email: string | null };

// Une relation « vers un seul » (ex. author → profiles) arrive en objet ;
// sans types générés, TypeScript la croit en tableau : on accepte les deux.
function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

function fullName(p: Person | null) {
  return [p?.first_name, p?.last_name].filter(Boolean).join(" ") || p?.email || "Parent";
}

async function ChildDetail({ params, searchParams }: PageProps) {
  await requireRole("staff");
  const [{ id }, { date }] = await Promise.all([params, searchParams]);

  const today = parisDay();
  const day = isValidDay(date) && date <= today ? date : today;
  const { start, end } = parisDayRange(day);

  const supabase = await createClient();
  const { data: child } = await supabase
    .from("children")
    .select("id, first_name, last_name, birth_date, section, allergies, medication_allowed, photo_url")
    .eq("id", id)
    .maybeSingle();

  if (!child) notFound();

  const [{ data: parents }, { data: unread }, { data: events }] = await Promise.all([
    supabase.from("family_members").select("profile:profiles(first_name, last_name, email)").eq("child_id", id),
    supabase
      .from("messages")
      .select("id, content, created_at, author:profiles(first_name, last_name, email)")
      .eq("child_id", id)
      .eq("status", "nouveau")
      .order("created_at", { ascending: false }),
    supabase
      .from("events")
      .select("id, type, occurred_at, details, author:profiles(first_name)")
      .eq("child_id", id)
      .gte("occurred_at", start)
      .lt("occurred_at", end)
      .order("occurred_at")
      .order("created_at"),
  ]);

  const timeline: TimelineEvent[] = (events ?? []).map((e) => ({
    id: e.id,
    type: e.type,
    occurredAt: e.occurred_at,
    details: e.details,
    authorFirstName: one<{ first_name: string | null }>(e.author)?.first_name ?? null,
  }));

  const allergies = child.allergies?.trim();
  const section = child.section as Section;

  return (
    <div className="flex flex-col gap-5">
      {/* Résumé */}
      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              {child.photo_url && <AvatarImage src={child.photo_url} alt="" />}
              <AvatarFallback className="bg-accent font-heading text-xl font-bold text-accent-foreground">
                {initials(child.first_name, child.last_name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h1 className="font-heading text-2xl font-bold">
                {child.first_name} {child.last_name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <Badge className={cn("text-foreground", SECTION_BADGE[section])}>{sectionLabel(section)}</Badge>
                <span>{formatAge(child.birth_date)}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div
              className={cn(
                "flex items-start gap-2 rounded-lg border p-3",
                allergies ? "border-warning/40 bg-warning/5" : "border-border",
              )}
            >
              <TriangleAlert aria-hidden className={cn("mt-0.5 size-5 shrink-0", allergies ? "text-warning" : "text-muted-foreground")} />
              <div>
                <p className="text-sm text-muted-foreground">Allergies</p>
                <p className={cn("font-medium", allergies && "text-warning")}>{allergies || "Aucune allergie connue"}</p>
              </div>
            </div>

            <div
              className={cn(
                "flex items-start gap-2 rounded-lg border p-3",
                child.medication_allowed ? "border-success/40 bg-success/5" : "border-danger/30 bg-danger/5",
              )}
            >
              {child.medication_allowed ? (
                <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
              ) : (
                <X aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" />
              )}
              <div>
                <p className="text-sm text-muted-foreground">Autorisation médicaments</p>
                <p className={cn("font-medium", child.medication_allowed ? "text-success" : "text-danger")}>
                  {child.medication_allowed ? "Oui" : "Non"}
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Parents rattachés</p>
            {parents && parents.length > 0 ? (
              <ul className="mt-1 flex flex-col gap-1">
                {parents.map((p, i) => {
                  const person = one<Person>(p.profile);
                  return (
                    <li key={i} className="flex flex-wrap gap-x-2">
                      <span className="font-medium">{fullName(person)}</span>
                      {person?.email && <span className="text-sm text-muted-foreground break-all">{person.email}</span>}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-1">Aucun parent rattaché</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Messages non lus */}
      <Card className={cn(unread && unread.length > 0 && "border-primary/40")}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading">
            <MessageCircle aria-hidden className="size-5 text-primary" />
            Messages non lus
            {unread && unread.length > 0 && <Badge className="bg-primary text-primary-foreground">{unread.length}</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {unread && unread.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {unread.map((m) => (
                <li key={m.id} className="rounded-lg bg-accent/50 p-3">
                  <p className="text-sm text-muted-foreground">
                    {fullName(one<Person>(m.author))} · {formatShortDateTime(m.created_at)}
                  </p>
                  <p className="mt-1 line-clamp-2 break-words">{m.content}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">Aucun message non lu pour cet enfant.</p>
          )}
          <Link
            href="/staff/messages"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full rounded-lg sm:w-fit")}
          >
            Ouvrir la messagerie
          </Link>
        </CardContent>
      </Card>

      {/* Journée */}
      <section className="flex flex-col gap-3" aria-labelledby="journee">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="journee" className="font-heading text-xl font-bold">
            Journée
          </h2>
        </div>
        <EventForm
          childId={child.id}
          childFirstName={child.first_name}
          medicationAllowed={child.medication_allowed}
          day={day}
          defaultTime={day === today ? parisTime() : "12:00"}
        />
        <DayPicker
          basePath={`/staff/children/${child.id}`}
          day={day}
          previous={shiftDay(day, -1)}
          next={day < today ? shiftDay(day, 1) : null}
          today={today}
          label={formatLongDay(day)}
        />
        <EventTimeline events={timeline} emptyText="Aucun événement ce jour-là." />
      </section>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden>
      <div className="h-56 animate-pulse rounded-lg border border-border bg-card" />
      <div className="h-32 animate-pulse rounded-lg border border-border bg-card" />
      <div className="h-40 animate-pulse rounded-lg border border-border bg-card" />
    </div>
  );
}

export default function Page(props: PageProps) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-8">
        <Link
          href="/staff"
          className="mb-3 inline-flex h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Retour à la liste
        </Link>
        <Suspense fallback={<DetailSkeleton />}>
          <ChildDetail {...props} />
        </Suspense>
      </main>
    </>
  );
}
