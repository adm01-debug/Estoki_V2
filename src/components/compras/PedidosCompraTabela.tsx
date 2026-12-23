import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  proximosStatus,
  type Fornecedor,
  type PedidoCompra,
  type StatusPedido,
} from "@/services/comprasService";

const VARIANTE: Record<StatusPedido, "default" | "secondary" | "destructive" | "outline"> = {
  draft: "outline",
  pending: "outline",
  sent: "secondary",
  received: "default",
  cancelled: "destructive",
};

interface PedidosCompraTabelaProps {
  pedidos: PedidoCompra[];
  fornecedores: Fornecedor[];
  atualizando: boolean;
  onMudarStatus: (id: string, status: StatusPedido) => void;
}

export function PedidosCompraTabela({
  pedidos,
  fornecedores,
  atualizando,
  onMudarStatus,
}: PedidosCompraTabelaProps) {
  const { t } = useTranslation();
  const nomeDe = (id: string | null) =>
    fornecedores.find((f) => f.id === id)?.name ?? t("compras.pedidos.semFornecedor");

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("compras.pedidos.numero")}</TableHead>
          <TableHead>{t("compras.pedidos.fornecedor")}</TableHead>
          <TableHead>{t("compras.pedidos.status")}</TableHead>
          <TableHead>{t("compras.pedidos.entrega")}</TableHead>
          <TableHead className="text-right">{t("compras.pedidos.total")}</TableHead>
          <TableHead className="sticky right-0 bg-background text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
            {t("compras.pedidos.acoes")}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {pedidos.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="font-medium">
              {p.order_number}
              <span className="block text-xs text-muted-foreground">
                {t("compras.pedidos.itens", { count: p.items.length })}
              </span>
            </TableCell>
            <TableCell>{nomeDe(p.supplier_id)}</TableCell>
            <TableCell>
              <Badge variant={VARIANTE[p.status]}>{t(`compras.status.${p.status}`)}</Badge>
            </TableCell>
            <TableCell>
              {p.expected_delivery
                ? new Date(`${p.expected_delivery}T12:00:00`).toLocaleDateString()
                : "—"}
            </TableCell>
            <TableCell className="text-right">
              {Number(p.total).toLocaleString(undefined, { style: "currency", currency: "BRL" })}
            </TableCell>
            <TableCell className="sticky right-0 bg-background text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
              <div className="flex flex-col items-end gap-2 sm:flex-row sm:justify-end">
                {proximosStatus(p.status).map((destino) => (
                  <Button
                    key={destino}
                    size="sm"
                    variant={destino === "cancelled" ? "outline" : "default"}
                    disabled={atualizando}
                    onClick={() => onMudarStatus(p.id, destino)}
                  >
                    {t(`compras.acao.${destino}`)}
                  </Button>
                ))}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
