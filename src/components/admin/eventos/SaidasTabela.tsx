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
import type { Saida, StatusEntrega } from "@/hooks/useMalhaEventos";

const VARIANTE: Record<StatusEntrega, "default" | "secondary" | "destructive" | "outline"> = {
  pendente: "outline",
  enviando: "default",
  erro: "destructive",
  entregue: "secondary",
  morto: "destructive",
};

interface Props {
  itens: Saida[];
  carregando: boolean;
  erro: boolean;
  recarregar: () => void;
  reenfileirar: (evento_id: string, destino: string) => void;
  reenfileirando: boolean;
}

/** Entregas da outbox por destino. Reenfileirar só vale para `erro`/`morto` (RPC ignora o resto). */
export function SaidasTabela({
  itens,
  carregando,
  erro,
  recarregar,
  reenfileirar,
  reenfileirando,
}: Props) {
  const { t } = useTranslation();

  if (erro) return <ErrorState message={t("malhaEventos.saidas.erro")} onRetry={recarregar} />;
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
        title={t("malhaEventos.saidas.vazio.titulo")}
        description={t("malhaEventos.saidas.vazio.descricao")}
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("malhaEventos.colunas.tipo")}</TableHead>
          <TableHead>{t("malhaEventos.colunas.destino")}</TableHead>
          <TableHead>{t("malhaEventos.colunas.status")}</TableHead>
          <TableHead>{t("malhaEventos.colunas.tentativas")}</TableHead>
          <TableHead>{t("malhaEventos.colunas.proximaTentativa")}</TableHead>
          <TableHead>{t("malhaEventos.colunas.ultimoErro")}</TableHead>
          <TableHead className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
            {t("malhaEventos.colunas.acoes")}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {itens.map((s) => (
          <TableRow key={`${s.evento_id}-${s.destino}`}>
            <TableCell className="font-mono text-xs">
              {s.evento?.tipo ?? t("malhaEventos.semTipo")}
            </TableCell>
            <TableCell>{s.destino}</TableCell>
            <TableCell>
              <Badge variant={VARIANTE[s.status]}>{t(`malhaEventos.status.${s.status}`)}</Badge>
            </TableCell>
            <TableCell>{s.tentativas}</TableCell>
            <TableCell className="text-xs">
              {new Date(s.proxima_tentativa_em).toLocaleString()}
            </TableCell>
            <TableCell className="max-w-[18rem] truncate text-xs text-muted-foreground">
              {s.ultimo_erro ?? "—"}
            </TableCell>
            <TableCell className="sticky right-0 bg-card before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
              <Button
                size="sm"
                variant="outline"
                disabled={reenfileirando || !["erro", "morto"].includes(s.status)}
                onClick={() => reenfileirar(s.evento_id, s.destino)}
              >
                {t("malhaEventos.acoes.reenfileirar")}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
