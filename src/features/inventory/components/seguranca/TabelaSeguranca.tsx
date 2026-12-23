import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Settings2 } from "lucide-react";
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
import type { RegraPontoPedido } from "../../services/regraPontoPedidoService";
import { RegraPontoPedidoDialog } from "./RegraPontoPedidoDialog";
import { StockLevelIndicator } from "@/components/wms/StockLevelIndicator";

const POR_PAGINA = 20;

interface Props {
  produtos: ProdutoSeguranca[];
  /** Regras já cadastradas, por `produto_id`, para saber o que abrir no diálogo. */
  regras: Map<string, RegraPontoPedido>;
}

/**
 * O saldo vem da edge `safety-stock`. A coluna de regra é a única escrita da tela: o
 * ponto de pedido do cadastro do produto continua sendo editado em Produtos.
 */
export function TabelaSeguranca({ produtos, regras }: Props) {
  const { t } = useTranslation();
  const [pagina, setPagina] = useState(0);
  const [emEdicao, setEmEdicao] = useState<ProdutoSeguranca | null>(null);
  const [dialogoAberto, setDialogoAberto] = useState(false);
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
            <TableHead className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
              {t("estoqueSeguranca.colRegra")}
            </TableHead>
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
              <TableCell className="text-right tabular-nums">
                <div className="flex items-center justify-end gap-2">
                  <span>{p.estoque_atual}</span>
                  <StockLevelIndicator
                    current={p.estoque_atual}
                    minimum={p.estoque_seguranca}
                    maximum={p.estoque_maximo ?? Math.max(p.ponto_pedido, p.estoque_atual) * 2}
                    reorderPoint={p.ponto_pedido}
                    className="w-24"
                  />
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">{p.estoque_seguranca}</TableCell>
              <TableCell className="text-right tabular-nums">{p.ponto_pedido}</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">
                {p.quantidade_sugerida}
              </TableCell>
              <TableCell className="sticky right-0 bg-card text-right before:absolute before:inset-y-0 before:left-0 before:w-px before:bg-border">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t("estoqueSeguranca.editarRegra", { produto: p.nome ?? p.sku ?? "" })}
                  onClick={() => {
                    setEmEdicao(p);
                    setDialogoAberto(true);
                  }}
                >
                  <Settings2 className="h-4 w-4" />
                  {regras.has(p.produto_id) && (
                    <span className="ml-1 text-xs text-muted-foreground">
                      {t("estoqueSeguranca.comRegra")}
                    </span>
                  )}
                </Button>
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
      <RegraPontoPedidoDialog
        open={dialogoAberto}
        onOpenChange={setDialogoAberto}
        produto={
          emEdicao ? { id: emEdicao.produto_id, sku: emEdicao.sku, nome: emEdicao.nome } : null
        }
        regra={emEdicao ? (regras.get(emEdicao.produto_id) ?? null) : null}
        padrao={{
          ponto_pedido: emEdicao?.ponto_pedido ?? 0,
          estoque_seguranca: emEdicao?.estoque_seguranca ?? 0,
          quantidade_sugerida: emEdicao?.quantidade_sugerida ?? 0,
        }}
      />
    </div>
  );
}
