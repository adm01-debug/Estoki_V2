// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirPapel } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { SalesOrderSchema } from "../_shared/schemas.ts";

/**
 * Cria pedido de venda no mesmo formato que a tela usa
 * (`src/services/orderService.ts:96`: `orders` + `order_items`).
 *
 * Antes gravava em `sales_orders` (inexistente) com `customer_id`,
 * `subtotal` e `unitPrice` — nada existe no banco. Agora resolve SKU → produto,
 * grava `orders` + `order_items` e desfaz o pedido se os itens falharem, igual
 * ao serviço do app.
 */
type Cliente = any;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // service_role nao passa por RLS: sem conferir o papel, qualquer conta com login gravava aqui.
  const autorizacao = await exigirPapel(req, ["admin", "supervisor", "operador"]);
  if (autorizacao instanceof Response) return autorizacao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, SalesOrderSchema);
    if (!parsed.ok) return parsed.resposta;
    const { cliente_id, cliente_nome, data_prometida, prioridade, observacoes, itens } = parsed
      .data as {
        cliente_id?: string;
        cliente_nome: string;
        data_prometida?: string;
        prioridade?: number;
        observacoes?: string;
        itens: { produto_id: string; quantidade: number }[];
      };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const ids = itens.map((i) => i.produto_id);
    const { data: produtos, error: erroProdutos } = await supabase
      .from("produtos")
      .select("id, sku, nome")
      .in("id", ids);
    if (erroProdutos) throw erroProdutos;

    const encontrados = new Set((produtos ?? []).map((p: Cliente) => p.id));
    const ausentes = ids.filter((id) => !encontrados.has(id));
    if (ausentes.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Produto(s) inexistente(s) no catálogo.", {
        produtos: ausentes,
      });
    }

    const codigo = `PED-${Date.now().toString().slice(-10)}`;
    const { data: pedido, error: erroPedido } = await supabase
      .from("orders")
      .insert({
        codigo,
        cliente_id: cliente_id ?? null,
        cliente_nome,
        status: "pendente",
        data_prometida: data_prometida ?? null,
        prioridade: prioridade ?? 5,
        observacoes: observacoes ?? null,
      })
      .select("id, codigo, status, cliente_nome, created_at")
      .single();
    if (erroPedido) throw erroPedido;

    const { error: erroItens } = await supabase.from("order_items").insert(
      itens.map((item) => ({
        order_id: pedido.id,
        produto_id: item.produto_id,
        quantidade: item.quantidade,
        quantidade_atendida: 0,
      })),
    );

    if (erroItens) {
      // Sem o desfazer, o pedido ficaria criado e vazio. O erro da limpeza entra no mesmo
      // throw: pedido vazio e erro de insercao continuam sendo a mesma falha para o chamador.
      const { error: erroLimpezaItens } = await supabase
        .from("order_items")
        .delete()
        .eq("order_id", pedido.id);
      const { error: erroLimpezaPedido } = await supabase.from("orders").delete().eq(
        "id",
        pedido.id,
      );
      throw erroItens ?? erroLimpezaItens ?? erroLimpezaPedido;
    }

    return new Response(
      JSON.stringify({
        success: true,
        pedido,
        itens: itens.length,
        produtos: (produtos ?? []).map((p: Cliente) => ({ id: p.id, sku: p.sku, nome: p.nome })),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "create-sales-order");
  }
});
