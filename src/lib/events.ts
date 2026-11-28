// Types d'événements (table events, colonne type) et contenu de leur colonne
// details (jsonb). Les champs suivent la Phase 5, étape 4 du projet ;
// le format est décrit dans docs/datamodel.md.

export type EventType = "repas" | "sieste" | "activite" | "medicament" | "incident";

export const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: "repas", label: "Repas" },
  { value: "sieste", label: "Sieste" },
  { value: "activite", label: "Activité" },
  { value: "medicament", label: "Médicament" },
  { value: "incident", label: "Incident" },
];

export function isEventType(value: unknown): value is EventType {
  return EVENT_TYPES.some((t) => t.value === value);
}

export function eventLabel(type: string) {
  return EVENT_TYPES.find((t) => t.value === type)?.label ?? type;
}

export const NO_MEDICATION_MESSAGE =
  "Saisie impossible : pas d'autorisation parentale pour les médicaments.";

export type Option = { value: string; label: string };

export const MEAL_MOMENTS: Option[] = [
  { value: "matin", label: "Matin" },
  { value: "midi", label: "Midi" },
  { value: "gouter", label: "Goûter" },
];

export const MEAL_QUALITIES: Option[] = [
  { value: "tout", label: "Tout mangé" },
  { value: "moitie", label: "La moitié" },
  { value: "peu", label: "Peu mangé" },
  { value: "rien", label: "Rien mangé" },
];

export const NAP_QUALITIES: Option[] = [
  { value: "calme", label: "Calme" },
  { value: "agitee", label: "Agitée" },
  { value: "reveil_precoce", label: "Réveil précoce" },
];

export const INCIDENT_KINDS: Option[] = [
  { value: "chute", label: "Chute" },
  { value: "morsure", label: "Morsure" },
  { value: "fievre", label: "Fièvre" },
  { value: "autre", label: "Autre" },
];

export const INCIDENT_SEVERITIES: Option[] = [
  { value: "leger", label: "Léger" },
  { value: "modere", label: "Modéré" },
  { value: "urgent", label: "Urgent" },
];

export function optionLabel(options: Option[], value: unknown) {
  return options.find((o) => o.value === value)?.label;
}

export function isOption(options: Option[], value: unknown): value is string {
  return options.some((o) => o.value === value);
}

type Details = Record<string, unknown>;

function str(details: Details, key: string) {
  const v = details[key];
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

function hhmm(value?: string) {
  return value ? value.replace(":", " h ") : undefined;
}

// Résumé d'une ligne, par exemple « Midi · Tout mangé — a repris des carottes ».
export function describeEvent(type: string, raw: unknown) {
  const d = (raw && typeof raw === "object" ? raw : {}) as Details;
  const main: (string | undefined)[] = [];

  switch (type) {
    case "repas":
      main.push(optionLabel(MEAL_MOMENTS, d.moment), optionLabel(MEAL_QUALITIES, d.quality));
      break;
    case "sieste": {
      const start = hhmm(str(d, "start"));
      const end = hhmm(str(d, "end"));
      main.push(start && end ? `De ${start} à ${end}` : undefined, optionLabel(NAP_QUALITIES, d.quality));
      break;
    }
    case "activite":
      main.push(str(d, "name"));
      break;
    case "medicament":
      main.push(str(d, "name"), str(d, "dose"));
      break;
    case "incident": {
      const severity = optionLabel(INCIDENT_SEVERITIES, d.severity);
      main.push(optionLabel(INCIDENT_KINDS, d.kind), severity && `gravité ${severity.toLowerCase()}`);
      break;
    }
  }

  const head = main.filter(Boolean).join(" · ");
  const note = str(d, "note");
  return [head, note].filter(Boolean).join(" — ");
}

// Gravité d'un incident, pour colorer la timeline.
export function incidentSeverity(raw: unknown) {
  const d = (raw && typeof raw === "object" ? raw : {}) as Details;
  return typeof d.severity === "string" ? d.severity : undefined;
}
