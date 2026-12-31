import type { TFunction } from "i18next";
import { supabase } from "@/integrations/supabase/client";
import type { ResumoImportacao } from "@/hooks/useImportData";
import type { ProdutoPlanilha } from "@/lib/wmsSchemas";
import { buscarEm, pedirAjustes } from "@/lib/importacao/ajustesPorPlanilha";

/**
 * Cadastra os produtos que ainda não existem. Linha com quantidade vira pedido de ajuste no
 * endereço: antes a quantidade e o endereço da planilha eram descartados sem aviso.
 */
export async function importarProdutosDoEstoque(
  linhas: ProdutoPlanilha[],
  numeros: number[],
  operadorId: string,
  t: TFunction
): Promise<ResumoImportacao> {
  const existentes = await buscarEm<{ sku: string }>(
    linhas.map((l) => l.sku),
    (bloco, de, ate) =>
      supabase.from("produtos").select("sku").in("sku", bloco).order("id").range(de, ate)
  );
  const cadastrados = new Set(existentes.map((p) => p.sku));
  // O mesmo produto pode estar em dois endereços: duas linhas, um cadastro.
  const novos = new Map(
    linhas
      .filter((l) => !cadastrados.has(l.sku))
      .map((l) => [
        l.sku,
        {
          nome: l.nome,
          sku: l.sku,
          descricao: l.descricao ?? null,
          unidade: l.unidade,
          estoque_minimo: 0,
        },
      ])
  );
  if (novos.size > 0) {
    const { error } = await supabase.from("produtos").insert([...novos.values()]);
    if (error) throw error;
  }

  const comSaldo = linhas.flatMap((l, i) =>
    l.quantidade && l.localizacao
      ? [
          {
            numero: numeros[i],
            ajuste: {
              sku: l.sku,
              posicao: l.localizacao,
              lote: l.lote,
              quantidade: l.quantidade,
              motivo: "inventario" as const,
              observacoes: "",
            },
          },
        ]
      : []
  );
  const ajustes = await pedirAjustes(
    comSaldo.map((c) => c.ajuste),
    comSaldo.map((c) => c.numero),
    operadorId,
    t
  );

  return {
    mensagem: t("importador.produtos.resumo", {
      novos: novos.size,
      existentes: cadastrados.size,
      ajustes: ajustes.criados,
    }),
    erros: ajustes.erros,
  };
}
