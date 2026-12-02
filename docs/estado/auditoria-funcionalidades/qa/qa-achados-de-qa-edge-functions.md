# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — edge-functions

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 0          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F174. F174 — reorder-check: pública, tabelas erradas, 100% do catálogo com NaN

- **Fonte:** `docs/qa/03-ACHADOS.md:1762` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - Função ainda lê schema EN desincronizado do estoque real em PT
  - Sem checagem de erro nos acessos a suppliers/products/upsert
  - verify_jwt = false ainda ativo na config apesar do gate de sessão interno
- **Evidência no HEAD:**
  - supabase/functions/reorder-check/index.ts:5,10-11 — corrigido: importa `exigirSessaoOuCron` e recusa chamada sem sessão/cron antes de qualquer query (função não é mais pública)
  - supabase/functions/reorder-check/index.ts:19-32 — ainda lê `suppliers`/`products.current_stock`/`products.reorder_point` (schema EN), não `produtos`/`lotes` como alert-expiration
  - supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:8-13 — as colunas (`current_stock`, `reorder_point`, `safety_stock`, `avg_daily_sales`) existem agora com `DEFAULT 0` (então não gera mais `NaN`), mas nenhuma migration popula/sincroniza esses valores a partir do estoque real (`grep -rn "INSERT INTO public.products" supabase/migrations/` continua vazio)
