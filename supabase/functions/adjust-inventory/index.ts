// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

<<<<<<< HEAD
import { exigirPapel, usuarioDaSessao } from "../_shared/auth.ts";
=======
import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { escopoDeTenant } from "../_shared/escopo-tenant.ts";
>>>>>>> 988729887 (fix(seguranca): 18 edges passam a filtrar por tenant e exigir o papel da RLS)
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
  naoEncontrado,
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

/** Saldo atual, sempre dentro do tenant. `null` = lote nao e deste produto/tenant. */
async function saldoDoSistema(
  supabase: Cliente,
  tenantId: string,
  produtoId: string,
  posicaoId: string,
  loteId: string | null,
<<<<<<< HEAD
): Promise<number> {
  // O pedido e por endereco: comparar com o total do lote daria a diferenca errada quando ele esta em dois.
  const { data, error } = await supabase
    .from("estoque_posicao")
    .select("quantidade")
    .match({ produto_id: produtoId, posicao_id: posicaoId, ...(loteId ? { lote_id: loteId } : {}) })
=======
): Promise<number | null> {
  if (loteId) {
    // Sem os filtros, aprovar o ajuste alteraria o lote de outro produto ou de outro tenant.
    const { data, error } = await supabase
      .from("lotes")
      .select("quantidade_atual")
      .eq("id", loteId)
      .eq("produto_id", produtoId)
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (error) throw error;
    return data ? ((data.quantidade_atual as number | null) ?? 0) : null;
  }

  const { data, error } = await supabase
    .from("estoque_posicao")
    .select("quantidade")
    .eq("produto_id", produtoId)
    .eq("posicao_id", posicaoId)
    .eq("tenant_id", tenantId)
>>>>>>> 988729887 (fix(seguranca): 18 edges passam a filtrar por tenant e exigir o papel da RLS)
    .maybeSingle();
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

    // service_role ignora RLS: produto e posicao precisam ser do tenant de quem pede.
    const escopo = await escopoDeTenant(req);
    if (escopo instanceof Response) return escopo;
    let buscaProduto = supabase.from("produtos").select("id, tenant_id").eq("id", produto_id);
    if (escopo) buscaProduto = buscaProduto.eq("tenant_id", escopo);
    const { data: produto, error: erroProduto } = await buscaProduto.maybeSingle();
    if (erroProduto) throw erroProduto;
    if (!produto) return naoEncontrado(req, "Produto não encontrado");
    const tenantId = produto.tenant_id as string;

    const { data: posicao, error: erroPosicao } = await supabase
      .from("posicoes_estoque")
      .select("id")
      .eq("id", posicao_id)
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (erroPosicao) throw erroPosicao;
    if (!posicao) return naoEncontrado(req, "Posição não encontrada");

    const { count: lotesDoProduto, error: erroLotes } = await supabase
      .from("lotes")
      .select("id", { count: "exact", head: true })
      .eq("produto_id", produto_id)
      .eq("tenant_id", tenantId);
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

    const anterior = await saldoDoSistema(
      supabase,
      tenantId,
      produto_id,
      posicao_id,
      lote_id ?? null,
    );
    if (anterior === null) return naoEncontrado(req, "Lote não encontrado para este produto");
    const diferenca = Number((quantidade_nova - anterior).toFixed(3));

    const { data: ajuste, error } = await supabase
      .from("ajustes_estoque")
      .insert({
        // Sob service_role o default `effective_tenant_id()` e nulo e a coluna e NOT NULL.
        tenant_id: tenantId,
        produto_id,
        posicao_id,
        lote_id: lote_id ?? null,
        quantidade_anterior: anterior,
        quantidade_nova,
<<<<<<< HEAD
        // `diferenca` é calculada pelo banco e recusa valor escrito.
=======
>>>>>>> 988729887 (fix(seguranca): 18 edges passam a filtrar por tenant e exigir o papel da RLS)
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
