import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Registra a contagem cega e atualiza os totais do ciclo (`inventario_ciclos`).
 * `inventario_contagens.posicao_id` é NOT NULL: a contagem é sempre ancorada
 * numa posição — a informada ou a de maior saldo do produto.
 */
const Schema = z.object({
  cycleId: z.string().uuid().optional(),
  locationId: z.string().uuid().optional(),
  items: z
    .array(z.object({
      productId: z.string().uuid().optional(),
      sku: z.string().max(100).optional(),
      posicaoId: z.string().uuid().optional(),
      counted: z.number().nonnegative().max(1e9),
    }))
    .min(1)
    .max(5_000),
});

function divergiu(contado: number, sistema: number, limitePercentual: number): boolean {
  if (!sistema) return contado !== 0;
  return (Math.abs(contado - sistema) / Math.abs(sistema)) * 100 > limitePercentual;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { cycleId, locationId, items } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);

    let ciclo: { id: string; nome: string; status: string } | null = null;
    if (cycleId) {
      const { data, error } = await supabase
        .from("inventario_ciclos")
        .select("id, nome, status")
        .eq("id", cycleId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return erro(req, 404, CODIGOS.NOT_FOUND, `Ciclo ${cycleId} não encontrado.`);
      if (data.status === "concluido" || data.status === "cancelado") {
        return erro(req, 409, CODIGOS.CONFLICT, `Ciclo ${data.nome} está ${data.status}.`);
      }
      ciclo = data as { id: string; nome: string; status: string };
    } else {
      const { data, error } = await supabase
        .from("inventario_ciclos")
        .select("id, nome, status")
        .eq("status", "em_andamento")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Nenhum ciclo em andamento: informe `cycleId`.");
      }
      ciclo = data as { id: string; nome: string; status: string };
    }

    const { data: config } = await supabase
      .from("inventario_config")
      .select("threshold_divergencia")
      .limit(1)
      .maybeSingle();
    const limite = Number(config?.threshold_divergencia ?? 5) || 5;

    const skus = items.filter((i) => !i.productId && i.sku).map((i) => i.sku as string);
    const idPorSku = new Map<string, string>();
    if (skus.length) {
      const { data: produtos, error } = await supabase.from("produtos").select("id, sku").in("sku", skus);
      if (error) throw error;
      for (const p of (produtos ?? []) as Array<{ id: string; sku: string }>) idPorSku.set(p.sku, p.id);
    }

    const naoEncontrados: string[] = [];
    const porProduto: Array<{ produto_id: string; count: number; posicao_id?: string }> = [];
    for (const item of items) {
      const produtoId = item.productId ?? (item.sku ? idPorSku.get(item.sku) : undefined);
      if (!produtoId) {
        naoEncontrados.push(item.sku ?? "(sem sku)");
        continue;
      }
      porProduto.push({ produto_id: produtoId, count: item.counted, posicao_id: item.posicaoId ?? locationId });
    }
    if (!porProduto.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Nenhum produto reconhecido.", { ignorados: naoEncontrados });
    }

    const ids = [...new Set(porProduto.map((p) => p.produto_id))];
    const { data: saldos, error: erroSaldos } = await supabase
      .from("estoque_posicao")
      .select("produto_id, posicao_id, quantidade")
      .in("produto_id", ids);
    if (erroSaldos) throw erroSaldos;

    const porProdutoPosicao = new Map<string, Map<string, number>>();
    for (const s of (saldos ?? []) as Array<{ produto_id: string; posicao_id: string; quantidade: number | null }>) {
      const mapa = porProdutoPosicao.get(s.produto_id) ?? new Map<string, number>();
      mapa.set(s.posicao_id, (mapa.get(s.posicao_id) ?? 0) + Number(s.quantidade ?? 0));
      porProdutoPosicao.set(s.produto_id, mapa);
    }

    const agora = new Date().toISOString();
    const linhas: Record<string, unknown>[] = [];
    for (const p of porProduto) {
      const mapa = porProdutoPosicao.get(p.produto_id) ?? new Map<string, number>();
      const sistema = [...mapa.values()].reduce((a, b) => a + b, 0);
      let posicaoId = p.posicao_id;
      if (!posicaoId) {
        const ordenado = [...mapa.entries()].sort((a, b) => b[1] - a[1]);
        posicaoId = ordenado[0]?.[0];
      }
      if (!posicaoId) {
        naoEncontrados.push(`${p.produto_id}: sem posição com saldo`);
        continue;
      }
      const divergencia = divergiu(p.count, sistema, limite);
      linhas.push({
        ciclo_id: ciclo.id,
        posicao_id: posicaoId,
        produto_id: p.produto_id,
        quantidade_sistema: sistema,
        quantidade_contada: p.count,
        status: divergencia ? "divergencia" : "concluido",
        recontagem_necessaria: divergencia,
        contado_por: autor,
        data_contagem: agora,
        observacoes: "Contagem via edge inventory-count",
      });
    }
    if (!linhas.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Nenhuma contagem pôde ser registrada.", { ignorados: naoEncontrados });
    }

    const { data: gravadas, error: erroInsert } = await supabase
      .from("inventario_contagens")
      .insert(linhas)
      .select("id, produto_id, posicao_id, quantidade_sistema, quantidade_contada, status");
    if (erroInsert) throw erroInsert;

    const divergentes = (gravadas ?? []).filter((g: { status: string }) => g.status === "divergencia").length;
    const { data: cicloAtual } = await supabase
      .from("inventario_ciclos")
      .select("posicoes_contadas, divergencias_encontradas")
      .eq("id", ciclo.id)
      .maybeSingle();
    const posicoesUnicas = new Set(linhas.map((l) => l.posicao_id as string)).size;
    const { error: erroCiclo } = await supabase
      .from("inventario_ciclos")
      .update({
        posicoes_contadas: Number(cicloAtual?.posicoes_contadas ?? 0) + posicoesUnicas,
        divergencias_encontradas: Number(cicloAtual?.divergencias_encontradas ?? 0) + divergentes,
        updated_at: agora,
      })
      .eq("id", ciclo.id);
    if (erroCiclo) throw erroCiclo;

    return new Response(
      JSON.stringify({
        success: true,
        ciclo_id: ciclo.id,
        limite_divergencia_percentual: limite,
        contagens_gravadas: (gravadas ?? []).length,
        divergencias: divergentes,
        ignorados: naoEncontrados,
        contagens: gravadas ?? [],
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "inventory-count");
  }
});
