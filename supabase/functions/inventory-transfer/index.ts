// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { InventoryTransferSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, mensagemDeErro, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    // service_role: transferir_estoque só concede EXECUTE a service_role desde
    // 20261202133000 (authenticated e anon perderam). auth.uid() não resolve sob
    // service_role, por isso o id da sessão já validada vai explícito em p_user_id.
    const userId = await usuarioDaSessao(req);
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const corpo = await corpoValidado(req, InventoryTransferSchema);
    if (!corpo.ok) return corpo.resposta;

    const { produto_id, origem_id, destino_id, quantidade, lote_id } = corpo.data;

    // Use RPC for atomic transaction
    const { data, error } = await supabaseClient.rpc("transferir_estoque", {
      p_produto_id: produto_id,
      p_origem_id: origem_id,
      p_destino_id: destino_id,
      p_quantidade: quantidade,
      p_lote_id: lote_id,
      p_user_id: userId,
    });

    if (error) throw error;

    if (!data.success) {
      return semValidacao(req, {}, data.error);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: data.message,
        data: { produto_id, quantidade, origem_id, destino_id },
      }),
      { headers },
    );
  } catch (error: unknown) {
    console.error("Inventory Transfer error:", error);
    return erroInterno(req, mensagemDeErro(error), "inventory-transfer");
  }
});
