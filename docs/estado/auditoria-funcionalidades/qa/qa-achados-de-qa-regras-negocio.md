# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — regras-negocio

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 1          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F385. F385 — Movimentação de estoque no service antigo faz leitura-e-escrita sem atomicidade

- **Fonte:** `docs/qa/03-ACHADOS.md:4018` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - stockService.ts (leitura-e-escrita não atômica) continua no repo como código morto
- **Evidência no HEAD:**
  - src/services/stockService.ts ainda existe (3695 bytes, modificado 20/nov)
  - grep -rln "stockService" src tests retorna apenas src/services/index.ts (barrel) e src/services/**tests**/stockService.test.ts — nenhum consumidor real de produção
  - src/services/movimentacaoService.ts:70 confirma o caminho correto vigente: `supabase.rpc("move_stock", {...})`
