import React from "react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Hash, CheckCircle, XCircle, Clock, RotateCcw, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SerialNumberProps {
  serial: string;
  /** Valor cru de `serial_numbers.status` (texto livre no banco, default `disponivel`). */
  status: string;
  productName?: string;
  lotNumber?: string;
  showTooltip?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Chaves em pt-BR porque `serial_numbers.status` guarda o texto em pt-BR
 * (`00000000000000_baseline_public.sql:7138`, default `disponivel`). Status fora desta
 * lista cai no `padrao` e aparece cru, em vez de quebrar a tela.
 */
const statusConfig: Record<
  string,
  { label: string; icon: typeof CheckCircle; color: string }
> = {
  disponivel: { label: "Disponível", icon: CheckCircle, color: "border-success text-success" },
  reservado: { label: "Reservado", icon: Clock, color: "border-warning text-warning" },
  expedido: { label: "Expedido", icon: CheckCircle, color: "border-info text-info" },
  devolvido: { label: "Devolvido", icon: RotateCcw, color: "border-warning text-warning" },
  descartado: {
    label: "Descartado",
    icon: AlertTriangle,
    color: "border-destructive text-destructive",
  },
};

export function SerialNumber({
  serial,
  status,
  productName,
  lotNumber,
  showTooltip = true,
  onClick,
  className,
}: SerialNumberProps) {
  const config = statusConfig[status] ?? {
    label: status,
    icon: XCircle,
    color: "border-muted-foreground text-muted-foreground",
  };
  const Icon = config.icon;
  const content = (
    <Badge
      variant="outline"
      className={cn("cursor-pointer gap-1 hover:bg-muted", config.color, className)}
      onClick={onClick}
    >
      <Hash className="h-3 w-3" />
      {serial}
      <Icon className="ml-1 h-3 w-3" />
    </Badge>
  );
  if (!showTooltip) return content;
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent>
          <p className="font-medium">{config.label}</p>
          {productName && <p className="text-xs">{productName}</p>}
          {lotNumber && <p className="text-xs">Lote: {lotNumber}</p>}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
