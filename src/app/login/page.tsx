import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion — Les Petits Pas" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-sm flex-col items-center gap-6">
        <Logo />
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
