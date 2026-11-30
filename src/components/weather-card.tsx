import { connection } from "next/server";
import { Cloud, CloudFog, CloudLightning, CloudOff, CloudRain, Shirt, Snowflake, Sun, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { parisDay, shiftDay } from "@/lib/dates";
import {
  CRECHE_LOCATION,
  SKY_LABEL,
  clothingAdvice,
  getForecast,
  nextCrecheDay,
  skyOf,
  type Sky,
} from "@/lib/weather";

const SKY_ICON: Record<Sky, LucideIcon> = {
  sun: Sun,
  cloud: Cloud,
  fog: CloudFog,
  rain: CloudRain,
  snow: Snowflake,
  storm: CloudLightning,
};

// « demain » ou « lundi » (le vendredi, la crèche rouvre le lundi).
function dayName(day: string, today: string) {
  if (day === shiftDay(today, 1)) return "demain";
  return new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", weekday: "long" }).format(new Date(`${day}T12:00:00Z`));
}

const round = (n: number) => Math.round(n);

// US-16 : carte « Météo de demain » sur l'accueil parent.
export async function WeatherCard() {
  await connection(); // la date du jour dépend de la requête, pas du build
  const today = parisDay();
  const day = nextCrecheDay(today);
  const when = dayName(day, today);
  const result = await getForecast(day);

  if (!result.ok) {
    // API lente, en panne ou sans donnée : un message discret, jamais d'erreur technique.
    return (
      <Card className="mb-5">
        <CardContent className="flex items-center gap-3 text-muted-foreground">
          <CloudOff aria-hidden className="size-5 shrink-0" />
          <p className="text-sm">
            La météo de {when} n&apos;est pas disponible pour le moment. Pensez à vérifier le ciel avant de partir !
          </p>
        </CardContent>
      </Card>
    );
  }

  const { forecast } = result;
  const sky = skyOf(forecast.code);
  const Icon = SKY_ICON[sky];
  const advice = clothingAdvice(forecast);

  return (
    <Card className="mb-5" aria-labelledby="meteo-titre">
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
        <div className="flex items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
            <Icon aria-hidden className="size-7" />
          </span>
          <div>
            <h2 id="meteo-titre" className="font-heading text-lg font-bold first-letter:uppercase">
              {when === "demain" ? "Demain" : when} à {CRECHE_LOCATION.city}
            </h2>
            <p className="text-muted-foreground">
              {SKY_LABEL[sky]} · <span className="font-medium text-foreground">{round(forecast.min)}°</span> à{" "}
              <span className="font-medium text-foreground">{round(forecast.max)}°</span>
              {forecast.rainChance !== null && <> · pluie {forecast.rainChance} %</>}
            </p>
          </div>
        </div>
        <div className="sm:border-l sm:border-border sm:pl-6">
          <p className="mb-1 flex items-center gap-2 text-sm font-medium">
            <Shirt aria-hidden className="size-4 text-primary" />
            Pour habiller votre enfant
          </p>
          <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
            {advice.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

export function WeatherCardSkeleton() {
  return <div className="mb-5 h-28 animate-pulse rounded-lg border border-border bg-card" aria-hidden />;
}
