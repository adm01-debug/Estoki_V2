# `stripe-webhook`

Entrada de eventos da Stripe. Código: `supabase/functions/stripe-webhook/` (`index.ts` só chama
`Deno.serve`; a lógica vive em `handler.ts`, o que permite testar sem subir servidor).

- **URL**: `https://<projeto>.supabase.co/functions/v1/stripe-webhook`
- **Segredo**: `STRIPE_WEBHOOK_SECRET` (`ENV_SEGREDO_STRIPE` em `handler.ts:77`)
- **Contrato**: `_shared/contracts/webhooks/stripe-webhook.v1.ts` (versionado)
- **Origem gravada**: `stripe` em `webhook_events.source`

## Autenticação

Assinatura própria da Stripe, header `Stripe-Signature: t=<unix>,v1=<hmac>`, verificada por
`verificar-assinatura.ts` via `stripe.webhooks.constructEventAsync` com tolerância de 300 s.
**Não** usa o HMAC do projeto (`x-webhook-signature`).

`constructEventAsync` verifica a assinatura **antes** de fazer o parse: por isso corpo que não é
JSON, mas com assinatura válida, responde `400 INVALID_JSON` — e não `401`.

## Contrato

`StripeEventoV1Schema` é estrito no envelope (`id`, `type`, `created`, `data`) e **livre** em
`data.object`: o objeto da Stripe (PaymentIntent, Invoice, Subscription…) muda de forma sem aviso,
e travar ali recusaria cobrança legítima. `created` é unix em segundos (inteiro), não ISO.

Versão aceita por `X-Estoki-Contract-Version` **ou** pelo sufixo `-v<N>` no path (a Stripe não
manda header customizado). Sem os dois, cai na versão `1`. Resposta sempre traz o header de versão;
versão depreciada traz `Deprecation`, `Sunset` e `Link; rel="deprecation"`.

## O que acontece com o evento

1. `recordEvent` grava em `webhook_events` (`status='recebido'`, `signature_valid=true`).
2. Tipo em `EVENTOS_TRATADOS` → `markProcessed(status="processado")`; tipo fora da lista é gravado
   e marcado `ignorado`, com `200 { ignored: true }`. A lista hoje é: `checkout.session.completed`,
   `checkout.session.expired`, `payment_intent.succeeded`, `payment_intent.payment_failed`,
   `payment_intent.canceled`, `charge.refunded`, `invoice.paid`, `invoice.payment_failed`,
   `customer.subscription.created`, `customer.subscription.updated`,
   `customer.subscription.deleted`.
3. Retry do mesmo `event.id` → `recordEvent` devolve `duplicado` e a resposta é
   `200 { duplicate: true }`, **sem** remarcar a linha original (remarcar sobrescreveria o
   resultado do primeiro processamento e inflaria `tentativas`).

## Respostas

| Situação                             | Status | Corpo                                                          |
| ------------------------------------ | ------ | -------------------------------------------------------------- |
| Evento novo aceito                   | 200    | `{success, received, id, stored_id, duplicate:false, ignored}` |
| Retry                                | 200    | `{…, duplicate:true, ignored:false}`                           |
| Tipo não tratado                     | 200    | `{…, ignored:true}`                                            |
| Assinatura ausente/inválida          | 401    | envelope de erro `UNAUTHORIZED`                                |
| Corpo não-JSON com assinatura válida | 400    | `INVALID_JSON`                                                 |
| Corpo acima de 256 KB                | 413    | `VALIDATION_ERROR`                                             |
| `STRIPE_WEBHOOK_SECRET` ausente      | 503    | `DEPENDENCY_ERROR`                                             |
| Banco recusou gravar                 | 503    | `DEPENDENCY_ERROR`                                             |

Responder `200` sem gravar faria a Stripe dar o evento por entregue e ele desapareceria — por isso
falha de persistência vira `503` (a Stripe reentrega).

## Replay

A assinatura da Stripe não é reproduzível fora dela (`t=…,v1=…` assina o corpo com o segredo, mas o
timestamp original não volta). Reenvio de evento Stripe não é suportado pelo `webhook-replay`; use o
painel da própria Stripe.
