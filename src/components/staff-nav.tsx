import Link from "next/link";
import { MessageCircle, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

// Navigation de l'espace équipe : Enfants / Messages, avec le nombre de messages non lus.
// À placer sous <Suspense> (lecture de la session).
export async function StaffNav({ current }: { current: "children" | "messages" }) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("status", "nouveau");
  const unread = count ?? 0;

  const item = (active: boolean) =>
    cn(
      "flex h-11 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors sm:flex-none sm:px-4",
      active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
    );

  return (
    <nav aria-label="Espace équipe" className="mb-5 flex gap-1 rounded-lg bg-muted p-1 sm:w-fit">
      <Link href="/staff" className={item(current === "children")} aria-current={current === "children" ? "page" : undefined}>
        <Users aria-hidden className="size-4" />
        Enfants
      </Link>
      <Link
        href="/staff/messages"
        className={item(current === "messages")}
        aria-current={current === "messages" ? "page" : undefined}
      >
        <MessageCircle aria-hidden className="size-4" />
        Messages
        {unread > 0 && (
          <span
            className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground"
            aria-label={`${unread} non lu${unread > 1 ? "s" : ""}`}
          >
            {unread}
          </span>
        )}
      </Link>
    </nav>
  );
}
