# `webhook-receiver`

Entrada genérica assinada **sem efeito de negócio**: valida a assinatura, valida o envelope e ecoa o
payload. Existe como ponto de auditoria para integrações que só precisam provar entrega. Código:
`supabase/functions/webhook-receiver/index.ts`.

- **URL**: `https://<projeto>.supabase.co/functions/v1/webhook-receiver`
- **Segredo**: `WEBHOOK_RECEIVER_SECRET`
- **Contrato**: `GenericPayloadSchema` (`_shared/schemas.ts`) — objeto livre
- **Origem**: não grava em `webhook_events`

## O que faz

1. `POST` com `x-webhook-timestamp` + `x-webhook-signature` (HMAC do projeto, janela de 300 s).
2. Body acima de 256 KB → `413`; JSON inválido → `400`; envelope fora do schema → `422`.
3. Responde `{success:true, function:"webhook-receiver", timestamp, ...payload}`.

Não escreve em tabela nenhuma. Quem precisa de rastro deve usar `webhook-handler` (grava
`webhook_events` + `alertas_historico`) ou `carrier-webhooks` (grava e atualiza `shipments`).

## Por que não tem replay

`webhook-replay` recusa origem `webhook-receiver` com `422`: não existe efeito a reprocessar, então um
"replay bem-sucedido" daria `200` sem mudar nada — resposta enganosa para quem opera.

## Relação com `shipping-track-webhook`

As duas são funcionalmente idênticas hoje (mesmo schema, mesmo fluxo, segredos diferentes). A
consolidação é a etapa E-032 do `PLANO_190`, que depende de decisão de ADR (E-027): manter as duas
rotas como alias com `308`, ou remover uma. Até essa decisão, **as duas continuam existindo** e ambas
precisam de segredo configurado.
