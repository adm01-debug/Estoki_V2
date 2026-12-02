# Banco de dados, RLS e migrations

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 54            | 48       | 8                 | 15               |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Dado semeado × operacional nunca separado

- **Fonte:** `docs/agentes/regras-dominio.md:71` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma marcação de origem do dado nem schema separado para seed vs. operacional
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:280 '\| Dado semeado × dado operacional (20 scripts seed-*.cjs) \| ⛔ não separado \|'
  - scripts/seed-_.cjs + probe-_.cjs: 23 arquivos hoje (AGENTS.md:97), sem coluna/flag is_seed
  - grep is_seed em supabase/migrations/*.sql e src/: sem resultado

### M2. Data classification schema formal (public/internal/confidential/restricted) tagueado em migrations

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:107,151` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhum COMMENT ON TABLE/COLUMN, enum ou tabela de classificação nas migrations
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:42 'Confidentiality (C1) — 60% — data classification formal ausente' e :52 ainda lista isso como item do Q2 (planejado, não feito)
  - grep -rniE 'classification\|confidential' supabase/migrations/*.sql: sem resultado

### M3. Extensões pg_stat_statements/pg_trgm em public

- **Fonte:** `.qa-report/execucao-final-v3.md:26` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - A justificativa 'exigem schema public' continua contrariada pelo próprio repo
- **Evidência no HEAD:**
  - supabase/migrations/20260404154748_90b0de67-...sql:5-6 ainda DROP EXTENSION pg_trgm; CREATE EXTENSION pg_trgm SCHEMA extensions (não public)
  - supabase/migrations/20260713122433_ebc44c79-...sql:59 ainda referencia extensions.pg_stat_statements (mesmo texto, mesma linha, schema extensions)

### M4. Particionamento de alertas_historico, audit_log e notificacoes

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:37` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma das três tabelas tem PARTITION BY/PARTITION OF
  - Doc continua afirmando item concluído incorretamente
- **Evidência no HEAD:**
  - grep -il 'partition by\|partition of' em supabase/migrations/*.sql = 0 resultados: nenhuma tabela particionada no HEAD
  - docs/PLANO_MELHORIAS_2026.md:37 continua marcando item 23 (que inclui particionamento) como [x] concluído, incorreto
  - supabase/migrations/20261126194000_OBS_refresh_mv_dashboard_cron.sql:1-7 (nova migration, idx 315) reafirma em comentário que particionamento ainda não existe, só foi adicionado o agendamento do refresh das MVs

### M5. Policy USING has_role(uid,'admin') OR owner=uid em estoque

- **Fonte:** `docs/ARCHITECTURE.md:83` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - O diagrama em ARCHITECTURE.md continua ilustrativo/desatualizado, sem correspondência com o schema real (posicoes_estoque/estoque_posicao/ajustes_estoque)
- **Evidência no HEAD:**
  - docs/ARCHITECTURE.md:81-82 — diagrama ainda mostra from('estoque').select() e 'USING (has_role(uid,'admin') OR owner=uid)', idêntico ao citado na auditoria (arquivo sem alteração desde 1412962)
  - grep -rn "CREATE TABLE._estoque(" supabase/migrations/_.sql: nenhum resultado — não existe tabela public.estoque
  - grep -rn "from(.estoque.)" src/ supabase/functions/: nenhum resultado — nenhum chamador real usa essa tabela

### M6. Soft-delete via deleted_at

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:63` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma coluna deleted_at existe em qualquer tabela do schema
  - useSoftDelete/useCRUD continuam código morto, sem consumidor real na UI
- **Evidência no HEAD:**
  - grep -rni deleted_at supabase/migrations/ = 0 ocorrências; grep -c deleted_at src/integrations/supabase/types.ts = 0
  - src/hooks/useSoftDelete.ts e src/hooks/useCRUD.ts continuam existindo, mas useStock.ts/useOrders.ts (os únicos consumidores) não são importados por nenhum .tsx/.ts fora de si mesmos (grep de 'useStock'/'useOrders' fora dos próprios arquivos retornou vazio)
  - docs/SOC2_GAP_ANALYSIS.md:63 continua afirmando 'Soft-delete via deleted_at' como item com status 🟡 (parcial) no próprio doc

### M7. Tabelas referenciadas por src/ inexistentes: produtos_estoque, triagem

- **Fonte:** `docs/agentes/regras-dominio.md:79-80` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - EstoqueToolbar.tsx:34 continua chamando tabela inexistente produtos_estoque, componente ainda sem importador
  - Nenhuma migration cria produtos_estoque ou triagem
- **Evidência no HEAD:**
  - src/features/inventory/components/EstoqueToolbar.tsx:34 — ainda faz `supabase.from("produtos_estoque" as any).insert(produtos)`
  - Nenhum importador de EstoqueToolbar em src/ (grep só retorna o próprio arquivo) — componente continua morto/sem rota
  - Nenhum `CREATE TABLE public.produtos_estoque` ou `CREATE TABLE public.triagem` em supabase/migrations/*.sql (grep vazio)

### M8. src/types/database.types.ts

- **Fonte:** `docs/ARCHITECTURE.md:187` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Arquivo citado no doc de arquitetura continua não existindo
- **Evidência no HEAD:**
  - ls src/types/database.types.ts: No such file or directory
  - docs/ARCHITECTURE.md:187 continua citando 'types/ \| Contratos de interface e tipos do banco. \| database.types.ts'
  - grep -rn database.types src/ não retorna nada; tipos do banco continuam em src/integrations/supabase/types.ts

### M9. 43 tabelas usadas por edge functions sem migration

- **Fonte:** `docs/agentes/regras-dominio.md:76-78; docs/agentes/edge-functions.md:107-109` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - 34 tabelas usadas por edge functions continuam sem CREATE TABLE em migration
  - Docs (ESTADO_ATUAL.md, edge-functions.md) citam o número antigo de 43
- **Evidência no HEAD:**
  - grep -rhoE "\.from\(['\"][a-zA-Z_]+['\"]\)" supabase/functions --include=index.ts vs 'CREATE TABLE' em supabase/migrations/*.sql: 34 tabelas usadas em .from() hoje sem CREATE TABLE correspondente (antes eram 43/42)
  - suppliers agora criada em supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql (commit 79577c0, PR #138); shipments agora em supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql (commit 5cdd8ec, PR #167)
  - stock_balances e lots não aparecem mais em nenhum .from() de supabase/functions — funções que os usavam parecem ter sido migradas para as tabelas PT-BR já existentes (posicoes_estoque/lotes)

### M10. 5 RPCs chamadas por edge functions inexistentes

- **Fonte:** `docs/agentes/edge-functions.md:104-107` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - decrease_location_stock continua inexistente, picking-confirm falha em runtime ao chamá-la
  - recalculate_weekly_stats continua inexistente, cron-weekly falha em runtime ao chamá-la
- **Evidência no HEAD:**
  - get_min_stock_threshold e get_reorder_point agora definidas em supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql (commit 79577c0, PR #138), chamada em supabase/functions/check-reorder/index.ts:17
  - get_inventory_summary: grep em supabase/functions/reports/index.ts e supabase/functions/stock-alert/index.ts não mostra mais nenhuma chamada .rpc() — a chamada quebrada foi removida
  - decrease_location_stock: ainda sem CREATE FUNCTION em supabase/migrations/*.sql; ainda chamada em supabase/functions/picking-confirm/index.ts:43

### M11. Auditoria RLS 76/76 tabelas públicas

- **Fonte:** `CHANGELOG.md:16` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Número do CHANGELOG (76) continua sem atualização, agora ainda mais desatualizado frente às ~99 tabelas criadas nas migrations
  - RLS real em produção (pg_policies) continua não verificado nesta auditoria
- **Evidência no HEAD:**
  - CHANGELOG.md:16 ainda afirma '76/76 tabelas públicas ativas com RLS habilitado'
  - Contagem estática manual no HEAD atual: grep -oE 'CREATE TABLE...' em supabase/migrations/*.sql dá 99 nomes distintos (vs 85 na auditoria anterior e vs 76 do CHANGELOG) — número do CHANGELOG continua defasado, e ainda mais distante da realidade estática
  - scripts/rls-audit.mjs não foi executado nesta sessão (gravaria/é vedado pela tarefa); é estático por natureza (regex sobre migrations), não confirma RLS em produção

### M12. Baseline do linter de banco reduzido de 17 para 10 WARNs

- **Fonte:** `docs/SECURITY.md:78-81` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Contagem real 17→10 só verificável via get_advisors em produção (fora do escopo desta auditoria estática)
- **Evidência no HEAD:**
  - docs/SECURITY.md:78-107 ainda documenta 17→10 WARNs e lista os mesmos 2 falsos-positivos aceitos (pg_net, 9 SECURITY DEFINER)
  - supabase/migrations/20260723162825_46412ce8-...sql:69-71 REVOKE ALL ON mv_* FROM anon, authenticated; ainda presentes
  - supabase/migrations/20260726161300_32dcb402-...sql:138 e 20260726161907_d9e2dad7-...sql:4-26 REVOKE ALL ... FROM PUBLIC/anon ainda presentes

### M13. Contagem 76/76 tabelas com RLS + policy

- **Fonte:** `.qa-report/summary.md:17 \| .qa-report/rls-audit.md:3 \| docs/SOC2_GAP_ANALYSIS.md:51 \| .qa-report/simulacao-preventiva` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Relatório commitado (.qa-report/rls-audit.md) continua em 76 e desatualizado
  - docs/SOC2_GAP_ANALYSIS.md:51 ainda cita 76/76 (confirmado: linha 51 lida diz 'RLS 76/76 tabelas')
  - Gate não falha por ausência de policy (comportamento inalterado, confirmado em rls-audit.mjs:75-78)
  - Método é estático, não prova RLS em produção
- **Evidência no HEAD:**
  - .qa-report/rls-audit.md (committed, lido agora) continua dizendo 'Tabelas ativas em public: 76' — git status --short confirma que não há mudança pendente nesse arquivo
  - Reaplicando a MESMA lógica/regex de scripts/rls-audit.mjs:33-49 (lido linha a linha) manualmente contra os 209 arquivos de supabase/migrations/*.sql no HEAD atual (script de replicação em /tmp, só leitura, não executei scripts/rls-audit.mjs para não escrever no repo): 97 tabelas criadas, 5 dropadas, 92 ativas — 0 sem RLS, 0 sem policy
  - docs/agentes/banco.md:92-96 (mesmo texto da auditoria antiga) já apontava 85 como o valor real medido antes — ou seja, a divergência cresceu de 76×85 (9 tabelas) para 76×92 (16 tabelas) desde a auditoria base

### M14. Edge functions referenciam 47 tabelas inexistentes (43 nunca declaradas)

- **Fonte:** `docs/estado/EVIDENCIAS.md:110-125` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - 33 nomes referenciados por edges sem tabela/view declarada (confirmado por amostragem: location_stock, users, sessions, invoices, nfe, pick_lists, cache_entries)
  - suppliers, reorder_suggestions e stock_alerts têm RLS ligado mas SEM nenhuma CREATE POLICY (supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql, 107 linhas) — ao contrário do que a evidência original afirmava ('POLICY completos'); authenticated não lê essas tabelas via RLS, só service_role
- **Evidência no HEAD:**
  - Script estático recalculado no HEAD: 80 nomes distintos em .from(...) em supabase/functions/**/*.ts (era 82); 33 ainda sem CREATE TABLE/VIEW nas migrations (era 43)
  - 5 tabelas da lista antiga agora têm CREATE TABLE real: integration_logs (supabase/migrations/20261121161500_ERP01_integration_backbone.sql), reorder_suggestions e stock_alerts e suppliers (supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql, com GRANT+RLS+POLICY completos nas linhas 19-104), shipments (supabase/migrations/20261121201000_QUAL01_carrier_track_shipments.sql) — confirmad
  - 5 outras (alerts, images, lot_tracking, lots, stock_balances) simplesmente não são mais chamadas por nenhuma edge function (código que as usava foi removido/renomeado, não corrigido)

