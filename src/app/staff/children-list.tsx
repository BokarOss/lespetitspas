"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MessageCircle, Search, TriangleAlert } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SECTIONS, SECTION_BADGE, sectionLabel, type Section } from "@/lib/children";
import { cn } from "@/lib/utils";

export type ChildCard = {
  id: string;
  firstName: string;
  lastName: string;
  section: Section;
  age: string;
  initials: string;
  photoUrl: string | null;
  hasAllergies: boolean;
  unread: number;
};

type Filter = "all" | Section;

// Recherche sans tenir compte des majuscules ni des accents (« ilyes » trouve « Ilyès »).
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function ChildrenList({ items }: { items: ChildCard[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    return items.filter(
      (child) =>
        (filter === "all" || child.section === filter) &&
        (!q || normalize(`${child.firstName} ${child.lastName}`).includes(q)),
    );
  }, [items, query, filter]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un enfant"
            aria-label="Rechercher un enfant par son nom"
            className="h-11 bg-card pl-9"
          />
        </div>

        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          {/* Zones cliquables d'au moins 44 px (usage debout, d'une main). */}
          <TabsList aria-label="Filtrer par section" className="w-full group-data-horizontal/tabs:h-auto sm:w-fit">
            <TabsTrigger value="all" className="h-11 px-3">
              Toutes
            </TabsTrigger>
            {SECTIONS.map((s) => (
              <TabsTrigger key={s.value} value={s.value} className="h-11 px-3">
                {s.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {visible.length} {visible.length > 1 ? "enfants" : "enfant"}
      </p>

      {visible.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Aucun enfant ne correspond à votre recherche.
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((child) => (
            <li key={child.id}>
              <Link
                href={`/staff/children/${child.id}`}
                className="block rounded-lg focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Card className="transition-colors hover:border-primary/40 hover:bg-accent/40">
                  <CardContent className="flex items-center gap-4">
                    <Avatar className="size-14">
                      {child.photoUrl && <AvatarImage src={child.photoUrl} alt="" />}
                      <AvatarFallback className="bg-accent font-heading text-lg font-bold text-accent-foreground">
                        {child.initials}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-heading text-lg font-bold">
                        {child.firstName} {child.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">{child.age}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge className={cn("text-foreground", SECTION_BADGE[child.section])}>
                          {sectionLabel(child.section)}
                        </Badge>
                        {child.hasAllergies && (
                          <Badge variant="outline" className="border-warning/40 text-warning">
                            <TriangleAlert aria-hidden />
                            Allergie
                          </Badge>
                        )}
                      </div>
                    </div>

                    {child.unread > 0 && (
                      <Badge
                        className="self-start bg-primary text-primary-foreground"
                        aria-label={`${child.unread} message${child.unread > 1 ? "s" : ""} non lu${child.unread > 1 ? "s" : ""}`}
                      >
                        <MessageCircle aria-hidden />
                        {child.unread}
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
