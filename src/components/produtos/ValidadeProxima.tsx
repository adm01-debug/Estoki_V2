import { useTranslation } from "react-i18next";
import { CalendarClock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { diasParaVencer } from "@/lib/sugestaoLote";

/** O mesmo prazo que a tela de Lotes usa para "a vencer". */
const DIAS_DE_AVISO = 30;

/** Aviso do lote com peça que vence primeiro. Longe do prazo, não aparece. */
export function ValidadeProxima({ data }: { data?: string }) {
  const { t } = useTranslation();
  const dias = diasParaVencer(data);
  if (dias === null || dias > DIAS_DE_AVISO) return null;

  return (
    <Badge variant={dias < 0 ? "destructive" : "outline"} className="w-fit gap-1">
      <CalendarClock className="h-3 w-3" aria-hidden="true" />
      {dias < 0 ? t("produtos.loteVencido") : t("produtos.loteVence", { dias })}
    </Badge>
  );
}
