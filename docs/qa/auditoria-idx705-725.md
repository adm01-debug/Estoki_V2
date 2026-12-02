# Veredito "lente cética da mudança" — idx 705, 707, 709, 710, 712, 716, 717, 718, 719, 725

Checkout: HEAD `37217c6` (main, 28/11/2026). Baseline de comparação: commit `1412962`. Verificação
estática nesta sessão — sem build, sem acesso a produção, sem alterar nenhum arquivo do repo além deste.
Cada status proposto foi reaberto no HEAD e comparado com `git show 1412962:<arquivo>` / `git diff
1412962 HEAD -- <arquivo>` quando aplicável; nenhum caiu.

## idx 705 — Página órfã `src/pages/cycle-count/CycleCountPage.tsx`

**Veredito: mantido — implementado.**

- O arquivo não existe mais no HEAD; `git diff 1412962 HEAD -- src/pages/cycle-count/CycleCountPage.tsx`
  mostra `deleted file mode 100644` (15 linhas, componente placeholder).
- `git log --diff-filter=D -- src/pages/cycle-count/CycleCountPage.tsx` aponta o commit `50bad1a`
  ("FRONT-01 executado - 34 paginas orfas removidas").
- A rota real de inventário cíclico carrega outro arquivo: `src/routes/wmsRoutes.tsx:23`
  (`const InventarioCiclico = lazy(() => import("@/pages/InventarioCiclico"))`) e `:181`
  (`<InventarioCiclico />`), confirmado no HEAD.
- Sem lacunas.

## idx 707 — Tabela sem consumidor: `inventario_config`

**Veredito: mantido — implementado.**

- `src/hooks/useInventarioConfig.ts:65-74` lê `.from('inventario_config').select(...)`; `:84-100` grava
  com `.update()`/`.insert()` — leitura e gravação reais, não mock.
- `src/components/inventario/InventarioConfigTab.tsx:9-12,84` importa e usa `useInventarioConfig`.
- `src/pages/InventarioCiclico.tsx:15,200` importa e renderiza `InventarioConfigTab`; rota real em
  `src/routes/wmsRoutes.tsx:181` (mesma página do idx 705).
- `src/hooks/useInventarioCiclico/index.ts:7` importa `INVENTARIO_CONFIG_PADRAO` e
  `divergenciaExcedeTolerancia` de `useInventarioConfig`, e os usa (`:16` valor padrão, `:19-29` busca
  `threshold_divergencia` real da tabela via `.from('inventario_config')`) — o cálculo de divergência do
  inventário cíclico passou a consumir o valor configurado, não um hardcode.
