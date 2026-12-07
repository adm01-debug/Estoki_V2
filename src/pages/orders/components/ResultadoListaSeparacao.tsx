import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ResultadoListaSeparacao as Resultado } from "@/services/pickingPedidoService";

interface Props {
  resultado: Resultado;
  nomeProduto: (produtoId: string) => string;
}

export function ResultadoListaSeparacao({ resultado, nomeProduto }: Props) {
  const { t } = useTranslation();
  const { itens, faltantes, completo, tarefas_criadas: criadas } = resultado;

  return (
    <div className="space-y-3" data-testid="resultado-lista-separacao">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={completo ? "default" : "destructive"}>
          {completo ? t("fluxo.listaSeparacao.completo") : t("fluxo.listaSeparacao.parcial")}
        </Badge>
        <span className="text-sm text-muted-foreground">
          {t("fluxo.listaSeparacao.tarefasCriadas", { count: criadas })}
        </span>
        {criadas > 0 && (
          <Link to="/picking" className="text-sm text-primary underline">
            {t("fluxo.listaSeparacao.verPicking")}
          </Link>
        )}
      </div>

      {itens.length === 0 && (
        <Alert variant="destructive">
          <AlertTitle>{t("fluxo.listaSeparacao.semEstoqueTitulo")}</AlertTitle>
          <AlertDescription>{t("fluxo.listaSeparacao.semEstoque")}</AlertDescription>
        </Alert>
      )}

      {itens.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("fluxo.listaSeparacao.colProduto")}</TableHead>
              <TableHead>{t("fluxo.listaSeparacao.colPosicao")}</TableHead>
              <TableHead>{t("fluxo.listaSeparacao.colLote")}</TableHead>
              <TableHead>{t("fluxo.listaSeparacao.colValidade")}</TableHead>
              <TableHead className="text-right">
                {t("fluxo.listaSeparacao.colQuantidade")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {itens.map((linha) => (
              <TableRow key={linha.estoque_posicao_id}>
                <TableCell>{nomeProduto(linha.produto_id)}</TableCell>
                <TableCell>
                  {linha.posicao_codigo ?? t("fluxo.listaSeparacao.semPosicao")}
                  {linha.zona ? ` · ${linha.zona}` : ""}
                </TableCell>
                <TableCell>{linha.lote_numero ?? "—"}</TableCell>
                <TableCell>{linha.validade ?? "—"}</TableCell>
                <TableCell className="text-right">{linha.quantidade_separar}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {faltantes.length > 0 && (
        <Alert variant="destructive">
          <AlertTitle>{t("fluxo.listaSeparacao.faltantesTitulo")}</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {faltantes.map((f) => (
                <li key={f.produto_id}>
                  {t("fluxo.listaSeparacao.faltante", {
                    quantidade: f.faltante,
                    produto: nomeProduto(f.produto_id),
                  })}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
