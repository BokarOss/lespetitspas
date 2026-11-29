"use client";

import { useActionState, useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import { sendMessage, type MessageFormState } from "@/app/actions/messages";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { deName } from "@/lib/children";
import { MESSAGE_MAX } from "@/lib/messages";
import { cn } from "@/lib/utils";

type Props = {
  childOptions: { id: string; firstName: string }[];
};

// Formulaire parent → équipe : choix de l'enfant (ses enfants uniquement),
// message de 500 caractères maximum avec compteur.
export function MessageForm({ childOptions }: Props) {
  const [content, setContent] = useState("");
  const [state, action, pending] = useActionState(async (prev: MessageFormState, formData: FormData) => {
    const result = await sendMessage(prev, formData);
    if (result?.sent) setContent(""); // message parti : on vide la zone de texte
    return result;
  }, undefined);

  const selected = state?.childId ?? (childOptions.length === 1 ? childOptions[0].id : undefined);
  const sentTo = state?.sent ? childOptions.find((c) => c.id === state.childId)?.firstName : undefined;

  return (
    <form action={action} className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Pour quel enfant ?</legend>
        <div className="flex flex-wrap gap-2">
          {childOptions.map((c) => (
            <label key={c.id} className="cursor-pointer">
              <input
                type="radio"
                name="child_id"
                value={c.id}
                defaultChecked={c.id === selected}
                required
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-11 items-center rounded-full border border-border bg-card px-5 font-medium transition-colors",
                  "peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground",
                  "peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50",
                )}
              >
                {c.firstName}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <Label htmlFor="content">Votre message</Label>
        <Textarea
          id="content"
          name="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={MESSAGE_MAX}
          rows={5}
          required
          placeholder="Ex. : Sarah a mal dormi cette nuit, elle risque d'être fatiguée."
          aria-describedby="content-count"
          className="min-h-32 bg-card text-base"
        />
        <p
          id="content-count"
          aria-live="polite"
          className={cn(
            "text-right text-sm",
            MESSAGE_MAX - content.length <= 50 ? "font-medium text-warning" : "text-muted-foreground",
          )}
        >
          {content.length} / {MESSAGE_MAX} caractères
        </p>
      </div>

      {state?.error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      {state?.sent && content === "" && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/5 px-3 py-2 text-sm font-medium text-success"
        >
          <CircleCheck aria-hidden className="size-4 shrink-0" />
          Message envoyé{sentTo ? ` au sujet ${deName(sentTo)}` : ""}. L&apos;équipe le verra dans sa messagerie.
        </p>
      )}

      <Button
        type="submit"
        disabled={pending || content.trim().length === 0}
        className="h-11 w-full rounded-lg text-base sm:w-fit"
      >
        <Send aria-hidden />
        {pending ? "Envoi en cours…" : "Envoyer à l'équipe"}
      </Button>
    </form>
  );
}
