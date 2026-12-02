# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — banco-orfas

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 0        | 1          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F433. F433 — Quatro tabelas órfãs (ip_whitelist, produtividade_operador, regras_ponto_pedido, stock_alerts)

- **Fonte:** `docs/qa/03-ACHADOS.md:4525` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - As quatro tabelas continuam órfãs no banco (aposentar via DDL é decisão do dono, não executada).
  - ip_whitelist continua sem camada de enforcement que aplique o filtro de IP.
- **Evidência no HEAD:**
  - Grep por `ip_whitelist\|produtividade_operador\|regras_ponto_pedido\|stock_alerts` em src/ só aparece em src/integrations/supabase/types.ts (arquivo gerado), nenhum `.from()` real de app
  - Grep nas migrations só retorna arquivos antigos de criação (ex.: supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql, 20260712221844_...sql) — nenhuma migration de DROP/aposentadoria das quatro tabelas
  - Nenhuma rota, service ou policy nova de enforcement para `ip_whitelist` encontrada em src/