### M15. Eixo banco vivo: snapshot.py → docs/contexto/supabase/

- **Fonte:** `docs/estado/scripts-autonomos.md:12` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - docs/contexto/supabase nunca apareceu em nenhum commit da branch contexto (git log vazio para esse path) — o eixo banco do script nunca produziu saída observável, e não há como confirmar estaticamente se SUPABASE_DB_URL está configurado no ambiente do workflow
  - divergência do default local em snapshot.py:82 (docs/supabase) continua existindo, mascarada pelo override do workflow
- **Evidência no HEAD:**
  - scripts/supabase_snapshot/snapshot.py:82 ainda tem default SNAPSHOT_DIR = docs/supabase, divergente do destino documentado docs/contexto/supabase — mas .github/workflows/contexto.yml:149 seta SNAPSHOT_DIR: docs/contexto/supabase explicitamente no workflow (só `npm run contexto:banco` local sem a env var grava no lugar errado — package.json:50)
  - git log -1 da branch origin/contexto: commit 78f58b7 'chore(contexto): regenera contexto @ main 1412962b', datado de 20/11/2026 06:35 UTC — ou seja, a branch contexto NÃO foi regenerada desde o commit-base da auditoria anterior (1412962), apesar de 224 commits novos na main e do cron a cada 6h (.github/workflows/contexto.yml:28 cron: '23 */6 * * *')
  - contexto.yml:174-178 confirma que sem SUPABASE_DB_URL o eixo fica 'verde com warning' (sem medir nada)
- **Contestação adversarial mudou o status:** scripts/supabase_snapshot/snapshot.py:82 ('OUT = ... os.environ.get("SNAPSHOT_DIR", "docs/supabase")') e .github/workflows/contexto.yml:149 ('SNAPSHOT_DIR: docs/contexto/supabase') confirmados como descrito. MAS a afirmação central de que a branch 'contexto' está parada desde 78f58b7 (1412962, 20/11) é falsa a esta data: 'git fetch origin contexto' mostra HEAD atual bbf93af, 29/11/2026 12:31 UTC,

### M16. Frontend referencia 5 tabelas inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:243-249` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - produtos_estoque: insert em EstoqueToolbar.tsx:34 sem tabela correspondente em nenhuma migration — falha em runtime se também não existir em produção
- **Evidência no HEAD:**
  - feature_flags: src/lib/featureFlags.ts:59 agora chama supabase.from('feature_flags') sem cast 'as any' (tipagem normal) e a tabela existe em supabase/migrations/20251230000002_create_feature_flags_table.sql:4 — resolvido
  - entity_versions: src/hooks/useEntityVersions.ts:45 e useVersions.ts:23 ainda usam (supabase.from('entity_versions' as any) as any), mas a tabela existe em supabase/migrations/20241231000001_entity_versions.sql e 20251231000002_create_entity_versions_table.sql — tabela presente, só falta regenerar tipos TS
  - produtos_estoque: src/features/inventory/components/EstoqueToolbar.tsx:34 ainda faz insert com (supabase.from('produtos_estoque' as any) as any) e grep -rl 'CREATE TABLE._produtos_estoque' em supabase/migrations/_.sql não retorna nada — tabela continua inexistente

### M17. Função SQL get_user_role

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:162` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua código morto: nenhuma tela, hook, edge function ou policy chama get_user_role
  - EXECUTE restrito a service_role, então nem o front poderia chamar mesmo que quisesse
- **Evidência no HEAD:**
  - grep 'get_user_role' em src/ e supabase/functions/ (fora de types.ts) = 0 ocorrências: continua sem nenhum chamador real
  - supabase/migrations/20261129150000_SEC_anon_preserva_privilegio_authenticated.sql:42-43 e 20261126170000_SEC_ultima_palavra_privilegios.sql:37-38 — EXECUTE continua revogado de authenticated/anon/PUBLIC e concedido só a service_role (função só pode ser chamada do backend, que não a chama)
  - houve bastante churn de GRANT/REVOKE nas migrations de segurança recentes (20260619150921, 20260619151600, 20261125120000, 20261126170000, 20261129150000), mas o resultado final no HEAD é o mesmo: função sem chamador

### M18. Função SQL has_role

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:163` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança media
- **O que falta:**
  - O risco de 'permission denied for function has_role' para authenticated, apontado na verificação anterior, não foi corrigido por nenhuma migration até o HEAD; estado real dos GRANTs em produção continua NÃO VERIFICADO (sem ledger, sem acesso ao banco)
- **Evidência no HEAD:**
  - supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql:48 — has_role foi redefinida de novo (Fase 3 RBAC por tenant), assinatura mantida
  - grep -c 'has_role(auth.uid()' em supabase/migrations = 313 usos (era 296)
  - supabase/migrations/20260619201509_d5557536...sql:1,6 — REVOKE EXECUTE de authenticated/anon/PUBLIC em has_role, GRANT só a service_role; nenhuma migration posterior (inclusive a nova 20261122141000) devolve GRANT EXECUTE a authenticated

### M19. GRANT explícito em tabelas públicas

