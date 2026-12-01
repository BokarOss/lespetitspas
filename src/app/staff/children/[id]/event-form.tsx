"use client";

import { startTransition, useActionState, useState } from "react";
import { Moon, Palette, Pill, Plus, TriangleAlert, Utensils, type LucideIcon } from "lucide-react";
import { addEvent } from "@/app/actions/events";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  EVENT_TYPES,
  INCIDENT_KINDS,
  INCIDENT_SEVERITIES,
  MEAL_MOMENTS,
  MEAL_QUALITIES,
  NAP_QUALITIES,
  NO_MEDICATION_MESSAGE,
  type EventType,
  type Option,
} from "@/lib/events";
import { cn } from "@/lib/utils";

const TYPE_ICONS: Record<EventType, LucideIcon> = {
  repas: Utensils,
  sieste: Moon,
  activite: Palette,
  medicament: Pill,
  incident: TriangleAlert,
};

type Props = {
  childId: string;
  childFirstName: string;
  medicationAllowed: boolean;
  day: string;
  defaultTime: string;
};

// Choix unique en grosses pastilles (vrais boutons radio, envoyés avec le formulaire).
function Choice({
  name,
  legend,
  options,
  required,
  tone,
}: {
  name: string;
  legend: string;
  options: Option[];
  required?: boolean;
  tone?: Record<string, string>;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">
        {legend}
        {!required && <span className="font-normal text-muted-foreground"> (facultatif)</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input type="radio" name={name} value={o.value} required={required} className="peer sr-only" />
            <span
              className={cn(
                "flex h-11 items-center rounded-lg border border-border bg-card px-4 text-sm transition-colors",
                "peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground",
                "peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50",
                tone?.[o.value],
              )}
            >
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Note() {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="note">
        Note libre <span className="font-normal text-muted-foreground">(facultatif)</span>
      </Label>
      <Textarea id="note" name="note" maxLength={300} rows={2} className="bg-card" />
    </div>
  );
}

function TimeField({ label, name, defaultValue }: { label: string; name: string; defaultValue?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type="time" required defaultValue={defaultValue} className="h-11 bg-card" />
    </div>
  );
}

const SEVERITY_TONE: Record<string, string> = {
  leger: "peer-checked:border-success peer-checked:bg-success",
  modere: "peer-checked:border-warning peer-checked:bg-warning",
  urgent: "peer-checked:border-danger peer-checked:bg-danger",
};

export function EventForm({ childId, childFirstName, medicationAllowed, day, defaultTime }: Props) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<EventType>("repas");
  const [confirmed, setConfirmed] = useState(false);
  const [state, action, pending] = useActionState(addEvent, undefined);

  const blocked = type === "medicament" && !medicationAllowed;
  const canSubmit = !pending && !blocked && (type !== "medicament" || confirmed);

  if (!open) {
    return (
      <Button className="h-11 w-full rounded-lg text-base sm:w-fit" onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        Ajouter un événement
      </Button>
    );
  }

  return (
    <Card className="border-primary/40">
      <CardHeader>
        <CardTitle className="font-heading text-lg">Nouvel événement pour {childFirstName}</CardTitle>
      </CardHeader>
      <CardContent>
        {/* BUG001 : avec <form action={…}>, React 19 vide le formulaire après chaque
            envoi, même quand le serveur renvoie une erreur (sieste mal remplie…) :
            l'équipe devait tout ressaisir. On envoie donc nous-mêmes les données,
            sans réinitialisation automatique : en cas d'erreur, la saisie reste. */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(() => action(data));
          }}
          className="flex flex-col gap-5"
        >
          <input type="hidden" name="child_id" value={childId} />
          <input type="hidden" name="day" value={day} />
          <input type="hidden" name="type" value={type} />

          {/* 5 boutons de type */}
          <div role="radiogroup" aria-label="Type d'événement" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {EVENT_TYPES.map((t) => {
              const Icon = TYPE_ICONS[t.value];
              const active = type === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setType(t.value);
                    setConfirmed(false);
                  }}
                  className={cn(
                    "flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 text-sm font-medium transition-colors",
                    "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:bg-accent",
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Champs selon le type (key : on repart d'un formulaire vide à chaque changement) */}
          <div key={type} className="flex flex-col gap-5">
            {type === "repas" && (
              <>
                <TimeField label="Heure" name="time" defaultValue={defaultTime} />
                <Choice name="moment" legend="Moment" options={MEAL_MOMENTS} required />
                <Choice name="quality" legend="A mangé" options={MEAL_QUALITIES} required />
                <Note />
              </>
            )}

            {type === "sieste" && (
              <>
                <input type="hidden" name="time" value={defaultTime} />
                <div className="grid grid-cols-2 gap-3">
                  <TimeField label="Début" name="start" />
                  <TimeField label="Fin" name="end" />
                </div>
                <Choice name="quality" legend="Qualité" options={NAP_QUALITIES} />
                <Note />
              </>
            )}

            {type === "activite" && (
              <>
                <TimeField label="Heure" name="time" defaultValue={defaultTime} />
                <div className="flex flex-col gap-2">
                  <Label htmlFor="name">Nom de l&apos;activité</Label>
                  <Input id="name" name="name" required maxLength={100} placeholder="Peinture, sortie au parc…" className="h-11 bg-card" />
                </div>
                <Note />
              </>
            )}

            {type === "medicament" &&
              (blocked ? (
                <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-3 font-medium text-danger">
                  {NO_MEDICATION_MESSAGE}
                </p>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="name">Médicament</Label>
                      <Input id="name" name="name" required className="h-11 bg-card" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="dose">Dose</Label>
                      <Input id="dose" name="dose" required placeholder="2,5 ml" className="h-11 bg-card" />
                    </div>
                  </div>
                  <TimeField label="Heure" name="time" defaultValue={defaultTime} />
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-warning/40 bg-warning/5 px-3 py-2">
                    <Checkbox
                      name="authorization_checked"
                      checked={confirmed}
                      onCheckedChange={(v) => setConfirmed(v === true)}
                      className="size-5"
                    />
                    <span className="font-medium">Autorisation parentale confirmée</span>
                  </label>
                </>
              ))}

            {type === "incident" && (
              <>
                <TimeField label="Heure" name="time" defaultValue={defaultTime} />
                <Choice name="kind" legend="Type" options={INCIDENT_KINDS} required />
                <Choice name="severity" legend="Gravité" options={INCIDENT_SEVERITIES} required tone={SEVERITY_TONE} />
                <Note />
              </>
            )}
          </div>

          {state?.error && (
            <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
              {state.error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" className="h-11 rounded-lg" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={!canSubmit} className="h-11 rounded-lg text-base">
              {pending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
