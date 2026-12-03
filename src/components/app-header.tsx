import { Suspense } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { requireUser } from "@/lib/auth";

async function CurrentUser() {
  const { user } = await requireUser();
  return <span className="hidden truncate text-sm text-muted-foreground sm:inline">{user.email}</span>;
}

// En-tête commun aux pages connectées : le bouton de déconnexion est toujours visible.
export function AppHeader() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
        {/* « / » renvoie chacun vers son accueil : liste des enfants (équipe) ou « Mes enfants » (parent). */}
        <Link
          href="/"
          aria-label="Les Petits Pas, retour à l'accueil"
          className="rounded-lg focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Logo />
        </Link>
        <div className="flex min-w-0 items-center gap-3">
          <Suspense fallback={null}>
            <CurrentUser />
          </Suspense>
          <form action={signOut}>
            <Button type="submit" variant="outline" className="h-11 rounded-lg">
              <LogOut aria-hidden />
              Se déconnecter
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
