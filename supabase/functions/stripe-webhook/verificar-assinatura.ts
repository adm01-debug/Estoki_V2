/**
 * Verificação da assinatura real da Stripe (`Stripe-Signature`), via SDK oficial.
 *
 * Por que este arquivo existe: `_shared/webhooks.ts#verificarHmacSha256` (F665) espera o
 * timestamp e o HMAC em DOIS headers separados (`x-webhook-signature` / `x-webhook-timestamp`,
 * ver `HEADER_ASSINATURA`/`HEADER_TIMESTAMP` em `_shared/webhooks.ts`). A Stripe não manda isso:
 * ela empacota os dois no MESMO header, `Stripe-Signature: t=<unix>,v1=<hmac>` — formato que a
 * função genérica não lê de forma alguma, com qualquer nome de header.
 *
 * Medido em produção (grep no repo, 09/12/2026): `stripe-webhook/index.ts` chamava
 * `verificarHmacSha256(req, corpoBruto, segredo)` sem nenhuma opção, isto é, com os nomes de
 * header default do projeto. Como a Stripe nunca envia `x-webhook-signature` nem
 * `x-webhook-timestamp`, toda chamada real da Stripe recebe `{ok:false, motivo:"ausente"}` e cai
 * em 401 — com `STRIPE_WEBHOOK_SECRET` configurado, a função rejeita **100% dos eventos reais**.
 * Não há teste cobrindo isso (`find supabase/functions/stripe-webhook -name '*test*'` não acha
 * nada), e o `.strict()`/schema genérico nunca chega a rodar.
 *
 * A única verificação correta para o formato da Stripe é a própria biblioteca: ela sabe separar
 * `t=`/`v1=`, tolerar múltiplas assinaturas (rotação de segredo) e comparar em tempo constante.
 */
import Stripe from "https://esm.sh/stripe@13.0.0?target=deno";

/** Nome real do header que a Stripe envia. Não é o `HEADER_ASSINATURA` de `_shared/webhooks.ts`. */
export const HEADER_ASSINATURA_STRIPE = "Stripe-Signature";

/** Mesma janela anti-replay que a Stripe documenta como padrão da própria lib. */
const TOLERANCIA_SEGUNDOS = 300;

/**
 * Chave de API vazia: `constructEventAsync` só calcula HMAC sobre o corpo, nunca chama a API da
 * Stripe por rede — não precisa (e não deve) de `STRIPE_SECRET_KEY` aqui. `createFetchHttpClient`
 * porque o cliente HTTP padrão do stripe-node é o do Node e não existe no Deno (só importa se o
 * SDK tentasse uma chamada de rede, o que este caminho não faz).
 */
const stripe = new Stripe("", {
  apiVersion: "2023-10-16",
  httpClient: Stripe.createFetchHttpClient(),
});

/** `crypto.subtle` do Deno: o provedor síncrono padrão do stripe-node depende do `crypto` do Node. */
const provedorCripto = Stripe.createSubtleCryptoProvider();

export type ResultadoAssinaturaStripe =
  | { ok: true; evento: Stripe.Event }
  | { ok: false; motivo: "ausente" | "invalida"; detalhe: string };

/**
 * Verifica `corpoBruto` (texto, nunca reserializado — a assinatura é sobre bytes) contra o header
 * `Stripe-Signature` usando `segredo` (o valor de `STRIPE_WEBHOOK_SECRET`).
 */
export async function verificarAssinaturaStripe(
  corpoBruto: string,
  headerAssinatura: string | null,
  segredo: string,
): Promise<ResultadoAssinaturaStripe> {
  if (!headerAssinatura || headerAssinatura.trim() === "") {
    return {
      ok: false,
      motivo: "ausente",
      detalhe: `header ${HEADER_ASSINATURA_STRIPE} ausente`,
    };
  }
  try {
    const evento = await stripe.webhooks.constructEventAsync(
      corpoBruto,
      headerAssinatura,
      segredo,
      TOLERANCIA_SEGUNDOS,
      provedorCripto,
    );
    return { ok: true, evento };
  } catch (e) {
    return {
      ok: false,
      motivo: "invalida",
      detalhe: e instanceof Error ? e.message : String(e),
    };
  }
}
