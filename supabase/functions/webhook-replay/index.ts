/**
 * Reprocessamento idempotente de evento de webhook (E-043 do PLANO_190).
 *
 * Por que existe: sem isto, evento que falhou no processamento fica parado em
 * `webhook_events.status = 'erro'` para sempre. O payload esta gravado, mas ninguem consegue
 * reexecuta-lo — a unica saida seria pedir a origem para reenviar, e nem toda origem reenvia
 * (a Stripe ja nao reenvia depois de poucos dias).
 *
 * Desenho:
 *
 * 1. O replay NAO processa o payload por conta propria. Ele reenvia o payload cru para o handler
 *    daquela origem (stripe-webhook, carrier-webhooks, webhook-handler), com a assinatura HMAC
 *    calculada aqui dentro. Assim existe UM caminho de efeito no sistema; um processador proprio
 *    significaria duas implementacoes que divergem na primeira mudanca de regra.
 * 2. Idempotencia e preservada pelo handler: ele registra por (source, external_id) e responde
 *    `duplicate`. O replay trata `duplicate` como 409 e NAO como sucesso — evento ja gravado nao
 *    foi reprocessado, e quem chamou precisa saber a diferenca.
 * 3. A guarda e `admin` do tenant da sessao: replay muda estado de negocio (status de cobranca,
 *    de rastreio), entao nao e operacao de operador.
 *
 * Contrato: `contract_test.ts` ao lado. Logica em `reprocessar.ts` para o teste rodar sem servidor.
 */
import { handleCors } from "../_shared/cors.ts";
import { type Logger, withLogging } from "../_shared/logger.ts";
import { processarReplay } from "./reprocessar.ts";

Deno.serve(withLogging("webhook-replay", async (req: Request, log: Logger) => {
  const cors = handleCors(req);
  if (cors) return cors;
  return await processarReplay(req, log);
}));
