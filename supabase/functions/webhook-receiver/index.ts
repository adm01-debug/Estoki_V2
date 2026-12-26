// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { aplicarUpcasts, comHeadersDeVersao, resolveVersion } from "../_shared/contracts/registry.ts";
import { ContratoWebhookReceiver } from "../_shared/contracts/webhooks/webhook-receiver.v1.ts";
import { validateInput, WebhookReceiverSchema, WebhookReceiverV2Schema } from "../_shared/schemas.ts";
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

/** Reexportado: `contract_test.ts` e o inventario ja importavam o schema daqui. */
export { WebhookReceiverSchema };
/** Formato canonico: o handler le so este, qualquer que seja a versao que o provedor mandou. */
type Corpo = z.infer<typeof WebhookReceiverV2Schema>;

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
    // A versao e resolvida ANTES do parse: o schema do corpo depende dela. Sem header, vem a mais
    // antiga ativa (v1), que e o comportamento de todo emissor ja publicado.
    const versaoContrato = resolveVersion(req, ContratoWebhookReceiver);
    if (!versaoContrato.ok) return versaoContrato.resposta;
    const { versao } = versaoContrato.data;

    const v = validateInput(versao.schema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    // `aplicarUpcasts` leva o payload da versao recebida ate a canonica; da v2 em diante e no-op.
    const corpo = aplicarUpcasts<Corpo>(ContratoWebhookReceiver, versao.versao, v.data);
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const registro = await registrarEventoOuDuplicado(supabase, {
      source: corpo.source,
      externalId: corpo.event_id ?? null,
      eventType: corpo.event,
      payload: raw,
    });
    if (registro.duplicado) {
      return comHeadersDeVersao(
        new Response(
          JSON.stringify({ success: true, duplicado: true, event: corpo.event }),
          { headers },
        ),
        versao,
      );
    }

    log.info("webhook.evento_registrado", { evento: corpo.event, id: registro.id });
    return comHeadersDeVersao(
      new Response(
        JSON.stringify({
          success: true,
          function: "webhook-receiver",
          event: corpo.event,
          id: registro.id,
        }),
        { headers },
      ),
      versao,
    );
  } catch (error) {
    return erroInterno(req, error, "webhook-receiver");
  }
}));
