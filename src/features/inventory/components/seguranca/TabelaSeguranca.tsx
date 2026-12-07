import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ProdutoSeguranca } from "../../services/estoqueSegurancaService";

const POR_PAGINA = 20;

/** Leitura apenas: o ponto de pedido continua sendo editado no cadastro do produto. */
export function TabelaSeguranca({ produtos }: { produtos: ProdutoSeguranca[] }) {
  const { t } = useTranslation();
  const [pagina, setPagina] = useState(0);
  const totalPaginas = Math.max(1, Math.ceil(produtos.length / POR_PAGINA));

  // Um recálculo pode devolver menos linhas que a página atual.
  useEffect(() => {
    setPagina((p) => Math.min(p, totalPaginas - 1));
  }, [totalPaginas]);

  const visiveis = produtos.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);

  return (
    <div className="space-y-3">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("estoqueSeguranca.colSku")}</TableHead>
            <TableHead>{t("estoqueSeguranca.colProduto")}</TableHead>
            <TableHead className="text-right">{t("estoqueSeguranca.colSaldo")}</TableHead>
            <TableHead className="text-right">{t("estoqueSeguranca.colSeguranca")}</TableHead>
            <TableHead className="text-right">{t("estoqueSeguranca.colPonto")}</TableHead>
            <TableHead className="text-right">{t("estoqueSeguranca.colSugerida")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visiveis.map((p) => (
            <TableRow key={p.produto_id}>
              <TableCell className="font-mono text-xs">{p.sku ?? "—"}</TableCell>
              <TableCell>
                {p.nome ?? "—"}
                {p.abaixo_do_seguro && (
                  <Badge variant="destructive" className="ml-2">
                    {t("estoqueSeguranca.abaixoSeguro")}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">{p.estoque_atual}</TableCell>
              <TableCell className="text-right tabular-nums">{p.estoque_seguranca}</TableCell>
              <TableCell className="text-right tabular-nums">{p.ponto_pedido}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">
                {p.quantidade_sugerida}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {totalPaginas > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm text-muted-foreground">
          <span>{t("estoqueSeguranca.pagina", { atual: pagina + 1, total: totalPaginas })}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={pagina === 0}
            onClick={() => setPagina((p) => p - 1)}
          >
            {t("common.previous")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={pagina >= totalPaginas - 1}
            onClick={() => setPagina((p) => p + 1)}
          >
            {t("common.next")}
          </Button>
        </div>
      )}
    </div>
  );
}
