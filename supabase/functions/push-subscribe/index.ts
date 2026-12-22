import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { usuarioDaSessao } from "../_shared/auth.ts";

/**
 * Guarda a inscricao Web Push do navegador.
 *
 * `src/lib/register-sw.ts:subscribeToPush` cria a inscricao mas nunca teve para
 * onde enviar — este e o endpoint que persiste chave e auth em
 * `push_subscriptions`, base do envio em `notification-push`.
 */
const PushSubscribeSchema = z.object({
  acao: z.enum(["registrar", "remover"]).default("registrar"),
  endpoint: z.string().url().max(2000),
  keys: z
    .object({
      p256dh: z.string().min(20).max(500),
      auth: z.string().min(10).max(200),
    })
    .optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const userId = await usuarioDaSessao(req);
  if (!userId) {
    return new Response(JSON.stringify({ error: "sessao obrigatoria" }), {
      status: 401,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }

  try {
    const parsed = await corpoValidado(req, PushSubscribeSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (dados.acao === "remover") {
      const { error } = await supabase
        .from("push_subscriptions")
        .update({ ativo: false, updated_at: new Date().toISOString() })
        .eq("endpoint", dados.endpoint)
        .eq("user_id", userId);
      if (error) throw error;
      return new Response(
        JSON.stringify({ success: true, function: "push-subscribe", acao: "remover" }),
        { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
      );
    }

    if (!dados.keys) return erro(req, 400, "VALIDATION_ERROR", "informe keys.p256dh e keys.auth");

    // `endpoint` e unico: o mesmo navegador reinscrevendo atualiza a linha e
    // reativa a inscricao (o usuario pode ter desativado antes).
    const { error } = await supabase.from("push_subscriptions").upsert(
      {
        user_id: userId,
        endpoint: dados.endpoint,
        p256dh: dados.keys.p256dh,
        auth: dados.keys.auth,
        user_agent: req.headers.get("user-agent")?.slice(0, 500) ?? null,
        ativo: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "endpoint" },
    );
    if (error) throw error;

    return new Response(
      JSON.stringify({ success: true, function: "push-subscribe", acao: "registrar" }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "push-subscribe");
  }
});
