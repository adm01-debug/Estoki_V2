# Auditoria "advogado da implementação" — idx 77, 79, 85, 88, 96, 100, 106, 107, 108, 109

> Revisão feita em 2026-11-29 contra HEAD `37217c6` (main). Objetivo: tentar provar que o status
> `parcial`/`não implementado`/`não verificável estaticamente` proposto para cada item estava errado,
> achando chamador, tabela ou implementação que a sessão anterior não viu. Só leitura de código neste
> checkout (sem `npm install`, sem banco de produção, sem rodar scripts que gravam no repo).

## Resultado resumido

| idx | Item                                                               | Veredito proposto | Mantido?                  | Status final                  |
| --- | ------------------------------------------------------------------ | ----------------- | ------------------------- | ----------------------------- |
| 77  | CICD-01#10 — cobertura 6.59/8.79/5.42/6.11                         | não verificável   | ✅ sim                    | não verificável estaticamente |
| 79  | CICD-01#12 — `npm run test:coverage` EXIT 0 (20 files/64 tests)    | não verificável   | ✅ sim                    | não verificável estaticamente |
| 85  | DOC-01#3 — `schema_migrations` existe                              | não verificável   | ✅ sim                    | não verificável estaticamente |
| 88  | DOC-01#6 — 35 páginas órfãs (DOC-01) vs 34 (FRONT-01)              | parcial           | ✅ sim                    | parcial                       |
| 96  | EST01#2 — `products` tinha só 6 colunas em 21/11                   | não verificável   | ✅ sim                    | não verificável estaticamente |
| 100 | EST01#6 — raio de impacto do schema EST01                          | parcial           | ✅ sim (lacuna corrigida) | parcial                       |
| 106 | EST01#12 — backfill `current_stock` nos 21 produtos                | não verificável   | ✅ sim                    | não verificável estaticamente |
| 107 | EST01#13 — migration testada em transação ROLLBACK                 | não verificável   | ✅ sim                    | não verificável estaticamente |
| 108 | EST01#14 — "5 colunas confirmadas" vs 10 declaradas                | não verificável   | ✅ sim                    | não verificável estaticamente |
| 109 | EST01#15 — `get_reorder_point()`→10, `get_min_stock_threshold()`→5 | não verificável   | ✅ sim                    | não verificável estaticamente |

Nenhum dos 10 vereditos foi derrubado. Em 1 item (idx 100) a tentativa de "advogar pela implementação"
achou uma imprecisão real na evidência citada, documentada abaixo, mas que não muda o status final.

---

## idx 77 — CICD-01#10 (cobertura 6.59/8.79/5.42/6.11)

- `vitest.config.ts:29-34` tem `thresholds: { lines: 6, branches: 8, functions: 5, statements: 6 }` —
  bate com a premissa do item (percentuais reais ~1pp acima de cada threshold).
- `ls node_modules/.bin/vitest` → `No such file or directory` neste checkout; a tarefa veda
  `npm install`, então a suíte não pode ser reexecutada aqui para confirmar os percentuais exatos.
- **Veredito mantido: não verificável estaticamente.**

## idx 79 — CICD-01#12 (`npm run test:coverage` EXIT 0, 20 files/64 tests)

- `package.json:14` confirma o script `"test:coverage": "vitest run --coverage"` — existe de fato.
- Mesma limitação do idx 77: sem `node_modules`, sem rede liberada para instalar, a execução pontual de
  20/11/2026 não é reproduzível nesta sessão.
- **Veredito mantido: não verificável estaticamente.**

## idx 85 — DOC-01#3 (`supabase_migrations.schema_migrations` existe)

- `docs/pendencias/DOC-01-estado-defasado.md:4` cita "real: ... migrations sem controle (schema_migrations
  existe)".
- `ESTADO_ATUAL.md:23` (não linha 19 como o item cita — divergência menor de linha, conteúdo correto):
  `| 🔴1 | Migrations sem controle (42P01) | supabase_migrations.schema_migrations existe | ✅ RESOLVIDO |
_linha-de-base.md (verificado via MCP read-only) |`.
- `supabase/migrations/20261122220000_WMS9_restaura_trigger_handle_new_user.sql:4-5` cita a tabela como
  contexto real (trigger "nunca ficou registrada em supabase_migrations.schema_migrations").
