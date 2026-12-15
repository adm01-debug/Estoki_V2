# `carrier-webhooks`

Entrada de eventos de transportadora (Rodonaves, Correios, Melhor Envio e demais). Código:
`supabase/functions/carrier-webhooks/index.ts`.

- **URL**: `https://<projeto>.supabase.co/functions/v1/carrier-webhooks`
- **Segredo**: `CARRIER_WEBHOOK_SECRET_<CARRIER>` — o sufixo é o `carrier` do payload normalizado
  em maiúsculas (`lerCarrier`/`nomeSegredoCarrier` em `_shared/webhooks.ts`). Um segredo por
  transportadora: vazar o de uma não compromete as outras.
- **Contrato**: `CarrierWebhookSchema` (`_shared/schemas.ts`), `.strict()`
- **Origem gravada**: `carrier` em `webhook_events.source`

## Envelope

```json
{
  "carrier": "rodonaves",
  "event": "entrega.entregue",
  "tracking_code": "ABC123456BR",
  "status": "entregue",
  "occurred_at": "2026-12-14T10:00:00-03:00",
  "payload": { "…": "livre" }
}
```

`carrier` (2–40, letras/números/`-`/`_`) e `event` (1–80) são obrigatórios; `tracking_code` (3–80) e
`occurred_at` (ISO com fuso) são opcionais; `status` é um dos valores de `STATUS_RASTREIO_CARRIER`;
`payload` é objeto livre. Campo desconhecido na raiz → `422`.

## O que acontece com o evento

1. `recordEvent` grava em `webhook_events`. O `external_id` é composto
   `<tracking_code>:<event>:<occurred_at>` quando os três existem — assim o retry da transportadora é
   reconhecido. Sem `tracking_code`/`occurred_at` o evento é só auditado, sem dedupe.
2. Se **não** é duplicado **e** há `tracking_code`: `UPDATE shipments SET current_status, last_tracking_update`
   onde `tracking_number = tracking_code`. Nunca faz `INSERT`: o payload da transportadora não tem
   `tenant_id`, então criar linha a partir dele seria escolher o dono por adivinhação.
   `tracking_number` é `UNIQUE`, então no máximo uma linha casa.
3. Falha do `UPDATE` é **best-effort**: o evento já está em `webhook_events`, e um erro aqui não pode
   fazer a transportadora reenviar tudo. Fica registrado em log e, quando há `tracking_code`, o
   evento é marcado `status="erro"` para poder ser reenviado pelo `webhook-replay`.

## Respostas

| Situação                               | Status | Corpo                                                                     |
| -------------------------------------- | ------ | ------------------------------------------------------------------------- |
| Aceito                                 | 200    | `{success:true, function:"carrier-webhooks", data, duplicate, timestamp}` |
| Retry                                  | 200    | idem, `duplicate:true`                                                    |
| Envelope fora do schema                | 422    | `VALIDATION_ERROR` + `details`                                            |
| Assinatura ausente/inválida            | 401    | envelope `UNAUTHORIZED`                                                   |
| Segredo daquela transportadora ausente | 503    | `DEPENDENCY_ERROR`                                                        |
| Corpo acima de 256 KB                  | 413    | erro                                                                      |

## Replay

Suportado pelo `webhook-replay` (`source` `carrier` ou `carrier-webhooks`). O replay precisa do
payload para descobrir qual transportadora é e, com isso, qual `CARRIER_WEBHOOK_SECRET_*` usar;
transportadora não identificável no payload volta `422`.
