import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { requireRole } from "@/lib/auth";

async function Guard({ children }: { children: React.ReactNode }) {
  await requireRole("parent");
  return children;
}

// Page d'accueil provisoire : le contenu arrive avec US-08.
export default function Page() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Suspense fallback={null}>
          <Guard>
            <h1 className="font-heading text-2xl font-bold">Espace parent</h1>
            <p className="mt-2 text-muted-foreground">Cette page sera construite avec la ligne US-08 du Product Backlog.</p>
          </Guard>
        </Suspense>
      </main>
    </>
  );
}
