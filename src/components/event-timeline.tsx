import { Moon, Palette, Pill, Sun, TriangleAlert, Utensils, type LucideIcon } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { formatTime } from "@/lib/dates";
import { describeEvent, eventLabel } from "@/lib/events";
import { cn } from "@/lib/utils";

export type TimelineEvent = {
  id: string;
  type: string;
  occurredAt: string;
  details: unknown;
  authorFirstName: string | null;
};

const ICONS: Record<string, { icon: LucideIcon; className: string }> = {
  repas: { icon: Utensils, className: "bg-accent text-accent-foreground" },
  sieste: { icon: Moon, className: "bg-section-moyens text-foreground" },
  activite: { icon: Palette, className: "bg-section-grands text-success" },
  medicament: { icon: Pill, className: "bg-warning/10 text-warning" },
  incident: { icon: TriangleAlert, className: "bg-danger/10 text-danger" },
};

// Timeline d'une journée, partagée par la fiche staff et la journée parent.
export function EventTimeline({
  events,
  emptyText,
  emptyHint,
  emptyAction,
}: {
  events: TimelineEvent[];
  emptyText: string;
  emptyHint?: React.ReactNode;
  emptyAction?: React.ReactNode;
}) {
  if (events.length === 0) {
    return (
      <EmptyState title={emptyText} icon={Sun} action={emptyAction}>
        {emptyHint}
      </EmptyState>
    );
  }

  return (
    <ol className="flex flex-col gap-3">
      {events.map((event) => {
        const { icon: Icon, className } = ICONS[event.type] ?? ICONS.activite;
        const detail = describeEvent(event.type, event.details);
        return (
          <li key={event.id} className="flex gap-3 rounded-lg border border-border bg-card p-3">
            <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", className)}>
              <Icon aria-hidden className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-heading font-bold">{eventLabel(event.type)}</span>
                <span className="text-sm text-muted-foreground">{formatTime(event.occurredAt)}</span>
              </p>
              {detail && <p className="mt-0.5 break-words">{detail}</p>}
              {event.authorFirstName && (
                <p className="mt-1 text-sm text-muted-foreground">Saisi par {event.authorFirstName}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
