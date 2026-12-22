import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Ajuste em lote: cada linha vira um item da solicitação. O saldo só muda na
 * aprovação — quem aplica é `aplicar_ajuste_estoque` (baseline:570), e ele
 * escreve em `lotes` quando há lote, daí a exigência de `loteId` para produto
 * com lote. `quantidade` é o delta desejado (negativo = baixa).
 */
const Linha = z.object({
  productId: z.string().uuid().optional(),
  sku: z.string().max(100).optional(),
  loteId: z.string().uuid().optional(),
  locationId: z.string().uuid().optional(),
  quantity: z.number().finite(),
  reason: z.string().max(500).optional(),
});
const Schema = z.object({
  adjustments: z.array(Linha).min(1).max(500),
  reference: z.string().max(200).optional(),
});

const MOTIVO_VALIDO = new Set(["perda", "quebra", "correcao", "inventario", "vencimento"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { adjustments, reference } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);
    if (!autor) return erro(req, 403, CODIGOS.FORBIDDEN, "Ajuste exige usuário autenticado.");

    const skus = adjustments.filter((a) => !a.productId && a.sku).map((a) => a.sku as string);
    const idPorSku = new Map<string, string>();
    if (skus.length) {
      const { data: produtos, error: erroProdutos } = await supabase
        .from("produtos")
        .select("id, sku")
        .in("sku", skus);
      if (erroProdutos) throw erroProdutos;
      for (const p of (produtos ?? []) as Array<{ id: string; sku: string }>) {
        idPorSku.set(p.sku, p.id);
      }
    }

    const naoEncontrados: string[] = [];
    const preparados: Array<{
      produto_id: string;
      posicao_id: string;
      lote_id: string | null;
      delta: number;
      motivo: string;
      anterior: number;
    }> = [];

    for (const linha of adjustments) {
      const produtoId = linha.productId ?? (linha.sku ? idPorSku.get(linha.sku) : undefined);
      if (!produtoId) {
        naoEncontrados.push(linha.sku ?? "(sem sku)");
        continue;
      }
      if (!linha.quantity) {
        naoEncontrados.push(`${linha.sku ?? produtoId}: quantidade 0`);
        continue;
      }
      const motivo = linha.reason && MOTIVO_VALIDO.has(linha.reason) ? linha.reason : "correcao";
      // `diferenca` é coluna gerada (quantidade_nova - quantidade_anterior), então
      // basta a anterior correta para o delta bater.
      let anterior: number;
      if (linha.loteId) {
        const { data: lote, error: erroLote } = await supabase
          .from("lotes")
          .select("quantidade_atual")
          .eq("id", linha.loteId)
          .maybeSingle();
        if (erroLote) throw erroLote;
        if (!lote) {
          naoEncontrados.push(`lote ${linha.loteId}`);
          continue;
        }
        anterior = Number(lote.quantidade_atual ?? 0);
      } else {
        const { data: saldo, error: erroSaldo } = await supabase
          .from("estoque_posicao")
          .select("quantidade")
          .eq("produto_id", produtoId)
          .eq("posicao_id", linha.locationId ?? "")
          .maybeSingle();
        if (erroSaldo) throw erroSaldo;
        anterior = Number(saldo?.quantidade ?? 0);
      }
      const nova = Number((anterior + linha.quantity).toFixed(3));
      if (nova < 0) {
        naoEncontrados.push(`${linha.sku ?? produtoId}: saldo ficaria negativo (${nova})`);
        continue;
      }
      preparados.push({
        produto_id: produtoId,
        posicao_id: linha.locationId ?? "",
        lote_id: linha.loteId ?? null,
        delta: linha.quantity,
        motivo,
        anterior: nova,
      });
    }

    if (!preparados.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Nenhum ajuste válido no lote.", {
        ignorados: naoEncontrados,
      });
    }

    const { data: gravados, error: erroInsert } = await supabase
      .from("ajustes_estoque")
      .insert(
        preparados.map((p) => ({
          produto_id: p.produto_id,
          lote_id: p.lote_id,
          posicao_id: p.posicao_id || null,
          quantidade_anterior: p.anterior - p.delta,
          quantidade_nova: p.anterior,
          motivo: p.motivo,
          status: "pendente",
          operador_id: autor,
          observacoes: reference
            ? `Lote ${reference} via inventory-batch-adjust`
            : "Lote via inventory-batch-adjust",
        })),
      )
      .select("id, produto_id, lote_id, quantidade_anterior, quantidade_nova, diferenca, status");
    if (erroInsert) throw erroInsert;

    return new Response(
      JSON.stringify({
        success: true,
        reference: reference ?? null,
        solicitados: adjustments.length,
        criados: (gravados ?? []).length,
        ignorados: naoEncontrados,
        status: "pendente",
        ajustes: gravados ?? [],
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "inventory-batch-adjust");
  }
});
