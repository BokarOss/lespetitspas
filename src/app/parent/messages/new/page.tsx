import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, MessageCircle } from "lucide-react";
import { AppHeader } from "@/components/app-header";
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

function ErrorCard({ children }: { children: React.ReactNode }) {
  return (
    <Card className="border-danger/30">
      <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
        <Heart aria-hidden className="size-8 text-danger" />
        <p className="font-medium">{children}</p>
        <p className="text-muted-foreground">Rechargez la page dans un instant. Si cela continue, contactez la crèche.</p>
      </CardContent>
    </Card>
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

  if (error) return <ErrorCard>Oups, le formulaire ne peut pas s&apos;afficher pour le moment.</ErrorCard>;

  const children = (links ?? [])
    .map((l) => one<Child>(l.child))
    .filter((c): c is Child => c !== null)
    .sort((a, b) => a.first_name.localeCompare(b.first_name, "fr"));

  if (children.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="font-medium">Aucun enfant n&apos;est encore rattaché à votre compte.</p>
          <p className="text-muted-foreground">Contactez la crèche pour que l&apos;équipe fasse le lien.</p>
        </CardContent>
      </Card>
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

  if (error) return <ErrorCard>Oups, vos messages ne peuvent pas s&apos;afficher pour le moment.</ErrorCard>;

  if (!messages || messages.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-card px-4 py-8 text-center text-muted-foreground">
        Vous n&apos;avez pas encore envoyé de message à l&apos;équipe.
      </p>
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
