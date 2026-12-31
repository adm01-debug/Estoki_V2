import { z } from "zod";
import type { TFunction } from "i18next";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { inteiroDaPlanilha, textoDaPlanilha } from "@/lib/importacao/celulas";

const MOTIVOS = ["correcao", "quebra", "perda", "inventario"] as const;

/** `quantidade` é o que foi contado no endereço, não a diferença. */
export const ajustePlanilhaSchema = z.object({
  sku: textoDaPlanilha,
  posicao: textoDaPlanilha,
  lote: textoDaPlanilha.optional().or(z.literal("")),
  quantidade: inteiroDaPlanilha,
  motivo: z.preprocess((v) => {
    const texto = String(v ?? "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return texto || "correcao";
  }, z.enum(MOTIVOS)),
  observacoes: z.preprocess((v) => String(v ?? "").trim(), z.string().max(500)),
});

export type AjustePlanilha = z.infer<typeof ajustePlanilhaSchema>;

export interface ErroLinha {
  row: number;
  message: string;
}

export interface ResultadoAjustes {
  criados: number;
  semMudanca: number;
  erros: ErroLinha[];
}

/** O `in.(...)` viaja na URL: lista longa estoura o limite dela. */
const BLOCO = 100;

export async function buscarEm<T>(
  valores: string[],
  consulta: (
    bloco: string[],
    de: number,
    ate: number
  ) => ReturnType<Parameters<typeof buscarPaginado<T>>[0]>
): Promise<T[]> {
  const unicos = [...new Set(valores)];
  const linhas: T[] = [];
  for (let i = 0; i < unicos.length; i += BLOCO) {
    const bloco = unicos.slice(i, i + BLOCO);
    linhas.push(...(await buscarPaginado<T>((de, ate) => consulta(bloco, de, ate))).linhas);
  }
  return linhas;
}

interface Saldo {
  produto_id: string;
  posicao_id: string;
  lote_id: string | null;
  quantidade: number;
}

/**
 * Transforma cada linha da planilha num pedido de ajuste pendente. O saldo só muda quando alguém
 * aprova. Linha que a aprovação recusaria, ou que contaria a mesma peça duas vezes, volta como erro.
 */
export async function pedirAjustes(
  linhas: AjustePlanilha[],
  numeros: number[],
  operadorId: string,
  traduzir: TFunction
): Promise<ResultadoAjustes> {
  const produtos = await buscarEm<{ id: string; sku: string }>(
    linhas.map((l) => l.sku),
    (bloco, de, ate) =>
      supabase.from("produtos").select("id, sku").in("sku", bloco).order("id").range(de, ate)
  );
  const posicoes = await buscarEm<{ id: string; codigo: string }>(
    linhas.map((l) => l.posicao),
    (bloco, de, ate) =>
      supabase
        .from("posicoes_estoque")
        .select("id, codigo")
        .in("codigo", bloco)
        .order("id")
        .range(de, ate)
  );
  const ids = produtos.map((p) => p.id);
  const [lotes, saldos, pendentes] = await Promise.all([
    buscarEm<{ id: string; numero_lote: string; produto_id: string; quantidade_atual: number }>(
      ids,
      (bloco, de, ate) =>
        supabase
          .from("lotes")
          .select("id, numero_lote, produto_id, quantidade_atual")
          .in("produto_id", bloco)
          .order("id")
          .range(de, ate)
    ),
    buscarEm<Saldo>(ids, (bloco, de, ate) =>
      supabase
        .from("estoque_posicao")
        .select("produto_id, posicao_id, lote_id, quantidade")
        .in("produto_id", bloco)
        .order("id")
        .range(de, ate)
    ),
    buscarEm<{ produto_id: string; posicao_id: string | null; lote_id: string | null }>(
      ids,
      (bloco, de, ate) =>
        supabase
          .from("ajustes_estoque")
          .select("produto_id, posicao_id, lote_id")
          .eq("status", "pendente")
          .in("produto_id", bloco)
          .order("id")
          .range(de, ate)
    ),
  ]);

  const produtoPorSku = new Map(produtos.map((p) => [p.sku, p.id]));
  const posicaoPorCodigo = new Map(posicoes.map((p) => [p.codigo, p.id]));
  // Dois pedidos para o mesmo saldo descontariam a mesma falta duas vezes. Pedido sem lote pega
  // qualquer lote do endereço, e pedido sem endereço pega o lote onde ele estiver.
  const ocupados = [...pendentes];
  const jaPedido = (produto: string, posicao: string, lote: string | null) =>
    ocupados.some(
      (p) =>
        p.produto_id === produto &&
        (p.posicao_id === posicao || p.posicao_id === null) &&
        (p.lote_id === lote || p.lote_id === null || lote === null)
    );

  const t = (nome: string, valores?: Record<string, unknown>) =>
    traduzir(`importador.ajuste.${nome}`, valores ?? {}) as string;

  let semMudanca = 0;
  const erros: ErroLinha[] = [];
  const pedidos: {
    produto_id: string;
    posicao_id: string;
    lote_id: string | null;
    quantidade_anterior: number;
    quantidade_nova: number;
    motivo: string;
    observacoes: string;
    operador_id: string;
  }[] = [];

  /** Devolve o motivo da recusa, ou nada quando a linha virou pedido. */
  const tratar = (linha: AjustePlanilha): string | undefined => {
    const produtoId = produtoPorSku.get(linha.sku);
    if (!produtoId) return t("semProduto", { sku: linha.sku });
    const posicaoId = posicaoPorCodigo.get(linha.posicao);
    if (!posicaoId) return t("semPosicao", { posicao: linha.posicao });

    const doProduto = saldos.filter((s) => s.produto_id === produtoId);
    let noEndereco = doProduto.filter((s) => s.posicao_id === posicaoId);
    let loteId: string | null = null;

    if (linha.lote) {
      const achados = lotes.filter(
        (l) => l.produto_id === produtoId && l.numero_lote === linha.lote
      );
      if (achados.length !== 1) return t("semLote", { lote: linha.lote });
      loteId = achados[0].id;
      noEndereco = noEndereco.filter((s) => s.lote_id === loteId);
      if (noEndereco.length === 0) {
        const enderecado = doProduto
          .filter((s) => s.lote_id === loteId)
          .reduce((soma, s) => soma + s.quantidade, 0);
        const solto = achados[0].quantidade_atual - enderecado;
        if (solto > 0) return t("loteSemEndereco", { lote: linha.lote, quantidade: solto });
      }
    } else {
      const comPeca = noEndereco.filter((s) => s.quantidade > 0);
      if (comPeca.length > 1 || (comPeca.length === 0 && noEndereco.length > 1)) {
        return t("variosLotes", { posicao: linha.posicao });
      }
      noEndereco = comPeca.length === 1 ? comPeca : noEndereco;
      loteId = noEndereco[0]?.lote_id ?? null;
    }

    const anterior = noEndereco[0]?.quantidade ?? 0;
    if (anterior === linha.quantidade) {
      semMudanca++;
      return undefined;
    }
    if (jaPedido(produtoId, posicaoId, loteId)) return t("jaPedido");
    ocupados.push({ produto_id: produtoId, posicao_id: posicaoId, lote_id: loteId });
    pedidos.push({
      produto_id: produtoId,
      posicao_id: posicaoId,
      lote_id: loteId,
      quantidade_anterior: anterior,
      quantidade_nova: linha.quantidade,
      motivo: linha.motivo,
      observacoes: linha.observacoes || t("observacao"),
      operador_id: operadorId,
    });
    return undefined;
  };

  linhas.forEach((linha, i) => {
    const message = tratar(linha);
    if (message) erros.push({ row: numeros[i], message });
  });

  if (pedidos.length > 0) {
    // Sem `.select()`: ver createAdjustment em useAdjustments.
    const { error } = await supabase.from("ajustes_estoque").insert(pedidos);
    if (error) throw error;
  }
  return { criados: pedidos.length, semMudanca, erros };
}
