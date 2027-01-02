# public.tenants

| propriedade | valor |
|---|---|
| tipo | table |
| owner | postgres |
| RLS habilitado | sim |
| RLS forçado (owner) | não |
| policies | 2 |
| realtime (publication) | não |
| replica identity | default |
| vem de extensão | não |


## Colunas

| # | coluna | tipo | nullable | default | identity/generated | comentário |
|---|---|---|---|---|---|---|
| 1 | `id` | `uuid` | não | `gen_random_uuid()` |  |  |
| 2 | `nome` | `text` | não |  |  |  |
| 3 | `slug` | `text` | não |  |  |  |
| 4 | `plano` | `text` | não | `'free'::text` |  |  |
| 5 | `ativo` | `boolean` | não | `true` |  |  |
| 6 | `created_at` | `timestamp with time zone` | não | `now()` |  |  |
| 7 | `updated_at` | `timestamp with time zone` | não | `now()` |  |  |


## Constraints

| nome | tipo | definição | on delete | on update | validada |
|---|---|---|---|---|---|
| tenants_pkey | PRIMARY KEY | `PRIMARY KEY (id)` |  |  | sim |
| tenants_plano_check | CHECK | `CHECK (plano = ANY (ARRAY['free'::text, 'pro'::text, 'enterprise'::text]))` |  |  | sim |
| tenants_slug_key | UNIQUE | `UNIQUE (slug)` |  |  | sim |


## Referenciada por (FKs de outras tabelas)

