// Types d'événements (table events, colonne type) et lecture de leur colonne
// details (jsonb). Le format de details est décrit dans docs/datamodel.md.

export type EventType = "repas" | "sieste" | "activite" | "medicament" | "incident";

export const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: "repas", label: "Repas" },
  { value: "sieste", label: "Sieste" },
  { value: "activite", label: "Activité" },
  { value: "medicament", label: "Médicament" },
  { value: "incident", label: "Incident" },
];

export function eventLabel(type: string) {
  return EVENT_TYPES.find((t) => t.value === type)?.label ?? type;
}

export const MEAL_QUALITY: Record<string, string> = {
  tout_mange: "Tout mangé",
  bien_mange: "Bien mangé",
  peu_mange: "Peu mangé",
  rien_mange: "Rien mangé",
};

export const ACTIVITY_KIND: Record<string, string> = {
  peinture: "Peinture",
  sortie_parc: "Sortie au parc",
  eveil_musical: "Éveil musical",
  autre: "Autre",
};

export const INCIDENT_SEVERITY: Record<string, string> = {
  legere: "Légère",
  moderee: "Modérée",
  grave: "Grave",
};

type Details = Record<string, unknown>;

function str(details: Details, key: string) {
  const v = details[key];
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

function hhmm(value?: string) {
  return value ? value.replace(":", " h ") : undefined;
}

// Résumé d'une ligne : « Bien mangé — a repris des carottes ».
export function describeEvent(type: string, raw: unknown) {
  const d = (raw && typeof raw === "object" ? raw : {}) as Details;
  const parts: (string | undefined)[] = [];

  switch (type) {
    case "repas":
      parts.push(MEAL_QUALITY[str(d, "quality") ?? ""], str(d, "comment"));
      break;
    case "sieste": {
      const start = hhmm(str(d, "start"));
      const end = hhmm(str(d, "end"));
      parts.push(start && end ? `De ${start} à ${end}` : start ? `Depuis ${start}` : undefined);
      break;
    }
    case "activite":
      parts.push(ACTIVITY_KIND[str(d, "kind") ?? ""] ?? str(d, "kind"), str(d, "description"));
      break;
    case "medicament":
      parts.push([str(d, "name"), str(d, "dose")].filter(Boolean).join(", ") || undefined);
      break;
    case "incident": {
      const sev = INCIDENT_SEVERITY[str(d, "severity") ?? ""];
      parts.push(sev ? `Gravité ${sev.toLowerCase()}` : undefined, str(d, "description"));
      break;
    }
  }

  return parts.filter(Boolean).join(" — ");
}
