# `webhook-handler`

Entrada genérica assinada para sistemas internos e integrações próprias. Código:
`supabase/functions/webhook-handler/index.ts`.

- **URL**: `https://<projeto>.supabase.co/functions/v1/webhook-handler`
- **Segredo**: `WEBHOOK_SECRET`
- **Contrato**: `WebhookEventSchema` (`_shared/schemas.ts`)
- **Origem gravada**: `webhook-handler` em `webhook_events.source`

## Autenticação (duas camadas)

1. `exigirSessaoOuCron`: aceita **sessão de usuário** (`Authorization: Bearer <jwt>`) ou o header
   `x-cron-secret` igual a `CRON_SECRET`. Chamada de sistema externo que não seja cron precisa de
   sessão válida — este handler **não** é anônimo.
2. HMAC do projeto: `x-webhook-timestamp` + `x-webhook-signature` = `sha256(timestamp + corpo bruto)`
   com `WEBHOOK_SECRET`, comparado em tempo constante, janela de 300 s.

O código antigo tinha dois furos, ambos fechados: sem `WEBHOOK_SECRET` no ambiente a condição
curto-circuitava e **não havia autenticação nenhuma**; e a comparação com `!==` vazava o segredo por
tempo de resposta.

## Envelope

```json
{ "event": "pedido.criado", "event_id": "evt-123", "data": { "pedido_id": "p-1" } }
```

`event` (1–200 chars) é obrigatório; `data` é objeto livre (padrão `{}`); `event_id` é opcional.
Sem `event_id` o evento é processado, mas não há detecção de retry — o mesmo emissor entregando duas
vezes gera dois registros.

## O que acontece com o evento

1. `recordEvent` grava em `webhook_events`. Com `event_id`, o par `(source, external_id)` é único →
   retry devolve `200 { duplicate: true }` sem reprocessar.
2. Insere em `alertas_historico` (`tipo: "webhook"`, `titulo: "Webhook: <event>"`, severidade `info`,
   `dados_contexto: data`), que é o que alimenta o painel de alertas.
3. Sucesso → `markProcessed(status="processado")`; falha do insert em `alertas_historico` →
   `markProcessed(status="erro")` com a mensagem, e a resposta é `500` — a linha fica em `erro` e
   pode ser reenviada pelo `webhook-replay`.

## Respostas

| Situação                    | Status | Corpo                                              |
| --------------------------- | ------ | -------------------------------------------------- |
| Processado                  | 200    | `{success:true, event, received}`                  |
| Retry                       | 200    | `{success:true, event, duplicate:true}`            |
| Falha ao gravar histórico   | 500    | `{success:false, error:"Logging failed", details}` |
| Sem sessão nem cron         | 401    | envelope `UNAUTHORIZED`                            |
| Assinatura ausente/inválida | 401    | envelope `UNAUTHORIZED`                            |
| Envelope fora do schema     | 422    | `VALIDATION_ERROR` + `details`                     |
| Corpo acima de 256 KB       | 413    | erro                                               |
| `WEBHOOK_SECRET` ausente    | 503    | `DEPENDENCY_ERROR`                                 |

## Replay

Suportado pelo `webhook-replay` (`source` `webhook-handler` ou `interno`). Só evento em `status='erro'`
é reenviado; o reenvio leva o `Authorization` do admin que pediu o replay (ou `x-cron-secret`), porque
este handler exige sessão/cron antes do HMAC.
