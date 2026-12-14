# Auditoria (idx 783–793, exceto 785) — reverificação "advogado da implementação"

> Checkout: `main` @ `37217c6` (28/11/2026). Lente: tentar provar ERRADO cada status
> `parcial`/`nao_implementado` proposto; só derruba com evidência `arquivo:linha`.
> Resultado: os 10 itens foram **confirmados** — nenhuma lacuna encontrada que inverta o veredito.

## idx 783 — F394: job "ler banco (somente leitura)" do `db-manifesto.yml` não força read-only na sessão psql

**Mantido: `nao_implementado`.**

- `.github/workflows/db-manifesto.yml:32` — `name: Ler o banco (somente leitura)`; `:94-96`
  chama `node scripts/db-audit/psql-safe.mjs ... -f <catalog|manifest|grants-baseline>.sql` sem
  nenhum `env:` com `PGOPTIONS`.
- `scripts/db-audit/psql-safe.mjs:14-48` (arquivo completo) — só traduz a URL em
  `PGHOST`/`PGUSER`/`PGPASSFILE` via `withPsqlEnvironment` e repassa `args`/stdio; não define
  `PGOPTIONS` nem qualquer `SET default_transaction_read_only`.
- `scripts/db-audit/psql-environment.mjs:7-12` — `QUERY_ENV` mapeia `options -> PGOPTIONS` só a
  partir de query string da própria `connectionString` (`DESTINO_URL`), nunca injetado pelo
  script; `grep -n "read_only"` no arquivo não acha nada.
- `scripts/supabase_snapshot/snapshot.py:900` — `conn.execute("SET default_transaction_read_only
= on")` mostra o padrão correto existindo em outro script (Python, fora de
  `scripts/db-audit/`), não replicado para `psql-safe.mjs`/`psql-environment.mjs`.
- `scripts/db-audit/catalog.sql`, `manifest.sql`, `grants-baseline.sql` — `grep -n
"read_only|READ ONLY|BEGIN"` nos três não retorna nada: também não há `SET TRANSACTION READ
ONLY` dentro dos próprios `.sql`.

A garantia de "somente leitura" continua sendo só o conteúdo dos `SELECT`s dos `.sql`, não um
mecanismo que bloqueie um `UPDATE`/`DELETE` acidental na mesma sessão.

## idx 784 — F395: 26 scripts de banco sem chamador continuam no repo, catalogados como execução manual

**Mantido: `nao_implementado`.**

- `ls scripts/*.cjs scripts/*.ts | grep -Ei "seed-|probe-|check-eventos-triagem|apply_rls_helper|
test-db-connection"` lista os 26 arquivos no HEAD: 17 `seed-*.cjs` (app-tables, aprovacoes,
  cadastros, conferencia, curva-abc, db-service, db, expedicao, inventario-geral, kpis,
  others-v2, others-v3, others, putaway, qualidade, triagens, trocas), 6 `probe-*.cjs` (all,
  cols, empty, full, full2, triagem), `check-eventos-triagem.cjs`, `apply_rls_helper.cjs`,
  `test-db-connection.ts`.
- `grep -c '"kind": *"legacy"' scripts/automation.config.json` → **87** no HEAD atual.

Nenhum dos 26 arquivos foi removido; o padrão de catalogar código morto de banco como "legado
manual" em `automation.config.json` continua presente.

## idx 786 — F397: consultas sem teto `.limit(500)` continuam nos mesmos ~11 métodos de serviço

**Mantido: `nao_implementado`.**

- `grep -rn "\.limit(" src/services/ src/features/*/services/` retorna só: `customerService.ts:7`
  (500), `alertService.ts:27`, `fornecedorScoreService.ts:75,81` (2000),
  `inventoryService.ts:28` (via `limit` param), `categoryService.ts:7` (500),
  `gamificacaoService.ts:149`, `consertoService.ts:131` (200), `shippingService.ts:287`
  (`.limit(1)`, outra query). Nenhuma linha nova cobre os métodos do achado.
