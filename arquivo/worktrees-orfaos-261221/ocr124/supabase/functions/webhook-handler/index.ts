import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { validateInput, WebhookEventSchema } from "../_shared/schemas.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";
import {
  CODIGOS,
  erro,
  erroInterno,
  metodoNaoPermitido,
  semValidacao,
} from "../_shared/envelope.ts";
import {
  assinaturaRecusada,
  exigirSegredo,
  registrarEventoOuDuplicado,
  SegredoAusente,
  semSegredoConfigurado,
  verificarHmacSha256,
} from "../_shared/webhooks.ts";

const jsonResponse = (body: unknown, status = 200, request?: Request) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...getCorsHeaders(request), "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);
  const rl = rateLimit(req, { key: "webhook-handler", ...RateLimitPresets.webhook });
  if (!rl.ok) return rateLimitResponse(rl, req);

  try {
    // Check body size (max 1MB)
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength) > 1024 * 1024) {
      return jsonResponse({ error: "Payload too large" }, 413, req);
    }

    // Autenticacao do webhook. O codigo anterior era
    //   if (webhookSecret && providedSecret !== webhookSecret) { 401 }
    // e tinha dois furos: (1) sem WEBHOOK_SECRET no ambiente a condicao curto-circuitava e NAO
    // havia autenticacao nenhuma -- o estado mais seguro era o que liberava tudo; (2) `!==` em
    // string sai no primeiro byte diferente e vaza o segredo por tempo de resposta.
    // Agora: segredo ausente RECUSA (503), e a assinatura e HMAC sobre `timestamp + corpo bruto`
    // comparada em tempo constante, com janela anti-replay. Ver _shared/webhooks.ts (etapa E-029).
    let segredo: string;
    try {
      segredo = exigirSegredo("WEBHOOK_SECRET");
    } catch (e) {
      if (e instanceof SegredoAusente) return semSegredoConfigurado(req, e);
      throw e;
    }

    // A assinatura e sobre BYTES: o corpo tem de ser lido como texto antes de qualquer parse.
    // Reserializar o JSON mudaria espacos e ordem de chave e invalidaria assinatura legitima.
    const corpoBruto = await req.text();

    const assinatura = await verificarHmacSha256(req, corpoBruto, segredo);
    if (!assinatura.ok) return assinaturaRecusada(req, assinatura);

    let corpoJson: unknown;
    try {
      corpoJson = JSON.parse(corpoBruto);
    } catch {
      return erro(req, 400, CODIGOS.INVALID_JSON, "Corpo não é JSON válido");
    }

    const validado = validateInput<z.infer<typeof WebhookEventSchema>>(
      WebhookEventSchema,
      corpoJson,
    );
    if (!validado.success) return semValidacao(req, validado.details, "Dados inválidos");

    const { event, data, event_id } = validado.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Idempotencia (etapa E-028/E-033): com event_id, retry do mesmo emissor nao duplica o
    // registro em alertas_historico nem reprocessa o evento.
    const registro = await registrarEventoOuDuplicado(supabase, {
      source: "webhook-handler",
      externalId: event_id ?? null,
      eventType: event,
      payload: data,
    });
    if (registro.duplicado) {
      return jsonResponse({ success: true, event, duplicate: true }, 200, req);
    }

    // Using service role to ensure system logging works even without session
    const { error: insertError } = await supabase.from("alertas_historico").insert({
      tipo: "webhook" as any,
      titulo: `Webhook: ${event}`,
      mensagem: `Evento externo processado: ${event}`,
      dados_contexto: data,
      severidade: "info",
    });

    if (insertError) {
      console.error("Error inserting webhook history:", insertError);
      return jsonResponse(
        { success: false, error: "Logging failed", details: insertError.message },
        500,
        req,
      );
    }

    return jsonResponse({ success: true, event, received: new Date().toISOString() }, 200, req);
  } catch (error) {
    console.error("webhook-handler error:", error);
    return jsonResponse({ error: "Internal server error" }, 500, req);
  }
});