- `git log --oneline -- src/hooks/useInventarioConfig.ts` → commit `1a01222` ("aba de configuracoes do
  inventario grava de verdade e aplica a tolerancia de divergencia", #354).
- `src/components/inventario/__tests__/InventarioConfigTab.test.tsx` existe.
- Lacuna (não reabre o status, é ponto separado): a migration que cria a tabela
  (`supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql`) tem
  `ENABLE ROW LEVEL SECURITY` (:221) e `CREATE POLICY` (:290,294) para `inventario_config`, mas **sem**
  `GRANT` explícito antes disso — diverge da regra do `AGENTS.md` ("todo `CREATE TABLE` leva, na mesma
  migration, `GRANT` → `ENABLE RLS` → `CREATE POLICY`"). É um gap pré-existente da tabela, não do
  consumidor — não derruba "implementado" do achado original (que era sobre não ter consumidor).

## idx 709 — Anon não toca tabela multi-tenant (`tenants`/`tenant_members`)

**Veredito: mantido — parcial.**

- `supabase/migrations/20260723151620_f5a04e04-21b9-449f-858b-d364e3162e33.sql:13-14,31-32` só concede
  `GRANT` para `authenticated`/`service_role` em `tenants` e `tenant_members`; confirmado com
  `grep GRANT` no arquivo — nenhuma linha com `anon`.
- Nenhum `REVOKE` explícito de `anon` nessas duas tabelas foi adicionado (a garantia continua sendo
  "nunca houve GRANT", não um REVOKE ativo).
- `supabase/migrations/20261127230000_SEC_policies_so_authenticated.sql` (cabeçalho :1-24) documenta
  medição real em produção (`scripts/diag/probe-db.sh`, 26/11/2026): das 82 policies permissivas de
  `anon`/`public`, 3 eram efetivamente executáveis pela chave pública e foram corrigidas.
- `scripts/diag/probe-db.sh` existe e mede exposição a `anon` de fato: a linha 147 (rotulada "SEC 8" no
  próprio script, não "SEC 6" como citado no achado) roda `set local role anon` e conta linhas visíveis
  em `tarefas`/`produtos`/`clientes`/`user_roles`; a linha 144 ("SEC 6") mede `default_tenant_id()` e
  contagem de `tenants`/`tarefas` sem trocar de role — é um apoio à medição, não a medição direta de
  `anon`. Correção de evidência: quem testa o papel `anon` é a "SEC 8", não a "SEC 6"; a ferramenta em si
  e a conclusão (medição real de exposição a `anon` existe no repo) se sustentam.
- `supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql` torna `tenant_id` `NOT NULL`
  (comentário :1-20 e bloco `(1)` a partir de ~linha 40) e remove o escape `tenant_id is null` do
  predicado de `tenant_isolation`, confirmado no corpo do `DO $bloco$`.
- Lacunas: sem `REVOKE` declarativo de `anon` em `tenants`/`tenant_members`; grants efetivos em produção
  para essas duas tabelas continuam NÃO VERIFICADO sem rodar os scripts contra o banco real (fora do
  escopo desta tarefa).

## idx 710 — Base multi-tenant

**Veredito: mantido — parcial.**

- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql`: `v_tabelas` (linha 54) lista
  **72** tabelas (recontado nesta sessão; achado original citava 69 — número impreciso mas mesma ordem
  de grandeza, não muda a conclusão), cada uma recebe coluna `tenant_id` + índice + `CREATE POLICY
tenant_isolation ... AS RESTRICTIVE` no loop `FOR t IN ... LOOP` (a partir de ~linha 60).
- `supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql`: `user_roles` ganha `tenant_id`
  e `has_role()` passa a filtrar por tenant.
- `supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql`: `tenant_id` vira `NOT NULL`
  em todas as colunas e o predicado perde o escape `is null`.
- Commits reais, nas datas certas: `ffa3b97` (22/11/2026 10:54, #173), `642a226` (22/11/2026 11:21,
  #174), `f97a67e` (26/11/2026 01:17, #323) — todos entre `1412962` e o HEAD (28/11/2026).
- `src/hooks/useCurrentTenant.ts` sem diff desde `1412962` (`git diff 1412962 HEAD` vazio); `grep -rl
"useCurrentTenant\|useUserTenants" src/` fora do próprio arquivo: zero resultados — sem tela de
  administração de tenants, confirmado.
- `docs/agentes/regras-dominio.md:66-67` ainda afirma "**Fase 2 (coluna `tenant_id` nas ~15 tabelas raiz
  - RLS por tenant) está pendente**" — diverge da realidade do código (Fase 2/3 já implementadas nas
    migrations acima); doc não foi corrigido no mesmo PR da mudança, violando a regra do próprio
    `AGENTS.md` ("divergiu da realidade → corrija no mesmo PR do fix").
- Lacunas: sem tela/hook consumidor para administrar tenants/membros; doc de regras de domínio
  desatualizado.

## idx 712 — Multi-tenant Fase 2 (tenant_id nas ~15 tabelas raiz + RLS por tenant) pendente

**Veredito: mantido — implementado.**

- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54` lista 72 tabelas (recontagem
  nesta sessão; bem mais que as ~15 "raiz" do achado original) e o loop seguinte executa `ALTER TABLE
... ADD COLUMN tenant_id` + `CREATE POLICY tenant_isolation ... AS RESTRICTIVE` para cada uma.
- `supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql`: RBAC (`user_roles`, `has_role()`)
  também passa a respeitar tenant.
- `supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql` endurece: `tenant_id NOT NULL`
  em todas as colunas, remove o escape `is null` do predicado — com medições de produção citadas no
  cabeçalho (27/11/2026).
- Commits confirmados antes do HEAD: `ffa3b97` (#173, 22/11/2026), `642a226` (#174, 22/11/2026),
  `f97a67e` (#323, 26/11/2026).
- Lacunas (não derrubam "implementado" da _migration_ em si, mas pendentes de verificação separada):
  aplicação efetiva em produção é NÃO VERIFICÁVEL ESTATICAMENTE (apply manual, sem ledger no repo, banco
  de produção fora do escopo desta tarefa); `docs/agentes/regras-dominio.md:66-67` não foi atualizado e
  ainda afirma "Fase 2 ... pendente", direcionando mal quem ler o doc (mesma lacuna do idx 710).

## idx 716 — Alertas de banco: `wal_size` >500MB, `rollback_ratio` >5% piso 100, deadlocks

**Veredito: mantido — parcial.**

- `supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:9-16` cria
  `cron.schedule('db-health-check', '@hourly', ... select public.check_db_alert_thresholds(500, 0.05))`
  — agendamento real no repo, resolvendo a lacuna "sem `cron.schedule` nem workflow".
- `supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql`: função e thresholds
  (`wal_size`>500MB, `rollback_ratio`>5%, `deadlocks`) continuam como estavam; linha 45 ainda declara
  `FUNCTION_PLACEHOLDER boolean;` não utilizado.
- `docs/OBSERVABILIDADE.md:181` ainda afirma "`pg_cron`/`pg_net` não estão habilitados neste projeto",
  mas há 9 migrations com `cron.schedule` no repo (`grep -rl cron.schedule supabase/migrations/*.sql`) —
  doc contraditório com o código atual.
- Lacunas: execução real do job em produção é NÃO VERIFICÁVEL ESTATICAMENTE (depende de `pg_cron` ativo
  e a migration aplicada); resíduo `FUNCTION_PLACEHOLDER` não removido; `docs/OBSERVABILIDADE.md:181`
  desatualizado.

## idx 717 — `inventario/estado/banco.json` e `LIMIARES` (inventário de estado)

**Veredito: mantido — parcial.**

- `inventario/estado/banco.json` existe no HEAD com `alertas` populado (tipos observados no arquivo:
  `funcao_definer_sem_guarda`, `cron_sem_execucao`, `objeto_citado_sem_banco`, entre outros) — resolve a
  lacuna principal ("banco.json não existe").
- `inventario/estado/README.md:16-20` documenta `tabela_sem_rls`, `cron_falhando`, `cron_parado`,
  `cron_sem_execucao`, `historico_cron_sem_limpeza`, `edge_sem_deploy`, `edge_publicada_sem_codigo`; não
  menciona `rls_sem_policy` (gerado em `scripts/inventario/gerar-banco.mjs:231`),
  `policy_anon_permissiva` (:274), `funcao_definer_sem_guarda` (:252) nem `objeto_citado_sem_banco`
  (:298) — que o script de fato emite e aparecem no `banco.json` gerado. Confirmado por grep nos dois
  arquivos.
- `scripts/inventario/gerar-banco.mjs:40-42` define `LIMIARES = { taxaFalhaCronPct: 5,
historicoCronMaisDe7Dias: 50000 }`; o alerta `cron_parado` (linha ~284,
  `dado.cron.horas_paradas_7d`) não usa uma constante nomeada em `LIMIARES`, embora o README diga
  "Limiares em `LIMIARES`".
- `.github/workflows/inventario-estado.yml:45` aceita
  `secrets.SUPABASE_MANAGEMENT_TOKEN || secrets.SUPABASE_ACCESS_TOKEN`; sem o secret configurado, a
  linha 49 emite `::warning::` e o inventário de banco é pulado (rotas/edges seguem).
- Lacunas: `README.md:16-20` não documenta todos os tipos de alerta que o script de fato emite; limiar
  de `cron_parado` continua sem constante nomeada em `LIMIARES`; se o secret do workflow está de fato
  configurado no GitHub e roda semanalmente — NÃO VERIFICADO (config de secret não é visível no repo).

## idx 718 — `analytics_events` com `session_id` escopado por `user_id` via RLS

**Veredito: mantido — parcial.**

- `supabase/functions/analytics/index.ts:12-13` chama `exigirSessao(req)` antes de gravar (antes a edge
  era puramente `service_role` sem checar sessão). `supabase/functions/_shared/auth.ts:45-51`
  (`exigirSessao`) só exige **alguma** sessão válida ou chamada interna — não confere se o `user_id` do
  corpo (edge, linha 29) é o mesmo da sessão autenticada.
- `src/services/analyticsService.ts:7-11` (`trackEvent`) ainda insere `{action, metadata, entity_type}`
  em `'analytics_events'` com `as "audit_log"` + `as any`; a tabela real
  (`supabase/migrations/20260521103249_...sql:15-23`) tem colunas `user_id`/`session_id`/`event`/
  `properties`/`user_agent`/`timestamp` — grava nas colunas erradas.
- `src/services/analyticsService.ts:18-24` (`getMetrics`) filtra por `event_name`/`created_at`, colunas
  que não existem na tabela real (é `event`/`timestamp`).
- `grep GRANT.*analytics_events supabase/migrations/*.sql`: vazio — sem `GRANT` explícito.
- `grep functions.invoke src/ | grep analytics`: vazio — a edge `analytics` continua sem chamador no
  front; o único consumidor real (`analyticsService`) grava direto na tabela, nunca pela edge, então
  `session_id`/`user_id` corretos da edge nunca são exercitados pelo front.
- Lacunas: `analyticsService.ts` continua com nomes de coluna incompatíveis com a tabela real — insert
  e select devem falhar em runtime; sem `GRANT` explícito para `analytics_events`; edge `analytics`
  ainda sem chamador real no front; `exigirSessao` não valida identidade do `user_id` do payload.

## idx 719 — Alertas de banco: anti-flapping 6h por código e cálculo por delta entre snapshots

**Veredito: mantido — parcial.**

- `supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:9-16` — mesmo
  `cron.schedule('db-health-check', '@hourly', ...)` do idx 716, resolvendo a lacuna "nenhum
  agendamento".
- `supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql` — anti-flapping de 6h
  por código permanece intacto: cada verificação (`wal_size` linhas 6-7, `rollback_ratio` 22-23,
  `deadlocks` 39-40) usa `dados_contexto ->> 'codigo' = '<codigo>' AND created_at > now() - interval '6
hours'` antes de gravar novo alerta.
- Linha 45: `FUNCTION_PLACEHOLDER boolean;` ainda presente, não removido (mesmo resíduo do idx 716).
- Lacunas: execução real em produção não verificável estaticamente; resíduo `FUNCTION_PLACEHOLDER`
  continua no código.

## idx 725 — Dashboard `/admin/auditoria-critica`

**Veredito: mantido — parcial.**

- `src/pages/admin/AuditoriaCriticaPage.tsx:161-168` (aba "ações críticas"): `query.isError` agora
  renderiza `<ErrorState message="Não foi possível carregar as ações críticas." onRetry={...} />` —
  antes só havia `throw` na `queryFn` sem tratamento de `isError` na UI.
- `AuditoriaCriticaPage.tsx:278-285` (aba "movimentações de estoque"): mesmo padrão de
  `isError`/`ErrorState` aplicado.
- `AuditoriaCriticaPage.tsx:~424-434` (terceira aba, eventos de XP): só tem `query.isLoading` e lista
  vazia (`"Nenhum evento de XP registrado."`) — **sem** ramo `isError`; falha de rede/RLS nessa aba
  ainda cai silenciosamente em "nenhum registro", indistinguível de "não há dado".
- `grep -rn auditoria-critica src/config/`: vazio (nem `sidebarNavData.ts` nem `menu.ts` citam a rota) —
  a página continua acessível só por URL direta (`src/routes/adminRoutes.tsx:123`), sem entrada no menu
  administrativo.
- Lacunas: aba de XP (3ª aba) ainda sem estado de erro visível; página continua sem entrada no menu
  administrativo.

---

### Resumo

| idx | Título (resumo)                           | Proposto     | Mantido | Status final |
| --- | ----------------------------------------- | ------------ | ------- | ------------ |
| 705 | Página órfã CycleCountPage.tsx            | implementado | sim     | implementado |
| 707 | Tabela sem consumidor: inventario_config  | implementado | sim     | implementado |
| 709 | Anon não toca tenants/tenant_members      | parcial      | sim     | parcial      |
| 710 | Base multi-tenant                         | parcial      | sim     | parcial      |
| 712 | Multi-tenant Fase 2 pendente              | implementado | sim     | implementado |
| 716 | Alertas de banco (wal/rollback/deadlocks) | parcial      | sim     | parcial      |
| 717 | banco.json e LIMIARES                     | parcial      | sim     | parcial      |
| 718 | analytics_events RLS por session_id       | parcial      | sim     | parcial      |
| 719 | Anti-flapping 6h e cron de alertas        | parcial      | sim     | parcial      |
| 725 | Dashboard /admin/auditoria-critica        | parcial      | sim     | parcial      |
