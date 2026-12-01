"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { isValidDay, isValidTime, parisDateTime, parisDay } from "@/lib/dates";
import {
  INCIDENT_KINDS,
  INCIDENT_SEVERITIES,
  isEventType,
  isOption,
  MEAL_MOMENTS,
  MEAL_QUALITIES,
  NAP_QUALITIES,
  NO_MEDICATION_MESSAGE,
} from "@/lib/events";
import { createClient } from "@/lib/supabase/server";

export type EventFormState = { error?: string } | undefined;

const NOTE_MAX = 300;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

// Enregistre un événement pour un enfant. Tout est revérifié ici, côté serveur :
// l'interface seule ne suffit jamais (un utilisateur peut la contourner).
// La base ajoute une dernière barrière : la policy RLS events_insert_staff_only.
export async function addEvent(_prev: EventFormState, formData: FormData): Promise<EventFormState> {
  const { user } = await requireRole("staff");

  const childId = text(formData, "child_id");
  const day = text(formData, "day");
  const time = text(formData, "time");
  const type = text(formData, "type");
  const note = text(formData, "note");

  if (!childId || !isValidDay(day) || day > parisDay()) {
    return { error: "Jour invalide. Rechargez la page et réessayez." };
  }
  if (!isEventType(type)) return { error: "Choisissez un type d'événement." };
  if (!isValidTime(time)) return { error: "Indiquez une heure valide." };

  const occurredAt = parisDateTime(day, time);
  if (new Date(occurredAt).getTime() > Date.now() + 60_000) {
    return { error: "L'heure ne peut pas être dans le futur." };
  }
  if (note.length > NOTE_MAX) return { error: `La note ne doit pas dépasser ${NOTE_MAX} caractères.` };

  const supabase = await createClient();
  const { data: child } = await supabase
    .from("children")
    .select("id, medication_allowed")
    .eq("id", childId)
    .maybeSingle();
  if (!child) return { error: "Enfant introuvable." };

  let details: Record<string, unknown>;

  switch (type) {
    case "repas": {
      const moment = text(formData, "moment");
      const quality = text(formData, "quality");
      if (!isOption(MEAL_MOMENTS, moment)) return { error: "Choisissez le moment du repas." };
      if (!isOption(MEAL_QUALITIES, quality)) return { error: "Indiquez ce que l'enfant a mangé." };
      details = { moment, quality };
      break;
    }
    case "sieste": {
      const start = text(formData, "start");
      const end = text(formData, "end");
      const quality = text(formData, "quality");
      if (!isValidTime(start) || !isValidTime(end)) return { error: "Indiquez l'heure de début et l'heure de fin." };
      if (end <= start) return { error: "L'heure de fin doit être après l'heure de début." };
      if (quality && !isOption(NAP_QUALITIES, quality)) return { error: "Qualité de sieste invalide." };
      details = { start, end, ...(quality && { quality }) };
      break;
    }
    case "activite": {
      const name = text(formData, "name");
      if (!name) return { error: "Indiquez le nom de l'activité." };
      if (name.length > 100) return { error: "Le nom de l'activité est trop long (100 caractères maximum)." };
      details = { name };
      break;
    }
    case "medicament": {
      // Règle de la crèche, vérifiée côté serveur (non négociable).
      if (!child.medication_allowed) return { error: NO_MEDICATION_MESSAGE };
      const name = text(formData, "name");
      const dose = text(formData, "dose");
      if (!name || !dose) return { error: "Indiquez le nom du médicament et la dose." };
      if (formData.get("authorization_checked") !== "on") {
        return { error: "Cochez « Autorisation parentale confirmée » avant d'enregistrer." };
      }
      details = { name, dose, authorization_checked: true };
      break;
    }
    case "incident": {
      const kind = text(formData, "kind");
      const severity = text(formData, "severity");
      if (!isOption(INCIDENT_KINDS, kind)) return { error: "Choisissez le type d'incident." };
      if (!isOption(INCIDENT_SEVERITIES, severity)) return { error: "Choisissez la gravité de l'incident." };
      details = { kind, severity };
      break;
    }
  }

  if (note) details.note = note;

  // Pour une sieste, l'événement est placé à son heure de début.
  const when = type === "sieste" ? parisDateTime(day, String(details.start)) : occurredAt;

  const { error } = await supabase.from("events").insert({
    child_id: child.id,
    author_id: user.id,
    type,
    occurred_at: when,
    details,
  });

  if (error) {
    return { error: "L'événement n'a pas pu être enregistré. Réessayez dans un instant." };
  }

  // Retour à la fiche, sur le jour de l'événement : il apparaît dans la timeline.
  redirect(day === parisDay() ? `/staff/children/${child.id}` : `/staff/children/${child.id}?date=${day}`);
}
