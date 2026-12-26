// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import {
  aplicarUpcasts,
  comHeadersDeVersao,
  resolveVersion,
} from "../_shared/contracts/registry.ts";
import { ContratoShippingTrackWebhook } from "../_shared/contracts/webhooks/shipping-track-webhook.v1.ts";
import {
  ShippingTrackWebhookSchema,
  ShippingTrackWebhookV2Schema,
  validateInput,
} from "../_shared/schemas.ts";
import {
  CODIGOS,
  erro,
  erroInterno,
  metodoNaoPermitido,
  naoEncontrado,
  semValidacao,
} from "../_shared/envelope.ts";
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

/** Reexportado: `contract_test.ts` e o inventario ja importavam o schema daqui. */
export { ShippingTrackWebhookSchema };
/** Formato canonico: o handler le so este, qualquer que seja a versao que a transportadora mandou. */
type Corpo = z.infer<typeof ShippingTrackWebhookV2Schema>;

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
    // Versao resolvida antes do parse: sem header vem a mais antiga ativa (v1), que e o
    // comportamento de toda transportadora ja integrada.
    const versaoContrato = resolveVersion(req, ContratoShippingTrackWebhook);
    if (!versaoContrato.ok) return versaoContrato.resposta;
    const { versao } = versaoContrato.data;

    const v = validateInput(versao.schema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    // `aplicarUpcasts` normaliza o status livre da v1 contra o enum; da v2 em diante e no-op.
    const corpo = aplicarUpcasts<Corpo>(ContratoShippingTrackWebhook, versao.versao, v.data);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Transportadora reenvia o mesmo evento quando nao recebe 2xx no prazo: o indice unico de
    // `webhook_events` decide a repeticao, em vez de duplicar o historico do embarque.
    const registro = await registrarEventoOuDuplicado(supabase, {
      source: corpo.carrier ? `shipping:${corpo.carrier}` : "shipping-track-webhook",
      externalId: corpo.event_id ?? null,
      eventType: corpo.status,
      payload: raw,
    });
    if (registro.duplicado) {
      return comHeadersDeVersao(
        new Response(
          JSON.stringify({
            success: true,
            duplicado: true,
            tracking_number: corpo.tracking_number,
          }),
          { headers },
        ),
        versao,
      );
    }

    // O codigo de rastreio identifica o embarque, mas pode repetir entre transportadoras: mais de
    // uma linha e ambiguidade e a gravacao e recusada em vez de escrever no embarque errado.
    const { data: alvos, error: erroBusca } = await supabase
      .from("shipments")
      .select("id, tracking_events")
      .eq("tracking_number", corpo.tracking_number)
      .limit(100);
    if (erroBusca) return erroInterno(req, erroBusca, "shipping-track-webhook");

    const eventosAnteriores = Array.isArray(alvos?.[0]?.tracking_events)
      ? (alvos[0].tracking_events as unknown[])
      : [];

    if (!alvos || alvos.length === 0) {
      // Sem embarque casado o evento fica registrado no log para reconciliacao manual; devolver
      // 200 aqui faria a transportadora achar que entregou o evento ao sistema.
      log.warn("webhook.embarque_desconhecido", { tracking_number: corpo.tracking_number });
      return comHeadersDeVersao(
        naoEncontrado(req, "embarque nao encontrado para este codigo de rastreio"),
        versao,
      );
    }
    if (alvos.length > 1) {
      log.warn("webhook.rastreio_ambiguo", {
        tracking_number: corpo.tracking_number,
        embarques: alvos.length,
      });
      return comHeadersDeVersao(
        erro(
          req,
          409,
          CODIGOS.CONFLICT,
          "mais de um embarque com este codigo; evento nao aplicado",
          { tracking_number: corpo.tracking_number, embarques: alvos.length },
        ),
        versao,
      );
    }

    const evento = {
      status: corpo.status,
      carrier: corpo.carrier ?? null,
      ocorrido_em: corpo.occurred_at ?? new Date().toISOString(),
      descricao: corpo.description ?? null,
      local: corpo.location ?? null,
      origem: "shipping-track-webhook",
    };
    const { error: erroUpdate } = await supabase
      .from("shipments")
      .update({
        current_status: corpo.status,
        last_tracking_update: new Date().toISOString(),
        tracking_events: [...(corpo.events ?? []), ...eventosAnteriores, evento],
      })
      .eq("id", alvos[0].id);
    if (erroUpdate) return erroInterno(req, erroUpdate, "shipping-track-webhook");

    log.info("webhook.rastreio_gravado", {
      tracking_number: corpo.tracking_number,
      status: corpo.status,
    });
    return comHeadersDeVersao(
      new Response(
        JSON.stringify({
          success: true,
          function: "shipping-track-webhook",
          tracking_number: corpo.tracking_number,
          status: corpo.status,
          gravado_em: evento.ocorrido_em,
        }),
        { headers },
      ),
      versao,
    );
  } catch (error) {
    return erroInterno(req, error, "shipping-track-webhook");
  }
}));
