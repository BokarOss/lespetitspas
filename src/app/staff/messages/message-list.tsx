"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, ChevronDown } from "lucide-react";
import { markAsRead, markAsTreated } from "@/app/actions/messages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type MessageStatus = "nouveau" | "lu" | "traite";

export type MessageRow = {
  id: string;
  parent: string;
  child: string;
  childId: string;
  when: string; // déjà formaté : « 29/11 à 08 h 12 »
  content: string;
  status: MessageStatus;
};

const STATUS: Record<MessageStatus, { label: string; className: string }> = {
  nouveau: { label: "Nouveau", className: "bg-primary text-primary-foreground" },
  lu: { label: "Lu", className: "bg-muted text-muted-foreground" },
  traite: { label: "Traité", className: "bg-success text-white" },
};

function MessageItem({ message }: { message: MessageRow }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const status = STATUS[message.status];

  function run(action: () => Promise<{ error?: string }>) {
    startTransition(async () => {
      const res = await action();
      setError(res.error);
      router.refresh();
    });
  }

  function toggle() {
    const next = !open;
    setOpen(next);
    // Ouvrir un message nouveau le marque comme lu.
    if (next && message.status === "nouveau") run(() => markAsRead(message.id));
  }

  return (
    <li>
      <Card className={cn(message.status === "nouveau" && "border-primary/50 bg-accent/30")}>
        <CardContent className="flex flex-col gap-3">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            className="flex min-h-11 w-full items-start gap-3 rounded-lg text-left focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-heading font-bold">{message.child}</span>
                <Badge className={status.className}>{status.label}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                De {message.parent} · {message.when}
              </p>
              <p className={cn("mt-1 break-words", !open && "line-clamp-1")}>{message.content}</p>
            </div>
            <ChevronDown
              aria-hidden
              className={cn("mt-1 size-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
            />
          </button>

          {open && message.status !== "traite" && (
            <Button
              variant="outline"
              className="h-11 w-full rounded-lg border-success/40 text-success hover:bg-success/5 sm:w-fit"
              disabled={pending}
              onClick={() => run(() => markAsTreated(message.id))}
            >
              <CheckCheck aria-hidden />
              Marquer comme traité
            </Button>
          )}

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
        </CardContent>
      </Card>
    </li>
  );
}

export function MessageList({ messages, emptyText }: { messages: MessageRow[]; emptyText: string }) {
  if (messages.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-card px-4 py-8 text-center text-muted-foreground">
        {emptyText}
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {messages.map((m) => (
        <MessageItem key={m.id} message={m} />
      ))}
    </ul>
  );
}
