// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { withLogging } from "../_shared/logger.ts";
import { InventoryCountSchema } from "../_shared/schemas.ts";

/**
 * Registra contagem de inventário ciclico em `inventario_contagens` e devolve
 * a divergência por item, seguindo o fluxo de
 * `src/hooks/useInventarioCiclico/index.ts` (registrarContagem):
 *   - divergência acima do limite de `inventario_config.threshold_divergencia`
 *     → status "divergencia" e `recontagem_necessaria = true`
 *   - caso contrário → status "concluido"
 *
 * Antes a função validava o corpo e devolvia o próprio payload como sucesso,
 * sem gravar nada: quem chamasse acreditava que a contagem havia sido salva.
 */
type Cliente = any;

const TAMANHO_LOTE = 200;

interface ItemContado {
  productId?: string;
  sku?: string;
  counted: number;
}

async function limiteDivergencia(supabase: Cliente): Promise<number> {
  const { data, error } = await supabase
    .from("inventario_config")
    .select("threshold_divergencia")
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  const valor = (data?.threshold_divergencia as number | null) ?? 5;
  return valor > 0 ? valor : 5;
}

function divergiu(contado: number, sistema: number, limitePercentual: number): boolean {
  if (!sistema) return contado !== 0;
  return (Math.abs(contado - sistema) / Math.abs(sistema)) * 100 > limitePercentual;
}

Deno.serve(
  withLogging("cycle-count", async (req, log) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, InventoryCountSchema);
    if (!parsed.ok) return parsed.resposta;
    const { cycleId, locationId, items } = parsed.data as {
      cycleId?: string;
      locationId?: string;
      items: ItemContado[];
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);

    let cicloId = cycleId ?? null;
    if (!cicloId) {
      const { data: cicloAberto, error: erroCiclo } = await supabase
        .from("inventario_ciclos")
        .select("id")
        .eq("status", "em_andamento")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (erroCiclo) throw erroCiclo;
      if (!cicloAberto) {
        return erro(
          req,
          422,
          CODIGOS.VALIDATION_ERROR,
          "Nenhum ciclo de inventário em andamento: informe `cycleId`.",
          { ciclos_em_andamento: 0 },
        );
      }
      cicloId = cicloAberto.id as string;
    }

    const identificados = items.filter((item) => item.productId);
    const skus = items.filter((item) => !item.productId && item.sku).map((item) => item.sku!);
    const precoPorSku = new Map<string, string>();
    const nomePorSku = new Map<string, string>();

    if (skus.length) {
      const { data: produtos, error: erroProdutos } = await supabase
        .from("produtos")
        .select("id, sku")
        .in("sku", skus);
      if (erroProdutos) throw erroProdutos;
      for (const produto of (produtos ?? []) as { id: string; sku: string }[]) {
        precoPorSku.set(produto.sku, produto.id);
        nomePorSku.set(produto.sku, produto.id);
      }
    }

    const naoEncontrados: string[] = [];
    const linhas: Record<string, unknown>[] = [];
    const limite = await limiteDivergencia(supabase);
    const agora = new Date().toISOString();

    for (const item of identificados) {
      linhas.push({ produtoId: item.productId!, counted: item.counted });
    }
    for (const item of items.filter((i) => !i.productId)) {
      const produtoId = item.sku ? precoPorSku.get(item.sku) : undefined;
      if (!produtoId) {
        naoEncontrados.push(item.sku ?? "(sem sku)");
        continue;
      }
      linhas.push({ produtoId, counted: item.counted });
    }

    const resultado: Record<string, unknown>[] = [];

    for (let inicio = 0; inicio < linhas.length; inicio += TAMANHO_LOTE) {
      const fatia = linhas.slice(inicio, inicio + TAMANHO_LOTE);
      const ids = fatia.map((linha) => linha.produtoId as string);

      const { data: saldos, error: erroSaldos } = await supabase
        .from("estoque_posicao")
        .select("produto_id, quantidade")
        .in("produto_id", ids);
      if (erroSaldos) throw erroSaldos;

      const sistemaPorProduto = new Map<string, number>();
      for (const saldo of (saldos ?? []) as { produto_id: string; quantidade: number | null }[]) {
        sistemaPorProduto.set(
          saldo.produto_id,
          (sistemaPorProduto.get(saldo.produto_id) ?? 0) + (saldo.quantidade ?? 0),
        );
      }

      const registros = fatia.map((linha) => {
        const produtoId = linha.produtoId as string;
        const sistema = sistemaPorProduto.get(produtoId) ?? 0;
        const contado = linha.counted as number;
        const temDivergencia = divergiu(contado, sistema, limite);
        return {
          ciclo_id: cicloId,
          produto_id: produtoId,
          posicao_id: locationId ?? null,
          quantidade_sistema: sistema,
          quantidade_contada: contado,
          status: temDivergencia ? "divergencia" : "concluido",
          recontagem_necessaria: temDivergencia,
          contado_por: autor,
          data_contagem: agora,
          observacoes: autor
            ? `Contagem via edge cycle-count (${autor})`
            : "Contagem via edge cycle-count",
          produtoId,
          sistema,
          contado,
          temDivergencia,
        };
      });

      const { data: gravadas, error: erroInsert } = await supabase
        .from("inventario_contagens")
        .insert(
          registros.map((
            { produtoId: _p, sistema: _s, contado: _c, temDivergencia: _t, ...resto },
          ) => resto),
        )
        .select(
          "id, produto_id, quantidade_sistema, quantidade_contada, status, recontagem_necessaria",
        );
      if (erroInsert) throw erroInsert;

      for (const gravada of gravadas ?? []) {
        resultado.push(gravada as Record<string, unknown>);
      }
    }

    log.info("cycle.count.saved", { ciclo_id: cicloId, contagens: resultado.length, divergencias: resultado.filter((l) => l.recontagem_necessaria === true).length });
    return new Response(
      JSON.stringify({
        success: true,
        function: "cycle-count",
        ciclo_id: cicloId,
        limite_divergencia_percentual: limite,
        contagens_gravadas: resultado.length,
        divergencias: resultado.filter((linha) => linha.recontagem_necessaria === true).length,
        nao_encontrados: naoEncontrados,
        contagens: resultado,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "cycle-count");
  }
}),
);
