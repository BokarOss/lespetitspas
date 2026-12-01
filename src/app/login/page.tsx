import type { Metadata } from "next";
import { Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion — Les Petits Pas" };

// Affiché quand un lien d'invitation est expiré ou déjà utilisé (/auth/confirm).
async function LinkNotice({ searchParams }: { searchParams: Promise<{ lien?: string }> }) {
  const { lien } = await searchParams;
  if (lien !== "expire") return null;
  return (
    <p role="alert" className="w-full rounded-lg border border-warning/40 bg-warning/5 px-4 py-3 text-sm text-warning">
      Ce lien n&apos;est plus valable : il a expiré ou a déjà servi. Contactez la crèche pour recevoir une
      nouvelle invitation.
    </p>
  );
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ lien?: string }> }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-sm flex-col items-center gap-6">
        <Logo />
        <Suspense fallback={null}>
          <LinkNotice searchParams={searchParams} />
        </Suspense>
        <Card className="w-full rounded-lg border-border">
          <CardHeader>
            <CardTitle className="font-heading text-xl">Connexion</CardTitle>
            <CardDescription>
              Accédez à votre espace avec l&apos;e-mail reçu de la crèche.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
        <p className="text-center text-sm text-muted-foreground">
          Pas encore de compte ? Votre accès vous est envoyé par e-mail par l&apos;équipe.
        </p>
      </div>
    </main>
  );
}
