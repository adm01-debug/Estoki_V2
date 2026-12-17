import React from "react";
import { Badge } from "@/components/ui/badge";
import { Calendar, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExpirationWarningProps {
  expirationDate: Date;
  showIcon?: boolean;
  showDays?: boolean;
  className?: string;
}

export function ExpirationWarning({
  expirationDate,
  showIcon = true,
  showDays = true,
  className,
}: ExpirationWarningProps) {
  const now = new Date();
  const diffTime = expirationDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let variant: "default" | "secondary" | "destructive" | "outline";
  let status: string;
  let Icon = Calendar;

  if (diffDays < 0) {
    variant = "destructive";
    status = "Vencido";
    Icon = XCircle;
  } else if (diffDays <= 7) {
    variant = "destructive";
    status = "Crítico";
    Icon = AlertTriangle;
  } else if (diffDays <= 30) {
    variant = "secondary";
    status = "Atenção";
    Icon = AlertTriangle;
  } else {
    variant = "outline";
    status = "OK";
  }

  // Texto montado em variavel (e nao escrito solto no JSX) para o badge dizer de que lado
  // da data estamos: "3d atrás" sozinho nao distingue vencido de recem-recebido.
  const texto = showDays
    ? diffDays < 0
      ? `Vencido há ${Math.abs(diffDays)}d`
      : `Vence em ${diffDays}d`
    : status;

  return (
    <Badge variant={variant} className={cn("gap-1", className)} title={status}>
      {showIcon && <Icon className="h-3 w-3" />}
      {texto}
    </Badge>
  );
}
