import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { validateInput } from "../_shared/schemas.ts";
import { comHeadersDeVersao, resolveVersion } from "../_shared/contracts/registry.ts";
import { ContratoCarrierWebhooks } from "../_shared/contracts/webhooks/carrier-webhooks.v1.ts";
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
import { lerCarrier, nomeSegredoCarrier } from "./resolver-carrier.ts";

serve(withLogging("carrier-webhooks", async (req: Request, log: Logger) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  // E-040: balde e teto de corpo iguais aos do stripe-webhook. Sem isto, a unica rota de webhook
  // publicada aceitava corpo de qualquer tamanho, sem limite de taxa.
  const limite = rateLimit(req, opcoesWebhook("carrier"));
  if (!limite.ok) return rateLimitResponse(limite, req);
  const corpoGrande = limiteDeCorpoExcedido(req);
  if (corpoGrande) return corpoGrande;

  try {
    // F332 (docs/qa/03-ACHADOS.md): exigia auth.getUser() -- uma transportadora externa nunca
    // tem sessao de usuario do Supabase, entao toda chamada real recebia 401. A autenticacao
    // correta e a assinatura HMAC do corpo com um segredo combinado por transportadora
    // (CARRIER_WEBHOOK_SECRET_<CARRIER>), nao sessao de usuario.
    const corpoBruto = await req.text();
    // `content-length` pode faltar (corpo em chunks): o teto duro e medido no texto ja lido.
    if (corpoExcedeLimite(corpoBruto)) {
      log.warn("webhook.corpo_grande_demais", { bytes: corpoBruto.length });
      return corpoGrandeDemais(req);
    }
    const carrier = lerCarrier(corpoBruto);
    if (!carrier) {
      return semValidacao(
        req,
        { carrier: ["obrigatorio para identificar a transportadora"] },
        "Dados invalidos",
      );
    }

    let segredo: string;
    try {
      segredo = exigirSegredo(nomeSegredoCarrier(carrier));
    } catch (e) {
      if (e instanceof SegredoAusente) return semSegredoConfigurado(req, e);
      throw e;
    }

    // Ler como texto antes do parse: a assinatura e sobre os bytes brutos do corpo.
    const assinatura = await verificarHmacSha256(req, corpoBruto, segredo);
    if (!assinatura.ok) return assinaturaRecusada(req, assinatura);

    const raw = (() => {
      try {
        return JSON.parse(corpoBruto);
      } catch {
        return null;
      }
    })();
    const versaoContrato = resolveVersion(req, ContratoCarrierWebhooks);
    if (!versaoContrato.ok) return versaoContrato.resposta;

    const validation = validateInput<z.infer<typeof ContratoCarrierWebhooks.versoes[0]["schema"]>>(
      versaoContrato.data.versao.schema,
      raw,
    );
    if (!validation.success) {
      return semValidacao(req, validation.details ?? {}, "Dados invalidos");
    }
    const { event, tracking_code, status, occurred_at } = validation.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Idempotencia (E-031/E-028): o schema da transportadora nao tem um id de evento proprio
    // (diferente de Stripe/webhook-handler) -- a chave composta tracking+evento+timestamp e o
    // substituto: a MESMA notificacao reenviada chega com os tres iguais; uma nova notificacao
    // do mesmo rastreio (status seguinte) tem occurred_at diferente, entao nao colide.
    // Sem tracking_code/occurred_at nao ha o que compor: so grava para auditoria, sem dedupe.
    const externalId = tracking_code && occurred_at
      ? `${tracking_code}:${event}:${occurred_at}`
      : null;
<<<<<<< HEAD
    const registro = await registrarEventoOuDuplicado(supabase, {
=======
    // E-043: a linha nasce antes do efeito (`recebido`) e e fechada no fim, para o replay
    // administrativo ter o que reprocessar quando a atualizacao do rastreio falhar.
    const registro = await recordEvent(supabase, {
>>>>>>> 8e6d9958f (feat(webhooks): replay administrativo de evento de webhook (E-043))
      source: "carrier-webhooks",
      externalId,
      eventType: event,
      payload: validation.data,
      signatureValid: true,
    });

    // Atualiza o rastreio existente (nunca cria: sem tenant_id no payload da transportadora,
    // so uma UPDATE em shipment ja conhecido por tracking_number e seguro). tracking_number e
    // UNIQUE, entao no maximo 1 linha casa.
    if (!registro.duplicado && tracking_code) {
      const { error: erroShipment } = await supabase
        .from("shipments")
        .update({
          current_status: status ?? null,
          last_tracking_update: new Date().toISOString(),
        })
        .eq("tracking_number", tracking_code);
      // Best-effort: webhook_events ja guardou o evento. Nao achar o shipment (nunca criado
      // por aqui) ou erro de rede nao pode fazer a transportadora reenviar o evento inteiro.
      if (erroShipment) {
        console.error("[carrier-webhooks] falha ao atualizar shipments:", erroShipment);
      }
<<<<<<< HEAD
=======
      await markProcessed(supabase, registro.id, {
        status: erroShipment ? "erro" : "processado",
        erro: erroShipment?.message ?? null,
      });
>>>>>>> 8e6d9958f (feat(webhooks): replay administrativo de evento de webhook (E-043))
    }

    log.info("webhook.carrier", {
      carrier,
      external_id: externalId,
      duplicado: registro.duplicado,
    });

    const result = {
      success: true,
      function: "carrier-webhooks",
      data: validation.data,
      duplicate: registro.duplicado,
      timestamp: new Date().toISOString(),
    };

    return comHeadersDeVersao(
      new Response(JSON.stringify(result), {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      }),
      versaoContrato.data.versao,
    );
  } catch (error) {
    return erroInterno(req, error, "carrier-webhooks");
  }
}));