- Fato de schema interno do Supabase em produção — esta sessão não tem acesso a banco de produção para
  reconfirmar.
- **Veredito mantido: não verificável estaticamente.** (corrigida só a referência de linha: 23, não 19)

## idx 88 — DOC-01#6 (35 páginas órfãs vs 34)

- `docs/pendencias/DOC-01-estado-defasado.md:4` afirma "real: 35".
- `docs/pendencias/FRONT-01-paginas-orfas.md:1,3,11` — título "FRONT-01 — 34 páginas órfãs", "Estado real
  (20/11/2026): 34 páginas", "Executado: 34/34 removidas".
- `git log --oneline | grep 50bad1a` → `50bad1a docs: FRONT-01 executado - 34 paginas orfas removidas com
prova byte-a-byte (#134)` — confirmado, o commit do PR fala em 34, não 35.
- Divergência interna entre dois docs novos da própria sessão de auditoria (não é só o doc antigo de
  16/08 desatualizado).
- **Veredito mantido: parcial**, com a lacuna de divergência 35×34 confirmada.

## idx 96 — EST01#2 (`products` tinha só 6 colunas em 21/11/2026)

- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:6-16` — `ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS` para 10 colunas (`supplier_id, current_stock, reorder_point,
reorder_quantity, min_stock, safety_stock, avg_daily_sales, min_order_qty, active, category`),
  compatível com a premissa de que elas não existiam antes de 21/11.
- Retrato de produção numa data passada; não há histórico de schema versionado para confirmar
  estaticamente quantas colunas `products` tinha antes dessa migration.
- **Veredito mantido: não verificável estaticamente.**

## idx 100 — EST01#6 (raio de impacto: check-reorder/reorder-check ganham schema válido; safety-stock/stock-alert não)

Evidência rechecada arquivo a arquivo:

- `supabase/functions/check-reorder/index.ts:15-19` — lê
  `products.stock_quantity/reorder_point/reorder_quantity`. Confirmado.
- `supabase/functions/reorder-check/index.ts:19-50` — lê `suppliers` e `products` (`current_stock`,
  `reorder_point`, `safety_stock`, `avg_daily_sales`, `supplier_id`, `min_order_qty`) e grava em
  `reorder_suggestions` (linha 58: `.from("reorder_suggestions").upsert(...)`). Confirmado.
- `supabase/functions/safety-stock/index.ts:21-29` — usa só `produtos` (PT) com
  `estoque_minimo/ponto_pedido/giro_mensal`; nenhuma referência a `products`/`current_stock`/`suppliers`
  em todo o histórico (`git log --follow` do arquivo: `602f804`, `8874e2a`, `52b02f6` — nenhum é do EST01).
  Confirmado: a alegação de que safety-stock "passa a ter schema válido" pelo EST01 não se sustenta.
- `supabase/functions/stock-alert/index.ts:20-22,45-47` — lê `produtos`+`estoque_posicao`, grava em
  `alertas_historico` (reescrita pelo commit `0db6aec`, PR #355, "alertas obedecem a configuracao").
  Confirmado: deixou de depender do schema do EST01.

**Correção à lacuna original** (tentativa de prová-la errada que achou uma imprecisão real): o texto
"a tabela `stock_alerts` criada pelo EST01 ficou sem nenhum escritor em `supabase/functions/` (grep
`.from("stock_alerts")` não aparece em nenhum `index.ts`)" está **factualmente incorreto** — o grep
_aparece_, em 3 lugares:

- `supabase/functions/alert-pending-orders/index.ts:64` — `.from("stock_alerts").insert(alertas)`
- `supabase/functions/alert-stock-low/index.ts:91` — `.from("stock_alerts").insert(alertas)`
- `supabase/functions/stock-movement/index.ts:152` — `.from("stock_alerts").insert({...})`

Mas, checando a cadeia de chamadores (índice regerado do HEAD, `base_fatos_head.md:164,203`):
`alert-pending-orders` e `alert-stock-low` estão na lista de 206 funções **sem chamador** no repo
(nem `src/`, nem outra edge, nem migration com `cron.schedule`/`pg_net`, nem workflow). `stock-movement`
tem chamador (`outras_edges: 2` no índice), mas o único chamador real encontrado por grep é
`supabase/functions/batch-import/index.ts:369` (`fetch(.../functions/v1/stock-movement)`), e `batch-import`
também está na lista de funções sem chamador. Ou seja: **existem escritores de `stock_alerts` no
código**, mas nenhum deles é alcançável por uma cadeia de chamada que chegue à UI, a um cron ou a um
workflow — a conclusão prática do item (tabela sem caminho vivo de escrita) se sustenta, mas a frase
"sem nenhum escritor" como foi escrita é imprecisa e deveria citar os 3 arquivos acima com a ressalva da
orfandade, em vez de negar a existência do `.from("stock_alerts")`.

- **Veredito mantido: parcial**, com a lacuna reescrita como acima (evidência adicional, conclusão igual).

## idx 106 — EST01#12 (backfill `current_stock = stock_quantity` nos 21 produtos)

- `grep -rn "UPDATE public.products" supabase/migrations/*.sql` → vazio.
- `grep -rn "INSERT INTO public.products" supabase/migrations/*.sql` → vazio.
- Nenhuma migration versiona esse backfill; se ocorreu, foi `UPDATE` ad hoc fora de migration, sem
  artefato no repositório.
- **Veredito mantido: não verificável estaticamente** (confirmar valores reais exige banco de produção).

## idx 107 — EST01#13 (migration validada em transação ROLLBACK)

- Procurado em `scripts/`, `docs/agentes/` e `supabase/`: nenhum arquivo, log ou script captura esse
  teste. É procedimento manual de quem rodou a migration, sem rastro no repositório.
- **Veredito mantido: não verificável estaticamente.**

## idx 108 — EST01#14 ("5 colunas confirmadas" vs 10 declaradas)

- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:6-16` declara exatamente 10 colunas
  novas em `products` (contagem confirmada: `supplier_id, current_stock, reorder_point,
reorder_quantity, min_stock, safety_stock, avg_daily_sales, min_order_qty, active, category`).
- `grep -rn "5 colunas\|10 colunas" docs/` só aparece no próprio trecho da pendência original
  (`docs/pendencias/EST01-stock-alert-backbone.md:21`), sem nenhum follow-up que reconcilie o número.
- A contradição (5 vs 10) é interna ao próprio item e nenhum commit posterior resolve; confirmar o número
  real em produção exige acesso a banco, fora do escopo desta sessão.
- **Veredito mantido: não verificável estaticamente.**

## idx 109 — EST01#15 (`get_reorder_point()`→10, `get_min_stock_threshold()`→5)

- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:65-67` —
  `get_reorder_point`: `IF p_product_id IS NULL THEN -- valor default global ... RETURN 10;`.
- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:83-84` —
  `get_min_stock_threshold`: `IF p_product_id IS NULL THEN RETURN 5;`.
- Linhas exatas confirmadas por leitura direta do arquivo: o código bate com os valores que o item afirma
  terem sido retornados por uma chamada `select` real.
- O resultado de uma chamada `select` pontual em produção não é reproduzível estaticamente nesta sessão
  (sem acesso a banco de produção).
- **Veredito mantido: não verificável estaticamente.**

---

## Próximos passos

1. **Corrigir a linha citada em DOC-01#3 (idx 85)** — o item referencia `ESTADO_ATUAL.md:19`; o trecho
   real está na linha 23 · `docs/pendencias/DOC-01-estado-defasado.md`
2. **Reconciliar 35×34 páginas órfãs (idx 88)** — `DOC-01-estado-defasado.md:4` e
   `FRONT-01-paginas-orfas.md:1` divergem sobre o mesmo fato medido na mesma sessão; um dos dois números
   está errado e precisa virar nota de correção · `docs/pendencias/DOC-01-estado-defasado.md`
3. **Reescrever a lacuna de `stock_alerts` no item EST01#6 (idx 100)** — a frase atual nega a existência
   de escritores que existem (`alert-pending-orders/index.ts:64`, `alert-stock-low/index.ts:91`,
   `stock-movement/index.ts:152`); troque por "escritores existem mas são órfãos (sem chamador vivo)" ·
   `docs/pendencias/EST01-stock-alert-backbone.md`
