import { useTranslation } from "react-i18next";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { ResultadoRota } from "../services/rotaColetaService";

/** Tempo médio para achar, pegar e conferir um item. É estimativa, não medição. */
const SEGUNDOS_POR_ITEM = 30;

interface Props {
  resultado: ResultadoRota;
  codigoPorPedido: Record<string, string>;
}

export function RotaColetaResultado({ resultado, codigoPorPedido }: Props) {
  const { t } = useTranslation();
  const { otimizacao } = resultado;
  return (
    <div className="space-y-3" data-testid="rota-coleta-resultado">
      <p className="text-sm">
        {t("fluxo.picking.rota.resumo", {
          posicoes: resultado.total_posicoes,
          itens: resultado.total_itens,
          base: otimizacao.distancia_base,
          otimizada: otimizacao.distancia_otimizada,
          pct: otimizacao.melhoria_pct,
        })}
      </p>
      <p className="text-sm text-muted-foreground">
        {t("fluxo.picking.rota.tempoPrevisto", {
          minutos: Math.ceil((resultado.total_itens * SEGUNDOS_POR_ITEM) / 60),
          segundos: SEGUNDOS_POR_ITEM,
        })}
      </p>
      {resultado.sem_endereco.length > 0 && (
        <Alert variant="destructive">
          <AlertDescription>
            {t("fluxo.picking.rota.semEndereco", { n: resultado.sem_endereco.length })}
          </AlertDescription>
        </Alert>
      )}
      <div className="max-h-72 overflow-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-muted text-left">
            <tr>
              <th scope="col" className="p-2">
                {t("fluxo.picking.rota.colSeq")}
              </th>
              <th scope="col" className="p-2">
                {t("fluxo.picking.rota.colPosicao")}
              </th>
              <th scope="col" className="p-2">
                {t("fluxo.picking.rota.colProduto")}
              </th>
              <th scope="col" className="p-2 text-right">
                {t("fluxo.picking.rota.colQtd")}
              </th>
              <th scope="col" className="p-2">
                {t("fluxo.picking.rota.colPedido")}
              </th>
            </tr>
          </thead>
          <tbody>
            {resultado.lista_separacao.map((l, i) => (
              <tr key={`${l.posicao_id}-${l.produto_id}-${l.order_id}-${i}`} className="border-t">
                <td className="p-2">{l.sequencia}</td>
                <td className="p-2 font-mono">{l.posicao_codigo ?? "—"}</td>
                <td className="p-2">
                  {l.sku ? `${l.sku} · ` : ""}
                  {l.produto_nome ?? l.produto_id}
                </td>
                <td className="p-2 text-right">{l.quantidade}</td>
                <td className="p-2">{codigoPorPedido[l.order_id] ?? l.order_id.slice(0, 8)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
