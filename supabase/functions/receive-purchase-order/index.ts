import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { lerItensDaCompra } from "../_shared/entrega-compra.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Recebe uma ordem de compra: abre o `receivings` com os itens esperados
 * (`receiving_items`) e marca a OC como `received`? Não — a OC só vira
 * `received` quando o recebimento é conferido (receiving-confirm). Aqui ela
 * entra em recebimento com um registro rastreável.
 */
const Schema = z.object({
  purchase_order_id: z.string().uuid(),
  recebido_por: z.string().uuid().optional(),
  observacoes: z.string().max(500).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { purchase_order_id, recebido_por, observacoes } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = recebido_por ?? (await usuarioDaSessao(req));

    const { data: oc, error: erroOc } = await supabase
      .from("purchase_orders")
      .select("id, order_number, status, items, total, expected_delivery, tenant_id")
      .eq("id", purchase_order_id)
      .maybeSingle();
    if (erroOc) throw erroOc;
    if (!oc) return erro(req, 404, CODIGOS.NOT_FOUND, `Ordem de compra ${purchase_order_id} não encontrada.`);
    if (oc.status === "cancelled" || oc.status === "received") {
      return erro(req, 409, CODIGOS.CONFLICT, `OC ${oc.order_number} está ${oc.status}.`);
    }

    const { data: aberto, error: erroAberto } = await supabase
      .from("receivings")
      .select("id, receiving_number, status")
      .eq("purchase_order_id", purchase_order_id)
      .in("status", ["aguardando", "em_transito", "em_conferencia", "pending"])
      .limit(1)
      .maybeSingle();
    if (erroAberto) throw erroAberto;
    if (aberto) {
      return erro(req, 409, CODIGOS.CONFLICT, `OC ${oc.order_number} já tem recebimento aberto (${aberto.receiving_number}).`, {
        receiving_id: aberto.id,
      });
    }

    const itensOc = (Array.isArray(oc.items) ? oc.items : []) as Array<Record<string, unknown>>;
    const itensLidos = lerItensDaCompra(itensOc);
    const skus = [...new Set(itensLidos.flatMap((i) => (!i.produtoId && i.sku ? [i.sku] : [])))];
    const idPorSku = new Map<string, string>();
    if (skus.length) {
      const { data: produtos, error: erroProdutos } = await supabase
        .from("produtos")
        .select("id, sku")
        .eq("tenant_id", oc.tenant_id)
        .in("sku", skus);
      if (erroProdutos) throw erroProdutos;
      for (const p of produtos ?? []) idPorSku.set(p.sku, p.id);
    }
    const itensEsperados = itensLidos.map((i) => ({
      ...i,
      produtoId: i.produtoId ?? idPorSku.get(i.sku ?? "") ?? null,
    }));
    // Recusa antes de gravar: item sem cadastro sumiria da conferência em silêncio.
    const semCadastro = itensEsperados.filter((i) => !i.produtoId);
    if (semCadastro.length) {
      return erro(req, 409, CODIGOS.CONFLICT, `OC ${oc.order_number} tem item sem produto cadastrado.`, {
        itens: semCadastro.map((i) => i.sku ?? "sem código"),
      });
    }

    const numero = `REC-${oc.order_number ?? purchase_order_id.slice(0, 8)}-${Date.now().toString().slice(-5)}`;
    const { data: recebimento, error: erroRec } = await supabase
      .from("receivings")
      .insert({
        receiving_number: numero,
        purchase_order_id,
        status: "aguardando",
        items: itensOc,
        received_by: autor,
        // service_role não tem empresa na sessão: sem isto o insert viola o NOT NULL.
        tenant_id: oc.tenant_id,
      })
      .select("id, receiving_number, status, purchase_order_id")
      .single();
    if (erroRec) throw erroRec;

    const linhasItens = itensEsperados.map((i) => ({
      receiving_id: recebimento.id,
      product_id: i.produtoId,
      expected_quantity: Number.isFinite(i.quantidade) ? i.quantidade : 0,
      received_quantity: 0,
      status: "pending",
      tenant_id: oc.tenant_id,
    }));

    if (linhasItens.length) {
      const { error: erroItens } = await supabase.from("receiving_items").insert(linhasItens);
      if (erroItens) throw erroItens;
    }

    const { error: erroOcUpdate } = await supabase
      .from("purchase_orders")
      .update({ status: "sent", updated_at: new Date().toISOString() })
      .eq("id", purchase_order_id);
    if (erroOcUpdate) throw erroOcUpdate;

    return new Response(
      JSON.stringify({
        success: true,
        recebimento,
        itens_esperados: linhasItens.length,
        observacoes: observacoes ?? null,
      }),
      { status: 201, headers },
    );
  } catch (error) {
    return erroInterno(req, error, "receive-purchase-order");
  }
});
