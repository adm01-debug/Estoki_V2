import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { validateInput } from "../_shared/schemas.ts";
import { comHeadersDeVersao, resolveVersion } from "../_shared/contracts/registry.ts";
import {
  ContratoWebhookHandler,
  type WebhookEventoV1,
} from "../_shared/contracts/webhooks/webhook-handler.v1.ts";
import { type Logger, withLogging } from "../_shared/logger.ts";
import {
  corpoExcedeLimite,
  opcoesWebhook,
  rateLimit,
  rateLimitResponse,
} from "../_shared/rate-limit.ts";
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
  markProcessed,
  recordEvent,
  SegredoAusente,
  semSegredoConfigurado,
  verificarHmacSha256,
} from "../_shared/webhooks.ts";

const jsonResponse = (body: unknown, status = 200, request?: Request) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...getCorsHeaders(request), "Content-Type": "application/json" },
  });

Deno.serve(withLogging("webhook-handler", async (req: Request, log: Logger) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);
  // E-040: o balde passa a ser o mesmo dos outros webhooks (`webhook:interno:<ip>`), e o teto
  // de corpo deixa de ser um 1 MB medido a mao no `content-length` ausente.
  const rl = rateLimit(req, opcoesWebhook("interno"));
  if (!rl.ok) return rateLimitResponse(rl, req);

  try {
    // E-034: negociacao de versao do contrato. Sem header = versao mais antiga ativa (1), entao
    // emissor atual nao muda de comportamento; versao inexistente recebe 400 UNSUPPORTED_VERSION
    // antes de o corpo ser lido.
    const versaoContrato = resolveVersion(req, ContratoWebhookHandler);
    if (!versaoContrato.ok) return versaoContrato.resposta;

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
    // Teto de 256 KB medido no texto ja lido: `content-length` pode faltar e o 1 MB anterior
    // devolvia `{ error }` solto, sem o envelope de erro que os clientes sabem ler.
    if (corpoExcedeLimite(corpoBruto)) {
      log.warn("webhook.corpo_grande_demais", { bytes: corpoBruto.length });
      return jsonResponse({ error: "Payload too large" }, 413, req);
    }

    const assinatura = await verificarHmacSha256(req, corpoBruto, segredo);
    if (!assinatura.ok) return assinaturaRecusada(req, assinatura);

    let corpoJson: unknown;
    try {
      corpoJson = JSON.parse(corpoBruto);
    } catch {
      return erro(req, 400, CODIGOS.INVALID_JSON, "Corpo não é JSON válido");
    }

    const validado = validateInput<WebhookEventoV1>(
      versaoContrato.data.versao.schema,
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
    //
    // E-043: a linha nasce ANTES do efeito (`recebido`) e e fechada depois. Antes, a linha so
    // existia depois do insert em `alertas_historico`; se ele falhasse, o evento sumia sem
    // rastro e o replay nao tinha o que reprocessar.
    const registro = await recordEvent(supabase, {
      source: "webhook-handler",
      externalId: event_id ?? null,
      eventType: event,
      payload: data,
      signatureValid: true,
    });
    if (registro.duplicado) {
      return comHeadersDeVersao(
        jsonResponse({ success: true, event, duplicate: true }, 200, req),
        versaoContrato.data.versao,
      );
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
      // E-043: fecha a linha como `erro` para o replay administrativo poder reprocessar.
      await markProcessed(supabase, registro.id, {
        status: "erro",
        erro: insertError.message,
      });
      return jsonResponse(
        { success: false, error: "Logging failed", details: insertError.message },
        500,
        req,
      );
    }

<<<<<<< HEAD
    return comHeadersDeVersao(
      jsonResponse({ success: true, event, received: new Date().toISOString() }, 200, req),
      versaoContrato.data.versao,
    );
=======
    await markProcessed(supabase, registro.id, { status: "processado" });
    return jsonResponse({ success: true, event, received: new Date().toISOString() }, 200, req);
>>>>>>> 8e6d9958f (feat(webhooks): replay administrativo de evento de webhook (E-043))
  } catch (error) {
    console.error("webhook-handler error:", error);
    return jsonResponse({ error: "Internal server error" }, 500, req);
  }
}));
