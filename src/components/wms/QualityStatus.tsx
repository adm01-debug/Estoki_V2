import React from "react";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

type QualityStatusType = "approved" | "rejected" | "pending" | "conditional";
interface QualityStatusProps {
  status: QualityStatusType;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

// F156: eram `bg-green-500 text-white` e afins — cor fixa fora do token, e o par `text-white`
// sobre `bg-yellow-500` reprova contraste AA (4.5:1). Os tokens semanticos ja trazem o par
// `*-foreground` correto para cada fundo, inclusive nos temas claro e escuro.
const statusConfig = {
  approved: { label: "Aprovado", icon: CheckCircle, color: "bg-success text-success-foreground" },
  rejected: {
    label: "Rejeitado",
    icon: XCircle,
    color: "bg-destructive text-destructive-foreground",
  },
  pending: { label: "Pendente", icon: Clock, color: "bg-warning text-warning-foreground" },
  conditional: {
    label: "Condicional",
    icon: AlertTriangle,
    color: "bg-info text-info-foreground",
  },
};

export function QualityStatus({
  status,
  showLabel = true,
  size = "md",
  className,
}: QualityStatusProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const iconSize = size === "sm" ? "h-3 w-3" : size === "lg" ? "h-5 w-5" : "h-4 w-4";
  return (
    <Badge className={cn(config.color, className)}>
      <Icon className={cn(iconSize, showLabel && "mr-1")} />
      {showLabel && config.label}
    </Badge>
  );
}
