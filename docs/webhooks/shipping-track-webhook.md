# `shipping-track-webhook`

Entrada genérica assinada **sem efeito de negócio**: valida assinatura e envelope e ecoa o payload.
Código: `supabase/functions/shipping-track-webhook/index.ts`.

- **URL**: `https://<projeto>.supabase.co/functions/v1/shipping-track-webhook`
- **Segredo**: `SHIPPING_TRACK_WEBHOOK_SECRET`
- **Contrato**: `GenericPayloadSchema` (`_shared/schemas.ts`) — objeto livre
- **Origem**: não grava em `webhook_events`

Comportamento idêntico ao [`webhook-receiver`](webhook-receiver.md), com segredo próprio e bucket de
rate limit próprio (`shipping-track`). A duplicação é conhecida e está registrada como E-032; a
consolidação depende de decisão de ADR (E-027), então até lá as duas rotas existem e precisam de
segredo configurado.

Para atualizar `shipments` com evento de rastreio de verdade, use [`carrier-webhooks`](carrier-webhooks.md).
