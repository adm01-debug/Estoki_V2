# Tabelas sem RLS, policy ou GRANT

[← índice](../README.md)

Problemas encontrados varrendo o código (não dependem de documento). 9 vieram da varredura de 20/11 e foram reconferidos no HEAD; 0 vieram da varredura do código novo (arquivos alterados desde 20/11). Abaixo, só os que **continuam** no HEAD: 6.

### V1. clientes (CPF/CNPJ, e-mail, telefone, endereço) com SELECT USING (true) para todo authenticated

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Os dados pessoais e fiscais de todos os clientes ficam visíveis a qualquer papel, inclusive operador. A escrita é restrita, mas a leitura não. O modelo multi-tenant existe (tenants e tenant_members), mas nenhuma tabela de negócio tem tenant_id. As policies USING (true) valem entre todos os tenants (ver achado próprio).
- **O que falta:**
  - Falta diferenciação por papel (ex.: operador não devia ver dado fiscal completo); decisão de negócio pendente do dono, como já apontado no achado original.
- **Evidência no HEAD:**
  - supabase/migrations/20260520120000_create_cadastros_tables.sql:78 — CREATE POLICY "clientes_select_all" ON public.clientes FOR SELECT TO authenticated USING (true); continua ativa, nenhum DROP/ALTER encontrado em nenhuma migration até o HEAD.
  - supabase/migrations/20261127230000_SEC_policies_so_authenticated.sql:33-41 — o bloco que restringe policies só atua em role anon/public; 'clientes_select_all' já é TO authenticated, então fica fora do escopo e não é tocado.
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54 — clientes recebeu tenant_id + policy RESTRICTIVE, mas isso só impede leitura cruzada ENTRE tenants; dentro do mesmo tenant (hoje o único existente, conforme comentário de 20261127090000_SEC_tenant_isolation_endurecer.sql linha 'TEN 8 1 tenant distinto por tabela') qualquer authenticated continua vendo CPF/CNPJ/e-mail/telefone d

### V2. inventory_counts e inventory_count_items: SELECT USING (true) sem TO (anon lê) e FOR ALL para qualquer authenticated

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Duas migrations criam as mesmas tabelas. A primeira libera leitura a PUBLIC. A segunda dá FOR ALL a quem tiver auth.role() = 'authenticated', o que equivale a USING (true) para qualquer logado, sem WITH CHECK separado.
- **O que falta:**
  - Sem GRANT explícito (confirma idx200 nestas duas tabelas); sem chamador no código continua a ser o caso provável, não re-verificado neste item.
- **Evidência no HEAD:**
  - supabase/migrations/20240115000003_inventory_counts.sql:39-40 — "Users can view counts"/"Users can view count items" FOR SELECT USING (true), sem TO (role PUBLIC), inalterado.
  - supabase/migrations/20240117_inventory_count.sql:42-46 — FOR ALL USING (auth.role() = 'authenticated') em ambas tabelas, inalterado.
  - git log 1412962..HEAD -- supabase/migrations/20240115000003_inventory_counts.sql supabase/migrations/20240117_inventory_count.sql → vazio.

### V3. recebimentos: INSERT e UPDATE com WITH CHECK/USING (true) para qualquer usuário autenticado

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Qualquer usuário autenticado, de qualquer papel, pode inserir ou alterar qualquer recebimento. Nenhuma checagem de has_role ou auth.uid(), e nenhuma migration posterior remove essas policies.
- **O que falta:**
  - Policies de INSERT/UPDATE continuam sem has_role()/auth.uid(); qualquer usuário autenticado (mesmo operador comum) grava/altera qualquer recebimento de qualquer tenant.
- **Evidência no HEAD:**
  - supabase/migrations/20251220114459_create_recebimentos_table.sql:75-83 — "Operadores podem inserir recebimentos" (FOR INSERT TO authenticated WITH CHECK (true)) e "Operadores podem atualizar recebimentos" (FOR UPDATE TO authenticated USING (true)) continuam exatamente assim, sem nenhum DROP/ALTER POLICY posterior.
  - git log 1412962..HEAD -- supabase/migrations/20251220114459_create_recebimentos_table.sql → vazio (arquivo nunca mais tocado).
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:54 — lista de 71 tabelas que receberam tenant_id + policy RESTRICTIVE: 'recebimentos' NÃO está na lista, então nem o isolamento por tenant alcança essa tabela.

### V4. stock_reservations: única policy é FOR ALL para qualquer authenticated, sem dono nem papel

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Qualquer usuário logado pode ler, criar, alterar e apagar reservas de qualquer pedido. A tabela é usada pela edge function stock-movement.
- **O que falta:**
  - Nenhuma condição de dono/papel na policy FOR ALL.
- **Evidência no HEAD:**
  - supabase/migrations/20240118_stock_reservations.sql:57-58 — "Authenticated users can manage reservations" ON stock_reservations FOR ALL USING (auth.role() = 'authenticated'), inalterado.
  - git log 1412962..HEAD -- supabase/migrations/20240118_stock_reservations.sql → vazio.
  - supabase/functions/stock-movement/index.ts ainda é o único chamador (grep atual confirma .from("stock_reservations")).

### V5. triagens: INSERT e UPDATE com (true) para qualquer usuário autenticado

- **Hoje (37217c6):** **NÃO IMPLEMENTADO** · confiança alta
- **Problema:** Policies de escrita sem nenhuma condição de papel ou de dono.
- **O que falta:**
  - Mesma lacuna de 193: sem checagem de papel/dono.
- **Evidência no HEAD:**
  - supabase/migrations/20251220114813_create_triagens_table.sql:94-102 — "Operadores podem inserir triagens" e "Operadores podem atualizar triagens" continuam TO authenticated WITH CHECK/USING (true), sem alteração.
  - git log 1412962..HEAD -- supabase/migrations/20251220114813_create_triagens_table.sql → vazio.
  - 'triagens' também está fora da lista de 71 tabelas de 20261122134000_WMS9_fase2_tenant_isolation.sql:54.

### V6. Quase todas as tabelas são criadas sem GRANT explícito (89 de 95), contrariando a regra do AGENTS.md

- **Hoje (37217c6):** **PARCIAL** · confiança media
- **Problema:** O AGENTS.md exige GRANT, depois ENABLE RLS, depois CREATE POLICY na mesma migration. Só 6 tabelas têm GRANT: agv_devices, agv_missions, db_health_snapshots, job_queue, tenants e tenant_members. Todas as demais dependem dos default privileges do Supabase, que dão ALL a anon e authenticated. Com isso, a única barreira é a policy, e é por isso que as policies sem TO (PUBLIC) acima ficam expostas a anon. Nenhuma tabela foi encontrada sem ENABLE ROW LEVEL SECURITY ou sem ao menos uma CREATE POLICY.
- **O que falta:**
  - O grosso das tabelas antigas sem GRANT continua sem correção — migrations são append-only, débito antigo só é fechado tabela a tabela quando alguém toca nela
- **Evidência no HEAD:**
  - Tabelas novas criadas desde 1412962 já seguem GRANT→RLS→POLICY: supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:96-101 (suppliers/reorder_suggestions/stock_alerts), 20261121161500_ERP01_integration_backbone.sql:32-33 (integration_logs), 20261121201000_QUAL01_carrier_track_shipments.sql:30 (shipments), 20261123080000_WMS_system_settings.sql:41-42 (system_settings), 20261127200000_
  - supabase/migrations/20261130130000_UI_setor_conserto.sql:10-11 — retroage GRANT a duas tabelas antigas que não tinham (recuperacao_materiais, setores_checkpoint), reduzindo o débito histórico em 2.
