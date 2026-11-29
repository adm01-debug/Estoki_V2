# Auditoria — DOC-01 e EST01 (idx 90–99)

> Verificação estática, no HEAD `37217c6` (29/11/2026), se as afirmações extraídas de
> `docs/pendencias/DOC-01-estado-defasado.md` e `docs/pendencias/EST01-stock-alert-backbone.md`
> seguem valendo no código/migrations deste checkout (critério do `AGENTS.md`: integrado ponta a
> ponta, sem mock/hardcode/TODO). Método: `git log`, `git show --stat`, leitura de arquivo com
> número de linha. Nenhum arquivo de código foi tocado; esta auditoria é só leitura.

## DOC-01 — ESTADO_ATUAL.md e docs/estado defasados

| idx | código | afirmação | status | evidência |
|---|---|---|---|---|
| 90 | DOC-01#8 | "Camadas: documentação." | **implementado** | `git show --stat 4f1a984` (PR #145) toca só `ESTADO_ATUAL.md`, `docs/estado/EVIDENCIAS.md`, `docs/pendencias/DOC-01-estado-defasado.md`, `docs/pendencias/_ordem.md` — 46 inserções/2 deleções, zero código. |
| 91 | DOC-01#9 | "Raio: confiabilidade do doc; zero código." | **implementado** | Mesma evidência do idx 90: o commit 4f1a984 não altera nenhum arquivo em `src/`, `supabase/functions/` ou `supabase/migrations/`. |
| 92 | DOC-01#10 | "Critério: doc reflete estado real (main @ 94df929c → 7d0945e); histórico preservado." | **implementado** | `ESTADO_ATUAL.md:1-8` mantém o texto original de 16/08/2026 ("Auditoria de estado executada em 16/08/2026..."); `ESTADO_ATUAL.md:12-33` acrescenta a seção "🔄 Atualização 21/11/2026" com tabela de 10 riscos remedidos. `git log --oneline 94df929c^..7d0945e` confirma os dois commits existem no histórico (94df929c é a base citada em `docs/pendencias/_ordem.md:3`; 7d0945e é descendente direto). |
| 93 | DOC-01#11 | "Bloqueio: nenhum." | **implementado** | Consistente: PR #145 foi mergeada (commit 4f1a984 presente em `main`), sem pendência de bloqueio registrada em `docs/pendencias/_ordem.md`. |
| 94 | DOC-01#12 | "Estado: EXECUTADO (21/11/2026) — ESTADO_ATUAL.md e EVIDENCIAS.md atualizados; histórico 16/08 preservado como seção original." | **implementado** | `ESTADO_ATUAL.md:12` ("Atualização 21/11/2026") + `docs/estado/EVIDENCIAS.md` (2 linhas adicionadas no mesmo commit). Texto de 16/08/2026 segue intacto em `ESTADO_ATUAL.md:3-8` como seção original, exatamente como a afirmação descreve. |

## EST01 — backbone mínimo para alertas de estoque

| idx | código | afirmação | status | evidência |
|---|---|---|---|---|
| 95 | EST01#1 | "Origem: desdobramento do AUTO-01; check-reorder, reorder-check, stock-alert e alert-stock-low foram escritas contra schema que nunca existiu em produção." | **implementado** (gap fechado) | `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:6-16` cria exatamente as colunas/tabelas que faltavam. `supabase/functions/check-reorder/index.ts:16-24` e `supabase/functions/reorder-check/index.ts:20,33,41,47-48,58` hoje leem `reorder_point`, `current_stock`, `suppliers`, `reorder_suggestions` — as mesmas colunas/tabelas da migration, confirmando que o schema que faltava passou a existir e as funções passaram a bater com ele. `alert-stock-low` foi reescrita (`supabase/functions/alert-stock-low/index.ts:11-13,91`) para usar `produtos`+`estoque_posicao`+`stock_alerts`, abandonando o schema antigo (`location_stock`/`alerts`) citado como inexistente. |
| 96 | EST01#2 | "Em 21/11/2026 `products` tinha só 6 colunas (id, sku, name, stock_quantity, quality_status, timestamps)." | **não_verificável_estaticamente** | Afirmação é um retrato de produção numa data passada; não há como confirmar hoje o schema de 21/11/2026 sem acesso ao histórico de produção daquele instante (fora do escopo de leitura estática do repo). O que o repo prova é o estado posterior: a migration `20261121090000_EST01_stock-alert-backbone.sql:6-16` adiciona 10 colunas a `products` via `ADD COLUMN IF NOT EXISTS`, compatível com a premissa de que elas não existiam antes. |
| 97 | EST01#3 | "Não existiam reorder_point, current_stock, min_stock, suppliers, reorder_suggestions, stock_alerts nem as RPCs get_reorder_point/get_min_stock_threshold." | **implementado** (gap fechado) | Hoje todos existem: `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql` linhas 7-16 (colunas), 19-26 (`suppliers`), 29-43 (`reorder_suggestions`), 46-54 (`stock_alerts`), 57-72 (`get_reorder_point`), 75-89 (`get_min_stock_threshold`). A afirmação original (passado) não é testável diretamente (ver idx 96), mas a lacuna que ela descreve está coberta pela migration presente no HEAD. |
| 98 | EST01#4 | "Camadas: banco, RLS." | **implementado** | Mesma migration: `ALTER TABLE`/`CREATE TABLE` (banco) nas linhas 6-54 e `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` + `GRANT`/`REVOKE` (RLS) nas linhas 92-107 — exatamente as duas camadas citadas, sem tocar UI/edge function nesta migration. |
| 99 | EST01#5 | "Regra de negócio: thresholds de reorder/min são dado de negócio; defaults conservadores reorder_global=10, min_global=5." | **implementado** | `get_reorder_point`: `IF p_product_id IS NULL THEN RETURN 10;` (`20261121090000_EST01_stock-alert-backbone.sql:65-67`). `get_min_stock_threshold`: `IF p_product_id IS NULL THEN RETURN 5;` (linhas 83-84). Os defaults 10/5 descritos na afirmação estão implementados como fallback global das duas RPCs; por produto, os valores vêm das colunas `reorder_point`/`min_stock` de `products` (dado de negócio, não hardcode), confirmando a premissa "thresholds são dado de negócio". |

## Resumo

| idx | código | status | mudou |
|---|---|---|---|
| 90 | DOC-01#8 | implementado | novo |
| 91 | DOC-01#9 | implementado | novo |
| 92 | DOC-01#10 | implementado | novo |
| 93 | DOC-01#11 | implementado | novo |
| 94 | DOC-01#12 | implementado | novo |
| 95 | EST01#1 | implementado | novo |
| 96 | EST01#2 | não_verificável_estaticamente | novo |
| 97 | EST01#3 | implementado | novo |
| 98 | EST01#4 | implementado | novo |
| 99 | EST01#5 | implementado | novo |

Nenhum achado de defeito nesta leva: os 10 itens são metadados/estado de duas pendências (DOC-01,
EST01) já marcadas como `EXECUTADO` nos próprios docs, e a verificação no HEAD `37217c6` confirma
cada afirmação (exceto idx 96, que descreve um estado de produção passado e não verificável por
leitura estática).
