import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { pedidoIdDoAlerta } from "@/services/pedidosParadosService";

/** Atalho para o pedido quando o alerta é de pedido parado; some nos demais alertas. */
export function LinkPedidoAlerta({ contexto }: { contexto?: Record<string, unknown> }) {
  const { t } = useTranslation();
  const pedidoId = pedidoIdDoAlerta(contexto);
  if (!pedidoId) return null;
  return (
    <Button asChild size="sm" variant="outline">
      <Link to={`/pedidos/${pedidoId}`}>{t("alerts.verPedido")}</Link>
    </Button>
  );
}
