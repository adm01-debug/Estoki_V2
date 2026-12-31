import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { Decimal } from "decimal.js";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { useFilialAtual } from "@/contexts/TenantContext";

export type ClassificacaoABC = "A" | "B" | "C";

export interface ProdutoABC {
  id: string;
  sku: string;
  nome: string;
  categoria?: string;

  // Métricas
  quantidade_estoque: number;
  valor_unitario: number;
  valor_total: number;
  giro_mensal: number;
  dias_cobertura: number;

  // Classificação
  classificacao_valor: ClassificacaoABC;
  classificacao_giro: ClassificacaoABC;
  classificacao_final: ClassificacaoABC;

  // Percentuais acumulados
  percentual_valor: number;
  percentual_acumulado: number;

  // Recomendações
  posicao_recomendada: string;
  acao_sugerida?: string;
}

export interface EstatisticasABC {
  totalProdutos: number;
  produtosA: number;
  produtosB: number;
  produtosC: number;
  valorA: number;
  valorB: number;
  valorC: number;
  percentualValorA: number;
  percentualValorB: number;
  percentualValorC: number;
}

/** Base para os erros que a pagina pode mostrar literalmente ao usuario. */
export class ErroCurvaABC extends Error {}

/** O conjunto lido esta incompleto: calcular ate vai, gravar nao. */
export class ErroCurvaABCTruncada extends ErroCurvaABC {
  constructor() {
    super(
      "A base ficou maior que o limite de leitura: a curva não pode ser gravada pela metade. " +
        "Chame o suporte."
    );
    this.name = "ErroCurvaABCTruncada";
  }
}

/** Um dos UPDATEs falhou depois de outros terem sido commitados. */
export class ErroGravacaoParcialABC extends ErroCurvaABC {
  constructor(readonly classesGravadas: ClassificacaoABC[]) {
    super(
      classesGravadas.length > 0
        ? `Gravação interrompida: a classe ${classesGravadas.join(", ")} já foi gravada, o resto não. Clique em Atualizar novamente.`
        : "Não foi possível gravar a curva ABC: nenhuma classe foi alterada."
    );
    this.name = "ErroGravacaoParcialABC";
  }
}

/** Referencia estavel para o caso "sem dado ainda": evita invalidar os useCallback a cada render. */
const SEM_PRODUTOS: ProdutoABC[] = [];

export interface ResultadoCurvaABC {
  produtos: ProdutoABC[];
  /** Alguma das tres leituras bateu no teto de paginas: o resultado esta incompleto. */
  truncado: boolean;
}

/**
 * Classifica a carteira por giro acumulado, o Pareto 80/15/5 da regra de dominio
 * (docs/agentes/regras-dominio.md:46-47): ordena por giro decrescente, acumula o percentual de
 * cada produto sobre o movimento total e corta em 80% (A) e 95% (B); o resto e C.
 *
 * Giro total zero mantem todo mundo em C: sem movimento registrado nao existe curva, e forcar
 * uma reparticao seria inventar dado. Como `produtos` nao tem coluna de preco, as tres
 * classificacoes do shape (`classificacao_valor`, `classificacao_giro`, `classificacao_final`)
 * carregam o mesmo resultado por movimento, e `percentual_valor`/`percentual_acumulado` sao
 * percentuais de giro. Funcao pura (devolve copias) para ser testavel sem o Supabase.
 */
export function classificarPorGiroAcumulado(produtos: ProdutoABC[]): ProdutoABC[] {
  const ordenados = produtos.map((p) => ({ ...p })).sort((a, b) => b.giro_mensal - a.giro_mensal);

  const giroTotal = ordenados.reduce(
    (acc, p) => acc.plus(new Decimal(p.giro_mensal)),
    new Decimal(0)
  );

  let acumuladoDecimal = new Decimal(0);
  ordenados.forEach((p, indice) => {
    p.percentual_valor = giroTotal.gt(0)
      ? new Decimal(p.giro_mensal).div(giroTotal).mul(100).toNumber()
      : 0;
    acumuladoDecimal = acumuladoDecimal.plus(new Decimal(p.percentual_valor));
    p.percentual_acumulado = acumuladoDecimal.toNumber();

    let classe: ClassificacaoABC;
    if (!giroTotal.gt(0)) {
      classe = "C";
    } else if (indice === 0 || p.percentual_acumulado <= 80) {
      // O produto de maior giro e sempre A quando existe movimento: no corte por acumulado
      // inclusivo, uma carteira dominada por um unico item ficaria sem nenhuma classe A.
      classe = "A";
    } else if (p.percentual_acumulado <= 95) {
      classe = "B";
    } else {
      classe = "C";
    }

    p.classificacao_valor = classe;
    p.classificacao_giro = classe;
    p.classificacao_final = classe;

    if (classe === "A") {
      p.posicao_recomendada = "Porta-palete próximo à expedição";
    } else if (classe === "B") {
      p.posicao_recomendada = "Porta-palete intermediário";
    } else {
      p.posicao_recomendada = "Bloco / Box";
    }

    if (classe === "A" && p.dias_cobertura < 7) {
      p.acao_sugerida = "Reposição urgente";
    } else if (classe === "A" && p.dias_cobertura < 15) {
      p.acao_sugerida = "Reposição programada";
    } else if (classe === "C" && p.quantidade_estoque > 0) {
      p.acao_sugerida = "Revisar necessidade de reposição";
    } else {
      p.acao_sugerida = undefined;
    }
  });

  return ordenados;
}

