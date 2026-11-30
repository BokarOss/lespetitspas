import { Heart, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  children?: React.ReactNode; // texte d'explication, ton chaleureux
  icon?: LucideIcon;
  tone?: "info" | "error";
  action?: React.ReactNode; // ex. un lien vers la messagerie
  className?: string;
};

// État vide ou d'erreur partagé : jamais d'écran blanc, toujours une phrase
// rassurante et, si possible, quoi faire ensuite.
export function EmptyState({ title, children, icon: Icon = Heart, tone = "info", action, className }: Props) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn(
        "flex flex-col items-center gap-2 rounded-lg border bg-card px-4 py-8 text-center",
        tone === "error" ? "border-danger/30" : "border-dashed border-border",
        className,
      )}
    >
      <span
        className={cn(
          "mb-1 flex size-12 items-center justify-center rounded-full",
          tone === "error" ? "bg-danger/10 text-danger" : "bg-accent text-primary",
        )}
      >
        <Icon aria-hidden className="size-6" />
      </span>
      <p className="font-heading text-lg font-bold text-balance">{title}</p>
      {children && <div className="max-w-md text-muted-foreground text-pretty">{children}</div>}
      {action && <div className="mt-2 w-full sm:w-auto">{action}</div>}
    </div>
  );
}
