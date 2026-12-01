import { Suspense } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { StaffNav } from "@/components/staff-nav";
import { requireRole } from "@/lib/auth";
import { formatShortDateTime } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { MessageList, type MessageRow, type MessageStatus } from "./message-list";

type PageProps = { searchParams: Promise<{ statut?: string }> };

const FILTERS: { value: "tous" | MessageStatus; label: string; empty: string }[] = [
  { value: "tous", label: "Tous", empty: "Aucun message reçu pour l'instant." },
  { value: "nouveau", label: "Nouveaux", empty: "Aucun nouveau message." },
  { value: "lu", label: "Lus", empty: "Aucun message lu en attente." },
  { value: "traite", label: "Traités", empty: "Aucun message traité." },
];

type Person = { first_name: string | null; last_name: string | null; email: string | null };

function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

async function Messages({ searchParams }: PageProps) {
  await requireRole("staff");
  const { statut } = await searchParams;
  const filter = FILTERS.find((f) => f.value === statut) ?? FILTERS[0];

  const supabase = await createClient();
  let query = supabase
    .from("messages")
    .select("id, content, status, created_at, child:children(id, first_name), author:profiles(first_name, last_name, email)")
    .order("created_at", { ascending: false });
  if (filter.value !== "tous") query = query.eq("status", filter.value);
  const { data, error } = await query;

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-danger">
        Impossible de charger les messages. Réessayez dans un instant.
      </p>
    );
  }

  const rows: MessageRow[] = (data ?? []).map((m) => {
    const author = one<Person>(m.author);
    const child = one<{ id: string; first_name: string }>(m.child);
    return {
      id: m.id,
      parent: [author?.first_name, author?.last_name].filter(Boolean).join(" ") || author?.email || "Parent",
      child: child?.first_name ?? "Enfant",
      childId: child?.id ?? "",
      when: formatShortDateTime(m.created_at),
      content: m.content,
      status: m.status as MessageStatus,
    };
  });

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Filtrer par statut" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value === "tous" ? "/staff/messages" : `/staff/messages?statut=${f.value}`}
            aria-current={f.value === filter.value ? "page" : undefined}
            className={cn(
              "flex h-11 items-center rounded-lg border px-4 text-sm font-medium transition-colors",
              f.value === filter.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:bg-accent",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      <MessageList messages={rows} emptyText={filter.empty} />
    </div>
  );
}

export default function Page(props: PageProps) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-8">
        <Suspense fallback={null}>
          <StaffNav current="messages" />
        </Suspense>
        <h1 className="mb-4 font-heading text-2xl font-bold">Messages des parents</h1>
        <Suspense fallback={<div className="h-40 animate-pulse rounded-lg border border-border bg-card" aria-hidden />}>
          <Messages {...props} />
        </Suspense>
      </main>
    </>
  );
}
