// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { validateInput } from "../_shared/schemas.ts";
import { erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";
import { type Logger, withLogging } from "../_shared/logger.ts";
import {
  corpoExcedeLimite,
  corpoGrandeDemais,
  limiteDeCorpoExcedido,
  opcoesWebhook,
  rateLimit,
  rateLimitResponse,
} from "../_shared/rate-limit.ts";
import {
  assinaturaRecusada,
  exigirSegredo,
<<<<<<< HEAD
  registrarEventoOuDuplicado,
=======
  markProcessed,
  recordEvent,
>>>>>>> bfee9b422 (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))
  SegredoAusente,
  semSegredoConfigurado,
  verificarHmacSha256,
} from "../_shared/webhooks.ts";

/**
 * Envelope minimo de um webhook generico de provedor externo.
 *
 * Antes aceitava qualquer objeto (`GenericPayloadSchema`), gravava nada e respondia
 * `success: true` ecoando o corpo: o provedor ficava convencido de que o evento entrou no
 * sistema. Agora o evento vai para `webhook_events`, que e a caixa de entrada auditavel que o
 * `webhook-handler` tambem usa -- e o `event_id`, quando existe, deduplica o retry do provedor.
 */
export const WebhookReceiverSchema = z.object({
  event: z.string().min(1).max(120),
  event_id: z.string().max(120).optional(),
  source: z.string().min(1).max(60).optional(),
  data: z.record(z.unknown()).optional(),
});
type Corpo = z.infer<typeof WebhookReceiverSchema>;

Deno.serve(withLogging("webhook-receiver", async (req: Request, log: Logger) => {
  // E-048: webhook de entrada e chamada maquina-a-maquina (HMAC no corpo), nunca fetch de
  // navegador -- servir CORS aqui so daria a qualquer site a resposta refletida. OPTIONS vira 405.
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  // E-040: balde e teto de corpo iguais aos das outras entradas assinadas.
  const limite = rateLimit(req, opcoesWebhook("receiver"));
  if (!limite.ok) return rateLimitResponse(limite, req);
  const corpoGrande = limiteDeCorpoExcedido(req);
  if (corpoGrande) return corpoGrande;

  const headers = { "Content-Type": "application/json" };
  try {
    // F665: webhook de entrada nao pode depender de sessao de usuario -- quem chama e o provedor.
    // A autenticacao e a assinatura HMAC sobre `timestamp + corpo bruto`, com segredo proprio.
    let segredo: string;
    try {
      segredo = exigirSegredo("WEBHOOK_RECEIVER_SECRET");
    } catch (e) {
      if (e instanceof SegredoAusente) return semSegredoConfigurado(req, e);
      throw e;
    }

    // Ler como texto antes do parse: reserializar o JSON invalida a assinatura legitima.
    const corpoBruto = await req.text();
    // `content-length` pode faltar (corpo em chunks): o teto duro e medido no texto ja lido.
    if (corpoExcedeLimite(corpoBruto)) {
      log.warn("webhook.corpo_grande_demais", { bytes: corpoBruto.length });
      return corpoGrandeDemais(req);
    }
    const assinatura = await verificarHmacSha256(req, corpoBruto, segredo);
    if (!assinatura.ok) return assinaturaRecusada(req, assinatura);

    const raw = (() => {
      try {
        return JSON.parse(corpoBruto);
      } catch {
        return {};
      }
    })();
    const v = validateInput<Corpo>(WebhookReceiverSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");

    // E-037/E-043: antes so ecoava o corpo e o cliente service_role era criado sem uso -- o
    // provedor recebia 200 e o evento sumia. Agora o payload e persistido em `webhook_events`
    // com idempotencia (`event_id`/`id`), auditado em `integration_logs` e fechado como
    // processado. O receiver so audita: nao tem efeito de negocio (quem despacha evento tipado
    // e o `webhook-handler`).
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
<<<<<<< HEAD

    const registro = await registrarEventoOuDuplicado(supabase, {
      source: v.data.source ?? "webhook-receiver",
      externalId: v.data.event_id ?? null,
      eventType: v.data.event,
      payload: raw,
    });
    if (registro.duplicado) {
      return new Response(
        JSON.stringify({ success: true, duplicado: true, event: v.data.event }),
        { headers },
      );
    }

    log.info("webhook.evento_registrado", { evento: v.data.event, id: registro.id });
=======
    const dados = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const externalId =
      typeof dados.event_id === "string" ? dados.event_id
      : typeof dados.id === "string" ? dados.id
      : typeof dados.id === "number" ? String(dados.id)
      : null;
    const eventType =
      typeof dados.event === "string" ? dados.event
      : typeof dados.type === "string" ? dados.type
      : typeof dados.message === "string" ? dados.message
      : "received";

    const registro = await recordEvent(supabase, {
      source: "webhook-receiver",
      externalId,
      eventType,
      payload: raw,
      signatureValid: true,
    });

    if (!registro.duplicado) {
      // Auditoria da entrada. Best-effort: falha de log nao pode fazer o provedor reenviar.
      const { error: erroLog } = await supabase.from("integration_logs").insert({
        integration: "webhook-receiver",
        action: "recebido",
        request: { event_type: eventType, external_id: externalId, bytes: corpoBruto.length },
        response: { webhook_event_id: registro.id },
        status: "success",
      });
      if (erroLog) log.warn("webhook.receiver_log_falhou", { erro: erroLog.message });
      await markProcessed(supabase, registro.id, { status: "processado" });
    }

    log.info("webhook.receiver", {
      event_type: eventType,
      external_id: externalId,
      duplicado: registro.duplicado,
    });

>>>>>>> bfee9b422 (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))
    return new Response(
      JSON.stringify({
        success: true,
        function: "webhook-receiver",
<<<<<<< HEAD
        event: v.data.event,
        id: registro.id,
=======
        event_id: registro.id,
        duplicate: registro.duplicado,
        timestamp: new Date().toISOString(),
>>>>>>> bfee9b422 (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "webhook-receiver");
  }
}));
