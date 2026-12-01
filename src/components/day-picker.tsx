"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  basePath: string; // ex. /staff/children/<id>
  day: string; // AAAA-MM-JJ affiché
  previous: string;
  next: string | null; // null : pas de jour suivant (pas de jours futurs)
  today: string;
  label: string; // « jeudi 27 novembre 2026 »
};

// Sélecteur de jour : flèches jour précédent / suivant et calendrier.
// Le jour choisi est dans l'URL (?date=AAAA-MM-JJ), aujourd'hui par défaut.
export function DayPicker({ basePath, day, previous, next, today, label }: Props) {
  const router = useRouter();
  const href = (d: string) => (d === today ? basePath : `${basePath}?date=${d}`);
  const arrow = cn(buttonVariants({ variant: "outline", size: "icon" }), "size-11 shrink-0 rounded-lg");

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Link href={href(previous)} className={arrow} aria-label="Jour précédent" scroll={false}>
          <ChevronLeft aria-hidden />
        </Link>
        <Input
          type="date"
          value={day}
          max={today}
          onChange={(e) => e.target.value && router.push(href(e.target.value), { scroll: false })}
          aria-label="Choisir un jour"
          className="h-11 flex-1 bg-card"
        />
        {next ? (
          <Link href={href(next)} className={arrow} aria-label="Jour suivant" scroll={false}>
            <ChevronRight aria-hidden />
          </Link>
        ) : (
          <span className={cn(arrow, "pointer-events-none opacity-40")} aria-hidden>
            <ChevronRight />
          </span>
        )}
      </div>
      <p className="text-sm text-muted-foreground first-letter:uppercase">
        {day === today ? `Aujourd'hui, ${label}` : label}
      </p>
    </div>
  );
}
