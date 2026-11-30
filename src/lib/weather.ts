import "server-only";
import { cacheLife } from "next/cache";
import { shiftDay } from "@/lib/dates";

// US-16 (bonus) : météo du prochain jour de crèche + conseil d'habillement.
// API Open-Meteo (https://open-meteo.com/en/docs) : gratuite, sans clé, donc
// aucun secret à stocker. Aucune donnée personnelle n'est envoyée : seulement
// les coordonnées de la crèche.

// Emplacement de la crèche (à adapter : coordonnées GPS de l'adresse réelle).
export const CRECHE_LOCATION = { city: "Paris", latitude: 48.8566, longitude: 2.3522 };

const API_URL = "https://api.open-meteo.com/v1/forecast";
const TIMEOUT_MS = 5000;

export type Forecast = {
  day: string; // AAAA-MM-JJ
  code: number; // code météo WMO
  min: number; // °C
  max: number; // °C
  rainChance: number | null; // %, absent si l'API ne le donne pas
};

export type WeatherResult =
  | { ok: true; forecast: Forecast }
  | { ok: false; reason: "timeout" | "unavailable" | "missing" };

// Prochain jour d'ouverture : la crèche est fermée le week-end, donc le
// vendredi (et le samedi, le dimanche) on montre la météo du lundi.
export function nextCrecheDay(today: string) {
  let day = shiftDay(today, 1);
  while ([0, 6].includes(new Date(`${day}T12:00:00Z`).getUTCDay())) day = shiftDay(day, 1);
  return day;
}

// Appel mis en cache une heure : tous les parents partagent la même prévision,
// on n'interroge donc pas l'API à chaque visite. Le jour visé fait partie de la
// clé du cache : à minuit, on passe naturellement à la prévision suivante.
// En cas d'échec, la fonction lève une erreur : rien n'est mis en cache.
async function fetchForecast(day: string): Promise<Forecast | null> {
  "use cache";
  cacheLife("hours");

  const params = new URLSearchParams({
    latitude: String(CRECHE_LOCATION.latitude),
    longitude: String(CRECHE_LOCATION.longitude),
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "Europe/Paris",
    start_date: day,
    end_date: day,
  });
  const res = await fetch(`${API_URL}?${params}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);

  const json = (await res.json()) as {
    daily?: {
      time?: string[];
      weather_code?: (number | null)[];
      temperature_2m_max?: (number | null)[];
      temperature_2m_min?: (number | null)[];
      precipitation_probability_max?: (number | null)[];
    };
  };
  const d = json.daily;
  const i = d?.time?.indexOf(day) ?? -1;
  if (!d || i < 0) return null;

  const code = d.weather_code?.[i];
  const max = d.temperature_2m_max?.[i];
  const min = d.temperature_2m_min?.[i];
  // Sans température, aucun conseil fiable : on considère la donnée manquante.
  if (typeof code !== "number" || typeof max !== "number" || typeof min !== "number") return null;
  const rain = d.precipitation_probability_max?.[i];
  return { day, code, min, max, rainChance: typeof rain === "number" ? rain : null };
}

export async function getForecast(day: string): Promise<WeatherResult> {
  try {
    const forecast = await fetchForecast(day);
    return forecast ? { ok: true, forecast } : { ok: false, reason: "missing" };
  } catch (e) {
    const timeout = e instanceof Error && (e.name === "TimeoutError" || e.name === "AbortError");
    console.error("[météo]", timeout ? "délai dépassé" : e instanceof Error ? e.message : "erreur inconnue");
    return { ok: false, reason: timeout ? "timeout" : "unavailable" };
  }
}

// Codes WMO regroupés en quelques familles lisibles par un parent.
export type Sky = "sun" | "cloud" | "fog" | "rain" | "snow" | "storm";

export function skyOf(code: number): Sky {
  if (code <= 1) return "sun";
  if (code <= 3) return "cloud";
  if (code === 45 || code === 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "rain"; // bruine (51-57), pluie (61-67), averses (80-82)
}

export const SKY_LABEL: Record<Sky, string> = {
  sun: "Ensoleillé",
  cloud: "Nuageux",
  fog: "Brouillard",
  rain: "Pluie",
  snow: "Neige",
  storm: "Orage",
};

// Conseils d'habillement : règles simples, faciles à expliquer en soutenance.
export function clothingAdvice({ code, min, max, rainChance }: Forecast): string[] {
  const sky = skyOf(code);
  const wet = sky === "rain" || sky === "storm" || (rainChance ?? 0) >= 50;
  const advice: string[] = [];

  if (min < 5) advice.push("Manteau chaud, bonnet, écharpe et gants");
  else if (min < 12) advice.push("Manteau ou veste chaude");
  else if (max < 20) advice.push("Petit gilet ou veste légère");
  else advice.push("Vêtements légers");

  if (sky === "snow") advice.push("Combinaison et bottes pour la neige");
  if (wet) advice.push("Cape de pluie et bottes");
  if (max >= 25) advice.push("Casquette et crème solaire");
  if (max >= 25 || (sky === "sun" && max >= 20)) advice.push("Une gourde d'eau");

  return advice;
}
