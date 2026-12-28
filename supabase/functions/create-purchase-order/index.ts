// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CreatePurchaseOrderSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, naoEncontrado, semValidacao } from "../_shared/envelope.ts";
import {
  chaveIdempotencia,
  ehViolacaoDeUnicidade,
  numeroIdempotente,
} from "../_shared/idempotencia.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  // Guarda de PAPEL, nao so de sessao: esta funcao cria pedido de compra com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  try {
    const body = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof CreatePurchaseOrderSchema>>(
      CreatePurchaseOrderSchema,
      body,
    );
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { supplierId, items, expectedDelivery, notes } = v.data;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    // F185: com `Idempotency-Key` o numero do pedido e derivado da chave, entao o retry do
    // cliente reaproveita o UNIQUE de `(tenant_id, order_number)` (etapa 220) e nao cria um
    // segundo pedido. Sem o header (chamador antigo) continua `PO-<epoch>`, que e o
    // comportamento de antes.
    const chave = chaveIdempotencia(req);
    const orderNumber = numeroIdempotente("PO", chave) ?? `PO-${Date.now()}`;
    const total = items.reduce((sum: number, i: any) => sum + i.quantity * i.unitPrice, 0);
    // F715: `purchase_orders.tenant_id` tem DEFAULT `effective_tenant_id()`, que e NULL
    // para o service role (sem JWT de usuario no cliente admin): o pedido nasceria sem
    // tenant e ficaria invisivel ao app por causa da policy `tenant_isolation`.
    // O pedido nasce no tenant de quem pediu; so a chamada interna usa o tenant padrao.
    let tenantId = aut.tenantId;
    if (!tenantId) {
      const { data: tenantPadrao, error: erroTenant } = await supabase.rpc("default_tenant_id");
      if (erroTenant) throw erroTenant;
      if (!tenantPadrao) throw new Error("Nenhum tenant padrao configurado para gravar o pedido");
      tenantId = tenantPadrao as string;
    }
    // A FK de `supplier_id` nao olha tenant: confere aqui.
    const { data: fornecedor, error: erroFornecedor } = await supabase
      .from("suppliers")
      .select("id")
      .eq("id", supplierId)
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (erroFornecedor) throw erroFornecedor;
    if (!fornecedor) return naoEncontrado(req, "Fornecedor não encontrado");
    const { data: order, error } = await supabase
      .from("purchase_orders")
      .insert({
        tenant_id: tenantId,
        order_number: orderNumber,
        supplier_id: supplierId,
        items,
        total,
        expected_delivery: expectedDelivery,
        notes,
        status: "draft",
      })
      .select()
      .single();
    if (error) {
      // Replay: o pedido com este numero ja existe. Devolve o original em vez de estourar.
      // O filtro por `tenant_id` e obrigatorio: com o UNIQUE global que existia antes, um numero
      // so podia ser de um tenant; agora `(tenant_id, order_number)` permite o mesmo numero em
      // tenants diferentes, e o cliente aqui e service_role (RLS nao filtra) — sem o filtro, o
      // retry de um tenant devolveria o pedido de OUTRO tenant.
      if (chave !== null && ehViolacaoDeUnicidade(error)) {
        const { data: existente, error: erroBusca } = await supabase
          .from("purchase_orders")
          .select()
          .eq("order_number", orderNumber)
          .eq("tenant_id", tenantId)
          .maybeSingle();
        if (erroBusca) throw erroBusca;
        if (existente) {
          return new Response(JSON.stringify({ order: existente, replay: true }), {
            headers: {
              ...getCorsHeaders(req),
              "Content-Type": "application/json",
              "Idempotent-Replayed": "true",
            },
          });
        }
      }
      throw error;
    }
    return new Response(JSON.stringify({ order }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    // Era 400 com `error.message` cru: exceção de servidor chegava ao cliente como
    // "você digitou errado" e vazava nome de tabela. `erroInterno` responde 500 do
    // envelope e manda a mensagem real só para o log.
    return erroInterno(req, error, "create-purchase-order");
  }
});