async function calcularCurvaABC(filial: string | null): Promise<ResultadoCurvaABC> {
  // Paginado e ordenado, nao `.limit(500)`: `giroTotal` abaixo e o denominador dos cortes 80/95 e
  // o resultado e GRAVADO em produtos.curva_abc, que o enderecamento automatico le
  // (src/pages/EnderecamentoAutomatico.tsx:107). Um subconjunto arbitrario deslocaria toda classe.
  const produtosPg = await buscarPaginado((de, ate) =>
    supabase
      .from("produtos")
      .select("id, nome, sku, curva_abc, giro_mensal, peso_unitario")
      .order("id")
      .range(de, ate)
  );

  // E467: com uma filial escolhida, estoque e movimento sao os daquela filial. A RLS nao filtra
  // por filial (admin ve todas), entao quem opera uma unidade veria a curva da empresa inteira.
  // `rastreamento_historico` nao tem `warehouse_id`: o vinculo com a filial vem pelo lote.
  const lotesPg = await buscarPaginado((de, ate) => {
    const consulta = supabase
      .from("lotes")
      .select("produto_id, quantidade_atual")
      .order("id")
      .range(de, ate);
    return filial ? consulta.eq("warehouse_id", filial) : consulta;
  });

  const trintaDiasAtras = new Date();
  trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);
  const movimentacoesPg = await buscarPaginado((de, ate) => {
    const consulta = filial
      ? supabase
          .from("rastreamento_historico")
          .select("produto_id, quantidade, tipo_evento, lotes!inner(warehouse_id)")
          .eq("lotes.warehouse_id", filial)
      : supabase.from("rastreamento_historico").select("produto_id, quantidade, tipo_evento");

    return consulta
      .gte("created_at", trintaDiasAtras.toISOString())
      .order("id")
      .range(de, ate);
  });

  const produtosData = produtosPg.linhas;
  const lotesData = lotesPg.linhas;
  const movimentacoes = movimentacoesPg.linhas;
  const truncado = produtosPg.truncado || lotesPg.truncado || movimentacoesPg.truncado;

  const girosPorProduto: Record<string, number> = {};
  (movimentacoes || []).forEach((mov) => {
    if (
      mov.produto_id &&
      (mov.tipo_evento === "saida_transporte" || mov.tipo_evento === "separacao")
    ) {
      girosPorProduto[mov.produto_id] =
        (girosPorProduto[mov.produto_id] || 0) + (mov.quantidade || 0);
    }
  });

  const quantidadePorProduto: Record<string, number> = {};
  (lotesData || []).forEach((lote) => {
    if (lote.produto_id) {
      quantidadePorProduto[lote.produto_id] =
        (quantidadePorProduto[lote.produto_id] || 0) + (lote.quantidade_atual || 0);
    }
  });

  const produtosProcessados: ProdutoABC[] = (produtosData || []).map((p) => {
    const quantidadeEstoque = quantidadePorProduto[p.id] || 0;
    // produtos nao tem coluna de preco (src/integrations/supabase/types.ts:3548-3566): o que
    // segue chamando "valor" aqui e peso x quantidade, e NAO entra na classificacao, que e por
    // movimento (ver classificarPorGiroAcumulado).
    const valorUnitario = Number(p.peso_unitario) || 0;
    const valorTotal = quantidadeEstoque * valorUnitario;
    const giroMensal = girosPorProduto[p.id] || p.giro_mensal || 0;
    const diasCobertura = giroMensal > 0 ? Math.round((quantidadeEstoque / giroMensal) * 30) : 999;

    return {
      id: p.id,
      sku: p.sku || "N/A",
      nome: p.nome || "Produto",
      // NAO coalescer para "C": `categoria` e o valor que ESTA no banco e a mutation compara o
      // calculo contra ele. NULL virando "C" deixaria todo produto sem curva fora do UPDATE.
      categoria: p.curva_abc ?? undefined,
      quantidade_estoque: quantidadeEstoque,
      valor_unitario: valorUnitario,
      valor_total: valorTotal,
      giro_mensal: giroMensal,
      dias_cobertura: diasCobertura,
      classificacao_valor: "C" as ClassificacaoABC,
      classificacao_giro: "C" as ClassificacaoABC,
      classificacao_final: "C" as ClassificacaoABC,
      percentual_valor: 0,
      percentual_acumulado: 0,
      posicao_recomendada: "Box",
      acao_sugerida: undefined,
    };
  });

  return { produtos: classificarPorGiroAcumulado(produtosProcessados), truncado };
}

