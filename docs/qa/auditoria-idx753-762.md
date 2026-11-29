# Auditoria (advogado da implementação) — idx 753-762 — HEAD 37217c6

Reverificação estática no checkout `/home/user/Estoki_V2`, HEAD `37217c6` (28/11/2026), dos 10 itens
abaixo, julgados `parcial`/`não implementado`/`não verificável estaticamente` por análise anterior.
Tentativa deliberada de refutar cada veredito (nomes alternativos, `features/` vs `pages/`, hooks,
`_shared/`, migrations recentes, chamador real vs `queryKey`) — nenhuma achou perna de implementação
que derrubasse o veredito proposto. Todos os 10 mantidos.

Nota: entre `37217c6` e `origin/main` há 37 commits de sessões paralelas, vários tocando
`supabase/functions/*/index.ts` (relevante ao idx 758) e outros arquivos fora deste lote — a evidência
abaixo vale para `37217c6`, que é o HEAD do checkout indicado para esta tarefa; não foi reconferida na
ponta atual de `origin/main`.

## idx 753 — F364 — `src/plugins/` é esqueleto sem integração com o host → `nao_implementado`

- `src/plugins/`: só `__tests__/`, `example-plugin.ts`, `registry.ts`, `sdk.ts`.
- `grep -rn "plugins/registry|plugins/sdk|plugins/example|pluginRegistry|registerPlugin|setContextFactory" src tests`
  excluindo `src/plugins/`: 0 resultados — nenhum chamador fora do próprio diretório.
- `grep -rl "plugins_instalados" supabase/migrations`: 0 resultados — tabela não existe.

**Mantido**: `nao_implementado`.

## idx 754 — F365 — Laço da Fase 2 ignora em silêncio tabelas ausentes; migration é append-only → `nao_implementado`

- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:60-64` — o laço ainda filtra por
  `pg_class`/`pg_namespace` com `c.relname = ANY(v_tabelas)`; `:90` só soma contadores e emite
  `RAISE NOTICE 'WMS-9 fase2: % tabelas com coluna, % policies restrictivas', ...` — nenhuma falha
  explícita quando um nome da lista não existe.
- `supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:7-9` (medição em produção de
  27/11) confirma que `gamificacao_loja, integration_logs, reorder_suggestions, shipments,
  stock_alerts, suppliers` têm a policy de predicado `true` como **única** permissiva e, por isso,
  "ficam intactas" — continuam sem a policy `tenant_isolation`/`tenant_id` que a Fase 2 deveria ter
  aplicado.
- `grep -ln "suppliers" supabase/migrations/*.sql` lista 7 migrations; nenhuma delas tem
  `ALTER TABLE public.suppliers ... tenant_id` (só `CREATE TABLE public.suppliers` em
  `20261121090000_EST01_stock-alert-backbone.sql:19` e `ENABLE ROW LEVEL SECURITY` em `:92`, sem coluna
  `tenant_id`).

**Mantido**: `nao_implementado`.

## idx 755 — F366 — `GRANT EXECUTE` a `anon` em `effective_tenant_id()`/`default_tenant_id()` reverte `REVOKE` deliberado → `nao_implementado`

- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:45-48` — `REVOKE ALL ... FROM PUBLIC`
  seguido de `GRANT EXECUTE ON FUNCTION public.default_tenant_id()/effective_tenant_id() TO authenticated,
  anon, service_role` — `anon` recebe `EXECUTE` de volta na mesma migration.
- `supabase/migrations/20261130095000_SEC_anon_autoprotecao_funcoes.sql:39-40` — array `publico[]` (a
  allowlist deliberadamente poupada da varredura de `REVOKE EXECUTE ... FROM PUBLIC, anon`) lista
  `'effective_tenant_id'` e `'default_tenant_id'` — essas duas funções continuam executáveis por `anon`.
- `supabase/migrations/20261127230000_SEC_policies_so_authenticated.sql:17-19` mede, em produção (SEC 8),
  "0 linha em tarefas/produtos/clientes/user_roles" para o papel `anon` — a premissa original de que
  `anon` grava nessas tabelas de negócio não se sustenta, mas a correção sugerida (revogar o `EXECUTE`
  das duas funções de tenant) não foi aplicada em nenhuma migration posterior.

**Mantido**: `nao_implementado`.

## idx 756 — F367 — `UNIQUE` global em `sku`/`código` impede dois tenants usarem o mesmo código → `nao_implementado`

- `supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:40`
  (`posicoes_estoque.codigo TEXT NOT NULL UNIQUE`) e `:58` (`produtos.sku TEXT NOT NULL UNIQUE`) —
  constraints inalteradas.
- `supabase/migrations/20260520120000_create_cadastros_tables.sql:4,29,58,92` — `categorias`,
  `armazens`, `clientes`, `serial_numbers` com `codigo text UNIQUE NOT NULL` — inalteradas.
- `grep -ln "NULLS NOT DISTINCT|DROP CONSTRAINT.*sku" supabase/migrations/*.sql` só retorna
  `20261122141000_WMS9_fase3_rbac_por_tenant.sql` (não toca essas 6 tabelas) e
  `20261128100000_WMS_estoque_posicao_chave_upsert.sql` (chave de lote em `estoque_posicao`, não a
  constraint de código/sku das 6 tabelas citadas).

**Mantido**: `nao_implementado`.

## idx 757 — F368 — `regras-dominio.md` diz Fase 2 pendente (já mergeada); `types.ts` estava defasado → `parcial`

- `docs/agentes/regras-dominio.md:65-67` ainda afirma "A Fase 2 ... está pendente" e "hoje não presuma
  isolamento por tenant" — doc não corrigido.
- `src/integrations/supabase/types.ts` (último commit `82528aa`, 26/11/2026): 383 ocorrências de
  `tenant_id`; `produtos.Row` (linha 3563) e `user_roles.Row` (linha 5332) têm `tenant_id`; `Functions`
  lista `default_tenant_id` (5513) e `effective_tenant_id` (5518) — a defasagem de tipos citada no
  achado original foi corrigida.
- `src/features/multiWarehouse/hooks/useMultiWarehouseDashboard.ts:28-29` — ainda usa
  `supabase.rpc("get_multi_warehouse_dashboard" as never)` com o comentário "RPC existe em produção;
  types.ts gerado está desatualizado (ver E-007)", mas a RPC já está em `types.ts` — workaround obsoleto
  não removido.
- `src/services/locationService.ts:16` — ainda usa `const from = (table: string) => (supabase.from as
  any)(table)`.

**Mantido**: `parcial` (doc e os dois workarounds `as never`/`as any` continuam sem correção, embora
`types.ts` já tenha os tipos necessários).

## idx 758 — F369 — `withLogging()` aplicado em só 2 de 247 edge functions → `nao_implementado`

- `find supabase/functions -mindepth 1 -maxdepth 1 -type d` excluindo `_shared`/`tests`: 247 diretórios.
- `grep -rl "withLogging" supabase/functions --include=index.ts`: só
  `supabase/functions/db-alert-monitor/index.ts` e `supabase/functions/metrics/index.ts` — 2/247.

**Mantido**: `nao_implementado`.

## idx 759 — F370 — Sentry e Google Analytics não ativos no deploy de produção → `nao_verificavel_estaticamente`

- `src/lib/sentry.ts:30-32` — `initSentry()` só chama `Sentry.init` quando
  `import.meta.env.PROD && dsn` (`dsn = import.meta.env.VITE_SENTRY_DSN`); código inalterado.
- Não há build de produção neste checkout (sem `dist/`) e as variáveis de ambiente do projeto de deploy
  (Vercel/Lovable — qual é a produção viva é `NÃO VERIFICADO` por `AGENTS.md`) não são visíveis no
  repositório.

**Mantido**: `nao_verificavel_estaticamente` (depende de configuração de ambiente fora do repo).

## idx 760 — F371 — Painel de saúde do backend e a função `metrics` não publicada → `nao_verificavel_estaticamente`

- `src/pages/admin/BackendHealthPage.tsx:125-127` — `useQuery` chama
  `supabase.functions.invoke<HealthReport>("backend-health", { body: {} })`, não `"metrics"`.
- `supabase/functions/backend-health/index.ts:14,31,42,46` — tem `requireAdmin()` (JWT + papel `admin`)
  e segue com `try/catch`.
- `docs/OBSERVABILIDADE.md:48-51,131` — trata o endpoint Prometheus `GET /functions/v1/metrics` e o
  "painel nativo em `/admin/saude-backend`" como dois caminhos distintos; o painel não depende de
  `metrics`.
- A causa original do achado (painel quebra porque chama função não publicada) não corresponde ao
  código atual: `backend-health` tem chamador (`src/pages/admin/BackendHealthPage.tsx`) e validação; o
  que pode estar sem deploy é o endpoint Prometheus externo (`metrics`), não o que alimenta a UI — e
  isso só se confirma com acesso a produção (deploy manual, fora do escopo estático permitido).

**Mantido**: `nao_verificavel_estaticamente`.

## idx 761 — F372 — Falha ao carregar dados mostrada como lista vazia em vez de erro → `parcial`

- `src/pages/orders/OrdersPage.tsx:216-220` — já trata `isLoading`/`isError`/`ErrorState` com retry.
- `src/pages/quality/QualityPage.tsx:16,124-129` — `useQualityControl()` expõe `isError`/`refetch` e a
  página já renderiza `ErrorState` quando `isError`.
- `src/pages/Posicoes.tsx:59-65,113-121` — desestrutura `error` de `useEstoque()` e renderiza
  `ErrorState` com `onRetry={() => refetch()}` quando `error` existe.
- `src/pages/inventory/StockMovementsPage.tsx:28` — `const { movimentacoes, loading } =
  useMovimentacoes();` ainda sem consumir `error`, embora o hook o exponha
  (`src/hooks/useMovimentacoes.ts:16-17,169-170`).
- `src/pages/InventarioCiclico.tsx:23-30,85-91` — `const { ciclos, loading, criarCiclo, iniciarCiclo,
  pausarCiclo } = useInventarioCiclico();` e só `if (loading) {...}` — nenhum tratamento de `error`.

**Mantido**: `parcial` (3 das 5 telas corrigidas; `StockMovementsPage.tsx` e `InventarioCiclico.tsx`
continuam sem estado de erro).

## idx 762 — F373 — Toast de erro disparado no corpo de render em Ondas → `nao_implementado`

- `src/pages/Ondas.tsx:72-80` — `const { data: ondas = [], isLoading: loading, error } = useQuery({...});`
  e `:81` — `if (error) toast.error("Erro ao carregar ondas de separação");` continua solta no corpo do
  componente, fora de `useEffect`.
- `src/pages/Etiquetas.tsx:1,128,145,152` — exemplo citado no achado original já usa `useEffect` para
  efeitos colaterais; `Ondas.tsx` não segue o mesmo padrão.

**Mantido**: `nao_implementado`.
