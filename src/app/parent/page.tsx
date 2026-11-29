import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, Heart, Send } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { deName, initials } from "@/lib/children";
import { formatTime, parisDay, parisDayRange } from "@/lib/dates";
import { describeEvent, eventLabel } from "@/lib/events";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

type Child = { id: string; first_name: string; last_name: string; photo_url: string | null };

function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

function Message({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "error" }) {
  return (
    <Card className={cn(tone === "error" && "border-danger/30")}>
      <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
        <Heart aria-hidden className={cn("size-8", tone === "error" ? "text-danger" : "text-primary")} />
        {children}
      </CardContent>
    </Card>
  );
}

// Enfants du parent connecté uniquement : filtre explicite sur family_members
// (profile_id = moi) ET filtrage par la RLS côté base.
async function MyChildren() {
  const { user } = await requireRole("parent");
  const supabase = await createClient();

  const { data: links, error } = await supabase
    .from("family_members")
    .select("child:children(id, first_name, last_name, photo_url)")
    .eq("profile_id", user.id);

  if (error) {
    return (
      <Message tone="error">
        <p className="font-medium">Oups, nous n&apos;arrivons pas à afficher vos enfants pour le moment.</p>
        <p className="text-muted-foreground">Rechargez la page dans un instant. Si cela continue, contactez la crèche.</p>
      </Message>
    );
  }

  const children = (links ?? [])
    .map((l) => one<Child>(l.child))
    .filter((c): c is Child => c !== null)
    .sort((a, b) => a.first_name.localeCompare(b.first_name, "fr"));

  if (children.length === 0) {
    return (
      <Message>
        <p className="font-medium">Aucun enfant n&apos;est encore rattaché à votre compte.</p>
        <p className="text-muted-foreground">
          Contactez la crèche : l&apos;équipe fera le lien et vous verrez ici la journée de votre enfant.
        </p>
      </Message>
    );
  }

  // Dernier événement du jour pour chaque enfant.
  const { start, end } = parisDayRange(parisDay());
  const { data: events } = await supabase
    .from("events")
    .select("child_id, type, occurred_at, details")
    .in(
      "child_id",
      children.map((c) => c.id),
    )
    .gte("occurred_at", start)
    .lt("occurred_at", end)
    .order("occurred_at", { ascending: false })
    .order("created_at", { ascending: false });

  const latest = new Map<string, { type: string; occurred_at: string; details: unknown }>();
  for (const e of events ?? []) if (!latest.has(e.child_id)) latest.set(e.child_id, e);

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {children.map((child) => {
        const last = latest.get(child.id);
        const detail = last && describeEvent(last.type, last.details);
        return (
          <li key={child.id}>
            <Card className="h-full">
              <CardContent className="flex h-full flex-col gap-4">
                <Link
                  href={`/parent/children/${child.id}`}
                  className="flex items-center gap-4 rounded-lg focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <Avatar className="size-16">
                    {child.photo_url && <AvatarImage src={child.photo_url} alt="" />}
                    <AvatarFallback className="bg-accent font-heading text-xl font-bold text-accent-foreground">
                      {initials(child.first_name, child.last_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-xl font-bold">
                      {child.first_name} {child.last_name}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {last ? (
                        <>
                          <span className="font-medium text-foreground">
                            {formatTime(last.occurred_at)} — {eventLabel(last.type)}
                          </span>
                          {detail && <> : {detail}</>}
                        </>
                      ) : (
                        <>La journée {deName(child.first_name)} n&apos;a pas encore commencé.</>
                      )}
                    </p>
                  </div>
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                </Link>
                <Link
                  href={`/parent/children/${child.id}`}
                  className={cn(buttonVariants(), "mt-auto h-11 w-full rounded-lg text-base")}
                >
                  Voir sa journée
                </Link>
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

async function Greeting() {
  const { user } = await requireRole("parent");
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("first_name").eq("id", user.id).maybeSingle();
  return <h1 className="font-heading text-2xl font-bold">Bonjour{data?.first_name ? ` ${data.first_name}` : ""} !</h1>;
}

// Affiché après une redirection depuis la page d'un enfant non rattaché au parent.
async function AccessNotice({ searchParams }: { searchParams: Promise<{ acces?: string }> }) {
  const { acces } = await searchParams;
  if (acces !== "refuse") return null;
  return (
    <p role="alert" className="mb-5 rounded-lg border border-warning/40 bg-warning/5 px-4 py-3 text-warning">
      Cette page n&apos;est pas accessible depuis votre compte. Vous ne pouvez consulter que la journée de vos
      enfants.
    </p>
  );
}

function Skeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2" aria-busy="true" aria-label="Chargement de vos enfants">
      {[0, 1].map((i) => (
        <div key={i} className="h-44 animate-pulse rounded-lg border border-border bg-card" />
      ))}
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<{ acces?: string }> }) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-8">
        <Suspense fallback={null}>
          <AccessNotice searchParams={searchParams} />
        </Suspense>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Suspense fallback={<h1 className="font-heading text-2xl font-bold">Bonjour !</h1>}>
              <Greeting />
            </Suspense>
            <p className="text-muted-foreground">Voici la journée de vos enfants à la crèche.</p>
          </div>
          <Link
            href="/parent/messages/new"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full rounded-lg sm:w-fit")}
          >
            <Send aria-hidden />
            Envoyer un message à l&apos;équipe
          </Link>
        </div>
        <Suspense fallback={<Skeleton />}>
          <MyChildren />
        </Suspense>
      </main>
    </>
  );
}