- **Fonte:** `docs/ARCHITECTURE.md:236` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Migrations antigas (ex.: 20251216141003_be18c84e) continuam sem GRANT explícito
- **Evidência no HEAD:**
  - Contagem atual: 38 arquivos de migration com linha iniciando 'GRANT ' contra 56 arquivos com CREATE TABLE (era 5 contra 52) — salto de ~10% para ~68% de cobertura
  - Tabelas novas seguem o padrão completo exigido pelo AGENTS.md: supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:19-104 CREATE TABLE suppliers/reorder_suggestions/stock_alerts → ENABLE ROW LEVEL SECURITY (92-94) → GRANT SELECT/ALL (96-101)
  - supabase/migrations/20251216141003_be18c84e-...sql (cria has_role/user_roles) ainda não tem nenhuma linha GRANT — exemplo antigo da lacuna continua sem correção

### M20. Gate Auditoria RLS verde

- **Fonte:** `.qa-report/summary.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Verde no CI continua não provando RLS/policies efetivos em produção (precisaria de pg_policies)
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:79 run: node scripts/rls-audit.mjs; :199 fail 'rls-audit' se outcome != success — gate ainda presente e igual
  - scripts/rls-audit.mjs:1-9 ainda documenta que só varre supabase/migrations/*.sql e checa ENABLE ROW LEVEL SECURITY + CREATE POLICY — continua estático, não consulta produção

### M21. Materialized Views para dashboards (baseline 0 MV / 0 partições)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:37 e :73` · **Declarado:** concluido (item 23) / baseline ausente_declarado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - particionamento (audit_log, alertas_historico, notificacoes) continua não implementado
  - doc de plano desatualizado quanto a MVs/RLS
- **Evidência no HEAD:**
  - supabase/migrations/20261126194000_OBS_refresh_mv_dashboard_cron.sql:23-37 — cria job pg_cron 'dashboard-mv-refresh' (07:20 UTC) que roda REFRESH MATERIALIZED VIEW CONCURRENTLY nas 3 MVs diretamente, contornando o guard has_role(admin) de refresh_dashboard_materialized_views()
  - src/pages/admin/ObservabilidadePage.tsx:97 e :114 — agora chama supabase.rpc('get_dashboard_metrics', ...) e 'refresh_dashboard_materialized_views': existe chamador real na UI (rota /admin/observabilidade)
  - src/pages/admin/**tests**/ObservabilidadePage.test.tsx:73 confirma a chamada da RPC

### M22. Migration 20251230000001_create_audit_log_table.sql

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:157` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - A migration original (20251230000001) continua sem GRANT e com a policy quebrada referenciando 'roles': num apply limpo do histórico completo, ela ainda quebraria a cadeia de migrations no ponto em que aparece (append-only, nunca corrigida)
  - Não há evidência de que isso tenha mudado nos 224 commits desde a auditoria — as correções relevantes já existiam antes dela
- **Evidência no HEAD:**
  - supabase/migrations/20251230000001_create_audit_log_table.sql:4,25,28-37,40-42 — arquivo inalterado (migration é append-only): ainda sem GRANT explícito, tabela sem qualificador de schema, policy 'Admins can read audit_log' ainda referencia user_roles ur JOIN roles r ON ur.role_id = r.id (tabela 'roles' continua inexistente — grep 'CREATE TABLE._roles' em supabase/migrations/_.sql não retornou nad
  - Nenhuma migration dropa a policy pelo nome exato 'Admins can read audit_log' ou 'System can insert audit_log' (singular/underscore); os DROP POLICY posteriores usam nomes com 'audit logs' no plural, variante diferente — grep confirma
  - supabase/migrations/20260513140135_...sql:1-2 — 'ALTER TABLE IF EXISTS public.audit_logs RENAME TO audit_log': a tabela realmente usada em produção descende de uma migration de jan/2024 (audit_logs, plural) renomeada, não da migration de dez/2025 citada no achado — o que sugere que a migration de dez/2025 falhou ao aplicar (por causa da policy quebrada) e nunca criou nada em produção

### M23. Migrations versionadas

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:38` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - 'PR + review' citado no doc ainda sem garantia técnica (sem branch protection/ruleset)
  - 20251230000001_create_audit_log_table.sql continuaria quebrando um apply limpo na ordem do arquivo (referencia tabela 'roles' e coluna 'role_id' que não existem)
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:38 — linha 'Mudanças significativas identificadas \| ✅ \| Migrations versionadas + PR + review' inalterada (git log 1412962..HEAD neste arquivo: vazio)
  - Ledger agora existe segundo docs/pendencias/_linha-de-base.md:19 e ESTADO_ATUAL.md:23 (ver idx 546) — resolve parte da lacuna 'sem ledger de migrations no banco'
  - supabase/migrations/20251230000001_create_audit_log_table.sql ainda quebraria um apply limpo (ver idx 548): essa lacuna específica continua

### M24. Mutação com RLS WITH CHECK e audit trigger

- **Fonte:** `docs/ARCHITECTURE.md:115-119` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - estoque_posicao, tabela central do exemplo do diagrama, continua sem audit trigger
  - Função audit_trigger_func() permanece código morto
  - Nenhum commit entre a auditoria e o HEAD atual tocou os arquivos relevantes (ARCHITECTURE.md ou as migrations de trigger de auditoria)
- **Evidência no HEAD:**
  - supabase/migrations/20260715174907_1610e522-...sql:67,72,77 — ainda apenas 3 triggers de auditoria: trg_audit_ajustes_estoque, trg_audit_orders, trg_audit_gamificacao_transacoes (grep 'CREATE TRIGGER trg_audit' em todo supabase/migrations retorna só esses 3)
  - estoque_posicao (a tabela central do diagrama, invalidateQueries(['estoque']) em docs/ARCHITECTURE.md:120,124) continua sem trigger de auditoria; tem apenas trg_estoque_posicao_version (lock otimista via increment_version, não auditoria) — supabase/migrations/20260404152649_...sql:23
  - supabase/migrations/20240116_audit_logs.sql:21-37 — função audit_trigger_func() continua sem nenhum CREATE TRIGGER que a use em todo o repo (grep 'EXECUTE FUNCTION audit_trigger_func' retorna vazio): código morto confirmado ainda presente

### M25. Métrica: 21 migrations SQL

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:174` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Documento histórico não foi e não deveria ser editado (é registro de dezembro/2024); a métrica de '21' permanece incorreta/obsoleta como referência de estado atual, agora com gap ainda maior (209 vs 21)
- **Evidência no HEAD:**
  - docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:174 — tabela ainda mostra 'Migrations SQL \| 19 \| 21 \| +11%', texto idêntico ao citado na auditoria
  - ls supabase/migrations \| wc -l = 209 no HEAD atual (era 163 na época da auditoria de 20/11, hoje ainda mais defasado)

### M26. Optimistic locking (version)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:115` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua não existindo nenhum caminho (src/, edge function ou RPC) que faça UPDATE condicionado à versão esperada e trate conflito
  - docs/SOC2_GAP_ANALYSIS.md:115 continua se apoiando num controle que não existe na prática (PI1.2 ✅ não comprovado)
- **Evidência no HEAD:**
  - src/hooks/useOptimisticUpdate.ts:1-10 — inalterado: continua sendo estado local otimista de UI, não locking de banco
  - grep -rn ".eq(['\"]version" em src/ e supabase/functions/: nenhum resultado (nenhum chamador compara a versão esperada antes de UPDATE)
  - grep por 'expected_version'/'optimistic.*lock' em src/, supabase/functions/, supabase/migrations/: só aparece na própria migration 20260404152649_066ea6a3-...sql que criou a coluna/trigger, nenhum consumidor

### M27. Policies RLS baseadas em has_role / auth.uid

- **Fonte:** `docs/ARCHITECTURE.md:34,48,83` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - inventory_counts/inventory_count_items continuam com SELECT USING(true) sem has_role/auth.uid()
  - Estado real em produção (pg_policies) não verificável nesta tarefa
  - Reconstrução de estado final via regex sobre texto de migration, não prova de execução no banco
