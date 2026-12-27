// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirPapel, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { withLogging } from "../_shared/logger.ts";
import { InventoryAdjustSchema } from "../_shared/schemas.ts";

/**
 * Abre uma solicitação de ajuste de estoque em `ajustes_estoque`, que é a
 * tabela lida pela tela `src/pages/AjustesEstoque.tsx`. Antes gravava em
 * `ajustes_inventario` (inexistente), então o ajuste nunca era registrado.
 *
 * O ajuste NÃO altera saldo aqui: quem aplica é o trigger
 * `trigger_aplicar_ajuste_estoque` ao passar `status` de 'pendente' para
 * 'aprovado', no endereço e no lote juntos (migration 20270105215000). O lote
 * é obrigatório quando o produto tem lote: o endereço pode ter mais de um.
 */
type Cliente = any;

async function saldoDoSistema(
  supabase: Cliente,
  produtoId: string,
  posicaoId: string,
  loteId: string | null,
): Promise<number> {
  // O pedido e por endereco: comparar com o total do lote daria a diferenca errada quando ele esta em dois.
  let consulta = supabase
    .from("estoque_posicao")
    .select("quantidade")
    .eq("produto_id", produtoId)
    .eq("posicao_id", posicaoId);
  if (loteId) consulta = consulta.eq("lote_id", loteId);
  const { data, error } = await consulta.maybeSingle();
  if (error) throw error;
  return (data?.quantidade as number | null) ?? 0;
}

Deno.serve(
  withLogging("adjust-inventory", async (req, log) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // Mesma regra das funcoes de movimentacao: quem grava tem papel na unidade.
  const autorizacao = await exigirPapel(req, ["admin", "supervisor", "operador"]);
  if (autorizacao instanceof Response) return autorizacao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, InventoryAdjustSchema);
    if (!parsed.ok) return parsed.resposta;
    const { produto_id, posicao_id, quantidade_nova, motivo, lote_id } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);

    const { count: lotesDoProduto, error: erroLotes } = await supabase
      .from("lotes")
      .select("id", { count: "exact", head: true })
      .eq("produto_id", produto_id);
    if (erroLotes) throw erroLotes;

    if (!lote_id && (lotesDoProduto ?? 0) > 0) {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        "Este produto tem lote: informe `lote_id`, senão a aprovação do ajuste não altera o estoque.",
        { lotes_do_produto: lotesDoProduto },
      );
    }

    const anterior = await saldoDoSistema(supabase, produto_id, posicao_id, lote_id ?? null);
    const diferenca = Number((quantidade_nova - anterior).toFixed(3));

    const { data: ajuste, error } = await supabase
      .from("ajustes_estoque")
      .insert({
        produto_id,
        posicao_id,
        lote_id: lote_id ?? null,
        quantidade_anterior: anterior,
        quantidade_nova,
        // `diferenca` é calculada pelo banco e recusa valor escrito.
        motivo,
        status: "pendente",
        operador_id: autor,
        observacoes: autor
          ? `Aberto por ${autor} via adjust-inventory`
          : "Aberto via adjust-inventory",
      })
      .select(
        "id, produto_id, posicao_id, lote_id, quantidade_anterior, quantidade_nova, diferenca, status",
      )
      .single();
    if (error) throw error;

    log.info("adjust.inventory.created", { ajuste_id: (ajuste as any)?.id ?? null, diferenca });
    return new Response(
      JSON.stringify({
        success: true,
        ajuste,
        origem_do_saldo: "estoque_posicao.quantidade",
        observacao: "O saldo muda quando o ajuste for aprovado (trigger aplicar_ajuste_estoque).",
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "adjust-inventory");
  }
}),
);