- `src/features/picking/services/pickingService.ts:6-17` (`getTasks`) —
  `.from("tarefas").select(...).eq("tipo","separacao").order(...)`, sem `.limit`.
- `src/features/shipping/services/shippingService.ts:52-54` (`getRomaneios`) —
  `.from("romaneios")...`, sem `.limit`; o único `.limit(1)` do arquivo é em `registrarEntrega`
  (linha 287), outra query.
- `src/services/receivingService.ts:10-13` (`getRecebimentos`) e
  `src/services/qualityService.ts:5-18` (`getAll`) — ambos sem `.limit`.
- `src/services/movimentacaoService.ts:56-116` (`registrar`/consultas por produto) — sem
  `.limit` nas inserções/consultas de `rastreamento_historico`.
- `src/services/inventoryService.ts:10` — `async getAll(limit = 1000)` continua com o dobro do
  teto do repo; `getAllOccupied` (linha 37) continua sem nenhum `.limit`.
- `src/services/relatorioService.ts:4-6`, `notificacaoService.ts:4-13` e `abcService.ts:12-22` —
  continuam sem `.limit`.

Nenhum dos métodos listados recebeu `.limit(500)`; `inventoryService.getAll` ainda usa default 1000.

## idx 787 — F398: `batchService` continua gravando status fora do enum `status_recebimento` ("vencido"/"cancelado" para esgotado)

**Mantido: `nao_implementado`.**

- `src/services/batchService.ts:9-10` —
  `export type BatchStatus = Database["public"]["Enums"]["status_recebimento"] | "ativo" |
"vencido" | "esgotado";` inalterado.
- `src/services/batchService.ts:46-48` — `const status = (... ? "vencido" : "recebido") as
Database["public"]["Enums"]["status_recebimento"];` cast força literal inexistente no enum.
- `src/integrations/supabase/types.ts:5678-5679+` — enum `status_recebimento` real (lista
  começando em `"aguardando" | "em_transito" | ...`) não contém `"vencido"`.
- `src/services/batchService.ts:87-91` — comentário "'esgotado' e 'ativo' podem não estar no
  Enum..." e `const status = (newQty <= 0 ? "cancelado" : "recebido") as
