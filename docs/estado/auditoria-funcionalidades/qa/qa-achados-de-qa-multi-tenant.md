# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — multi-tenant

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 1                  | 2        | 10         | 0                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F062. F062 — 201 edge functions com service_role gravando no tenant 'default'

- **Fonte:** `docs/qa/03-ACHADOS.md:655` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - A esmagadora maioria das 201 funções (stock-movement, batch-import inclusos) continua em service_role sem resolver tenant pelo JWT
  - Apenas create-lot confirmado migrado nesta verificação; get-permissions não foi reverificado nesta passada
- **Evidência no HEAD:**
  - `grep -rln SERVICE_ROLE supabase/functions --include=*.ts \| wc -l` no HEAD = 201 (mesmo número do achado original) de 250 diretórios
  - supabase/functions/create-lot/index.ts:28-32: cria o client com `global.headers.Authorization: req.headers.get('Authorization')` — padrão que respeita RLS — comentário próprio diz 'o tenant vem do proprio usuario'; é uma função corrigida
  - supabase/functions/stock-movement/index.ts:179 e supabase/functions/batch-import/index.ts:50,373: as duas funções citadas como exemplo no achado original ainda usam `SUPABASE_SERVICE_ROLE_KEY` direto, sem nenhum `tenant_id` setado nos inserts (ex.: batch-import/index.ts:174 `supabase.from('products').insert(productData)` sem tenant_id)

### F063. F063 — RPC move_stock (SECURITY DEFINER) move lote/posição de qualquer tenant/filial

- **Fonte:** `docs/qa/03-ACHADOS.md:664` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma checagem de tenant_id/warehouse_id no corpo da função; vazamento entre tenants/filiais persiste integralmente
- **Evidência no HEAD:**
  - supabase/migrations/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql:112-222: corpo completo de move_stock lido na íntegra no HEAD — guardas são só `v_auth_user IS NULL`, `p_operador_id IS DISTINCT FROM v_auth_user AND NOT has_role(...)` e `p_quantidade > 0`
  - mesma migration:147-150: `SELECT produto_id INTO v_produto_id FROM public.lotes WHERE id = p_lote_id FOR UPDATE` — sem qualquer filtro de tenant_id ou warehouse_id, igual ao achado original
  - busquei redefinição posterior (`grep -rn 'CREATE OR REPLACE FUNCTION public.move_stock' supabase/migrations/*.sql`): só existem as duas definições já conhecidas (20260512213303 e 20260619152035), nenhuma migration depois disso toca a função

### F064. F064 — get_multi_warehouse_dashboard agrega dado de todos os tenants

- **Fonte:** `docs/qa/03-ACHADOS.md:673` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Falta WHERE tenant_id = public.effective_tenant_id() em armazens e nas 4 subqueries; vazamento comercial em /dashboard-gerencial persiste
- **Evidência no HEAD:**
  - supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql:44-120: única definição da função no repo, corpo lido na íntegra — `FROM public.armazens a LEFT JOIN (...) ` e as 4 subqueries (posicoes_estoque, lotes, orders, tarefas) continuam sem `WHERE tenant_id = ...`
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54: 'armazens' está na lista de tabelas que recebem coluna tenant_id (ADD COLUMN) — ou seja a coluna existe hoje na tabela usada pela função, mas a função (datada de antes, 20261122100000) nunca foi re-escrita para filtrar por ela
  - `grep -rl get_multi_warehouse_dashboard supabase/migrations/*.sql` retorna só esse arquivo — nenhum CREATE OR REPLACE posterior

### F222. F222 — Admin de tenant se promove a admin global via user_roles com tenant_id NULL

- **Fonte:** `docs/qa/03-ACHADOS.md:2326` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - WITH CHECK de user_roles_tenant_isolation ainda permite tenant_id NULL e user_id=auth.uid()
  - has_role ainda trata tenant_id NULL como global
- **Evidência no HEAD:**
  - supabase/migrations/20261122150000_WMS9_fase3b_isola_user_roles.sql:33-36 WITH CHECK ainda aceita `tenant_id IS NULL OR tenant_id = effective_tenant_id() OR user_id = auth.uid()`
  - supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql:56-62 has_role ainda trata `tenant_id IS NULL` como válido em qualquer tenant — nenhuma migration posterior redefine has_role
  - supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql comentário próprio (linha ~19): 'user_roles nao tem a policy tenant_isolation e entraria fora do escopo antigo' — confirma que user_roles.tenant_id continua nullable e fora do endurecimento

