// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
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
  markProcessed,
  recordEvent,
  SegredoAusente,
  semSegredoConfigurado,
  verificarHmacSha256,
} from "../_shared/webhooks.ts";

Deno.serve(withLogging("shipping-track-webhook", async (req: Request, log: Logger) => {
  // E-048: webhook de entrada e chamada maquina-a-maquina (HMAC no corpo), nunca fetch de
  // navegador -- servir CORS aqui so daria a qualquer site a resposta refletida. OPTIONS vira 405.
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  // E-040: mesmo balde e mesmo teto de corpo das outras entradas. Sem isto, esta rota aceitava
  // corpo de qualquer tamanho e sem limite de taxa, pagando parse de corpo que ia ser recusado.
  const limite = rateLimit(req, opcoesWebhook("shipping-track"));
  if (!limite.ok) return rateLimitResponse(limite, req);
  const corpoGrande = limiteDeCorpoExcedido(req);
  if (corpoGrande) return corpoGrande;

  const headers = { "Content-Type": "application/json" };
  try {
    // F665: webhook de entrada nao pode depender de sessao de usuario -- quem chama e o provedor.
    // A autenticacao e a assinatura HMAC sobre `timestamp + corpo bruto`, com segredo proprio.
    let segredo: string;
    try {
      segredo = exigirSegredo("SHIPPING_TRACK_WEBHOOK_SECRET");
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
    const v = validateInput(GenericPayloadSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");

    // E-038/E-043: antes so ecoava o corpo. Agora persiste o evento em `webhook_events` com
    // idempotencia, atualiza o rastreio conhecido em `shipments` (quando o payload traz codigo
    // e status) e audita em `integration_logs`. O formato varia por transportadora -- os campos
    // de rastreio sao lidos de forma tolerante.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const dados = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const tracking = typeof dados.tracking_code === "string" ? dados.tracking_code
      : typeof dados.tracking_number === "string" ? dados.tracking_number
      : typeof dados.codigo === "string" ? dados.codigo
      : null;
    const status = typeof dados.status === "string" ? dados.status : null;
    const eventType = typeof dados.event === "string" ? dados.event
      : typeof dados.evento === "string" ? dados.evento
      : "tracking_update";
    const occurredAt = typeof dados.occurred_at === "string" ? dados.occurred_at : null;
    const externalId = tracking && occurredAt ? `${tracking}:${eventType}:${occurredAt}` : null;

    const registro = await recordEvent(supabase, {
      source: "shipping-track-webhook",
      externalId,
      eventType,
      payload: raw,
      signatureValid: true,
    });

    let atualizados = 0;
    let erroShipment: string | null = null;
    if (!registro.duplicado && tracking) {
      const alteracao: Record<string, unknown> = {
        last_tracking_update: new Date().toISOString(),
      };
      if (status) alteracao.current_status = status;
      const { data: envio, error } = await supabase
        .from("shipments")
        .update(alteracao)
        .eq("tracking_number", tracking)
        .select("id");
      if (error) {
        erroShipment = error.message;
        log.warn("webhook.shipping_track_erro", { erro: error.message, tracking });
      } else {
        atualizados = envio?.length ?? 0;
      }
    }

    if (!registro.duplicado) {
      const { error: erroLog } = await supabase.from("integration_logs").insert({
        integration: "shipping-track-webhook",
        action: "rastreio",
        request: { tracking_code: tracking, status, event_type: eventType, bytes: corpoBruto.length },
        response: { webhook_event_id: registro.id, shipments_atualizados: atualizados, erro: erroShipment },
        status: erroShipment ? "error" : "success",
      });
      if (erroLog) log.warn("webhook.shipping_track_log_falhou", { erro: erroLog.message });
      await markProcessed(supabase, registro.id, {
        status: erroShipment ? "erro" : "processado",
        erro: erroShipment,
      });
    }

    log.info("webhook.shipping_track", {
      tracking,
      status,
      duplicado: registro.duplicado,
      atualizados,
    });

    return new Response(
      JSON.stringify({
        success: true,
        function: "shipping-track-webhook",
        event_id: registro.id,
        duplicate: registro.duplicado,
        shipments_atualizados: atualizados,
        timestamp: new Date().toISOString(),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "shipping-track-webhook");
  }
}));
