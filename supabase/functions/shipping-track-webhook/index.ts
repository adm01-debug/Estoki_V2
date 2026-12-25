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
 * Corpo de uma notificacao de rastreio da transportadora.
 *
 * Antes validava com `GenericPayloadSchema` (aceita qualquer objeto) e devolvia o proprio corpo
 * com `success: true`: nada era gravado e a transportadora recebia confirmacao de um evento que o
 * sistema ignorou. Agora o corpo e tipado e o evento e persistido em `shipments`, as mesmas
 * colunas que `carrier-track` grava (`current_status`, `last_tracking_update`, `tracking_events`).
 */
export const ShippingTrackWebhookSchema = z.object({
  tracking_number: z.string().min(1).max(120),
  status: z.string().min(1).max(120),
  carrier: z.string().max(60).optional(),
  occurred_at: z.string().datetime({ offset: true }).optional(),
  /** Identificador do evento no emissor: permite deduplicar retries da transportadora. */
  event_id: z.string().max(120).optional(),
  description: z.string().max(500).optional(),
  location: z.string().max(200).optional(),
  events: z.array(z.record(z.unknown())).max(200).optional(),
});
type Corpo = z.infer<typeof ShippingTrackWebhookSchema>;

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
    const v = validateInput<Corpo>(ShippingTrackWebhookSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");

<<<<<<< HEAD
=======
    // E-038/E-043: antes so ecoava o corpo. Agora persiste o evento em `webhook_events` com
    // idempotencia, atualiza o rastreio conhecido em `shipments` (quando o payload traz codigo
    // e status) e audita em `integration_logs`. O formato varia por transportadora -- os campos
    // de rastreio sao lidos de forma tolerante.
>>>>>>> bfee9b422 (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
<<<<<<< HEAD

    // Transportadora reenvia o mesmo evento quando nao recebe 2xx no prazo: o indice unico de
    // `webhook_events` decide a repeticao, em vez de duplicar o historico do embarque.
    const registro = await registrarEventoOuDuplicado(supabase, {
      source: v.data.carrier ? `shipping:${v.data.carrier}` : "shipping-track-webhook",
      externalId: v.data.event_id ?? null,
      eventType: v.data.status,
      payload: raw,
    });
    if (registro.duplicado) {
      return new Response(
        JSON.stringify({ success: true, duplicado: true, tracking_number: v.data.tracking_number }),
        { headers },
      );
    }

    // O codigo de rastreio identifica o embarque, mas pode repetir entre transportadoras: mais de
    // uma linha e ambiguidade e a gravacao e recusada em vez de escrever no embarque errado.
    const { data: alvos, error: erroBusca } = await supabase
      .from("shipments")
      .select("id, tracking_events")
      .eq("tracking_number", v.data.tracking_number);
    if (erroBusca) return erroInterno(req, erroBusca, "shipping-track-webhook");

    const eventosAnteriores = Array.isArray(alvos?.[0]?.tracking_events)
      ? (alvos[0].tracking_events as unknown[])
      : [];

    if (!alvos || alvos.length === 0) {
      // Sem embarque casado o evento fica registrado no log para reconciliacao manual; devolver
      // 200 aqui faria a transportadora achar que entregou o evento ao sistema.
      log.warn("webhook.embarque_desconhecido", { tracking_number: v.data.tracking_number });
      return new Response(
        JSON.stringify({
          success: false,
          error: "embarque nao encontrado para este codigo de rastreio",
          tracking_number: v.data.tracking_number,
        }),
        { status: 404, headers },
      );
    }
    if (alvos.length > 1) {
      log.warn("webhook.rastreio_ambiguo", {
        tracking_number: v.data.tracking_number,
        embarques: alvos.length,
      });
      return new Response(
        JSON.stringify({
          success: false,
          error: "mais de um embarque com este codigo; evento nao aplicado",
        }),
        { status: 409, headers },
      );
    }

    const evento = {
      status: v.data.status,
      carrier: v.data.carrier ?? null,
      ocorrido_em: v.data.occurred_at ?? new Date().toISOString(),
      descricao: v.data.description ?? null,
      local: v.data.location ?? null,
      origem: "shipping-track-webhook",
    };
    const { error: erroUpdate } = await supabase
      .from("shipments")
      .update({
        current_status: v.data.status,
        last_tracking_update: new Date().toISOString(),
        tracking_events: [...(v.data.events ?? []), ...eventosAnteriores, evento],
      })
      .eq("id", alvos[0].id);
    if (erroUpdate) return erroInterno(req, erroUpdate, "shipping-track-webhook");

    log.info("webhook.rastreio_gravado", {
      tracking_number: v.data.tracking_number,
      status: v.data.status,
    });
=======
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

>>>>>>> bfee9b422 (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))
    return new Response(
      JSON.stringify({
        success: true,
        function: "shipping-track-webhook",
<<<<<<< HEAD
        tracking_number: v.data.tracking_number,
        status: v.data.status,
        gravado_em: evento.ocorrido_em,
=======
        event_id: registro.id,
        duplicate: registro.duplicado,
        shipments_atualizados: atualizados,
        timestamp: new Date().toISOString(),
>>>>>>> bfee9b422 (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "shipping-track-webhook");
  }
}));
