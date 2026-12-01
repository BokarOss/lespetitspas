// Dates et heures de la crèche : tout est affiché à l'heure de Paris,
// au format français (heures sans secondes : « 12 h 10 »).

const TZ = "Europe/Paris";

// Jour au format AAAA-MM-JJ, à l'heure de Paris.
export function parisDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date);
}

export function isValidDay(value: string | undefined): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

export function shiftDay(day: string, delta: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

// Heure actuelle à Paris, « HH:MM » (valeur par défaut des champs heure).
export function parisTime(date = new Date()) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function isValidTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

// Un jour + une heure de Paris → instant ISO (pour occurred_at).
export function parisDateTime(day: string, time: string) {
  return new Date(`${day}T${time}:00${parisOffset(day)}`).toISOString();
}

// Décalage de Paris par rapport à UTC ce jour-là (« +01:00 » l'hiver, « +02:00 » l'été).
function parisOffset(day: string) {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: TZ, timeZoneName: "longOffset" })
    .formatToParts(new Date(`${day}T12:00:00Z`))
    .find((p) => p.type === "timeZoneName")?.value; // ex. « GMT+01:00 »
  return name?.replace("GMT", "") || "+00:00";
}

// Début et fin (exclue) d'une journée de Paris, en ISO, pour filtrer occurred_at.
export function parisDayRange(day: string) {
  const start = new Date(`${day}T00:00:00${parisOffset(day)}`);
  const next = shiftDay(day, 1);
  const end = new Date(`${next}T00:00:00${parisOffset(next)}`);
  return { start: start.toISOString(), end: end.toISOString() };
}

// « jeudi 27 novembre 2026 »
export function formatLongDay(day: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${day}T12:00:00Z`));
}

// « 12 h 10 »
export function formatTime(iso: string) {
  const [h, m] = new Intl.DateTimeFormat("fr-FR", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date(iso))
    .split(":");
  return `${h} h ${m}`;
}

// « 27/11 à 12 h 10 »
export function formatShortDateTime(iso: string) {
  const day = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "2-digit", month: "2-digit" }).format(
    new Date(iso),
  );
  return `${day} à ${formatTime(iso)}`;
}
