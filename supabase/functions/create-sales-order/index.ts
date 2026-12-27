// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

<<<<<<< HEAD
import { exigirPapel } from "../_shared/auth.ts";
=======
import { exigirSupervisao } from "../_shared/auth.ts";
>>>>>>> 988729887 (fix(seguranca): 18 edges passam a filtrar por tenant e exigir o papel da RLS)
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
<<<<<<< HEAD
  // Mesma regra das funcoes de movimentacao: quem grava tem papel na unidade.
  const autorizacao = await exigirPapel(req, ["admin", "supervisor", "operador"]);
  if (autorizacao instanceof Response) return autorizacao;
=======
  // Mesma regra da RLS de `orders` (escrita so admin/supervisor); service_role a ignora.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
>>>>>>> 988729887 (fix(seguranca): 18 edges passam a filtrar por tenant e exigir o papel da RLS)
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
    let consultaProdutos = supabase
      .from("produtos")
      .select("id, sku, nome, tenant_id")
      .in("id", ids);
    // service_role ignora RLS: produto de outro tenant conta como inexistente.
    if (aut.tenantId) consultaProdutos = consultaProdutos.eq("tenant_id", aut.tenantId);
    const { data: produtos, error: erroProdutos } = await consultaProdutos;
    if (erroProdutos) throw erroProdutos;

    const encontrados = new Set((produtos ?? []).map((p: Cliente) => p.id));
    const ausentes = ids.filter((id) => !encontrados.has(id));
    if (ausentes.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Produto(s) inexistente(s) no catálogo.", {
        produtos: ausentes,
      });
    }

    // Sob service_role o default `effective_tenant_id()` e nulo e a coluna e NOT NULL. Na
    // chamada interna o tenant vem dos produtos, e um pedido nao mistura tenants.
    const tenants = new Set((produtos ?? []).map((p: Cliente) => p.tenant_id as string));
    const tenantId = aut.tenantId ?? (produtos?.[0]?.tenant_id as string | undefined);
    if (!tenantId || tenants.size > 1) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Produtos de empresas diferentes no pedido.");
    }

    if (cliente_id) {
      const { data: cliente, error: erroCliente } = await supabase
        .from("clientes")
        .select("id")
        .eq("id", cliente_id)
        .eq("tenant_id", tenantId)
        .maybeSingle();
      if (erroCliente) throw erroCliente;
      if (!cliente) {
        return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Cliente inexistente no cadastro.", {
          cliente_id,
        });
      }
    }

    const codigo = `PED-${Date.now().toString().slice(-10)}`;
    const { data: pedido, error: erroPedido } = await supabase
      .from("orders")
      .insert({
        tenant_id: tenantId,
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
        tenant_id: tenantId,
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
