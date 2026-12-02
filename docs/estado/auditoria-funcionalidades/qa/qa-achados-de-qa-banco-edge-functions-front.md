# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — banco + edge-functions + front

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 1        | 0          | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F159. F159 - Ponto de pedido com quatro implementações divergentes; alertas_config não era lida

- **Fonte:** `docs/qa/03-ACHADOS.md:1618` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - reorder-check permanece quarta implementação divergente (tabela products/colunas diferentes), sem ler alertas_config
  - regras_ponto_pedido continua órfã, sem leitor em src/ ou supabase/functions
- **Evidência no HEAD:**
  - supabase/functions/stock-alert/index.ts:33-37 e supabase/functions/_shared/alertas.ts — agora lê `alertas_config` via `montarAlertas`/`severidadeDe`/`regraAtiva`, com comentário 'Fonte única das regras ... não o código da função'. Commit 0db6aec 'fix: alertas obedecem a configuracao e a tela de config passa a gravar (#355)'
  - src/components/notification/notificationHelpers.ts:16-18 — `TIPOS_AVISO` agora inclui 'estoque_baixo' (antes caía em 'info'/toast verde), com comentário explícito sobre o bug corrigido
  - supabase/functions/reorder-check/index.ts:28-30 — continua usando `products.current_stock <= products.reorder_point`, SEM ler alertas_config; migrations 20261126120000/20261126190000 confirmam cron 'reorder-check-daily' ativo e separado
