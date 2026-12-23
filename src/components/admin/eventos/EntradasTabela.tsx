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
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/AsyncStates";
import type { Entrada } from "@/hooks/useMalhaEventos";

interface Props {
  itens: Entrada[];
  carregando: boolean;
  erro: boolean;
  recarregar: () => void;
  reprocessar: (evento_id: string) => void;
  reprocessando: boolean;
}

/** Eventos recebidos (`evento_inbox`) com o erro de processamento quando houver. */
export function EntradasTabela({
  itens,
  carregando,
  erro,
  recarregar,
  reprocessar,
  reprocessando,
}: Props) {
  const { t } = useTranslation();

  if (erro) return <ErrorState message={t("malhaEventos.entradas.erro")} onRetry={recarregar} />;
  if (carregando) {
    return (
      <div className="space-y-3" role="status" aria-label={t("common.loading")}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }
  if (itens.length === 0) {
    return (
      <EmptyState
        title={t("malhaEventos.entradas.vazio.titulo")}
        description={t("malhaEventos.entradas.vazio.descricao")}
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("malhaEventos.colunas.tipo")}</TableHead>
          <TableHead>{t("malhaEventos.colunas.origem")}</TableHead>
          <TableHead>{t("malhaEventos.colunas.recebidoEm")}</TableHead>
          <TableHead>{t("malhaEventos.colunas.processado")}</TableHead>
          <TableHead>{t("malhaEventos.colunas.ultimoErro")}</TableHead>
          <TableHead className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
            {t("malhaEventos.colunas.acoes")}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {itens.map((e) => (
          <TableRow key={e.evento_id}>
            <TableCell className="font-mono text-xs">{e.tipo}</TableCell>
            <TableCell>{e.origem ?? "—"}</TableCell>
            <TableCell className="text-xs">{new Date(e.recebido_em).toLocaleString()}</TableCell>
            <TableCell>
              <Badge variant={e.processado_em ? "secondary" : "outline"}>
                {e.processado_em
                  ? t("malhaEventos.processado.sim")
                  : t("malhaEventos.processado.nao")}
              </Badge>
            </TableCell>
            <TableCell className="max-w-[18rem] truncate text-xs text-muted-foreground">
              {e.erro?.erro ?? "—"}
            </TableCell>
            <TableCell className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
              <Button
                size="sm"
                variant="outline"
                disabled={reprocessando}
                onClick={() => reprocessar(e.evento_id)}
              >
                {t("malhaEventos.acoes.reprocessar")}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
