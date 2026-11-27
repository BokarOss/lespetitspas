import { Cloud } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Cloud className="size-5" aria-hidden />
      </span>
      <span className="font-heading text-xl font-bold text-foreground">Les Petits Pas</span>
    </div>
  );
}
