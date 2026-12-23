import { StatusRecebimento } from "./types";

export const statusConfig: Record<StatusRecebimento, { label: string; color: string }> = {
  aguardando: { label: "Aguardando", color: "bg-muted text-muted-foreground hover:bg-muted" },
  em_transito: { label: "Em Trânsito", color: "bg-info text-info-foreground" },
  recebido: { label: "Recebido", color: "bg-info text-info-foreground" },
  em_conferencia: { label: "Em Conferência", color: "bg-info text-info-foreground" },
  conferido: { label: "Conferido", color: "bg-success text-success-foreground" },
  divergencia: { label: "Divergência", color: "bg-destructive text-destructive-foreground" },
  cancelado: { label: "Cancelado", color: "bg-muted text-muted-foreground hover:bg-muted" },
  quarentena: { label: "Quarentena", color: "bg-warning text-warning-foreground" },
};