- **Evidência no HEAD:**
  - NOVA migration desde a base: supabase/migrations/20261127230000_SEC_policies_so_authenticated.sql (commit 5df4842, PR #336) — criada depois de 1412962. Linha 50: 'alter policy %I on public.%I to authenticated' aplicado via loop a toda policy PERMISSIVE de public com role anon/public cujo qual/with_check usa auth.uid() (ou tablename=entity_versions), medido em produção (comentário :3-19 cita script
  - Reconstrução cronológica (CREATE/DROP POLICY em ordem de arquivo, script read-only em /tmp) do estado final de todas as policies FOR ALL/UPDATE/DELETE USING(true) em supabase/migrations/*.sql: 0 restam sem 'TO authenticated'/'TO service_role' e sem has_role()/auth.uid() no predicado — as antigas (ondas_separacao 'manage waves', tarefas, produtividade_operador, regras_ponto_pedido, alertas_historic
  - Exceção que permanece aberta sem has_role/auth.uid: supabase/migrations/20240115000003_inventory_counts.sql:39-40 'FOR SELECT USING (true)' em inventory_counts/inventory_count_items — nenhuma migration posterior altera essas duas policies (grep confirmado); mas são SELECT, não escrita, e parecem tabela legada/duplicada de inventário (há inventario_contagens separada no sistema atual)

### M28. Policy ALL de audit_log restrita a Admin/Supervisor

- **Fonte:** `.lovable/analysis_report.md:29` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma policy FOR ALL em audit_log restrita a 'admin/supervisor' existe; a claim do relatório .lovable continua descolada do código real (é SELECT+INSERT split, sem papel supervisor)
  - Estado efetivo em produção (pg_policies) não foi consultado — fora do escopo permitido nesta tarefa
- **Evidência no HEAD:**
  - .lovable/analysis_report.md:29 — ainda afirma 'Políticas ALL em tabelas como audit_log... foram restritas a papéis específicos (Admin/Supervisor)' (arquivo inalterado: git log 1412962..HEAD vazio)
  - supabase/migrations/20260712222818_625661f5-...sql:25-30 — única policy de SELECT vigente é 'View own or admin audit logs' (dono OU admin via has_role) — não é FOR ALL, e não envolve 'supervisor'
  - 'supervisor' só aparece ligado a 'profiles' nessa mesma migration (linha 47), nunca a 'audit_log' — grep confirma, nenhuma ocorrência de 'supervisor' em qualquer migration que toque audit_log

### M29. Próximo passo: aplicar migrations via supabase db push

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:188-192` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Aplicação de DDL continua inteiramente manual, sem workflow
  - Verificação via ledger depende de produção, não automatizada em CI/script
- **Evidência no HEAD:**
  - package.json:39 — 'db:migrate': 'supabase db push' inalterado
  - Nenhum workflow em .github/workflows/*.yml aplica DDL via 'supabase db push'/'db:migrate'/'db push' (grep vazio) — apply continua manual
  - Ledger supabase_migrations.schema_migrations agora existe segundo docs/pendencias/_linha-de-base.md:19 e ESTADO_ATUAL.md:23 (ver idx 546): a lacuna 'não dá para verificar se as migrations foram aplicadas, sem ledger no repo' fica parcialmente resolvida — agora há, ao menos em tese, como verificar via o próprio banco

### M30. RLS 76/76 tabelas com RLS + policy (baseline, evidência SOC 2 e auditoria)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:14, :29, :71; docs/SOC2_GAP_ANALYSIS.md:51` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Número 76/76 nos docs continua desatualizado (hoje são pelo menos 97+9=106 tabelas)
  - Script ainda ignora CREATE TABLE sem prefixo 'public.'
  - Script ainda não barra tabela sem policy, só sem RLS
  - RLS real em produção continua NÃO VERIFICADO (script é estático)
- **Evidência no HEAD:**
  - scripts/rls-audit.mjs:33-37 e :75-79 — regex e lógica de exit idênticas à auditoria anterior: só captura 'create table [if not exists] public.<nome>' e só falha (exit 1) para tabela sem RLS; falta de policy continua só gerando aviso
  - grep estático por 'create table public.' em supabase/migrations/*.sql hoje encontra 97 nomes únicos de tabela (vs. 85 citados na auditoria anterior e 76 no doc) — número ainda mais desatualizado
  - grep -L 'create table ... public\.' nas migrations com CREATE TABLE ainda mostra 9 arquivos criando tabela sem prefixo 'public.' (ex.: 20251230000001_create_audit_log_table.sql, 20251231000001_create_saved_filters_table.sql) — continuam fora do alcance do script

### M31. RLS como controle antifraude (SOC2 CC3.3)

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:37` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Threat model formal continua ausente (confirmado por busca vazia em docs/)
  - Rate limit/lockout não reconferidos nesta auditoria
  - Estado de RLS em produção continua NÃO VERIFICADO
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:37 (lido agora) continua idêntico: 🟡 'RLS + rate limit + brute-force lockout ✅; sem threat model documentado' — nenhum doc de threat model encontrado (find/grep em docs/ por 'threat'/'ameaça' só acha a própria menção no SOC2_GAP_ANALYSIS.md)
  - A policy FOR ALL USING(true) citada como exemplo na auditoria antiga (supabase/migrations/20251216160741_32595229...sql:82-83, ondas_separacao) foi substituída por 'TO authenticated ... USING(true) WITH CHECK(true)' em supabase/migrations/20260315152726_5575178e...sql:60-63 — já restrita a authenticated (mas ainda sem has_role; essa migration específica já existia na base)
  - Desde a base: commit 5df4842 (PR #336, migration 20261127230000_SEC_policies_so_authenticated.sql) e commit 2d89587 (PR #351, migration 20261130095000_SEC_anon_autoprotecao_funcoes.sql) reduziram ainda mais a superfície anon (ver evidências dos itens 565 e 569) — redução real de risco desde a auditoria de 20/11, mesmo sem threat model formal

### M32. RPC check_db_alert_thresholds(p_wal_limit_mb, p_rollback_ratio)

- **Fonte:** `docs/OBSERVABILIDADE.md:146-150` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Edge function db-alert-monitor continua sem chamador agendado
  - Variável residual FUNCTION_PLACEHOLDER continua sem uso
  - docs/OBSERVABILIDADE.md não reflete que pg_cron/pg_net já estão em uso
  - Execução efetiva em produção não verificável
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:9-16 cria job pg_cron 'db-health-check' @hourly que chama 'select public.check_db_alert_thresholds(500, 0.05)' diretamente via SQL
  - supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql:45 'FUNCTION_PLACEHOLDER boolean;' ainda presente, residual sem uso
  - supabase/functions/db-alert-monitor/index.ts:94 Deno.serve(...) existe, mas grep em todo o repo (.ts/.tsx/.sql/.yml) só encontra o próprio index.ts e o contract_test.ts — nenhum chamador (cron.schedule via pg_net, src/ ou workflow) para a EDGE em si

### M33. RPC check_db_alert_thresholds(p_wal_limit_mb=500, p_rollback_ratio=0.05)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:41` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - FUNCTION_PLACEHOLDER residual ainda no DECLARE
  - falha de permissão em pg_ls_waldir ainda engolida em silêncio
  - execução real do cron em produção: NÃO VERIFICADO (estático)
- **Evidência no HEAD:**
  - supabase/migrations/20261120185000_906555fff2864c878a2c604d14ac6c69.sql:5-17 — cria job pg_cron 'db-health-check' (@hourly) que chama diretamente public.check_db_alert_thresholds(500,0.05) com set_config('request.jwt.claims','{"role":"service_role"}'): agora há agendamento real, sem depender da edge db-alert-monitor nem de scheduler externo
  - supabase/migrations/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql:32-33,47-49 — guard v_is_service (via request.jwt.claims role=service_role) OR has_role(admin) passa normalmente com o cron
  - mesmo arquivo:45 FUNCTION_PLACEHOLDER ainda declarado e não usado (resíduo inofensivo, inalterado)

### M34. Registro: scripts/db-audit/check-catalog-fresh.mjs e check-grants-fresh.mjs (+ tests)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:73-76` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Os comparadores continuam sem rodar em CI de fato (sem os 3 artefatos commitados, fica em modo 'primeira-geração')
  - Testes .test.mjs continuam só com instrução manual, sem runner automático
  - Secret DESTINO_URL continua não verificável estaticamente
- **Evidência no HEAD:**
  - scripts/db-audit/ ainda contém check-catalog-fresh.mjs, check-catalog-fresh.test.mjs, check-grants-fresh.mjs, check-grants-fresh.test.mjs (ls confirma)
  - supabase/schema-catalog.json e scripts/db-audit/grants-baseline.json continuam inexistentes no repo (ls falha com 'No such file or directory') — .github/workflows/db-manifesto.yml:112 confirma a lógica de 'primeira geração' ainda ativa ('$commitado ainda nao existe no repo: primeira geracao')
  - .github/workflows/db-manifesto.yml:126,128 ainda chama os dois comparadores com os mesmos caminhos citados na auditoria; gatilhos inalterados: push (paths migrations/db-audit/workflow), cron '13 6 * * 1' (linha 20), workflow_dispatch

### M35. Registro: scripts/db-audit/check-manifest-fresh.mjs (+ test)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:77-78` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Teste continua sem runner automático em qualquer workflow ou script do package.json
  - supabase/schema-manifest.json nunca foi gerado/commitado, então o comparador nunca rodou de fato em modo de comparação
  - Secret DESTINO_URL: NÃO VERIFICADO
- **Evidência no HEAD:**
  - scripts/db-audit/check-manifest-fresh.mjs e check-manifest-fresh.test.mjs continuam existindo (ls confirma)
  - supabase/schema-manifest.json continua inexistente no repo (ls falha) — mesma condição de 'primeira-geracao' em .github/workflows/db-manifesto.yml:112,127
  - scripts/db-audit/README.md:53 — ainda 'node --test scripts/db-audit/*.test.mjs' como única instrução de execução (manual)

### M36. Registro: scripts/db-audit/database-identity.mjs (+ test)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:79-80` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - database-identity.test.mjs continua sem runner automático (nenhum workflow, nenhum script em package.json o executa)
- **Evidência no HEAD:**
  - scripts/db-audit/database-identity.mjs, .test.mjs e .json existem em scripts/db-audit/ (ls confirmado)
  - .github/workflows/db-manifesto.yml:69-71 importa carregarIdentidadeEsperada/validarDestino de './scripts/db-audit/database-identity.mjs' e carrega database-identity.json — mas isso roda o .mjs como código de produção, não o .test.mjs
  - docs/AUTOMACAO_LOCAL.md:79-80 (tabela de chamadores) continua dizendo para database-identity.test.mjs 'Sem chamador literal; manter manual e revisar parâmetros/ambiente antes de executar.'

### M37. Registro: scripts/db-audit/diff.mjs (+ test)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:81-82` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - diff.mjs não é chamado por nenhum workflow/package.json; é ferramenta manual (README.md:47)
  - diff.test.mjs continua sem runner automático
- **Evidência no HEAD:**
  - scripts/db-audit/diff.mjs e diff.test.mjs existem (ls confirmado)
  - grep -rn 'diff.mjs' .github/workflows/*.yml package.json só encontra psql-safe.mjs, database-identity.mjs e psql-environment.mjs — diff.mjs não aparece em nenhum workflow nem no package.json
  - docs/AUTOMACAO_LOCAL.md:81-82 (tabela) confirma: chamador de diff.mjs é só diff.test.mjs; chamador de diff.test.mjs é 'Sem chamador literal; manter manual'

### M38. Registro: scripts/db-audit/psql-environment.mjs (+ test)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:84-85` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - psql-environment.test.mjs continua sem runner automático
  - Execução real do caminho de uso (psql-safe em db-manifesto.yml) depende do secret DESTINO_URL válido em produção — NÃO VERIFICADO (acesso a produção fora do escopo desta auditoria)
- **Evidência no HEAD:**
  - scripts/db-audit/psql-environment.mjs e .test.mjs existem
  - .github/workflows/db-manifesto.yml:94-96 chama 'node scripts/db-audit/psql-safe.mjs ...' que por sua vez usa psql-environment.mjs (docs/AUTOMACAO_LOCAL.md:85: chamador listado é 'scripts/db-audit/psql-safe.mjs, scripts/db-audit/psql-environment.test.mjs')
  - docs/AUTOMACAO_LOCAL.md:85 confirma psql-environment.test.mjs 'Sem chamador literal; manter manual'

### M39. Registro: scripts/db-audit/psql-safe.mjs (+ test)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:86-87` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum dos *.test.mjs de scripts/db-audit/ roda no CI; só manual
  - Sem o secret DESTINO_URL o workflow fica verde com warning em push/cron; execução real contra o banco oficial permanece NÃO VERIFICADO (fora do escopo: acesso a produção vedado nesta auditoria)
- **Evidência no HEAD:**
  - scripts/db-audit/psql-safe.mjs e psql-safe.test.mjs existem
  - .github/workflows/db-manifesto.yml:94 'node scripts/db-audit/psql-safe.mjs -X -v ON_ERROR_STOP=1 -At -f scripts/db-audit/catalog.sql > ...'; :95 manifest.sql; :96 grants-baseline.sql
  - db-manifesto.yml:10-21 gatilhos push(supabase/migrations/**), cron '13 6 * * 1', workflow_dispatch; permissions: contents: read

### M40. Registro: scripts/supabase_snapshot/snapshot.py (+ test)

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:127-128` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - test_snapshot.py continua sem runner automático (nem CI nem package.json)
- **Evidência no HEAD:**
  - scripts/supabase_snapshot/snapshot.py e test_snapshot.py existem
  - package.json:50 'contexto:banco': 'python3 scripts/supabase_snapshot/snapshot.py'
  - .github/workflows/contexto.yml job 'banco' (linha ~140-181): roda 'python3 scripts/supabase_snapshot/snapshot.py' de verdade com SUPABASE_DB_URL; mas não chama test_snapshot.py em nenhum passo

### M41. Registro: scripts/test-db-connection.ts

- **Fonte:** `docs/AUTOMACAO_LOCAL.md:129` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum script no package.json nem workflow chama test-db-connection.ts; continua só manual
  - Continua dependendo de .env local e sem endurecimento documentado para não imprimir prefixo da anon key
- **Evidência no HEAD:**
  - scripts/test-db-connection.ts existe; git log --oneline --all -- scripts/test-db-connection.ts mostra só um commit antigo (bump de dependência, não toca o arquivo em si desde a base)
  - grep -rn 'test-db-connection' package.json .github/workflows/*.yml: nenhum resultado
  - docs/AUTOMACAO_LOCAL.md linha final da tabela: chamador de scripts/test-db-connection.ts é 'node scripts/automation.mjs doctor --static' listado como 'Sem chamador literal; manter manual e revisar parâmetros/ambiente antes de executar.'

### M42. Regra de regressão SECURITY DEFINER

- **Fonte:** `docs/SECURITY.md:109-111` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Sem gate de PR/CI automático contra SECURITY DEFINER novo sem REVOKE — proteção real é o event trigger em produção, cuja criação com sucesso (privilégio do role da migration) não é verificável estaticamente
  - grants-baseline.json ainda não existe no repo
  - Efetividade do event trigger em produção não verificável sem acesso ao banco (vedado nesta tarefa)
- **Evidência no HEAD:**
  - NOVA migration desde a base: supabase/migrations/20261130095000_SEC_anon_autoprotecao_funcoes.sql (não existia em 1412962; git cat-file -e 1412962:... falhou) — criada pelo commit 2d89587 (PR #351) em 26/11/2026
  - 20261130095000...sql:21 'Por que event trigger e nao ALTER DEFAULT PRIVILEGES: testado em postgres:15 (2026-11-26) -- ALTER DEFAULT PRIVILEGES ... e aceito mas nao tem efeito' — ou seja, testaram ALTER DEFAULT PRIVILEGES e descartaram por não funcionar no Postgres do Supabase
  - 20261130095000...sql:70 'CREATE OR REPLACE FUNCTION public.fechar_execute_anon_funcao_nova() RETURNS event_trigger'; :107 'CREATE EVENT TRIGGER fechar_execute_anon_funcao_nova ON ddl_command_end WHEN TAG IN (CREATE FUNCTION)' — revoga anon/PUBLIC automaticamente em toda função nova de public a partir de agora

### M43. Regra: DDL só via arquivo em supabase/migrations; sem guard de drift

- **Fonte:** `docs/agentes/banco.md:57-58` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - docs/agentes/banco.md:57-58 continua desatualizado (nega a existência do guard que de fato existe)
  - Os 3 artefatos de comparação ainda não existem no repo — sem baseline, o guard ainda não compara nada na prática
  - Guard roda após merge na main ou no cron semanal, não bloqueia PR; depende do secret DESTINO_URL
- **Evidência no HEAD:**
  - docs/agentes/banco.md:57-58 (lido agora) continua com o texto idêntico ao citado na auditoria antiga: 'não existe guard de drift neste repo e o rls-audit (abaixo) lê _arquivo_, não banco' — ainda desatualizado, pois .github/workflows/db-manifesto.yml (gatilho push em supabase/migrations/**, cron semanal, workflow_dispatch) já é um guard de drift
  - supabase/schema-catalog.json, supabase/schema-manifest.json e scripts/db-audit/grants-baseline.json continuam inexistentes no repo (ls falhou para os três) — db-manifesto.yml:9 comentário 'primeira-geracao: enquanto os 3 artefatos nao existirem no repo, a PR os cria sem comparar' ainda se aplica
  - .github/workflows/db-manifesto.yml:94-130 sem alteração estrutural relevante desde a base (lido integralmente)

### M44. SECURITY DEFINER com EXECUTE revogado de PUBLIC/anon

- **Fonte:** `README.md:72 \| README_PT.md:72 \| .lovable/analysis_report.md:28` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - trigger_xp_triagem() continua sem REVOKE explícito nominal
  - Estado real do catálogo em produção não verificável nesta tarefa
- **Evidência no HEAD:**
  - supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql:30-61 revoga EXECUTE de PUBLIC/anon por CATALOGO (todas as funções de public fora de allowlist fixa e fora de funções de trigger), com medição documentada contra produção ('78 das 79 funções... has_function_privilege anon=true', 2026-11-24)
  - supabase/migrations/20261130095000_SEC_anon_autoprotecao_funcoes.sql:28-75 acrescenta event trigger 'fechar_execute_anon_funcao_nova' (ddl_command_end em CREATE FUNCTION) para fechar automaticamente qualquer função nova, e inclui bloco de 'prova' (DO $prova$ ... RAISE EXCEPTION) que falha a própria migration se sobrar função não-trigger executável por anon
  - 20261124120000_SEC_revoke_anon_execute.sql:66-71 tenta ALTER DEFAULT PRIVILEGES ... REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC (antes ausente), e 20261130095000 documenta (comentário linhas 20-26) que essa abordagem foi testada e não tem efeito real no Postgres/Supabase, por isso substituída pelo event trigger

### M45. Script qa:rls

- **Fonte:** `README.md:63 \| README_PT.md:63` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela com RLS habilitado mas sem nenhuma CREATE POLICY continua não falhando o gate, apesar do cabeçalho do script prometer isso
  - Auditoria permanece estática (não consulta pg_policies em produção)
- **Evidência no HEAD:**
  - scripts/rls-audit.mjs:49-50 missingRls / missingPolicy ainda calculados separadamente
  - scripts/rls-audit.mjs:76-80 process.exit(1) continua condicionado só a missingRls.length — missingPolicy não afeta o exit code
  - package.json:31 'qa:rls': 'node scripts/rls-audit.mjs' inalterado; .github/workflows/qa.yml ainda roda o script como gate estático (lê supabase/migrations/*.sql, não consulta o banco)

### M46. Segurança baseada em RLS

- **Fonte:** `docs/adr/0001-architecture-overview.md:22` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Edges com service_role continuam contornando RLS (maioria das 247 funções)
  - scripts/rls-fix-users.sql continua expondo profiles/user_roles fora do fluxo de migrations
  - Policies permissivas USING(true) continuam presentes em várias migrations
  - Estado real de RLS/pg_policies em produção não verificável nesta tarefa
- **Evidência no HEAD:**
  - scripts/rls-fix-users.sql:1-6 inalterado, ainda cria policies 'profiles_select_authenticated' e 'user_roles_select_authenticated' com USING (true) para qualquer authenticated, fora do fluxo de migrations
  - grep -c 'USING (true)' supabase/migrations/*.sql = 169 ocorrências (ainda presentes em migrations, ex. padrão já citado na auditoria anterior)
  - grep -rl SERVICE_ROLE_KEY supabase/functions/*/index.ts = 198 de 247 funções com index.ts (ordem de grandeza igual ao 201/248 do AGENTS.md, não reconferido com precisão)

### M47. Sem ledger/manifesto de migrations; schema_migrations inexistente em produção

- **Fonte:** `docs/agentes/banco.md:42-46` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** NÃO IMPLEMENTADO · confiança media
- **O que falta:**
  - Nenhum ledger/manifesto de migrations passou a existir no repo
  - Existência de schema_migrations em produção é afirmação não verificável nesta tarefa e contradiz outra seção do mesmo documento e docs/agentes/banco.md (não atualizado)
- **Evidência no HEAD:**
  - find . -iname '_ledger_' (fora node_modules) continua vazio; docs/agentes/banco.md:42-44 ainda afirma 'Não existe ledger, manifesto ou catálogo de schema commitado neste repo'
  - ESTADO_ATUAL.md:12-23 (seção 'Atualização 21/11/2026') agora registra, em linha nova, 'supabase_migrations.schema_migrations EXISTE' com veredito '✅ RESOLVIDO', 'verificado via MCP read-only', contradizendo a seção antiga do mesmo arquivo (linha 107: 'não existe... erro 42P01') que não foi removida
  - docs/agentes/banco.md:44-45 continua citando só a seção antiga de ESTADO_ATUAL.md ('ESTADO_ATUAL.md:65-67... não existe'), sem referenciar a atualização de 21/11 — os dois docs do próprio repo hoje se contradizem

### M48. Sem método para regenerar types.ts sem stack local

- **Fonte:** `docs/agentes/banco.md:130-131` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum script atualiza src/integrations/supabase/types.ts (o arquivo realmente usado pelo app) sem depender da stack local do Supabase CLI
- **Evidência no HEAD:**
  - package.json:38 'db:generate': 'supabase gen types typescript --local > src/integrations/supabase/types.ts' continua exigindo --local
  - scripts/supabase_snapshot/snapshot.py:82 OUT = docs/supabase; :1735-1762 gera types.ts remotamente mas grava em docs/supabase/types.ts, nunca em src/integrations/supabase/types.ts
  - docs/agentes/banco.md:134-135 continua afirmando explicitamente que 'Como regenerar src/integrations/supabase/types.ts sem stack local' é algo que os docs não respondem

### M49. Tabela audit_log + trigger audit_sensitive_row_change + triggers audit/updated_at/telemetry

- **Fonte:** `docs/ARCHITECTURE.md:36,49,117,167,238; docs/SOC2_GAP_ANALYSIS.md:21` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum GRANT explícito na migration original da audit_log
  - Trigger de auditoria cobre só 3 tabelas
  - Nenhum trigger de telemetry em migrations
  - Policy insegura 'System can insert audit_log' (WITH CHECK true, aberta a qualquer papel) nunca foi dropada pelo nome exato — continua coexistindo com a policy mais restrita adicionada depois
  - Estado real em pg_policies de produção não verificável nesta tarefa
- **Evidência no HEAD:**
  - supabase/migrations/20251230000001_create_audit_log_table.sql:4-13 continua sem GRANT explícito na tabela audit_log
  - supabase/migrations/20260715174907_1610e522-0ec7-43d5-93ed-38c625a19cb0.sql:67-79 audit_sensitive_row_change continua com triggers só em ajustes_estoque, orders e gamificacao_transacoes — nenhuma tabela nova adicionada
  - supabase/migrations/20251230000001_create_audit_log_table.sql:40-42 policy 'System can insert audit_log' (INSERT WITH CHECK (true), sem TO, portanto aberta a qualquer papel) continua existindo; grep em todas as migrations por DROP POLICY com esse nome exato não encontra nenhum resultado — múltiplas migrations dropam variações com nomes parecidos ('System can insert audit logs', no plural) mas nunc

### M50. Tabela entity_versions tem migration

- **Fonte:** `docs/agentes/regras-dominio.md:81-82` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Migrations antigas com CREATE POLICY duplicada continuam no histórico sem correção (append-only)
  - Aplicação efetiva em produção da migration nova não verificável nesta tarefa
- **Evidência no HEAD:**
  - supabase/migrations/20261127200000_WMS_entity_versions.sql:1-20 nova migration reconhece explicitamente que as duas antigas (20241231000001 e 20251231000002) 'nunca chegaram ao banco' e recria a tabela com tenant_id, GRANT explícito (linhas 65-69 revoke/grant), policies por tenant (entity_versions_leitura/insercao com effective_tenant_id(), mais uma policy RESTRICTIVE entity_versions_tenant_isolat
  - 20261127200000_WMS_entity_versions.sql:73-77 e :174-182 registrar_versao_entidade() e restore_entity_version() agora com SECURITY DEFINER SET search_path (resolvendo a lacuna anterior de função sem search_path)
  - 20261127200000_WMS_entity_versions.sql:252-414 embute blocos DO $prova$/$prova_funcional$ que falham a própria migration (RAISE EXCEPTION) se RLS, policies, trigger, grants ou o fluxo de restauração não baterem

### M51. Tabela feature_flags tem migration

- **Fonte:** `docs/agentes/regras-dominio.md:83` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Migration antiga com as falhas originais continua no repo sem correção
  - Estado real da tabela/policies em produção não verificável nesta tarefa
- **Evidência no HEAD:**
  - supabase/migrations/20261130090000_FLAGS_feature_flags.sql:5-8 documenta medição em produção (26/11/2026, REST API) mostrando 'PGRST205 — Could not find the table public.feature_flags', confirmando que a migration antiga (20251230000002) nunca foi aplicada
  - 20261130090000_FLAGS_feature_flags.sql:35-56 GRANT explícito (revoke all from public/anon; grant select to authenticated) e 4 policies escopadas a 'authenticated' usando public.has_role(auth.uid(),'admin') para escrita — resolve tanto a falta de GRANT quanto o uso de JOIN em vez de has_role()
  - 20261130090000_FLAGS_feature_flags.sql:41-42 policy de leitura agora é 'to authenticated' (não mais sem TO, que alcançava anon) — resolve a lacuna da policy SELECT aberta a anon

### M52. Toda RPC SECURITY DEFINER valida autorização no corpo

- **Fonte:** `docs/SECURITY.md:103-107` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - is_tenant_member, is_tenant_admin e current_tenant_id continuam sem RAISE/exceção, contrariando o texto de docs/SECURITY.md
  - current_tenant_id não foi inspecionado linha a linha nesta verificação (apenas is_tenant_member/is_tenant_admin e restore_entity_version foram lidos diretamente)
- **Evidência no HEAD:**
  - docs/SECURITY.md:104 ainda afirma 'Cada uma valida autorização no próprio corpo' para as 9 funções listadas (:99-101), incluindo is_tenant_member/is_tenant_admin/current_tenant_id
  - supabase/migrations/20260723151620_f5a04e04-21b9-449f-858b-d364e3162e33.sql:37-48 (is_tenant_member) e :50-62 (is_tenant_admin) continuam SECURITY DEFINER sem RAISE — só retornam booleano; não há redefinição posterior (grep por 'CREATE OR REPLACE FUNCTION public.is_tenant_member/is_tenant_admin' só acha este arquivo)
  - FIX: restore_entity_version foi redefinido em supabase/migrations/20261127200000_WMS_entity_versions.sql:174-241 — agora com `set search_path = pg_catalog, public` (:181) e guarda `if auth.uid() is null then raise exception 'sessao obrigatoria'` (:188-190), substituindo a versão antiga sem guarda de supabase/migrations/20251231000002_create_entity_versions_table.sql:97-119 (CREATE OR REPLACE sobre

### M53. Todas as tabelas públicas com RLS habilitado e ao menos uma policy

- **Fonte:** `docs/ARCHITECTURE.md:236; docs/estado/EVIDENCIAS.md:411` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - units_of_measure, categories, carriers, order_statuses do seed.sql continuam sem CREATE TABLE em supabase/migrations/
  - audit_log continua sem GRANT explícito
  - RLS real em produção continua NÃO VERIFICADO (checagem é estática, não consulta pg_policies/pg_class)
- **Evidência no HEAD:**
  - FIX: supplier agora tem CREATE TABLE + RLS + GRANT em supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:19,92,96-97 (comitado 21/11/2026, 79577c0)
  - FIX: system_settings agora tem CREATE TABLE + RLS + POLICY + GRANT em supabase/migrations/20261123080000_WMS_system_settings.sql:4,15-42 (comitado 24/11/2026, 10c0fd8)
  - FIX: feature_flags agora tem GRANT explícito em supabase/migrations/20261130090000_FLAGS_feature_flags.sql:33-38 (comitado 26/11/2026, 82528aa) — antes só CREATE TABLE sem GRANT

### M54. Triggers idempotentes

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:115` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Maioria dos CREATE TRIGGER (≈38/71) ainda sem DROP TRIGGER IF EXISTS antes
  - update_metricas_operacionais_updated_at (supabase/migrations/20251216161833_...sql:122) continua não idempotente
  - Sem teste automatizado de idempotência
- **Evidência no HEAD:**
  - Contagem atual: 71 'CREATE TRIGGER' vs 33 'DROP TRIGGER IF EXISTS' em supabase/migrations/*.sql (antes: 67 vs 30) — proporção quase idêntica (~46% com DROP antes, era ~45%)
  - FIX pontual: o exemplo citado antigamente (on_auth_user_created, supabase/migrations/20251216141003_...sql:77 sem DROP) agora é precedido, numa migration posterior, por `DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users` em supabase/migrations/20261122220000_WMS9_restaura_trigger_handle_new_user.sql:15-16 — reaplicar do zero funciona para este caso específico
  - O outro exemplo citado (update_metricas_operacionais_updated_at) continua sem nenhum DROP em nenhuma migration — grep por esse nome só acha a própria CREATE TRIGGER em supabase/migrations/20251216161833_...sql:122

### M55. backup-database usa backups inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:139` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Bucket 'backups' ainda não criado em migration
  - Erro de upload/select ainda ignorado
  - Ainda sem Zod/withLogging/guarda de auth
  - Ainda sem chamador/cron
- **Evidência no HEAD:**
  - supabase/functions/backup-database/index.ts:35-40 continua fazendo supabase.storage.from('backups').upload(...) sem checar o retorno/erro
  - grep "'backups'" / '"backups"' em supabase/migrations/*.sql: nenhum bucket 'backups' criado
  - index.ts:15-26 continua lendo 5 tabelas (posicoes_estoque, eventos_triagem, recebimentos, gamificacao_usuarios, lotes) sem .limit() e sem checar erro do select

### M56. rls-audit exige prefixo public. — tabelas sem prefixo invisíveis ao gate

- **Fonte:** `docs/agentes/banco.md:90-95` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - docs/agentes/banco.md:92-94 não atualizado: ainda lista feature_flags como invisível e cita '85 tabelas'
  - Restam 3 tabelas verdadeiramente invisíveis ao gate: audit_log, import_logs, stock_reservations
  - Gate continua sem cobrir CREATE TABLE sem schema
- **Evidência no HEAD:**
  - docs/agentes/banco.md:92-94 (lido agora) continua com o texto idêntico: lista as mesmas 10 tabelas, ainda cita '85 tabelas' — não foi atualizado
  - NOVA migration desde a base: supabase/migrations/20261130090000_FLAGS_feature_flags.sql (commit 82528aa, PR #350), linha 17: 'create table if not exists public.feature_flags (' — cria a tabela TAMBÉM com o prefixo public., tornando-a visível ao gate estático de scripts/rls-audit.mjs (que exige 'public\.' nos 4 regexes, linhas 33-36, lidas agora e inalteradas)
  - Antes só existia supabase/migrations/20251230000002_create_feature_flags_table.sql:4 'CREATE TABLE IF NOT EXISTS feature_flags (' sem prefixo — essa é a que a auditoria antiga via como 'invisível'

### M57. Avaliação RLS: USING/WITH CHECK falso → 403 / 0 rows

- **Fonte:** `docs/ARCHITECTURE.md:160-166` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Comportamento de plataforma, não verificável sem acesso a produção (fora do escopo desta auditoria)
- **Evidência no HEAD:**
  - docs/ARCHITECTURE.md continua descrevendo comportamento padrão do PostgREST/Postgres via diagrama, sem código próprio no repo que o implemente
  - Nenhum teste automatizado localizado que exercite policies em banco real nesta checagem

### M58. Avisos do linter de banco reduzidos de 48 para 21

- **Fonte:** `.lovable/analysis_report.md:15` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Sem artefato no repo com a saída do linter antes/depois
- **Evidência no HEAD:**
  - .lovable/analysis_report.md continua afirmando a redução de 48 para 21 avisos
  - Confirmação exigiria get_advisors no projeto de produção ookjbflsnoefnsixrspc, vedado nesta tarefa

### M59. Backup automático Supabase

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:52,100` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Único artefato de backup no código (backup-database) continua sem cron nem chamador
- **Evidência no HEAD:**
  - supabase/config.toml continua só com project_id e verify_jwt do migrate-helper, sem configuração de backup
  - supabase/functions/backup-database/index.ts (63 linhas) continua sem cron.schedule e sem qualquer chamador no repo (grep 'backup-database' em supabase/, src/ e .github/workflows: nenhum resultado)
  - Confirmação de PITR/backup diário exige o painel Supabase (produção), fora do escopo desta tarefa

### M60. Banco de produção com 86 tabelas em public e 0 views

- **Fonte:** `docs/estado/EVIDENCIAS.md:27` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Divergência entre contagem estática (99) e o valor do doc (86) permanece sem explicação — ainda indica migrations não aplicadas ou tabelas removidas, não verificável sem SQL em produção
- **Evidência no HEAD:**
  - Contagem estática atual: grep -oE 'CREATE TABLE...' em supabase/migrations/*.sql (HEAD 37217c6) dá 99 nomes distintos (antes eram 94), reforçando a divergência frente aos 86 do doc
  - Confirmação real (information_schema.tables / pg_class) no projeto ookjbflsnoefnsixrspc exige acesso a produção, vedado nesta tarefa

### M61. Conexões de banco criptografadas (SSL)

- **Fonte:** `docs/SECURITY.md:41` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Enforce SSL é configuração do painel Supabase, não do repo
- **Evidência no HEAD:**
  - grep -i ssl em supabase/config.toml e src/integrations/supabase/client.ts no HEAD atual: nenhum resultado

### M62. Extensão pg_net em public (falso-positivo aceito)

- **Fonte:** `.qa-report/execucao-final.md:28; docs/SECURITY.md:96-98` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Presença/schema de pg_net só confirmável em pg_extension de produção
- **Evidência no HEAD:**
  - docs/SECURITY.md:96-98 repete a mesma justificativa do falso-positivo 0014_extension_in_public (pg_net)
  - Ainda nenhum CREATE EXTENSION pg_net em supabase/migrations/*.sql (grep)
  - Novidade: agora há uso real e extensivo de net.http_post em 7 migrations de cron (ex.: supabase/migrations/20261126190000_PERF_cron_timeout_pgnet.sql:34-97), o que depende de pg_net estar instalada em produção — reforça a plausibilidade, mas não prova o schema sem consultar pg_extension em produção

### M63. Extensões pg_cron, pg_stat_statements, pg_trgm, pgcrypto, unaccent, uuid-ossp, supabase_vault

- **Fonte:** `docs/estado/EVIDENCIAS.md:28-29` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Instalação formal dessas extensões continua sem CREATE EXTENSION no repo; confirmação definitiva exige pg_extension de produção
- **Evidência no HEAD:**
  - supabase/migrations/20260404154748_90b0de67-...sql:6,9 CREATE EXTENSION pg_trgm/unaccent SCHEMA extensions — únicas criadas explicitamente
  - Nenhum CREATE EXTENSION pg_cron/pgcrypto/uuid-ossp/supabase_vault nas migrations (grep)
  - Novidade: uso extensivo de cron.schedule (9 migrations, ex. supabase/migrations/20261121110000_EST01_reorder-check-cron.sql) e de vault.secrets/vault.decrypted_secrets (4 migrations, ex. supabase/migrations/20261126090000_SEC_edges-cron-com-credencial.sql:23-69) — indica fortemente que pg_cron e supabase_vault estão ativas em produção, mas isso continua sendo inferência, não confirmação via pg_ext

### M64. Ledger supabase_migrations.schema_migrations inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:31` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Correção de citação: a nota de 'superada' está em EVIDENCIAS.md:6 (não :5) e o erro 42P01 está em EVIDENCIAS.md:33 (não :31)
  - Nenhuma reverificação do ledger entre 21/11 e o HEAD atual (28/11); estado pode ter mudado sem deixar rastro em docs
  - scripts/inventario/banco.sql:83-84 continua sem guarda de existência contra 42P01
- **Evidência no HEAD:**
  - ESTADO_ATUAL.md:23 — linha da tabela 'Atualização 21/11/2026': 'supabase_migrations.schema_migrations existe' · veredito ✅ RESOLVIDO
  - docs/pendencias/_linha-de-base.md:19 — 'supabase_migrations.schema_migrations existe — controle de migrations OK (audit dizia 42P01)', datado 2026-11-20, comitado em 100e8f9 (PR #132)
  - docs/pendencias/_ordem.md:24 — '🔴1 Migrations sem controle — supabase_migrations.schema_migrations existe'

### M65. PostgreSQL 15 (Supabase)

- **Fonte:** `README.md:32 \| README_PT.md:32` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Versão real do Postgres em produção só se confirma com select version() no banco (fora do escopo permitido aqui)
  - README continua desatualizado frente à própria evidência interna do repo (17.6 medido vs 15 declarado), mas isso não é uma mudança desde a auditoria
- **Evidência no HEAD:**
  - README.md:32 e README_PT.md:32 — ainda 'PostgreSQL 15' (arquivos sem alteração desde 1412962: git log 1412962..HEAD vazio para os dois)
  - supabase/config.toml — ainda só o project_id e os blocos [functions.*]; nenhuma seção [db] com major_version (arquivo mudou desde a auditoria, mas só para adicionar comentário e blocos de verify_jwt de edge functions, não a versão do Postgres)
  - docs/estado/EVIDENCIAS.md:29 (snapshot de 16/08/2026, portanto anterior até à auditoria) já registrava 'PostgreSQL 17.6' como medição real — contradição que já existia antes da auditoria, não é fato novo dos 224 commits

### M66. RLS habilitado (relrowsecurity) em todas as 86 tabelas

- **Fonte:** `docs/estado/EVIDENCIAS.md:30` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Só uma consulta a pg_class/pg_tables em produção resolve; segue fora do escopo permitido nesta auditoria
  - A contagem estática de referência (86) já não bate com o HEAD atual (92 por regex), ampliando a incerteza sobre o número
- **Evidência no HEAD:**
  - docs/estado/EVIDENCIAS.md:29-32 (lido agora) continua afirmando 'schema public com 86 tabelas' e 'Todas as 86 tabelas têm relrowsecurity = true' — texto inalterado desde a auditoria antiga
  - Essa é uma afirmação sobre o banco VIVO (pg_class.relrowsecurity em produção); esta tarefa veda explicitamente acesso a banco de produção
  - Contagem estática própria (replicação read-only da lógica do rls-audit.mjs) dá 92 tabelas ativas no HEAD, não 86 nem os 85/89 citados anteriormente — o número de referência em si também está em disputa

### M67. Remoção/RLS da tabela tabela_insegura_teste

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:14` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Tabela nunca existiu nas migrations do repo; se existe/existiu só em produção, só é verificável com consulta real a information_schema.tables/pg_policies (fora do escopo estático)
- **Evidência no HEAD:**
  - grep 'tabela_insegura' em todo o repo (*.sql, *.ts, *.tsx, *.md) = só a menção em docs/PLANO_MELHORIAS_2026.md:14; nenhuma migration cria ou dropa essa tabela
  - Buscado também em migrations novas entre os 224 commits (nenhuma referência encontrada)

### M68. Supabase PITR

- **Fonte:** `docs/SOC2_GAP_ANALYSIS.md:76,100` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - PITR só é verificável no painel/API do projeto ookjbflsnoefnsixrspc, fora do escopo desta tarefa (acesso a produção proibido)
- **Evidência no HEAD:**
  - docs/SOC2_GAP_ANALYSIS.md:76,100 continuam afirmando 'Supabase PITR + backups automáticos' sem artefato de prova no repo
  - grep -n PITR supabase/config.toml não retorna nada

### M69. Tabelas com mais dados (rastreamento_historico, locations, posicoes_estoque etc.)

- **Fonte:** `docs/estado/EVIDENCIAS.md:52-54` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Contagem de linhas só é verificável em produção — fora do escopo permitido nesta tarefa
- **Evidência no HEAD:**
  - Todas as 10 tabelas citadas continuam com CREATE TABLE nos mesmos arquivos de migration já citados na auditoria original (confirmado por grep file a file: rastreamento_historico e romaneio_itens em 20251216162229_...sql; posicoes_estoque/inventario_contagens/lotes em 20251216155903_...sql; tarefas em 20251216160741_...sql; locations em 20260522135907_...sql; posicao_status_log em 20260512193751_..

### M70. Verificação pós-migração: 4 RPCs retornam 401 com chave anon

- **Fonte:** `docs/SECURITY.md:92` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança alta
- **O que falta:**
  - Sem grants-baseline.json committado
  - 401 real só se confirma com chamada ao PostgREST em produção (db-manifesto.yml não é gate de PR)
- **Evidência no HEAD:**
  - docs/SECURITY.md:92 continua afirmando o 401 das 4 RPCs sem evidência de execução anexada no repo
  - scripts/db-audit/grants-baseline.json continua inexistente no HEAD (find vazio) — ainda não há snapshot committado
  - FIX de infraestrutura: 3 novas migrations desde o audit fecham sistematicamente EXECUTE de anon/PUBLIC por catálogo: supabase/migrations/20261124120000_SEC_revoke_anon_execute.sql, 20261129100000_SEC_revoke_anon_todas_funcoes.sql e 20261129150000_SEC_anon_preserva_privilegio_authenticated.sql (a última, de 29/11, corrige regressão da anterior e documenta prova via scripts/db-audit/aplicar-pendente

### M71. Índices reduzindo Seq Scans ~80%

- **Fonte:** `.lovable/analysis_report.md:18` · **Declarado:** dado como concluído · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · **Em 20/11:** NÃO VERIFICÁVEL estaticamente · confiança media
- **O que falta:**
  - Sem medição antes/depois via pg_stat_user_tables em produção, o número '~80%' continua não verificável estaticamente
- **Evidência no HEAD:**
  - 273 ocorrências de CREATE INDEX/CREATE UNIQUE INDEX somadas em supabase/migrations/*.sql no HEAD atual (crescimento vs. 'dezenas' da auditoria anterior)
  - Exemplos antigos ainda presentes: supabase/migrations/20260712221844_1c79c221-...sql (idx_tarefas_*, idx_xp_historico_user_id) e 20260713105810_26be9f48-...sql (idx_tarefas_status_created, idx_alertas_historico_status_created)
