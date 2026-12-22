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
  registrarEventoOuDuplicado,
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

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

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
    return new Response(
      JSON.stringify({
        success: true,
        function: "shipping-track-webhook",
        tracking_number: v.data.tracking_number,
        status: v.data.status,
        gravado_em: evento.ocorrido_em,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "shipping-track-webhook");
  }
}));
