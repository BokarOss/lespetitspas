import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Baby, MessageCircle } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { formatShortDateTime } from "@/lib/dates";
import { isMessageStatus, MESSAGE_STATUS } from "@/lib/messages";
import { createClient } from "@/lib/supabase/server";
import { MessageForm } from "./message-form";

type Child = { id: string; first_name: string };

function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

function ErrorCard({ title }: { title: string }) {
  return (
    <EmptyState tone="error" title={title}>
      Rechargez la page dans un instant. Si cela continue, contactez la crèche.
    </EmptyState>
  );
}

// Formulaire : uniquement les enfants rattachés au parent connecté.
async function NewMessage() {
  const { user } = await requireRole("parent");
  const supabase = await createClient();
  const { data: links, error } = await supabase
    .from("family_members")
    .select("child:children(id, first_name)")
    .eq("profile_id", user.id);

  if (error) return <ErrorCard title="Oups, le formulaire ne peut pas s'afficher pour le moment" />;

  const children = (links ?? [])
    .map((l) => one<Child>(l.child))
    .filter((c): c is Child => c !== null)
    .sort((a, b) => a.first_name.localeCompare(b.first_name, "fr"));

  if (children.length === 0) {
    return (
      <EmptyState icon={Baby} title="Aucun enfant n'est encore rattaché à votre compte">
        Contactez la crèche : dès que l&apos;équipe aura fait le lien, vous pourrez lui écrire d&apos;ici.
      </EmptyState>
    );
  }

  return (
    <Card>
      <CardContent>
        <MessageForm childOptions={children.map((c) => ({ id: c.id, firstName: c.first_name }))} />
      </CardContent>
    </Card>
  );
}

// Historique : messages écrits par le parent connecté, du plus récent au plus ancien.
async function History() {
  const { user } = await requireRole("parent");
  const supabase = await createClient();
  const { data: messages, error } = await supabase
    .from("messages")
    .select("id, content, status, created_at, child:children(first_name)")
    .eq("author_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return <ErrorCard title="Oups, vos messages ne peuvent pas s'afficher pour le moment" />;

  if (!messages || messages.length === 0) {
    return (
      <EmptyState icon={MessageCircle} title="Vous n'avez pas encore envoyé de message à l'équipe">
        Une question, un changement d&apos;horaire, une petite fièvre ? Les messages que vous enverrez à l&apos;équipe
        apparaîtront ici, avec leur suivi.
      </EmptyState>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {messages.map((m) => {
        const status = isMessageStatus(m.status) ? MESSAGE_STATUS[m.status] : MESSAGE_STATUS.nouveau;
        const child = one<{ first_name: string }>(m.child);
        return (
          <li key={m.id} className="rounded-lg border border-border bg-card p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">
                {child && <span className="font-medium text-foreground">{child.first_name}</span>}
                {child && " · "}
                {formatShortDateTime(m.created_at)}
              </p>
              <Badge className={status.className}>{status.label}</Badge>
            </div>
            <p className="mt-2 break-words whitespace-pre-line">{m.content}</p>
          </li>
        );
      })}
    </ul>
  );
}

function BlockSkeleton({ height }: { height: string }) {
  return <div className={`${height} animate-pulse rounded-lg border border-border bg-card`} aria-hidden />;
}

export default function Page() {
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
        <h1 className="font-heading text-2xl font-bold">Écrire à l&apos;équipe</h1>
        <p className="mb-5 text-muted-foreground">
          Une fièvre, une mauvaise nuit, un changement d&apos;horaire : l&apos;équipe lit vos messages chaque jour.
        </p>

        <Suspense fallback={<BlockSkeleton height="h-72" />}>
          <NewMessage />
        </Suspense>

        <section aria-labelledby="historique" className="mt-8 flex flex-col gap-3">
          <h2 id="historique" className="flex items-center gap-2 font-heading text-xl font-bold">
            <MessageCircle aria-hidden className="size-5 text-primary" />
            Mes messages envoyés
          </h2>
          <Suspense fallback={<BlockSkeleton height="h-40" />}>
            <History />
          </Suspense>
        </section>
      </main>
    </>
  );
}
