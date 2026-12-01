"use client";

import { useActionState } from "react";
import { setPassword } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(setPassword, undefined);

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {/* Aide les gestionnaires de mots de passe à associer le compte. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Nouveau mot de passe</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          aria-describedby="password-hint"
          className="h-11"
        />
        <p id="password-hint" className="text-sm text-muted-foreground">
          8 caractères minimum.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="confirm">Confirmez le mot de passe</Label>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className="h-11"
        />
      </div>

      {state?.error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="h-11 rounded-lg text-base">
        {pending ? "Enregistrement…" : "Enregistrer et accéder à mon espace"}
      </Button>
    </form>
  );
}