### F223. F223 — Multi-filial sem isolamento: zero policies por warehouse_id e listas operacionais sem filtro

- **Fonte:** `docs/qa/03-ACHADOS.md:2335` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhuma policy RLS considera warehouse_id
  - As listas operacionais (Lotes, Tarefas, EstoquePage, OrdersPage) continuam sem filtro por filial
- **Evidência no HEAD:**
  - grep -rn warehouse_id supabase/migrations/*.sql \| grep -iE 'policy\|using\|check' -> vazio, nenhuma policy por filial
  - src/hooks/useTarefas.ts:14-23 query principal de tarefas sem `.eq("warehouse_id",...)`
  - src/pages/Lotes.tsx:56-62 fetchLotes() sem filtro de warehouse_id

### F224. F224 — Nenhuma escrita preenche warehouse_id: linhas novas nascem NULL

- **Fonte:** `docs/qa/03-ACHADOS.md:2344` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Sem ALTER COLUMN ... SET DEFAULT nem trigger BEFORE INSERT nas 4 tabelas
  - Insert de tarefas (e demais) ainda não popula warehouse_id
- **Evidência no HEAD:**
  - grep -rn warehouse_id supabase/migrations/*.sql \| grep -iE 'default\|trigger\|NEW\.' -> vazio
  - supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql:8-17 ADD COLUMN sem DEFAULT, ainda assim
  - src/hooks/useTarefas.ts:28 `supabase.from("tarefas").insert(nova)` continua sem setar warehouse_id

### F225. F225 — products (e outras 10 tabelas) fora da isolação por tenant da Fase 2

- **Fonte:** `docs/qa/03-ACHADOS.md:2353` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - products sem coluna tenant_id
  - policies de products continuam abertas a qualquer usuário autenticado
- **Evidência no HEAD:**
  - grep "'products'" supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql -> nenhum match; lista de tabelas (v_tabelas) não inclui 'products'
  - grep -rn products supabase/migrations/*.sql \| grep -i tenant_id -> vazio, products não tem coluna tenant_id
  - supabase/migrations/20260619150429_bd079333-b6ad-46bc-90a1-a8292d5abecb.sql:27-29 policies `FOR SELECT ... USING (true)` e `WITH CHECK (auth.uid() IS NOT NULL)` continuam vigentes para products

### F226. F226 — Sem Auth Hook de tenant_id no JWT; useCurrentTenant() sem consumidor

- **Fonte:** `docs/qa/03-ACHADOS.md:2362` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - Nenhum Auth Hook emitindo tenant_id no JWT
  - useCurrentTenant/useUserTenants continuam sem uso em nenhuma tela
- **Evidência no HEAD:**
  - grep -rn 'custom_access_token\|access_token_hook\|app_metadata' supabase/migrations/*.sql supabase/functions -> nenhuma ocorrência relevante (só set_config não relacionado a hook de auth)
  - grep -n hook supabase/config.toml -> nenhuma seção de auth hook
  - grep -rn 'useCurrentTenant\|useUserTenants' src (excluindo o próprio arquivo) -> vazio, sem consumidores

### F365. F365 — Laço da Fase 2 ignora em silêncio tabelas ausentes; migration é append-only

- **Fonte:** `docs/qa/03-ACHADOS.md:3821` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - RAISE NOTICE não foi trocado por falha explícita quando um nome da lista não existe
  - as 5 tabelas (integration_logs, reorder_suggestions, shipments, stock_alerts, suppliers) continuam sem tenant_id/tenant_isolation
  - AGENTS.md não foi atualizado para exigir tenant_id + policy tenant_isolation em todo CREATE TABLE
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:60-65 ainda filtra por pg_class (relname = ANY(v_tabelas)) e só soma contadores reportados via RAISE NOTICE (linha ~90), sem falhar quando um nome da lista não existe
  - supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:7-9 (medição em produção de 27/11) confirma que 'gamificacao_loja, integration_logs, reorder_suggestions, shipments, stock_alerts, suppliers' têm só a policy permissiva `true` e 'ficam intactas' — ou seja, continuam sem a policy tenant_isolation/tenant_id que a Fase 2 deveria ter aplicado
  - nenhuma migration adiciona tenant_id a public.suppliers (grep por 'suppliers' + 'tenant_id' em supabase/migrations só retorna os dois arquivos de Fase2/endurecer, nenhum ALTER TABLE efetivo para suppliers)

### F366. F366 — GRANT EXECUTE a anon em effective_tenant_id()/default_tenant_id() reverte REVOKE deliberado

- **Fonte:** `docs/qa/03-ACHADOS.md:3830` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - EXECUTE de anon em default_tenant_id()/effective_tenant_id() não foi revogado, apesar de evidência em produção de que anon não tem DML nas tabelas de negócio
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:45-48 ainda concede GRANT EXECUTE ... TO authenticated, anon, service_role em default_tenant_id()/effective_tenant_id()
  - supabase/migrations/20261130095000_SEC_anon_autoprotecao_funcoes.sql:34-36 mantém 'effective_tenant_id' e 'default_tenant_id' na allowlist `publico[]` que é deliberadamente poupada do fechamento de EXECUTE para anon — ou seja, anon continua podendo chamar as duas funções
  - supabase/migrations/20261127230000_SEC_policies_so_authenticated.sql:17-19 (prova SEC 8) mede 0 linha gravável por anon em tarefas/produtos/clientes/user_roles, confirmando que a premissa original ('anon tem DML nessas tabelas') não se sustenta — mas a correção sugerida (revogar EXECUTE de anon) não foi aplicada

### F367. F367 — UNIQUE global em sku/código impede dois tenants usarem o mesmo código

- **Fonte:** `docs/qa/03-ACHADOS.md:3840` · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **O que falta:**
  - nenhuma migration trocou UNIQUE(codigo)/UNIQUE(sku) por UNIQUE NULLS NOT DISTINCT (tenant_id, codigo/sku) nas 6 tabelas citadas
- **Evidência no HEAD:**
  - supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:40 `codigo TEXT NOT NULL UNIQUE` (posicoes_estoque) e :58 `sku TEXT NOT NULL UNIQUE` (produtos) — constraints inalteradas
  - supabase/migrations/20260520120000_create_cadastros_tables.sql:4,29,58,92 `codigo text UNIQUE NOT NULL` (categorias/armazens/clientes/serial_numbers) — inalteradas
  - grep por 'DROP CONSTRAINT.*sku' ou 'NULLS NOT DISTINCT' em supabase/migrations: só aparece em 20261122141000 (user_roles, não relacionado a estas 6 tabelas) e 20261128100000 (estoque_posicao, chave de lote, não é a constraint de código/sku)

### F368. F368 — regras-dominio.md diz Fase 2 pendente (já mergeada); types.ts estava defasado

- **Fonte:** `docs/qa/03-ACHADOS.md:3849` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - docs/agentes/regras-dominio.md:63-73 ainda não foi reescrito para refletir Fase 2/3/3b aplicadas
  - os workarounds as never/as any em useMultiWarehouseDashboard.ts e locationService.ts não foram removidos, apesar de types.ts já ter os tipos necessários
- **Evidência no HEAD:**
  - docs/agentes/regras-dominio.md:65-67 ainda afirma 'A Fase 2 ... está pendente — ou seja, hoje não presuma isolamento por tenant' — doc não foi corrigido
  - src/integrations/supabase/types.ts foi regenerado depois do achado: git log mostra último commit 82528aa (26/11/2026), e agora `produtos.Row` (linha 3563) e `user_roles.Row` (linha 5332) TÊM tenant_id, e Functions lista default_tenant_id (5513) e effective_tenant_id (5518) — a defasagem de tipos citada no achado foi corrigida
  - src/features/multiWarehouse/hooks/useMultiWarehouseDashboard.ts:28-29 ainda usa `rpc("get_multi_warehouse_dashboard" as never)` com comentário 'types.ts gerado está desatualizado', mas a RPC já aparece em types.ts:5532 — comentário/workaround ficou obsoleto e não foi removido
