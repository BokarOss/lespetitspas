// Outils partagés autour des messages parent → équipe (table messages).

export const MESSAGE_MAX = 500; // même limite que la contrainte check de la base

export type MessageStatus = "nouveau" | "lu" | "traite";

export const MESSAGE_STATUS: Record<MessageStatus, { label: string; className: string }> = {
  nouveau: { label: "Nouveau", className: "bg-primary text-primary-foreground" },
  lu: { label: "Lu", className: "bg-muted text-muted-foreground" },
  traite: { label: "Traité", className: "bg-success text-white" },
};

export function isMessageStatus(value: string): value is MessageStatus {
  return value in MESSAGE_STATUS;
}
