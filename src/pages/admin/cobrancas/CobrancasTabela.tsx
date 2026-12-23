import { Eye } from "lucide-react";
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
import { formatCurrency, formatDate, formatDateTime } from "@/lib/formatters";
import type { Pagamento } from "@/services/pagamentosService";

interface Props {
  pagamentos: Pagamento[];
  onDetalhes: (pagamento: Pagamento) => void;
}

export function BadgeStatusCobranca({ status }: { status: string }) {
  const { t } = useTranslation();
  const variante =
    status === "pago"
      ? "default"
      : status === "falhou" || status === "cancelado" || status === "expirado"
        ? "destructive"
        : "secondary";
  return (
    <Badge variant={variante}>{t(`cobrancas.status.${status}`, { defaultValue: status })}</Badge>
  );
}

export function CobrancasTabela({ pagamentos, onDetalhes }: Props) {
  const { t } = useTranslation();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("cobrancas.colunas.criadaEm")}</TableHead>
          <TableHead>{t("cobrancas.colunas.pagador")}</TableHead>
          <TableHead>{t("cobrancas.colunas.referencia")}</TableHead>
          <TableHead>{t("cobrancas.colunas.metodo")}</TableHead>
          <TableHead>{t("cobrancas.colunas.origem")}</TableHead>
          <TableHead className="text-right">{t("cobrancas.colunas.valor")}</TableHead>
          <TableHead>{t("cobrancas.colunas.vencimento")}</TableHead>
          <TableHead>{t("cobrancas.colunas.status")}</TableHead>
          <TableHead className="sticky right-0 w-12 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
            <span className="sr-only">{t("cobrancas.colunas.acoes")}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {pagamentos.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="whitespace-nowrap">{formatDateTime(p.created_at)}</TableCell>
            <TableCell>{p.pagador_nome ?? "-"}</TableCell>
            <TableCell className="font-mono text-xs">{p.referencia_externa ?? "-"}</TableCell>
            <TableCell>{t(`cobrancas.metodo.${p.metodo}`, { defaultValue: p.metodo })}</TableCell>
            <TableCell>{t(`cobrancas.origem.${p.origem}`, { defaultValue: p.origem })}</TableCell>
            <TableCell className="text-right whitespace-nowrap">
              {formatCurrency(p.valor)}
            </TableCell>
            <TableCell className="whitespace-nowrap">{formatDate(p.vencimento)}</TableCell>
            <TableCell>
              <BadgeStatusCobranca status={p.status} />
            </TableCell>
            <TableCell className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("cobrancas.verDetalhes")}
                onClick={() => onDetalhes(p)}
              >
                <Eye className="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
