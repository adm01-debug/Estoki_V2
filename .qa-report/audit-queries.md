# Audit de queries — `.limit()` em listagem (E-113)

Total sem teto hoje: **56** em 47 arquivo(s).
Baseline congelado: 246.

## Regressões

- `supabase/functions/adjust-inventory/index.ts`: 0 -> 1
  - linha 90: `produtos`
- `supabase/functions/alert-sla-breach/index.ts`: 0 -> 1
  - linha 115: `alertas_historico`
- `supabase/functions/cancel-order/index.ts`: 0 -> 1
  - linha 43: `orders`
- `supabase/functions/carrier-label/index.ts`: 0 -> 1
  - linha 63: `shipments`
