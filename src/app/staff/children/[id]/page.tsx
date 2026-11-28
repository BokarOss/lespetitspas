import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Fiche enfant provisoire : le contenu complet arrive avec US-03 (Phase 5, étape 3).
async function ChildSummary({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("staff");
  const { id } = await params;
  const supabase = await createClient();
  const { data: child } = await supabase
    .from("children")
    .select("first_name, last_name")
    .eq("id", id)
    .maybeSingle();

  if (!child) notFound();

  return (
    <>
      <h1 className="font-heading text-2xl font-bold">
        {child.first_name} {child.last_name}
      </h1>
      <p className="mt-2 text-muted-foreground">
        La fiche complète sera construite avec la ligne US-03 du Product Backlog.
      </p>
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">
        <Link
          href="/staff"
          className="mb-4 inline-flex h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Retour à la liste
        </Link>
        <Suspense fallback={null}>
          <ChildSummary params={params} />
        </Suspense>
      </main>
    </>
  );
}
