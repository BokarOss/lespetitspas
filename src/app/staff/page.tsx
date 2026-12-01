import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { StaffNav } from "@/components/staff-nav";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatAge, initials, type Section } from "@/lib/children";
import { ChildrenList, type ChildCard } from "./children-list";

// Charge les enfants (RLS : le staff les voit tous) et le nombre de messages
// « nouveau » par enfant, puis passe des données prêtes à afficher à la liste.
async function StaffChildren() {
  await requireRole("staff");
  const supabase = await createClient();

  const [{ data: children, error }, { data: unread }] = await Promise.all([
    supabase
      .from("children")
      .select("id, first_name, last_name, birth_date, section, allergies, photo_url")
      .order("first_name"),
    supabase.from("messages").select("child_id").eq("status", "nouveau"),
  ]);

  if (error) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-danger">
        Impossible de charger la liste des enfants. Réessayez dans un instant.
      </p>
    );
  }

  const unreadByChild = new Map<string, number>();
  for (const m of unread ?? []) {
    unreadByChild.set(m.child_id, (unreadByChild.get(m.child_id) ?? 0) + 1);
  }

  const items: ChildCard[] = (children ?? []).map((c) => ({
    id: c.id,
    firstName: c.first_name,
    lastName: c.last_name,
    section: c.section as Section,
    age: formatAge(c.birth_date),
    initials: initials(c.first_name, c.last_name),
    photoUrl: c.photo_url,
    hasAllergies: Boolean(c.allergies?.trim()),
    unread: unreadByChild.get(c.id) ?? 0,
  }));

  return <ChildrenList items={items} />;
}

function ListSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-lg border border-border bg-card" />
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">
        <Suspense fallback={null}>
          <StaffNav current="children" />
        </Suspense>
        <h1 className="mb-5 font-heading text-2xl font-bold">Les enfants</h1>
        <Suspense fallback={<ListSkeleton />}>
          <StaffChildren />
        </Suspense>
      </main>
    </>
  );
}
