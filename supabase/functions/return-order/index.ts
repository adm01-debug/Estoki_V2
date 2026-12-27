// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const raw = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    // A RPC valida `auth.uid()` (e o tenant): com service_role ela sempre respondia
    // "Nao autenticado". O client leva o JWT de quem chamou.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
    );
    const { tipo, pedido, produto, quantidade, motivo, descricao, sku, cliente, fornecedor } =
      (raw ?? {}) as Record<string, unknown>;
    if (!tipo || !pedido || !produto || !quantidade || !motivo) {
      return semValidacao(req, {
        tipo: ["obrigatorio"],
        pedido: ["obrigatorio"],
        produto: ["obrigatorio"],
        quantidade: ["obrigatorio"],
        motivo: ["obrigatorio"],
      }, "Dados invalidos");
    }
    const { data: id, error } = await supabase.rpc("registrar_devolucao", {
      p_tipo: tipo,
      p_pedido: pedido,
      p_produto: produto,
      p_quantidade: Number(quantidade),
      p_motivo: motivo,
      p_descricao: descricao ?? null,
      p_sku: sku ?? null,
      p_cliente: cliente ?? null,
      p_fornecedor: fornecedor ?? null,
    });
    if (error) return erroInterno(req, error, "return-order");
    return new Response(JSON.stringify({ success: true, function: "return-order", id }), {
      headers,
    });
  } catch (error) {
    return erroInterno(req, error, "return-order");
  }
});
