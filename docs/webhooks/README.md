# Webhooks de entrada

Toda entrada assinada do Estoki vive em uma edge function `supabase/functions/<nome>/`.
Este diretório documenta **o comportamento que o código implementa hoje**, não o que foi
planejado: quem escreve aqui confere `index.ts`/`handler.ts` da função correspondente antes
de editar.

## Quem recebe o quê

| Função                                                | Segredo (env)                      | Emissor                                  | Contrato                                          | Efeito                                         |
| ----------------------------------------------------- | ---------------------------------- | ---------------------------------------- | ------------------------------------------------- | ---------------------------------------------- |
| [`stripe-webhook`](stripe.md)                         | `STRIPE_WEBHOOK_SECRET`            | Stripe                                   | `_shared/contracts/webhooks/stripe-webhook.v1.ts` | Registra o evento e trata cobrança/assinatura. |
| [`webhook-handler`](webhook-handler.md)               | `WEBHOOK_SECRET`                   | Sistemas internos e integrações próprias | `WebhookEventSchema` (`_shared/schemas.ts`)       | Grava em `alertas_historico`.                  |
| [`carrier-webhooks`](carrier-webhooks.md)             | `CARRIER_WEBHOOK_SECRET_<CARRIER>` | Transportadoras                          | `CarrierWebhookSchema` (`_shared/schemas.ts`)     | Atualiza `shipments` por `tracking_number`.    |
| [`webhook-receiver`](webhook-receiver.md)             | `WEBHOOK_RECEIVER_SECRET`          | Genérico (auditoria)                     | `GenericPayloadSchema`                            | Nenhum: valida e ecoa.                         |
| [`shipping-track-webhook`](shipping-track-webhook.md) | `SHIPPING_TRACK_WEBHOOK_SECRET`    | Genérico (auditoria)                     | `GenericPayloadSchema`                            | Nenhum: valida e ecoa.                         |

URL de cada uma: `https://<projeto>.supabase.co/functions/v1/<nome>`.

## Regras comuns às cinco

1. **Sem JWT de usuário.** Todas estão com `verify_jwt = false` em `supabase/config.toml`
   (o gateway devolveria 401 antes do código rodar). A credencial é a assinatura HMAC.
2. **Só `POST`** (e `OPTIONS` para CORS). Outro método → `405 METHOD_NOT_ALLOWED` com `Allow`.
3. **Assinatura sobre bytes crus.** O corpo é lido como texto **antes** de qualquer parse:
   reserializar o JSON mudaria espaços e ordem de chave e invalidaria assinatura legítima.
4. **Janela anti-replay de 300 s** (`TOLERANCIA_SEGUNDOS` em `_shared/webhooks.ts`).
5. **Segredo ausente recusa** com `503 DEPENDENCY_ERROR`. Sem segredo configurado não há
   autenticação possível, então a função não processa.
6. **Rate limit e teto de corpo** iguais em todas (`_shared/rate-limit.ts`): 256 KB e o
   mesmo balde por IP.
7. **Idempotência** (só em `stripe-webhook`, `webhook-handler` e `carrier-webhooks`) pelo par
   `(source, external_id)` em `webhook_events` (`recordEvent` → RPC
   `webhook_event_registrar`). Retry do emissor devolve `duplicate: true` em vez de duplicar
   o efeito. `webhook-receiver` e `shipping-track-webhook` não gravam nada, então não têm
   dedupe.
8. **Rastro de falha** (nas três que gravam). `markProcessed` grava `status`
   (`processado` | `erro` | `ignorado`) e incrementa `tentativas`, então um evento que falhou
   pode ser reenviado pelo `webhook-replay`.

## Assinar uma chamada

O HMAC é `sha256(timestamp + corpo_bruto)` com o segredo da função:

```bash
TS=$(date +%s)
SIG=$(printf '%s' "$TS$CORPO" | openssl dgst -sha256 -hmac "$SEGREDO" -hex | sed 's/^.* //')
curl -X POST "https://<projeto>.supabase.co/functions/v1/webhook-handler" \
  -H "Content-Type: application/json" \
  -H "x-webhook-timestamp: $TS" \
  -H "x-webhook-signature: $SIG" \
  --data-raw "$CORPO"
```

A Stripe é a exceção: ela assina no formato próprio `Stripe-Signature: t=<unix>,v1=<hmac>`,
verificado por `verificar-assinatura.ts`. Ver [`stripe.md`](stripe.md).

## Versionamento de contrato

A Stripe tem contrato versionado em `_shared/contracts/webhooks/stripe-webhook.v1.ts`: aceita a
versão pelo header `X-Estoki-Contract-Version` (e pelo sufixo `-v<N>` do path, porque a Stripe
não manda header customizado) e responde com o mesmo header. As demais funções validam pelo
schema de `_shared/schemas.ts`. Quando uma versão é depreciada,
a resposta traz `Deprecation`, `Sunset` e `Link; rel="deprecation"` apontando para
[`RUNBOOK-SUNSET.md`](RUNBOOK-SUNSET.md), que é o procedimento de aposentadoria.

## Ver também

- [`RUNBOOK-SUNSET.md`](RUNBOOK-SUNSET.md) — como aposentar uma versão sem quebrar o emissor.
- `docs/OBSERVABILIDADE.md` — `x-request-id`, logs estruturados e como correlacionar.