Database["public"]["Enums"]["status_recebimento"];` continuam exatamente como no achado.

`createBatch` ainda tenta persistir `"vencido"` via cast; `updateQuantity` ainda usa
`"cancelado"` para lote esgotado.

## idx 788 — F399: `gamificacaoService.addXP` ainda insere coluna `motivo` inexistente e ignora o erro do insert

**Mantido: `nao_implementado`.**

- `src/services/gamificacaoService.ts:37-42` —
  `await (supabase.from("xp_historico") as any).insert({ user_id: userId, quantidade: amount,
motivo: reason, tipo: "xp" });` — sem desestruturar `{ error }`, com `motivo` em vez de
  `descricao`.
- `src/integrations/supabase/types.ts:5386-5399` — `xp_historico.Insert` exige `descricao:
string` (obrigatória, sem `?`) e não tem campo `motivo`.
- `src/services/gamificacaoService.ts:44` — `return true;` logo após o insert acima, sem
  qualquer checagem de erro (ao contrário do `upsertError` tratado nas linhas 22-35 do mesmo
  método).

## idx 789 — F400: `supplierService` ainda grava em `suppliers` sem GRANT de INSERT/UPDATE/DELETE para `authenticated`

**Mantido: `nao_implementado`.**

- `grep -n "GRANT.*suppliers\|GRANT.*reorder_suggestions\|GRANT.*stock_alerts"
supabase/migrations/*.sql` retorna só
  `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:96-101` — `GRANT SELECT ON
public.suppliers TO authenticated` / `GRANT ALL ... TO service_role` (mesmo padrão para
  `reorder_suggestions` e `stock_alerts`) — 6 linhas, só SELECT para `authenticated`.
- `src/services/supplierService.ts:16-17` (create/insert), `:21-22` (update), `:26-27` (delete)
  continuam chamando `insert`/`update`/`delete` em `"suppliers"` sem nenhum GRANT de escrita
  correspondente.
- `supabase/migrations/20261121210700_SEC_rls_policies_suppliers_reorder_stock.sql` — policy `FOR
ALL` continua existindo, mas policy de RLS não concede privilégio de tabela (GRANT).
- `supabase/migrations/20261126201000_AUT_reorder_status_grant.sql:15` — `grant update (status)
on public.reorder_suggestions to authenticated;` resolve o problema só para 1 coluna de
  `reorder_suggestions` (o próprio comentário do arquivo, linhas 1-10, explica que o motivo é a
  tela de automações fazer só `update` de `status`); não cobre `suppliers` nem `stock_alerts`,
  nem INSERT/DELETE em `reorder_suggestions`.

`suppliers` continua só com GRANT SELECT para `authenticated` — `insert`/`update`/`delete` do
`supplierService` falhariam com 42501 em produção; `stock_alerts` também continua sem GRANT de
escrita.

## idx 790 — F401: `stockService`/`batchService` sem transação (leitura-modificação-escrita perde baixa concorrente)

**Mantido: `nao_implementado`.**

- `src/services/stockService.ts:31-66` (`createMovement`) — lê `products.stock_quantity`
  (`:34-37`), calcula `newQty` em JS, faz `update` separado (`:59`) e depois `insert` em
  `stock_movements` (`:60-63`): 3 round-trips sem lock/versão.
- `src/services/stockService.ts:67-109` (`transfer`) — encadeia `select`/`update` em
  `location_stock` (`:74-100`) e chama `createMovement` no final (`:102-108`), mesmo padrão sem
  trava.
- `src/services/batchService.ts:77-99` (`updateQuantity`) — lê `quantidade_atual` (`:78-82`) e
  grava `newQty` (`:93-96`) sem usar nenhuma coluna de versão para trava otimista.

## idx 791 — F402: testes de service mockam `supabase.from` e travam colunas inexistentes como corretas

**Mantido: `nao_implementado`.**

- `src/services/__tests__/stockService.test.ts:5-7` — `vi.mock("@/integrations/supabase/client",
() => ({ supabase: { from: vi.fn() } }))` substitui o cliente inteiro.
- `src/services/__tests__/stockService.test.ts:81-83` —
  `expect(insertMock.insert).toHaveBeenCalledWith(expect.objectContaining({ previous_qty: 5,
new_qty: 8 }))`.
- `src/integrations/supabase/types.ts:4799-4810` — `stock_movements.Row` real tem
  `from_location`, `to_location`, `type`, `quantity`, `user_id`, **sem** `previous_qty`/`new_qty`.
- `grep -n "toHaveBeenCalledWith.*from\|supabase.from).toHaveBeenCalledWith"
src/services/__tests__/stockService.test.ts` → nenhum resultado: nenhum assert verifica o nome
  da tabela passada a `.from()`.

## idx 792 — F403: services devolvem formatos e políticas de erro incompatíveis entre si

**Mantido: `nao_implementado`.**

- `src/services/orderService.ts:40-46` — devolve `{ data, total, page, pageSize, totalPages }`,
  formato distinto de `movimentacaoService`/`productService` (`{data,total}` sem paginação) e de
  `auditService` (`{data,count}`, não lido nesta rodada mas citado no achado original).
- `src/services/gamificacaoService.ts:15,34,47` devolvem `false` em erro; `:92,106,156` devolvem
  `[]` em erro (ex.: `checkConquistas` linha 92, `getDesafiosDiarios` linha 106, `getRanking`
  linha 156).
- `src/services/notificacaoService.ts:17-19` — `if (error) return false; return true;` em
  `marcarComoLida`.
- `src/services/authService.ts:26,36,45,60` — `getProfile`/`getRole` devolvem `null` em
  erro/ausência (padrão interno consistente nesses dois métodos), confirmando que o repo tem pelo
  menos 4 convenções de erro diferentes espalhadas pelos services (`false`, `[]`, `null`,
  exceção).

## idx 793 — F404: `inventoryService.updateStatus` descarta erro do log de auditoria e não grava status anterior

**Mantido: `nao_implementado`.**

- `src/services/inventoryService.ts:122-129` —
  `await supabase.from("posicao_status_log").insert(logs);` sem desestruturar `{ error }`, ao
  contrário do `update` principal do mesmo método (`:115-120`, que checa e loga `error`).
- `src/services/inventoryService.ts:123-128` — payload do log (`posicao_id`, `status_novo`,
  `operador_id`, `motivo`) não tem `status_anterior`.
- `src/services/inventoryService.ts:122` — log só é gravado `if (operadorId)`, embora o `UPDATE`
  da linha 115 (`posicoes_estoque`) aconteça sempre, independente de haver `operadorId`.

---

## Revisao 12/12/2026 - veredito por item no HEAD (`4d199d74`)

| idx | achado                                                    | veredito             | evidencia                                                                                                                       |
| --- | --------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 783 | F394 - job de leitura do `db-manifesto.yml` sem read-only | **VIVO**             | `.github/workflows/db-manifesto.yml` sem `default_transaction_read_only`/`PGOPTIONS`                                            |
| 784 | F395 - scripts de banco sem chamador                      | **PARCIAL**          | `scripts/db-audit/` tem 16 `.mjs` e ha 15 referencias em `package.json`/workflows; o catalogo por script nao foi refeito        |
| 786 | F397 - consultas sem teto `.limit(500)`                   | **RESOLVIDO**        | commit `af7b912d` (#659) aplica teto nas listagens                                                                              |
| 787 | F398 - status fora do enum `status_recebimento`           | **RESOLVIDO**        | `src/services/batchService.ts:32-34` - `statusPersistido()` so devolve `recebido`/`conferido`                                   |
| 788 | F399 - `addXP` grava coluna inexistente                   | **RESOLVIDO**        | `src/services/gamificacaoService.ts:37` grava `descricao` (comentario F399)                                                     |
| 789 | F400 - `suppliers` sem GRANT para `authenticated`         | **RESOLVIDO**        | baseline `:17576-17578` - `authenticated` tem SELECT/INSERT/DELETE/UPDATE                                                       |
| 790 | F401 - `stockService` sem transacao                       | **OBSOLETO**         | `src/services/stockService.ts` nao existe no HEAD                                                                               |
| 791 | F402 - testes de service travam schema mockado            | **NAO REVERIFICADO** | -                                                                                                                               |
| 792 | F403 - services com 4 convencoes de erro                  | **VIVO**             | `src/services/{orderService,gamificacaoService,notificacaoService,authService}.ts` - `{data,total,page}`, `false`, `[]`, `null` |
| 793 | F404 - log de status sem erro e sem status anterior       | **RESOLVIDO**        | commit `5400d83f` (#663) + `src/services/inventoryService.ts:138-150`                                                           |

**Estado:** 5 resolvidos, 1 obsoleto, 2 vivos (F394, F403), 1 parcial, 1 nao reverificado.

## Reverificação de 14/12/2026 — F394 já foi implementado

`idx 783` **não** é mais `nao_implementado`. Medido na ponta atual da `main`:

- `scripts/db-audit/psql-safe.mjs:37-45` — `PGOPTIONS_LEITURA = '-c default_transaction_read_only=on --'`
  é injetado no `env` do filho `psql`, e o `--` no fim descarta qualquer `PGOPTIONS` herdado do runner.
- `scripts/db-audit/psql-safe.test.mjs:123-141` — 2 testes cobrem exatamente o caso do achado, inclusive
  `PGOPTIONS` herdado não sobrescrevendo o read-only.

Os demais itens desta faixa **não foram reverificados** nesta rodada.