| tabela | constraint | colunas | on delete |
|---|---|---|---|
| arquivo.products | products_tenant_id_fkey | tenant_id | RESTRICT |
| public.agv_devices | agv_devices_tenant_id_fkey | tenant_id | RESTRICT |
| public.agv_missions | agv_missions_tenant_id_fkey | tenant_id | RESTRICT |
| public.ajustes_estoque | ajustes_estoque_tenant_id_fkey | tenant_id | RESTRICT |
| public.alertas_config | alertas_config_tenant_id_fkey | tenant_id | RESTRICT |
| public.alertas_historico | alertas_historico_tenant_id_fkey | tenant_id | RESTRICT |
| public.aprovacoes_movimentacao | aprovacoes_movimentacao_tenant_id_fkey | tenant_id | RESTRICT |
| public.armazens | armazens_tenant_id_fkey | tenant_id | RESTRICT |
| public.audit_log | audit_log_tenant_id_fkey | tenant_id | RESTRICT |
| public.cadastros_contatos | cadastros_contatos_tenant_id_fkey | tenant_id | RESTRICT |
| public.cadastros_parceiros | cadastros_parceiros_tenant_id_fkey | tenant_id | RESTRICT |
| public.categorias | categorias_tenant_id_fkey | tenant_id | RESTRICT |
| public.checkpoints_zona | checkpoints_zona_tenant_id_fkey | tenant_id | RESTRICT |
| public.clientes | clientes_tenant_id_fkey | tenant_id | RESTRICT |
| public.comprovantes_entrega | comprovantes_entrega_tenant_id_fkey | tenant_id | RESTRICT |
| public.conquistas_definicoes | conquistas_definicoes_tenant_id_fkey | tenant_id | RESTRICT |
| public.conquistas_usuarios | conquistas_usuarios_tenant_id_fkey | tenant_id | RESTRICT |
| public.custodia_transferencias | custodia_transferencias_tenant_id_fkey | tenant_id | RESTRICT |
| public.desafios_diarios | desafios_diarios_tenant_id_fkey | tenant_id | RESTRICT |
| public.desafios_usuarios | desafios_usuarios_tenant_id_fkey | tenant_id | RESTRICT |
| public.entity_versions | entity_versions_tenant_id_fkey | tenant_id | RESTRICT |
| public.estoque_posicao | estoque_posicao_tenant_id_fkey | tenant_id | RESTRICT |
| public.eventos_picking | eventos_picking_tenant_id_fkey | tenant_id | RESTRICT |
| public.eventos_triagem | eventos_triagem_tenant_id_fkey | tenant_id | RESTRICT |
| public.fornecedor_scores | fornecedor_scores_tenant_id_fkey | tenant_id | RESTRICT |
| public.gamificacao_loja | gamificacao_loja_tenant_id_fkey | tenant_id | RESTRICT |
| public.gamificacao_transacoes | gamificacao_transacoes_tenant_id_fkey | tenant_id | RESTRICT |
| public.gamificacao_usuarios | gamificacao_usuarios_tenant_id_fkey | tenant_id | RESTRICT |
| public.historico_reposicao | historico_reposicao_tenant_id_fkey | tenant_id | RESTRICT |
| public.indicadores_360_chaves | indicadores_360_chaves_tenant_id_fkey | tenant_id | CASCADE |
| public.inspecoes_qualidade | inspecoes_qualidade_tenant_id_fkey | tenant_id | RESTRICT |
| public.integration_logs | integration_logs_tenant_id_fkey | tenant_id | RESTRICT |
| public.inventario_ciclos | inventario_ciclos_tenant_id_fkey | tenant_id | RESTRICT |
| public.inventario_config | inventario_config_tenant_id_fkey | tenant_id | RESTRICT |
| public.inventario_contagens | inventario_contagens_tenant_id_fkey | tenant_id | RESTRICT |
| public.inventory_lots | inventory_lots_tenant_id_fkey | tenant_id | RESTRICT |
| public.locations | locations_tenant_id_fkey | tenant_id | RESTRICT |
| public.lot_movements | lot_movements_tenant_id_fkey | tenant_id | RESTRICT |
| public.lotes | lotes_tenant_id_fkey | tenant_id | RESTRICT |
| public.mestres_sync_estado | mestres_sync_estado_tenant_id_fkey | tenant_id | RESTRICT |
| public.metas_kpi | metas_kpi_tenant_id_fkey | tenant_id | RESTRICT |
| public.metricas_dashboard | metricas_dashboard_tenant_id_fkey | tenant_id | RESTRICT |
| public.metricas_operacionais | metricas_operacionais_tenant_id_fkey | tenant_id | RESTRICT |
| public.nfe_documents | nfe_documents_tenant_id_fkey | tenant_id | RESTRICT |
| public.nfe_items | nfe_items_tenant_id_fkey | tenant_id | RESTRICT |
| public.notificacoes | notificacoes_tenant_id_fkey | tenant_id | RESTRICT |
| public.ocorrencias_perda | ocorrencias_perda_tenant_id_fkey | tenant_id | RESTRICT |
| public.ondas_separacao | ondas_separacao_tenant_id_fkey | tenant_id | RESTRICT |
| public.order_items | order_items_tenant_id_fkey | tenant_id | RESTRICT |
| public.orders | orders_tenant_id_fkey | tenant_id | RESTRICT |
| public.pedidos_esperados | pedidos_esperados_tenant_id_fkey | tenant_id | RESTRICT |
| public.posicao_status_log | posicao_status_log_tenant_id_fkey | tenant_id | RESTRICT |
| public.posicoes_estoque | posicoes_estoque_tenant_id_fkey | tenant_id | RESTRICT |
| public.produtos | produtos_tenant_id_fkey | tenant_id | RESTRICT |
| public.purchase_orders | purchase_orders_tenant_id_fkey | tenant_id | RESTRICT |
| public.push_subscriptions | push_subscriptions_tenant_id_fkey | tenant_id | RESTRICT |
| public.quality_inspections | quality_inspections_tenant_id_fkey | tenant_id | RESTRICT |
| public.rastreamento_historico | rastreamento_historico_tenant_id_fkey | tenant_id | RESTRICT |
| public.receiving_items | receiving_items_tenant_id_fkey | tenant_id | RESTRICT |
| public.receivings | receivings_tenant_id_fkey | tenant_id | RESTRICT |
| public.recuperacao_materiais | recuperacao_materiais_tenant_id_fkey | tenant_id | RESTRICT |
| public.regras_ponto_pedido | regras_ponto_pedido_tenant_id_fkey | tenant_id | RESTRICT |
| public.relatorios_agendados | relatorios_agendados_tenant_id_fkey | tenant_id | RESTRICT |
| public.reorder_suggestions | reorder_suggestions_tenant_id_fkey | tenant_id | RESTRICT |
| public.romaneio_itens | romaneio_itens_tenant_id_fkey | tenant_id | RESTRICT |
| public.romaneios | romaneios_tenant_id_fkey | tenant_id | RESTRICT |
| public.saved_filters | saved_filters_tenant_id_fkey | tenant_id | RESTRICT |
| public.serial_numbers | serial_numbers_tenant_id_fkey | tenant_id | RESTRICT |
| public.setores_checkpoint | setores_checkpoint_tenant_id_fkey | tenant_id | RESTRICT |
| public.shipments | shipments_tenant_id_fkey | tenant_id | RESTRICT |
| public.stock_alerts | stock_alerts_tenant_id_fkey | tenant_id | RESTRICT |
| public.stock_movements | stock_movements_tenant_id_fkey | tenant_id | RESTRICT |
| public.streaks_historico | streaks_historico_tenant_id_fkey | tenant_id | RESTRICT |
| public.streaks_usuarios | streaks_usuarios_tenant_id_fkey | tenant_id | RESTRICT |
| public.suppliers | suppliers_tenant_id_fkey | tenant_id | RESTRICT |
| public.tarefas | tarefas_tenant_id_fkey | tenant_id | RESTRICT |
| public.tenant_members | tenant_members_tenant_id_fkey | tenant_id | CASCADE |
| public.triagem_reprovacoes | triagem_reprovacoes_tenant_id_fkey | tenant_id | RESTRICT |
| public.trocas_devolucoes | trocas_devolucoes_tenant_id_fkey | tenant_id | RESTRICT |
| public.user_roles | user_roles_tenant_id_fkey | tenant_id | CASCADE |
| public.xp_historico | xp_historico_tenant_id_fkey | tenant_id | RESTRICT |


## Índices

| nome | método | colunas | único | válido | predicado | definição |
|---|---|---|---|---|---|---|
| tenants_pkey | btree | id | sim | sim |  | `CREATE UNIQUE INDEX tenants_pkey ON public.tenants USING btree (id)` |
| tenants_slug_key | btree | slug | sim | sim |  | `CREATE UNIQUE INDEX tenants_slug_key ON public.tenants USING btree (slug)` |


## Policies (RLS)

### `tenants_select_membros`

| campo | valor |
|---|---|
| comando | SELECT |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(is_tenant_member(id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK |  |

### `tenants_update_admins`

| campo | valor |
|---|---|
| comando | UPDATE |
| tipo | PERMISSIVE |
| roles | authenticated |
| USING | `(is_tenant_admin(id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| WITH CHECK | `(is_tenant_admin(id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |


## Triggers

| nome | timing | eventos | nível | status | função |
|---|---|---|---|---|---|
| trg_tenants_updated_at | BEFORE | UPDATE | ROW | enabled | public.update_updated_at_column |


## Grants

| role | privilégios |
|---|---|
| authenticated | DELETE, INSERT, SELECT, UPDATE |
| service_role | DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
