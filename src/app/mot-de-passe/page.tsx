import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Choisir mon mot de passe — Les Petits Pas" };

// Ouverte depuis le lien d'invitation (US-14) : la session est créée par
// /auth/confirm. Sans session, requireUser renvoie vers /login.
async function Form() {
  const { user } = await requireUser();
  return (
    <>
      <p className="mb-4 rounded-lg bg-accent px-3 py-2 text-sm break-words">
        Compte : <span className="font-medium">{user.email}</span>
      </p>
      <PasswordForm email={user.email ?? ""} />
    </>
  );
}

export default function Page() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-sm flex-col items-center gap-6">
        <Logo />
        <Card className="w-full rounded-lg border-border">
          <CardHeader>
            <CardTitle className="font-heading text-xl">Choisir mon mot de passe</CardTitle>
            <CardDescription>
              Bienvenue ! Choisissez le mot de passe qui vous servira à vous connecter aux Petits Pas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="h-64 animate-pulse rounded-lg bg-muted" aria-hidden />}>
              <Form />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