export function useCurvaABC() {
  const queryClient = useQueryClient();
  const filialAtual = useFilialAtual();

  const {
    data,
    isLoading: loading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["curva-abc", filialAtual ?? "todas"],
    queryFn: () => calcularCurvaABC(filialAtual),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });

  const produtos = data?.produtos ?? SEM_PRODUTOS;
  const truncado = data?.truncado ?? false;

  const error = queryError ? (queryError instanceof Error ? queryError.message : "Erro") : null;

  // A classificacao e calculada no navegador (produtos + lotes + movimentacoes dos ultimos 30
  // dias) e este botao grava o resultado em produtos.curva_abc, que o enderecamento automatico e
  // os cards de produto leem. Antes de gravar, rele o banco (o cache tem staleTime de 5 min e
  // persistir calculo sobre dado velho sobrescreveria classe de quem mudou nesse meio-tempo).
  // Um UPDATE por classe (no maximo 3), so para os produtos cuja classe mudou em relacao ao que
  // esta no banco (`categoria`, sem coalescer NULL). Devolve quantos mudaram.
  const recalcularMutation = useMutation({
    mutationFn: async () => {
      const relido = await refetch();
      if (relido.error) throw relido.error;
      if (!relido.data) throw new ErroGravacaoParcialABC([]);
      if (relido.data.truncado) throw new ErroCurvaABCTruncada();

      const mudaram = relido.data.produtos.filter((p) => p.classificacao_final !== p.categoria);
      // Sem transacao: os 3 UPDATEs sao commitados um a um. Se um falhar, o que ja foi gravado
      // fica gravado — dai o erro dizer quais classes passaram, para o usuario poder repetir.
      const gravadas: ClassificacaoABC[] = [];

      for (const classe of ["A", "B", "C"] as ClassificacaoABC[]) {
        const ids = mudaram.filter((p) => p.classificacao_final === classe).map((p) => p.id);
        if (ids.length === 0) continue;

        const resultado = await supabase
          .from("produtos")
          .update({ curva_abc: classe })
          .in("id", ids)
          .select("id");
        if (resultado.error || (resultado.data ?? []).length !== ids.length) {
          throw new ErroGravacaoParcialABC(gravadas);
        }
        gravadas.push(classe);
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["curva-abc"] }),
        queryClient.invalidateQueries({ queryKey: ["produtos"] }),
      ]);

      return mudaram.length;
    },
  });

  const getEstatisticas = useCallback((): EstatisticasABC => {
    const produtosA = produtos.filter((p) => p.classificacao_final === "A");
    const produtosB = produtos.filter((p) => p.classificacao_final === "B");
    const produtosC = produtos.filter((p) => p.classificacao_final === "C");

    const valorADecimal = produtosA.reduce(
      (acc, p) => acc.plus(new Decimal(p.valor_total)),
      new Decimal(0)
    );
    const valorBDecimal = produtosB.reduce(
      (acc, p) => acc.plus(new Decimal(p.valor_total)),
      new Decimal(0)
    );
    const valorCDecimal = produtosC.reduce(
      (acc, p) => acc.plus(new Decimal(p.valor_total)),
      new Decimal(0)
    );
    const valorTotalDecimal = valorADecimal.plus(valorBDecimal).plus(valorCDecimal);

    return {
      totalProdutos: produtos.length,
      produtosA: produtosA.length,
      produtosB: produtosB.length,
      produtosC: produtosC.length,
      valorA: valorADecimal.toNumber(),
      valorB: valorBDecimal.toNumber(),
      valorC: valorCDecimal.toNumber(),
      percentualValorA: valorTotalDecimal.gt(0)
        ? valorADecimal.div(valorTotalDecimal).mul(100).toNumber()
        : 0,
      percentualValorB: valorTotalDecimal.gt(0)
        ? valorBDecimal.div(valorTotalDecimal).mul(100).toNumber()
        : 0,
      percentualValorC: valorTotalDecimal.gt(0)
        ? valorCDecimal.div(valorTotalDecimal).mul(100).toNumber()
        : 0,
    };
  }, [produtos]);

  const getProdutosPorClassificacao = useCallback(
    (classificacao: ClassificacaoABC): ProdutoABC[] => {
      return produtos.filter((p) => p.classificacao_final === classificacao);
    },
    [produtos]
  );

  const getProdutosComAcao = useCallback((): ProdutoABC[] => {
    return produtos.filter((p) => p.acao_sugerida);
  }, [produtos]);

  return {
    produtos,
    loading,
    error,
    truncado,
    refetch: () => {
      refetch();
    },
    getEstatisticas,
    getProdutosPorClassificacao,
    getProdutosComAcao,
    recalcular: () => recalcularMutation.mutateAsync(),
  };
}
