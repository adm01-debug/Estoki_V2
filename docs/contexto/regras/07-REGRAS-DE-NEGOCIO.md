# 07 · REGRAS DE NEGÓCIO

> Gerado automaticamente por AI Context Sync v1.3.2 · commit `dce32b194f` · branch `main` · 2026-12-13 16:25 UTC
> Não edite à mão — regras humanas vão em `manual/`.

## A. Regras escritas por humanos (`manual/` — prioridade máxima, nunca sobrescrito)

_Nenhum arquivo em `manual/`. Copie `manual/TEMPLATE-regras-de-negocio.md` para `manual/regras.md` e preencha._

## B. Quem pode ver/alterar o quê (RLS — conforme migrations do repo; schema real em `06`)

| Tabela | Política | Comando | Roles | Modo | USING | WITH CHECK |
|---|---|---|---|---|---|---|
| `inventario_config` | Admins can insert config | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::public.app_role)` |
| `inventory_lots` | Staff delete inventory_lots | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `locations` | Staff delete locations | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `lot_movements` | Staff delete lot_movements | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `products` | Staff delete products | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `purchase_orders` | Staff delete purchase_orders | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `receiving_items` | Staff delete receiving_items | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `receivings` | Staff delete receivings | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `stock_movements` | Staff delete stock_movements | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `inventory_lots` | Staff insert inventory_lots | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `locations` | Staff insert locations | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `lot_movements` | Staff insert lot_movements | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `products` | Staff insert products | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `purchase_orders` | Staff insert purchase_orders | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `receiving_items` | Staff insert receiving_items | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `receivings` | Staff insert receivings | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `stock_movements` | Staff insert stock_movements | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `inventory_lots` | Staff update inventory_lots | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `locations` | Staff update locations | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `lot_movements` | Staff update lot_movements | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `products` | Staff update products | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `purchase_orders` | Staff update purchase_orders | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `receiving_items` | Staff update receiving_items | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `receivings` | Staff update receivings | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `stock_movements` | Staff update stock_movements | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `webauthn_challenges` | Users can only delete their own challenges | DELETE | authenticated | permissive | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| `webauthn_challenges` | Users can only insert their own challenges | INSERT | authenticated | permissive |  | `(( SELECT auth.uid() AS uid) = user_id)` |
| `webauthn_challenges` | Users can only see their own challenges | SELECT | authenticated | permissive | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| `armazens` | armazens_delete | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin'::public.app_role)` |  |
| `armazens` | armazens_insert | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::public.app_role)` |
| `armazens` | armazens_select | SELECT | authenticated | permissive | `true` |  |
| `armazens` | armazens_update | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin'::public.app_role)` |  |
| `categorias` | categorias_delete | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin'::public.app_role)` |  |
| `categorias` | categorias_insert | INSERT | authenticated | permissive |  | `(public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))` |
| `categorias` | categorias_select | SELECT | authenticated | permissive | `true` |  |
| `categorias` | categorias_update | UPDATE | authenticated | permissive | `(public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))` |  |
| `clientes` | clientes_delete | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin'::public.app_role)` |  |
| `clientes` | clientes_insert | INSERT | authenticated | permissive |  | `(public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))` |
| `clientes` | clientes_update | UPDATE | authenticated | permissive | `(public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))` |  |
| `lotes` | filial_isolation | ALL | authenticated | restrictive | `((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))` | `((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))` |
| `orders` | filial_isolation | ALL | authenticated | restrictive | `((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))` | `((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))` |
| `posicoes_estoque` | filial_isolation | ALL | authenticated | restrictive | `((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))` | `((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))` |
| `tarefas` | filial_isolation | ALL | authenticated | restrictive | `((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))` | `((warehouse_id IS NULL) OR (warehouse_id = public.user_warehouse_id()) OR public.has_role(auth.uid(), 'admin'::public.app_role))` |
| `login_attempts` | login_attempts_sem_delete | DELETE | authenticated, anon | restrictive | `false` |  |
| `login_attempts` | login_attempts_sem_insert | INSERT | authenticated, anon | restrictive |  | `false` |
| `login_attempts` | login_attempts_sem_select_anon | SELECT | anon | restrictive | `false` |  |
| `login_attempts` | login_attempts_sem_update | UPDATE | authenticated, anon | restrictive | `false` |  |
| `profiles` | profiles_update_self | UPDATE | authenticated | permissive | `(id = auth.uid())` | `(id = auth.uid())` |
| `reorder_suggestions` | reorder_suggestions_escrita_por_papel | ALL | authenticated | permissive | `((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)))` | `((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)))` |
| `serial_numbers` | serial_numbers_delete | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin'::public.app_role)` |  |
| `serial_numbers` | serial_numbers_insert | INSERT | authenticated | permissive |  | `(public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) OR public.has_role(auth.uid(), 'operador'::public.app_role))` |
| `serial_numbers` | serial_numbers_select | SELECT | authenticated | permissive | `true` |  |
| `serial_numbers` | serial_numbers_update | UPDATE | authenticated | permissive | `(public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role))` |  |
| `shipments` | shipments_delete_admin | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin'::public.app_role)` |  |
| `shipments` | shipments_select_authenticated | SELECT | authenticated | permissive | `true` |  |
| `stock_alerts` | stock_alerts_escrita_por_papel | ALL | authenticated | permissive | `((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)))` | `((tenant_id = public.effective_tenant_id()) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role)))` |
| `agv_devices` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `agv_missions` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `ajustes_estoque` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `alertas_config` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `alertas_historico` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `aprovacoes_movimentacao` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `armazens` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `categorias` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `checkpoints_zona` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `clientes` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `comprovantes_entrega` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `conquistas_definicoes` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `conquistas_usuarios` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `custodia_transferencias` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `desafios_diarios` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `desafios_usuarios` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `estoque_posicao` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `eventos_picking` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `eventos_triagem` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `fornecedor_scores` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `gamificacao_loja` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `gamificacao_transacoes` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `gamificacao_usuarios` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `inspecoes_qualidade` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `integration_logs` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `inventario_ciclos` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `inventario_config` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `inventario_contagens` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `inventory_lots` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `locations` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `lot_movements` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `lotes` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `metas_kpi` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `metricas_dashboard` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `metricas_operacionais` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `nfe_documents` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `nfe_items` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `notificacoes` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `ocorrencias_perda` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `ondas_separacao` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `order_items` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `orders` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `posicao_status_log` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `posicoes_estoque` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `produtos` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `purchase_orders` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `quality_inspections` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `rastreamento_historico` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `receiving_items` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `receivings` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `recuperacao_materiais` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `regras_ponto_pedido` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `relatorios_agendados` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `reorder_suggestions` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `romaneio_itens` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `romaneios` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `saved_filters` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `serial_numbers` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `setores_checkpoint` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `shipments` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `stock_alerts` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `stock_movements` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `streaks_historico` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `streaks_usuarios` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `suppliers` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `tarefas` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `trocas_devolucoes` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `xp_historico` | tenant_isolation | ALL | public | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `tenant_members` | tenant_members_auth_hook_072 | SELECT | supabase_auth_admin | permissive | `true` |  |
| `integration_logs` | integration_logs_read_admin | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `ajustes_estoque` | Solicitante ve o proprio ajuste | SELECT | authenticated | permissive | `auth.uid() = operador_id` |  |
| `audit_log` | Usuario autenticado insere a propria auditoria | INSERT | authenticated | permissive |  | `auth.uid() = user_id` |
| `notifications` | Service role can manage all | ALL | public | permissive | `auth.role() = 'service_role'` |  |
| `audit_log` | Service role full access | ALL | public | permissive | `auth.role() = 'service_role'` |  |
| `inventory_counts` | Users can view counts | SELECT | public | permissive | `true` |  |
| `inventory_count_items` | Users can view count items | SELECT | public | permissive | `true` |  |
| `notifications` | Users can view own notifications | SELECT | public | permissive | `auth.uid() = user_id` |  |
| `notifications` | Users can update own notifications | UPDATE | public | permissive | `auth.uid() = user_id` |  |
| `notifications` | Service role can manage all notifications | ALL | public | permissive | `auth.role() = 'service_role'` |  |
| `inventory_counts` | Authenticated users can manage counts | ALL | public | permissive | `auth.role() = 'authenticated'` |  |
| `inventory_count_items` | Authenticated users can manage count items | ALL | public | permissive | `auth.role() = 'authenticated'` |  |
| `stock_reservations` | Authenticated users can manage reservations | ALL | public | permissive | `auth.role() = 'authenticated'` |  |
| `import_logs` | Admins can view all import logs | SELECT | public | permissive | `EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))` |  |
| `import_logs` | Users can view own imports | SELECT | public | permissive | `imported_by = auth.uid()` |  |
| `entity_versions` | Users can insert versions | INSERT | public | permissive |  | `auth.uid() = changed_by OR changed_by IS NULL` |
| `lotes` | Authenticated users can view lots | SELECT | authenticated | permissive | `true` |  |
| `inventario_ciclos` | Authenticated users can view inventory cycles | SELECT | authenticated | permissive | `true` |  |
| `inventario_contagens` | Authenticated users can view inventory counts | SELECT | authenticated | permissive | `true` |  |
| `inventario_config` | Authenticated users can view config | SELECT | authenticated | permissive | `true` |  |
| `inventario_config` | Admins can update config | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `recebimentos` | Operadores podem ver recebimentos | SELECT | authenticated | permissive | `true` |  |
| `recebimentos` | Operadores podem inserir recebimentos | INSERT | authenticated | permissive |  | `true` |
| `recebimentos` | Operadores podem atualizar recebimentos | UPDATE | authenticated | permissive | `true` |  |
| `triagens` | Todos podem ver triagens | SELECT | authenticated | permissive | `true` |  |
| `triagens` | Operadores podem inserir triagens | INSERT | authenticated | permissive |  | `true` |
| `triagens` | Operadores podem atualizar triagens | UPDATE | authenticated | permissive | `true` |  |
| `trocas_devolucoes` | Todos podem ver trocas | SELECT | authenticated | permissive | `true` |  |
| `trocas_devolucoes` | Operadores podem inserir trocas | INSERT | authenticated | permissive |  | `true` |
| `trocas_devolucoes` | Supervisores podem atualizar trocas | UPDATE | authenticated | permissive | `true` |  |
| `storage.objects` | Authenticated users can upload triagem photos | INSERT | authenticated | permissive |  | `bucket_id = 'triagem-fotos'` |
| `storage.objects` | Users can delete their own triagem photos | DELETE | authenticated | permissive | `bucket_id = 'triagem-fotos' AND auth.uid()::text = (storage.foldername(name))[1]` |  |
| `audit_log` | Admins can read audit_log | SELECT | public | permissive | `EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name IN ('admin', 'super_admin') )` |  |
| `audit_log` | System can insert audit_log | INSERT | public | permissive |  | `true` |
| `feature_flags` | Anyone can read feature_flags | SELECT | public | permissive | `active = true` |  |
| `feature_flags` | Admins can modify feature_flags | ALL | public | permissive | `EXISTS ( SELECT 1 FROM user_roles ur JOIN roles r ON ur.role_id = r.id WHERE ur.user_id = auth.uid() AND r.name = 'admin' )` |  |
| `saved_filters` | Users can view own filters | SELECT | public | permissive | `auth.uid() = user_id OR is_shared = true` |  |
| `saved_filters` | Users can insert own filters | INSERT | public | permissive |  | `auth.uid() = user_id` |
| `saved_filters` | Users can update own filters | UPDATE | public | permissive | `auth.uid() = user_id` |  |
| `saved_filters` | Users can delete own filters | DELETE | public | permissive | `auth.uid() = user_id` |  |
| `entity_versions` | Users can view versions | SELECT | public | permissive | `true` |  |
| `entity_versions` | System can insert versions | INSERT | public | permissive |  | `true` |
| `eventos_triagem` | Authenticated users can view triage events | SELECT | authenticated | permissive | `true` |  |
| `alertas_historico` | Authenticated users can view alerts | SELECT | authenticated | permissive | `true` |  |
| `tarefas` | Authenticated users can view tasks | SELECT | authenticated | permissive | `true` |  |
| `ondas_separacao` | Authenticated users can view waves | SELECT | authenticated | permissive | `true` |  |
| `rastreamento_historico` | Authenticated users can view tracking history | SELECT | authenticated | permissive | `true` |  |
| `metricas_operacionais` | Authenticated users can view metrics | SELECT | authenticated | permissive | `true` |  |
| `login_attempts` | Admins can view login attempts | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin'::public.app_role)` |  |
| `webauthn_challenges` | Users can read own unexpired challenges | SELECT | authenticated | permissive | `(auth.uid() = user_id) AND (expires_at > now())` |  |
| `login_logs` | System and users can insert login logs | INSERT | authenticated | permissive |  | `(auth.uid() = user_id) OR ((auth.jwt() ->> 'role'::text) = 'service_role'::text)` |
| `saved_filters` | Users can manage own saved filters | ALL | authenticated | permissive | `auth.uid() = user_id` | `auth.uid() = user_id` |
| `aprovacoes_movimentacao` | Admins and supervisors can update approvals | UPDATE | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `fornecedor_scores` | Authenticated users can view supplier scores | SELECT | authenticated | permissive | `true` |  |
| `fornecedor_scores` | Admins can manage supplier scores | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `relatorios_agendados` | Admins can manage scheduled reports | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `romaneio_itens` | Admins and supervisors can manage manifest items | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `comprovantes_entrega` | Admins and supervisors can manage delivery proofs | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `comprovantes_entrega` | Assigned drivers can view delivery proofs | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor') OR EXISTS ( SELECT 1 FROM public.romaneios r WHERE r.id = comprovantes_entrega.romaneio_id AND r.responsavel_id = auth.uid() )` |  |
| `nfe_documents` | Admins and supervisors can view nfe_documents | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `nfe_documents` | Admins and supervisors can insert nfe_documents | INSERT | authenticated | permissive |  | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `nfe_items` | Admins and supervisors can manage nfe_items | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `nfe_items` | Admins and supervisors can view nfe_items | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `conquistas_definicoes` | Authenticated users can view achievement definitions | SELECT | authenticated | permissive | `true` |  |
| `alertas_config` | Authenticated users can view alert config | SELECT | authenticated | permissive | `true` |  |
| `permissions` | Authenticated users can view permissions | SELECT | authenticated | permissive | `true` |  |
| `metas_kpi` | Authenticated users can view kpi goals | SELECT | authenticated | permissive | `true` |  |
| `desafios_diarios` | Authenticated users can view active daily challenges | SELECT | authenticated | permissive | `ativo = true` |  |
| `desafios_usuarios` | Users can view their own challenge progress | SELECT | authenticated | permissive | `auth.uid() = user_id` |  |
| `streaks_historico` | Users can view their own streak history | SELECT | authenticated | permissive | `auth.uid() = user_id` |  |
| `xp_historico` | Users can view their own XP history | SELECT | authenticated | permissive | `auth.uid() = user_id` |  |
| `passkey_credentials` | Users can view their own passkeys | SELECT | authenticated | permissive | `auth.uid() = user_id` |  |
| `produtividade_operador` | Users can view own productivity | SELECT | authenticated | permissive | `operador_id = auth.uid() OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `produtividade_operador` | Admins and supervisors can manage productivity | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `relatorios_agendados` | Admins and supervisors can view scheduled reports | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `metricas_operacionais` | Admins and supervisors can manage metrics | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `ondas_separacao` | Admins and supervisors can manage waves | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `romaneios` | Admins and supervisors can manage manifests | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `ocorrencias_perda` | Admins and supervisors can manage incidents | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `ocorrencias_perda` | Authenticated users can report incidents | INSERT | authenticated | permissive |  | `auth.uid() = reportado_por` |
| `custodia_transferencias` | Admins and supervisors can manage custody transfers | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `custodia_transferencias` | Operators can insert own custody transfers | INSERT | authenticated | permissive |  | `auth.uid() = operador_origem_id` |
| `estoque_posicao` | Admins and supervisors can manage stock positions | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `eventos_picking` | Admins and supervisors can manage picking events | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `eventos_picking` | Operators can insert own picking events | INSERT | authenticated | permissive |  | `auth.uid() = operador_id` |
| `eventos_triagem` | Admins and supervisors can manage triage events | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `eventos_triagem` | Operators can insert own triage events | INSERT | authenticated | permissive |  | `auth.uid() = operador_id` |
| `inventario_contagens` | Admins and supervisors can manage inventory counts | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `inventario_contagens` | Operators can insert and update own counts | UPDATE | authenticated | permissive | `contado_por = auth.uid() OR recontado_por = auth.uid()` |  |
| `tarefas` | Admins and supervisors can manage tasks | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `rastreamento_historico` | Admins and supervisors can manage tracking history | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `regras_ponto_pedido` | Admins and supervisors can manage reorder rules | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `posicoes_estoque` | Admins and supervisors can insert positions | INSERT | authenticated | permissive |  | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `posicoes_estoque` | Admins and supervisors can update positions | UPDATE | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `trocas_devolucoes` | Admins and supervisors can insert trocas_devolucoes | INSERT | authenticated | permissive |  | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `trocas_devolucoes` | Admins and supervisors can update trocas_devolucoes | UPDATE | authenticated | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `checkpoints_zona` | Authenticated users can insert own checkpoints | INSERT | authenticated | permissive |  | `auth.uid() = operador_id` |
| `aprovacoes_movimentacao` | Authenticated users can insert own approvals | INSERT | authenticated | permissive |  | `auth.uid() = solicitante_id` |
| `rastreamento_historico` | Users can insert own tracking history | INSERT | authenticated | permissive |  | `operador_id = auth.uid()` |
| `alertas_historico` | Admins and supervisors can insert alerts | INSERT | authenticated | permissive |  | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `comprovantes_entrega` | Assigned users can insert delivery proofs | INSERT | authenticated | permissive |  | `EXISTS ( SELECT 1 FROM public.romaneios r WHERE r.id = romaneio_id AND r.responsavel_id = auth.uid() ) OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `streaks_usuarios` | Users can view own streaks | SELECT | authenticated | permissive | `auth.uid() = user_id OR has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `notificacoes` | Users can update their own notifications | UPDATE | authenticated | permissive | `user_id = auth.uid()` |  |
| `conquistas_usuarios` | Users can view own achievements | SELECT | authenticated | permissive | `auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)` |  |
| `gamificacao_usuarios` | Users can view own gamification data | SELECT | authenticated | permissive | `auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)` |  |
| `role_permissions` | Admins and supervisors can view role permissions | SELECT | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)` |  |
| `notificacoes` | Users can insert own notifications | INSERT | authenticated | permissive |  | `user_id = auth.uid()` |
| `ocorrencias_perda` | Users can view relevant incidents | SELECT | authenticated | permissive | `reportado_por = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)` |  |
| `trocas_devolucoes` | Users can view relevant trocas_devolucoes | SELECT | authenticated | permissive | `aberto_por = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)` |  |
| `aprovacoes_movimentacao` | Users can view relevant approvals | SELECT | authenticated | permissive | `solicitante_id = auth.uid() OR aprovador_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)` |  |
| `query_telemetry` | Admins can manage telemetry | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `query_telemetry` | Authenticated users can insert own telemetry | INSERT | authenticated | permissive |  | `user_id = auth.uid()` |
| `storage.objects` | Users upload own triage photos | INSERT | authenticated | permissive |  | `bucket_id = 'triagem-fotos' AND (storage.foldername(name))[1] = (auth.uid())::text` |
| `storage.objects` | Users update own triage photos | UPDATE | authenticated | permissive | `bucket_id = 'triagem-fotos' AND (storage.foldername(name))[1] = (auth.uid())::text` | `bucket_id = 'triagem-fotos' AND (storage.foldername(name))[1] = (auth.uid())::text` |
| `user_roles` | Admins can insert roles | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin')` |
| `user_roles` | Admins can update roles | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `permissions` | Admins can manage permissions | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `query_telemetry` | Users can view own telemetry | SELECT | authenticated | permissive | `user_id = auth.uid()` |  |
| `user_roles` | Admins can delete roles | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `login_attempts` | Service role can manage login attempts | ALL | service_role | permissive | `true` | `true` |
| `nfe_documents` | Service role access nfe_documents | ALL | service_role | permissive | `true` | `true` |
| `password_reset_requests` | Users can create own reset requests | INSERT | authenticated | permissive |  | `auth.uid() = user_id AND user_email = (SELECT email FROM auth.users WHERE id = auth.uid())` |
| `password_reset_requests` | Admins can update reset requests | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `passkey_credentials` | Users can delete their own passkeys | DELETE | authenticated | permissive | `auth.uid() = user_id` |  |
| `passkey_credentials` | Service role can manage passkeys | ALL | service_role | permissive | `true` | `true` |
| `webauthn_challenges` | Service role can manage challenges | ALL | service_role | permissive | `true` | `true` |
| `storage.objects` | Users can view own triagem photos | SELECT | authenticated | permissive | `bucket_id = 'triagem-fotos' AND (storage.foldername(name))[1] = (auth.uid())::text` |  |
| `storage.objects` | Admins can view all triagem photos | SELECT | authenticated | permissive | `bucket_id = 'triagem-fotos' AND ( public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') )` |  |
| `alertas_config` | Admins can manage alertas_config | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `conquistas_definicoes` | Admins can manage conquistas | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `desafios_diarios` | Admins can manage desafios | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `geo_whitelist` | Admins can manage geo_whitelist | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `metas_kpi` | Admins can manage KPI targets | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `role_permissions` | Admins can manage role_permissions | ALL | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` | `public.has_role(auth.uid(), 'admin')` |
| `romaneio_itens` | Authorized users can view manifest items | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') OR EXISTS ( SELECT 1 FROM public.romaneios r WHERE r.id = romaneio_id AND r.responsavel_id = auth.uid() )` |  |
| `notificacoes` | Users can read own notifications | SELECT | authenticated | permissive | `user_id = auth.uid() OR ( user_id IS NULL AND ( public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor') ) )` |  |
| `tarefas` | Operators can update own tasks | UPDATE | authenticated | permissive | `operador_id = auth.uid()` | `operador_id = auth.uid()` |
| `login_attempts` | login_attempts_deny_insert | INSERT | authenticated | permissive |  | `false` |
| `login_attempts` | login_attempts_deny_update | UPDATE | authenticated | permissive | `false` | `false` |
| `login_attempts` | login_attempts_deny_delete | DELETE | authenticated | permissive | `false` |  |
| `login_attempts` | login_attempts_deny_anon_all | ALL | anon | permissive | `false` | `false` |
| `desafios_usuarios` | Usuários podem ver seus próprios desafios | SELECT | public | permissive | `auth.uid() = user_id` |  |
| `desafios_usuarios` | Usuários podem atualizar seus próprios desafios | UPDATE | public | permissive | `auth.uid() = user_id` |  |
| `gamificacao_transacoes` | Usuários veem suas próprias transações | SELECT | public | permissive | `auth.uid() = user_id` |  |
| `gamificacao_transacoes` | Usuários podem comprar itens | INSERT | public | permissive |  | `auth.uid() = user_id` |
| `orders` | Gestão para supervisores e admins | ALL | public | permissive | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor'))` |  |
| `ajustes_estoque` | Ajustes são visíveis para admins e supervisores | SELECT | public | permissive | `EXISTS ( SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'supervisor') )` |  |
| `ajustes_estoque` | Qualquer operador autenticado pode criar pedido de ajuste | INSERT | public | permissive |  | `auth.uid() = operador_id` |
| `produtos` | Users can view products | SELECT | authenticated | permissive | `true` |  |
| `estoque_posicao` | Users can view stock positions | SELECT | authenticated | permissive | `true` |  |
| `produtos` | Admins and supervisors can insert products | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `produtos` | Admins and supervisors can update products | UPDATE | public | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `lotes` | Admins and supervisors can insert lots | INSERT | public | permissive |  | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |
| `lotes` | Admins and supervisors can update lots | UPDATE | public | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `eventos_triagem` | Admins and supervisors can delete triage | DELETE | public | permissive | `has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'supervisor')` |  |
| `setores_checkpoint` | Users can view checkpoints | SELECT | authenticated | permissive | `true` |  |
| `setores_checkpoint` | Admins can manage checkpoints | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `recuperacao_materiais` | Users can view recuperacao | SELECT | authenticated | permissive | `true` |  |
| `recuperacao_materiais` | Admins can manage recuperacao | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `metricas_dashboard` | Admins can manage metrics dashboard | ALL | authenticated | permissive | `has_role(auth.uid(), 'admin'::app_role)` |  |
| `categorias` | categorias_select_all | SELECT | authenticated | permissive | `true` |  |
| `categorias` | categorias_insert_supervisor_admin | INSERT | authenticated | permissive |  | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor'))` |
| `categorias` | categorias_update_supervisor_admin | UPDATE | authenticated | permissive | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor'))` |  |
| `categorias` | categorias_delete_admin | DELETE | authenticated | permissive | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')` |  |
| `armazens` | armazens_select_all | SELECT | authenticated | permissive | `true` |  |
| `armazens` | armazens_insert_admin | INSERT | authenticated | permissive |  | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')` |
| `armazens` | armazens_update_admin | UPDATE | authenticated | permissive | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')` |  |
| `armazens` | armazens_delete_admin | DELETE | authenticated | permissive | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')` |  |
| `clientes` | clientes_insert_supervisor_admin | INSERT | authenticated | permissive |  | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor'))` |
| `clientes` | clientes_update_supervisor_admin | UPDATE | authenticated | permissive | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor'))` |  |
| `clientes` | clientes_delete_admin | DELETE | authenticated | permissive | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')` |  |
| `serial_numbers` | serial_numbers_select_all | SELECT | authenticated | permissive | `true` |  |
| `serial_numbers` | serial_numbers_insert_operador_supervisor_admin | INSERT | authenticated | permissive |  | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor','operador'))` |
| `serial_numbers` | serial_numbers_update_admin_supervisor | UPDATE | authenticated | permissive | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor'))` |  |
| `serial_numbers` | serial_numbers_delete_admin_supervisor | DELETE | authenticated | permissive | `EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin','supervisor'))` |  |
| … +141 linhas — lista completa em `context.json` | | | | | | |

## C. Restrições de dados (obrigatório / único / default / CHECK / FK / calculada)

| Tabela | Coluna | Regra |
|---|---|---|
| `gamificacao_usuarios` | `id` | PK; default gen_random_uuid() |
| `gamificacao_usuarios` | `user_id` | obrigatório; FK → users.id ON DELETE CASCADE |
| `gamificacao_usuarios` | `xp_total` | default 0 |
| `gamificacao_usuarios` | `nivel` | default 1 |
| `gamificacao_usuarios` | `xp_proximo_nivel` | default 100 |
| `gamificacao_usuarios` | `created_at` | default now() |
| `gamificacao_usuarios` | `updated_at` | default now() |
| `gamificacao_usuarios` | `pontos` | default 0 |
| `gamificacao_usuarios` | `tenant_id` | obrigatório |
| `gamificacao_usuarios` | `(tabela)` | UNIQUE(user_id) |
| `streaks_usuarios` | `id` | PK; default gen_random_uuid() |
| `streaks_usuarios` | `user_id` | obrigatório; FK → users.id ON DELETE CASCADE |
| `streaks_usuarios` | `streak_atual` | default 0 |
| `streaks_usuarios` | `streak_recorde` | default 0 |
| `streaks_usuarios` | `xp_bonus_coletado` | default 0 |
| `streaks_usuarios` | `created_at` | default now() |
| `streaks_usuarios` | `updated_at` | default now() |
| `streaks_usuarios` | `tenant_id` | obrigatório |
| `streaks_usuarios` | `(tabela)` | UNIQUE(user_id) |
| `agv_devices` | `id` | PK; default gen_random_uuid() |
| `agv_devices` | `serial_number` | obrigatório; único |
| `agv_devices` | `manufacturer` | obrigatório |
| `agv_devices` | `protocol` | default 'vda5050'; CHECK protocol IN ('vda5050','rest','mqtt','custom') |
| `agv_devices` | `status` | default 'offline'; CHECK status IN ('offline','idle','busy','error','maintenance') |
| `agv_devices` | `battery_pct` | CHECK battery_pct IS NULL OR (battery_pct BETWEEN 0 AND 100) |
| `agv_devices` | `metadata` | default '{}'::jsonb |
| `agv_devices` | `ativo` | default true |
| `agv_devices` | `created_at` | default now() |
| `agv_devices` | `updated_at` | default now() |
| `agv_devices` | `tenant_id` | obrigatório |
| `agv_missions` | `id` | PK; default gen_random_uuid() |
| `agv_missions` | `device_id` | FK → agv_devices.id ON DELETE SET NULL |
| `agv_missions` | `mission_type` | obrigatório; CHECK mission_type IN ('pickup','dropoff','transfer','charge','custom') |
| `agv_missions` | `destino` | obrigatório |
| `agv_missions` | `nodes` | default '[]'::jsonb |
| `agv_missions` | `actions` | default '[]'::jsonb |
| `agv_missions` | `prioridade` | default 5; CHECK prioridade BETWEEN 1 AND 10 |
| `agv_missions` | `status` | default 'queued'; CHECK status IN ('queued','dispatched','running','paused','completed','failed','cancelled') |
| `agv_missions` | `progresso_pct` | default 0; CHECK progresso_pct BETWEEN 0 AND 100 |
| `agv_missions` | `requested_by` | FK → users.id ON DELETE SET NULL |
| `agv_missions` | `created_at` | default now() |
| `agv_missions` | `updated_at` | default now() |
| `agv_missions` | `tenant_id` | obrigatório |
| `ajustes_estoque` | `id` | PK; default gen_random_uuid() |
| `ajustes_estoque` | `produto_id` | obrigatório; FK → produtos.id |
| `ajustes_estoque` | `lote_id` | FK → lotes.id |
| `ajustes_estoque` | `posicao_id` | FK → posicoes_estoque.id |
| `ajustes_estoque` | `quantidade_anterior` | obrigatório |
| `ajustes_estoque` | `quantidade_nova` | obrigatório |
| `ajustes_estoque` | `diferenca` | CALCULADA = quantidade_nova - quantidade_anterior |
| `ajustes_estoque` | `motivo` | obrigatório |
| `ajustes_estoque` | `status` | default 'pendente' |
| `ajustes_estoque` | `operador_id` | obrigatório; FK → users.id |
| `ajustes_estoque` | `aprovado_por` | FK → users.id |
| `ajustes_estoque` | `created_at` | default now() |
| `ajustes_estoque` | `updated_at` | default now() |
| `ajustes_estoque` | `tenant_id` | obrigatório |
| `ajustes_estoque` | `(tabela)` | constraint ck_ajustes_status CHECK (status IN ('pendente', 'aprovado', 'rejeitado')) NOT VALID |
| `ajustes_estoque` | `(tabela)` | constraint ck_ajustes_motivo CHECK (motivo IN ('perda', 'quebra', 'correcao', 'inventario', 'vencimento')) NOT VALID |
| `ajustes_estoque` | `(tabela)` | constraint ck_ajustes_qtd CHECK (quantidade_anterior >= 0 AND quantidade_nova >= 0) NOT VALID |
| `alertas_config` | `id` | PK; default gen_random_uuid() |
| `alertas_config` | `tipo` | obrigatório |
| `alertas_config` | `ativo` | default true |
| `alertas_config` | `severidade` | default 'aviso' |
| `alertas_config` | `notificar_email` | default false |
| `alertas_config` | `notificar_push` | default true |
| `alertas_config` | `created_at` | default now() |
| `alertas_config` | `updated_at` | default now() |
| `alertas_config` | `tenant_id` | obrigatório |
| `alertas_config` | `(tabela)` | UNIQUE(tipo) |
| `alertas_historico` | `id` | PK; default gen_random_uuid() |
| `alertas_historico` | `tipo` | obrigatório |
| `alertas_historico` | `severidade` | obrigatório |
| `alertas_historico` | `status` | default 'ativo' |
| `alertas_historico` | `titulo` | obrigatório |
| `alertas_historico` | `mensagem` | obrigatório |
| `alertas_historico` | `produto_id` | FK → produtos.id |
| `alertas_historico` | `posicao_id` | FK → posicoes_estoque.id |
| `alertas_historico` | `lote_id` | FK → lotes.id |
| `alertas_historico` | `reconhecido_por` | FK → profiles.id |
| `alertas_historico` | `resolvido_por` | FK → profiles.id |
| `alertas_historico` | `created_at` | default now() |
| `alertas_historico` | `updated_at` | default now() |
| `alertas_historico` | `tenant_id` | obrigatório |
| `analytics_events` | `id` | PK; default gen_random_uuid() |
| `analytics_events` | `user_id` | FK → users.id |
| `analytics_events` | `event` | obrigatório |
| `analytics_events` | `properties` | default '{}'::jsonb |
| `analytics_events` | `timestamp` | default timezone('utc'::text |
| `aprovacoes_movimentacao` | `id` | PK; default gen_random_uuid() |
| `aprovacoes_movimentacao` | `tipo` | default 'ajuste' |
| `aprovacoes_movimentacao` | `produto_id` | FK → produtos.id |
| `aprovacoes_movimentacao` | `lote_id` | FK → lotes.id |
| `aprovacoes_movimentacao` | `posicao_id` | FK → posicoes_estoque.id |
| `aprovacoes_movimentacao` | `quantidade` | default 0 |
| `aprovacoes_movimentacao` | `solicitante_id` | obrigatório |
| `aprovacoes_movimentacao` | `status` | default 'pendente' |
| `aprovacoes_movimentacao` | `data_solicitacao` | default now() |
| `aprovacoes_movimentacao` | `created_at` | default now() |
| `aprovacoes_movimentacao` | `updated_at` | default now() |
| `aprovacoes_movimentacao` | `tenant_id` | obrigatório |
| `armazens` | `id` | PK; default gen_random_uuid() |
| `armazens` | `codigo` | obrigatório; único |
| `armazens` | `nome` | obrigatório |
| `armazens` | `ativo` | default true |
| `armazens` | `created_at` | default now() |
| `armazens` | `updated_at` | default now() |
| `armazens` | `tenant_id` | obrigatório |
| `audit_log` | `id` | PK; default gen_random_uuid() |
| `audit_log` | `user_id` | FK → users.id |
| `audit_log` | `action` | obrigatório |
| `audit_log` | `entity_type` | obrigatório |
| `audit_log` | `metadata` | default '{}'::jsonb |
| `audit_log` | `created_at` | default now() |
| `audit_log` | `tenant_id` | obrigatório |
| `cadastros_contatos` | `id` | PK; default gen_random_uuid() |
| `cadastros_contatos` | `tenant_id` | default public.effective_tenant_id(); FK → tenants.id on delete restrict |
| `cadastros_contatos` | `origem` | obrigatório; CHECK origem in ('singu') |
| `cadastros_contatos` | `origem_id` | obrigatório |
| `cadastros_contatos` | `empresa_origem_id` | obrigatório |
| `cadastros_contatos` | `nome` | obrigatório |
| `cadastros_contatos` | `ativo` | default true |
| `cadastros_contatos` | `sincronizado_em` | default now() |
| `cadastros_contatos` | `created_at` | default now() |
| `cadastros_contatos` | `updated_at` | default now() |
| `cadastros_contatos` | `(tabela)` | constraint cadastros_contatos_origem_unica unique (origem, origem_id) |
| `cadastros_parceiros` | `id` | PK; default gen_random_uuid() |
| `cadastros_parceiros` | `tenant_id` | default public.effective_tenant_id(); FK → tenants.id on delete restrict |
| `cadastros_parceiros` | `origem` | obrigatório; CHECK origem in ('singu') |
| `cadastros_parceiros` | `origem_id` | obrigatório |
| `cadastros_parceiros` | `papel` | obrigatório; CHECK papel in ('cliente', 'fornecedor', 'transportadora') |
| `cadastros_parceiros` | `nome` | obrigatório |
| `cadastros_parceiros` | `ativo` | default true |
| `cadastros_parceiros` | `sincronizado_em` | default now() |
| `cadastros_parceiros` | `created_at` | default now() |
| `cadastros_parceiros` | `updated_at` | default now() |
| `cadastros_parceiros` | `(tabela)` | constraint cadastros_parceiros_origem_unica unique (origem, origem_id, papel) |
| `categorias` | `id` | PK; default gen_random_uuid() |
| `categorias` | `codigo` | obrigatório; único |
| `categorias` | `nome` | obrigatório |
| `categorias` | `ativo` | default true |
| `categorias` | `created_at` | default now() |
| `categorias` | `updated_at` | default now() |
| `categorias` | `tenant_id` | obrigatório |
| `checkpoints_zona` | `id` | PK; default gen_random_uuid() |
| `checkpoints_zona` | `produto_id` | FK → produtos.id |
| `checkpoints_zona` | `lote_id` | FK → lotes.id |
| `checkpoints_zona` | `quantidade` | default 1 |
| `checkpoints_zona` | `zona` | obrigatório |
| `checkpoints_zona` | `tipo` | default 'entrada' |
| `checkpoints_zona` | `operador_id` | obrigatório |
| `checkpoints_zona` | `posicao_id` | FK → posicoes_estoque.id |
| `checkpoints_zona` | `created_at` | default now() |
| `checkpoints_zona` | `tenant_id` | obrigatório |
| `clientes` | `id` | PK; default gen_random_uuid() |
| `clientes` | `codigo` | obrigatório; único |
| `clientes` | `nome` | obrigatório |
| `clientes` | `ativo` | default true |
| `clientes` | `created_at` | default now() |
| `clientes` | `updated_at` | default now() |
| `clientes` | `tenant_id` | obrigatório |
| `colaboradores_espelho` | `id` | PK; default gen_random_uuid() |
| `colaboradores_espelho` | `origem` | obrigatório; CHECK origem in ('dp') |
| `colaboradores_espelho` | `origem_id` | obrigatório |
| `colaboradores_espelho` | `empresa_origem_id` | obrigatório |
| `colaboradores_espelho` | `nome` | obrigatório |
| `colaboradores_espelho` | `ativo` | default true |
| `colaboradores_espelho` | `sincronizado_em` | default now() |
| `colaboradores_espelho` | `created_at` | default now() |
| `colaboradores_espelho` | `updated_at` | default now() |
| `colaboradores_espelho` | `(tabela)` | constraint colaboradores_espelho_origem_unica unique (origem, origem_id) |
| `comprovantes_entrega` | `id` | PK; default gen_random_uuid() |
| `comprovantes_entrega` | `romaneio_id` | obrigatório; FK → romaneios.id |
| `comprovantes_entrega` | `romaneio_item_id` | FK → romaneio_itens.id |
| `comprovantes_entrega` | `status` | default 'pendente' |
| `comprovantes_entrega` | `created_at` | default now() |
| `comprovantes_entrega` | `updated_at` | default now() |
| `comprovantes_entrega` | `tenant_id` | obrigatório |
| `conquistas_definicoes` | `id` | PK; default gen_random_uuid() |
| `conquistas_definicoes` | `codigo` | obrigatório; único |
| `conquistas_definicoes` | `nome` | obrigatório |
| `conquistas_definicoes` | `descricao` | obrigatório |
| `conquistas_definicoes` | `icone` | default 'Trophy' |
| `conquistas_definicoes` | `raridade` | default 'comum'; CHECK raridade IN ('comum', 'raro', 'epico', 'lendario') |
| `conquistas_definicoes` | `categoria` | default 'geral'; CHECK categoria IN ('produtividade', 'qualidade', 'consistencia', 'especial', 'sazonal') |
| `conquistas_definicoes` | `pontos` | default 10 |
| `conquistas_definicoes` | `criterio` | obrigatório |
| `conquistas_definicoes` | `ativo` | default true |
| `conquistas_definicoes` | `created_at` | default now() |
| `conquistas_definicoes` | `tenant_id` | obrigatório |
| `conquistas_usuarios` | `id` | PK; default gen_random_uuid() |
| `conquistas_usuarios` | `user_id` | obrigatório; FK → users.id ON DELETE CASCADE |
| `conquistas_usuarios` | `conquista_id` | obrigatório; FK → conquistas_definicoes.id ON DELETE CASCADE |
| `conquistas_usuarios` | `progresso` | default 0 |
| `conquistas_usuarios` | `desbloqueada` | default false |
| `conquistas_usuarios` | `created_at` | default now() |
| `conquistas_usuarios` | `updated_at` | default now() |
| `conquistas_usuarios` | `tenant_id` | obrigatório |
| `conquistas_usuarios` | `(tabela)` | UNIQUE(user_id, conquista_id) |
| `convites_usuario` | `id` | PK; default gen_random_uuid() |
| `convites_usuario` | `email` | obrigatório |
| `convites_usuario` | `role` | default 'operador' |
| `convites_usuario` | `convidado_por` | FK → users.id ON DELETE SET NULL |
| `convites_usuario` | `criado_em` | default now() |
| `custodia_transferencias` | `id` | PK; default gen_random_uuid() |
| `custodia_transferencias` | `produto_id` | FK → produtos.id |
| `custodia_transferencias` | `lote_id` | FK → lotes.id |
| `custodia_transferencias` | `quantidade` | default 1 |
| `custodia_transferencias` | `operador_origem_id` | obrigatório |
| `custodia_transferencias` | `operador_destino_id` | obrigatório |
| `custodia_transferencias` | `zona_origem` | obrigatório |
| `custodia_transferencias` | `zona_destino` | obrigatório |
| `custodia_transferencias` | `assinatura_origem` | default false |
| `custodia_transferencias` | `assinatura_destino` | default false |
| `custodia_transferencias` | `status` | default 'pendente' |
| `custodia_transferencias` | `created_at` | default now() |
| `custodia_transferencias` | `tenant_id` | obrigatório |
| `db_health_snapshots` | `id` | PK; default gen_random_uuid() |
| `db_health_snapshots` | `wal_bytes` | default 0 |
| `db_health_snapshots` | `xact_commit` | default 0 |
| `db_health_snapshots` | `xact_rollback` | default 0 |
| `db_health_snapshots` | `deadlocks` | default 0 |
| `db_health_snapshots` | `created_at` | default now() |
| `desafios_diarios` | `id` | PK; default gen_random_uuid() |
| `desafios_diarios` | `titulo` | obrigatório |
| `desafios_diarios` | `descricao` | obrigatório |
| `desafios_diarios` | `tipo` | obrigatório |
| `desafios_diarios` | `meta` | obrigatório |
| `desafios_diarios` | `xp_recompensa` | default 50 |
| `desafios_diarios` | `dificuldade` | default 'normal'; CHECK dificuldade IN ('facil', 'normal', 'dificil') |
| `desafios_diarios` | `data_ativo` | obrigatório |
| `desafios_diarios` | `ativo` | default true |
| `desafios_diarios` | `created_at` | default now() |
| `desafios_diarios` | `tenant_id` | obrigatório |
| `desafios_usuarios` | `id` | PK; default gen_random_uuid() |
| `desafios_usuarios` | `user_id` | obrigatório; FK → users.id ON DELETE CASCADE |
| `desafios_usuarios` | `desafio_id` | obrigatório; FK → desafios_diarios.id ON DELETE CASCADE |
| `desafios_usuarios` | `progresso` | default 0 |
| `desafios_usuarios` | `concluido` | default false |
| `desafios_usuarios` | `xp_coletado` | default false |
| `desafios_usuarios` | `created_at` | default now() |
| `desafios_usuarios` | `updated_at` | default now() |
| `desafios_usuarios` | `tenant_id` | obrigatório |
| `desafios_usuarios` | `(tabela)` | UNIQUE(user_id, desafio_id) |
| `entity_versions` | `id` | PK; default gen_random_uuid() |
| `entity_versions` | `tenant_id` | default public.effective_tenant_id() |
| `entity_versions` | `entity_type` | obrigatório |
| `entity_versions` | `entity_id` | obrigatório |
| `entity_versions` | `version_number` | obrigatório; CHECK version_number > 0 |
| `entity_versions` | `data` | obrigatório |
| `entity_versions` | `changed_by` | FK → users.id on delete set null |
| `entity_versions` | `changed_at` | default now() |
| `entity_versions` | `change_type` | default 'update'; CHECK change_type in ('create', 'update', 'restore') |
| `entity_versions` | `(tabela)` | constraint entity_versions_unica unique (entity_type, entity_id, version_number) |
| `estoque_posicao` | `id` | PK; default gen_random_uuid() |
| `estoque_posicao` | `posicao_id` | obrigatório; FK → posicoes_estoque.id ON DELETE CASCADE |
| `estoque_posicao` | `produto_id` | obrigatório; FK → produtos.id ON DELETE CASCADE |
| `estoque_posicao` | `lote_id` | FK → lotes.id ON DELETE SET NULL |
| `estoque_posicao` | `quantidade` | default 0 |
| `estoque_posicao` | `data_entrada` | default now() |
| `estoque_posicao` | `created_at` | default now() |
| `estoque_posicao` | `updated_at` | default now() |
| `estoque_posicao` | `version` | default 1 |
| `estoque_posicao` | `tenant_id` | obrigatório |
| `estoque_posicao` | `(tabela)` | UNIQUE(posicao_id, produto_id, lote_id) |
| `estoque_posicao` | `(tabela)` | constraint estoque_posicao_posicao_id_produto_id_lote_id_key unique nulls not distinct (posicao_id, produto_id, lote_id) |
| `estoque_posicao` | `(tabela)` | constraint ck_estoque_posicao_qtd_nao_negativa CHECK (quantidade >= 0) NOT VALID |
| `eventos_picking` | `id` | PK; default gen_random_uuid() |
| `eventos_picking` | `tarefa_id` | FK → tarefas.id |
| `eventos_picking` | `operador_id` | FK → profiles.id |
| `eventos_picking` | `produto_id` | FK → produtos.id |
| `eventos_picking` | `posicao_id` | FK → posicoes_estoque.id |
| `eventos_picking` | `quantidade_solicitada` | obrigatório |
| `eventos_picking` | `quantidade_separada` | obrigatório |
| `eventos_picking` | `correto` | default true |
| `eventos_picking` | `data_inicio` | default now() |
| `eventos_picking` | `created_at` | default now() |
| `eventos_picking` | `tenant_id` | obrigatório |
| `eventos_triagem` | `id` | PK; default gen_random_uuid() |
| `eventos_triagem` | `produto_id` | FK → produtos.id |
| `eventos_triagem` | `lote_id` | FK → lotes.id |
| `eventos_triagem` | `operador_id` | FK → profiles.id |
| `eventos_triagem` | `data_inicio` | default now() |
| `eventos_triagem` | `created_at` | default now() |
| `eventos_triagem` | `fotos` | default '{}' |
| `eventos_triagem` | `fila` | default 'programada' |
| `eventos_triagem` | `updated_at` | default now() |
| `eventos_triagem` | `repescagem` | obrigatório |
| `eventos_triagem` | `tenant_id` | obrigatório |
| `feature_flags` | `key` | PK |
| `feature_flags` | `enabled` | default false |
| `feature_flags` | `active` | default true |
| `feature_flags` | `updated_at` | default now() |
| `feature_flags` | `updated_by` | FK → users.id on delete set null |
| `feature_flags` | `(tabela)` | constraint feature_flags_key_formato check (key ~ '^[a-z][a-z0-9._-]{2,63}$') |
| `fornecedor_scores` | `id` | PK; default gen_random_uuid() |
| `fornecedor_scores` | `fornecedor` | obrigatório |
| `fornecedor_scores` | `total_entregas` | default 0 |
| `fornecedor_scores` | `entregas_conformes` | default 0 |
| `fornecedor_scores` | `entregas_divergentes` | default 0 |
| … +675 linhas — lista completa em `context.json` | | |

## D. Automações no banco (triggers e funções — regras que rodam sozinhas)

| Trigger | Quando | Tabela | Executa | Condição |
|---|---|---|---|---|
| trg_armazens_updated_at | BEFORE UPDATE | `armazens` | `update_updated_at_column` |  |
| trg_categorias_updated_at | BEFORE UPDATE | `categorias` | `update_updated_at_column` |  |
| trg_clientes_updated_at | BEFORE UPDATE | `clientes` | `update_updated_at_column` |  |
| trg_serial_numbers_updated_at | BEFORE UPDATE | `serial_numbers` | `update_updated_at_column` |  |
| trg_valida_lotes_romaneio_ativacao | BEFORE INSERT OR UPDATE OF STATUS | `romaneios` | `valida_lotes_romaneio_ativacao` |  |
| trg_estoque_posicao_fill_tenant | BEFORE INSERT | `estoque_posicao` | `tg_estoque_posicao_fill_tenant` |  |
| trg_rastreamento_fill_tenant | BEFORE INSERT | `rastreamento_historico` | `tg_rastreamento_fill_tenant` |  |
| trigger_saved_filters_updated_at | BEFORE UPDATE | `saved_filters` | `update_saved_filters_updated_at` |  |
| trigger_single_default_filter | BEFORE INSERT OR UPDATE OF IS_DEFAULT | `saved_filters` | `ensure_single_default_filter` | `NEW.is_default = true` |
| update_profiles_updated_at | BEFORE UPDATE | `profiles` | `update_updated_at_column` |  |
| update_estoque_posicao_updated_at | BEFORE UPDATE | `estoque_posicao` | `update_updated_at_column` |  |
| update_inventario_ciclos_updated_at | BEFORE UPDATE | `inventario_ciclos` | `update_updated_at_column` |  |
| update_inventario_contagens_updated_at | BEFORE UPDATE | `inventario_contagens` | `update_updated_at_column` |  |
| update_ondas_separacao_updated_at | BEFORE UPDATE | `ondas_separacao` | `update_updated_at_column` |  |
| update_tarefas_updated_at | BEFORE UPDATE | `tarefas` | `update_updated_at_column` |  |
| update_produtividade_operador_updated_at | BEFORE UPDATE | `produtividade_operador` | `update_updated_at_column` |  |
| update_alertas_config_updated_at | BEFORE UPDATE | `alertas_config` | `update_updated_at_column` |  |
| update_alertas_historico_updated_at | BEFORE UPDATE | `alertas_historico` | `update_updated_at_column` |  |
| update_regras_ponto_pedido_updated_at | BEFORE UPDATE | `regras_ponto_pedido` | `update_updated_at_column` |  |
| update_metricas_operacionais_updated_at | BEFORE UPDATE | `metricas_operacionais` | `update_updated_at_column` |  |
| update_metas_kpi_updated_at | BEFORE UPDATE | `metas_kpi` | `update_updated_at_column` |  |
| update_romaneios_updated_at | BEFORE UPDATE | `romaneios` | `update_updated_at_column` |  |
| update_comprovantes_entrega_updated_at | BEFORE UPDATE | `comprovantes_entrega` | `update_updated_at_column` |  |
| update_gamificacao_usuarios_updated_at | BEFORE UPDATE | `gamificacao_usuarios` | `update_gamificacao_updated_at` |  |
| update_conquistas_usuarios_updated_at | BEFORE UPDATE | `conquistas_usuarios` | `update_gamificacao_updated_at` |  |
| update_streaks_usuarios_updated_at | BEFORE UPDATE | `streaks_usuarios` | `update_gamificacao_updated_at` |  |
| update_desafios_usuarios_updated_at | BEFORE UPDATE | `desafios_usuarios` | `update_gamificacao_updated_at` |  |
| trigger_xp_on_triagem_complete | AFTER INSERT OR UPDATE | `eventos_triagem` | `trigger_xp_triagem_completa` |  |
| trigger_xp_on_tarefa_complete | AFTER INSERT OR UPDATE | `tarefas` | `trigger_xp_tarefa_completa` |  |
| trigger_conquistas_on_xp | AFTER INSERT | `xp_historico` | `trigger_atualizar_conquistas` |  |
| update_recebimentos_updated_at | BEFORE UPDATE | `recebimentos` | `update_updated_at_column` |  |
| update_triagens_updated_at | BEFORE UPDATE | `triagens` | `update_updated_at_column` |  |
| trigger_xp_on_triagem | AFTER UPDATE | `triagens` | `trigger_xp_triagem` |  |
| update_trocas_updated_at | BEFORE UPDATE | `trocas_devolucoes` | `update_updated_at_column` |  |
| trigger_desafios_on_xp | AFTER INSERT | `xp_historico` | `trigger_atualizar_desafios` |  |
| update_trocas_devolucoes_updated_at | BEFORE UPDATE | `trocas_devolucoes` | `update_updated_at_column` |  |
| trigger_notificacao_lote_status | AFTER UPDATE | `lotes` | `trigger_notificacao_recebimento` |  |
| trigger_feature_flags_updated_at | BEFORE UPDATE | `feature_flags` | `update_feature_flags_updated_at` |  |
| saved_filters_updated_at | BEFORE UPDATE | `saved_filters` | `update_saved_filters_updated_at` |  |
| update_ocorrencias_updated_at | BEFORE UPDATE | `ocorrencias_perda` | `update_updated_at_column` |  |
| trg_lotes_version | BEFORE UPDATE | `lotes` | `increment_version` |  |
| trg_estoque_posicao_version | BEFORE UPDATE | `estoque_posicao` | `increment_version` |  |
| trg_tarefas_version | BEFORE UPDATE | `tarefas` | `increment_version` |  |
| trg_ondas_separacao_version | BEFORE UPDATE | `ondas_separacao` | `increment_version` |  |
| trg_romaneios_version | BEFORE UPDATE | `romaneios` | `increment_version` |  |
| trg_inventario_contagens_version | BEFORE UPDATE | `inventario_contagens` | `increment_version` |  |
| update_nfe_documents_updated_at | BEFORE UPDATE | `nfe_documents` | `update_updated_at_column` |  |
| update_orders_updated_at | BEFORE UPDATE | `orders` | `update_updated_at_column` |  |
| update_ajustes_estoque_updated_at | BEFORE UPDATE | `ajustes_estoque` | `update_updated_at_column` |  |
| trigger_aplicar_ajuste_estoque | AFTER UPDATE | `ajustes_estoque` | `aplicar_ajuste_estoque` | `OLD.status IS DISTINCT FROM NEW.status` |
| tr_log_posicao_status | AFTER UPDATE OF STATUS | `posicoes_estoque` | `log_posicao_status_change` |  |
| tr_posicoes_estoque_updated_at | BEFORE UPDATE | `posicoes_estoque` | `update_updated_at_column` |  |
| tr_produtos_updated_at | BEFORE UPDATE | `produtos` | `update_updated_at_column` |  |
| tr_lotes_updated_at | BEFORE UPDATE | `lotes` | `update_updated_at_column` |  |
| tr_eventos_triagem_updated_at | BEFORE UPDATE | `eventos_triagem` | `update_updated_at_column` |  |
| update_categorias_updated_at | BEFORE UPDATE | `categorias` | `update_updated_at_column` |  |
| update_armazens_updated_at | BEFORE UPDATE | `armazens` | `update_updated_at_column` |  |
| update_clientes_updated_at | BEFORE UPDATE | `clientes` | `update_updated_at_column` |  |
| update_serial_numbers_updated_at | BEFORE UPDATE | `serial_numbers` | `update_updated_at_column` |  |
| update_quality_inspections_updated_at | BEFORE UPDATE | `quality_inspections` | `update_updated_at_column` |  |
| trg_job_queue_updated_at | BEFORE UPDATE | `job_queue` | `update_updated_at_column` |  |
| trg_audit_ajustes_estoque | AFTER INSERT OR UPDATE OR DELETE | `ajustes_estoque` | `audit_sensitive_row_change` |  |
| trg_audit_orders | AFTER INSERT OR UPDATE OR DELETE | `orders` | `audit_sensitive_row_change` |  |
| trg_audit_gamificacao_transacoes | AFTER INSERT OR UPDATE OR DELETE | `gamificacao_transacoes` | `audit_sensitive_row_change` |  |
| trg_tenants_updated_at | BEFORE UPDATE | `tenants` | `update_updated_at_column` |  |
| agv_devices_updated | BEFORE UPDATE | `agv_devices` | `update_updated_at_column` |  |
| agv_missions_updated | BEFORE UPDATE | `agv_missions` | `update_updated_at_column` |  |
| trg_sync_member_role | AFTER INSERT OR UPDATE OF PAPEL | `tenant_members` | `sync_member_role_to_user_roles` |  |
| on_auth_user_created | AFTER INSERT | `auth.users` | `handle_new_user` |  |
| trg_system_settings_updated_at | BEFORE UPDATE | `system_settings` | `set_system_settings_updated_at` |  |
| trg_versao_produtos | AFTER INSERT OR UPDATE | `produtos` | `registrar_versao_entidade` |  |
| trigger_tocar_feature_flag | BEFORE UPDATE | `feature_flags` | `tocar_feature_flag` |  |
| trigger_touch_pagamentos | BEFORE UPDATE | `pagamentos` | `touch_pagamentos_updated_at` |  |
| trg_attach_user_default_tenant | AFTER INSERT | `auth.users` | `attach_user_to_default_tenant` |  |
| user_roles_auditoria | AFTER INSERT OR DELETE | `user_roles` | `tg_user_roles_auditoria` |  |
| user_roles_exige_admin | AFTER DELETE OR UPDATE | `user_roles` | `tg_user_roles_exige_admin` |  |
| trg_aplicar_aprovacao_movimentacao | AFTER UPDATE | `aprovacoes_movimentacao` | `aplicar_aprovacao_movimentacao` |  |
| trg_inspecao_rejeitada_marca_lote | AFTER INSERT | `inspecoes_qualidade` | `marcar_lote_inspecao_rejeitada` |  |
| trg_saved_filters_updated_at | BEFORE UPDATE | `saved_filters` | `update_updated_at_column` |  |

Erros lançados por funções SQL (`RAISE EXCEPTION` = regra de negócio no banco):

| Função | Mensagem | Origem |
|---|---|---|
| `fn_romaneio_item_lote_exclusivo` | lote % ja esta em outro romaneio ativo (%). Remova do romaneio anterior antes de adicionar aqui. | `supabase/migrations/00000000000000_baseline_public.sql` |
| `import_nfe` | nao autorizado a importar NF-e | `supabase/migrations/20261212091000_F028_import_nfe_transacional_207.sql` |
| `import_nfe` | chave de acesso obrigatoria | `supabase/migrations/20261212091000_F028_import_nfe_transacional_207.sql` |
| `import_nfe` | NF-e sem itens | `supabase/migrations/20261212091000_F028_import_nfe_transacional_207.sql` |
| `import_nfe` | produtos sem cadastro: % | `supabase/migrations/20261212091000_F028_import_nfe_transacional_207.sql` |
| `import_nfe` | quantidade invalida no item % | `supabase/migrations/20261212091000_F028_import_nfe_transacional_207.sql` |
| `valida_lotes_romaneio_ativacao` | Lote % ja esta em outro romaneio ativo; nao e possivel ativar este romaneio | `supabase/migrations/20261216130000_WMS242_romaneio_ativacao_lote_unico.sql` |
| `collect_challenge_reward` | Usuário autenticado obrigatório | `supabase/migrations/_history/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql` |
| `registrar_checkin_diario` | Usuário autenticado obrigatório | `supabase/migrations/_history/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql` |
| `registrar_checkin_diario` | unauthorized | `supabase/migrations/_history/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql` |
| `get_backend_health` | Acesso restrito a administradores | `supabase/migrations/_history/20260713122433_ebc44c79-e831-405f-a2c8-5f309e379057.sql` |
| `refresh_dashboard_materialized_views` | Acesso restrito a administradores | `supabase/migrations/_history/20260723162825_46412ce8-6c5c-4fd6-99a5-44c0e1e5b2e8.sql` |
| `get_dashboard_metrics` | Acesso restrito a administradores | `supabase/migrations/_history/20260723162825_46412ce8-6c5c-4fd6-99a5-44c0e1e5b2e8.sql` |
| `iniciar_tarefa_picking` | Não autenticado | `supabase/migrations/_history/20261123100000_WMS_picking_rpc.sql` |
| `iniciar_tarefa_picking` | Tarefa não pode ser iniciada (status ou operador não permitido) | `supabase/migrations/_history/20261123100000_WMS_picking_rpc.sql` |
| `descontar_pontos` | Usuario autenticado obrigatorio | `supabase/migrations/_history/20261125120000_SEC_guarda_xp_pontos.sql` |
| `descontar_pontos` | Valor deve ser positivo | `supabase/migrations/_history/20261125120000_SEC_guarda_xp_pontos.sql` |
| `descontar_pontos` | Sem permissao para descontar pontos de outro usuario | `supabase/migrations/_history/20261125120000_SEC_guarda_xp_pontos.sql` |
| `descontar_pontos` | Saldo insuficiente ou usuario nao encontrado | `supabase/migrations/_history/20261125120000_SEC_guarda_xp_pontos.sql` |
| `move_stock` | Usuário autenticado obrigatório | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Operador inválido para a sessão atual | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Quantidade deve ser maior que zero | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Informe posição de origem ou destino | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Lote de outro tenant | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Posição de origem de outro tenant | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Posição de destino de outro tenant | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Origem e destino em filiais diferentes | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Lote não encontrado | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Saldo insuficiente na posição de origem | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `move_stock` | Saldo insuficiente no lote | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `confirmar_armazenamento` | Usuário autenticado obrigatório | `supabase/migrations/_history/20261202131000_WMS_confirmar_armazenamento.sql` |
| `confirmar_armazenamento` | Quantidade deve ser maior que zero | `supabase/migrations/_history/20261202131000_WMS_confirmar_armazenamento.sql` |
| `confirmar_armazenamento` | Posição e produto são obrigatórios | `supabase/migrations/_history/20261202131000_WMS_confirmar_armazenamento.sql` |
| `confirmar_armazenamento` | Posição não encontrada | `supabase/migrations/_history/20261202131000_WMS_confirmar_armazenamento.sql` |
| `confirmar_armazenamento` | Posição de outro tenant | `supabase/migrations/_history/20261202131000_WMS_confirmar_armazenamento.sql` |
| `confirmar_armazenamento` | Produto não encontrado | `supabase/migrations/_history/20261202131000_WMS_confirmar_armazenamento.sql` |
| `get_multi_warehouse_dashboard` | Acesso restrito a administradores e supervisores | `supabase/migrations/_history/20261202147000_SEC_multi_warehouse_dashboard_por_tenant.sql` |
| `definir_papel_usuario` | sessao obrigatoria | `supabase/migrations/_history/20261203090000_SEC_definir_papel_usuario_e_auditoria.sql` |
| `definir_papel_usuario` | apenas admin pode trocar papel | `supabase/migrations/_history/20261203090000_SEC_definir_papel_usuario_e_auditoria.sql` |
| `definir_papel_usuario` | admin nao pode remover o proprio papel de admin | `supabase/migrations/_history/20261203090000_SEC_definir_papel_usuario_e_auditoria.sql` |
| `definir_papel_usuario` | usuario inexistente | `supabase/migrations/_history/20261203090000_SEC_definir_papel_usuario_e_auditoria.sql` |
| `tg_user_roles_exige_admin` | Operacao recusada: este e o ultimo administrador do tenant. Promova outro usuario a admin antes de remover ou rebaixar este. | `supabase/migrations/_history/20261203101000_SEC_user_roles_exige_admin.sql` |
| `pular_item_picking` | Nao autenticado | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `pular_item_picking` | Motivo obrigatorio (minimo 3 caracteres) | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `pular_item_picking` | Tarefa nao encontrada ou nao pode ser pulada por este operador | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `cancelar_tarefa_picking` | Nao autenticado | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `cancelar_tarefa_picking` | Tarefa nao encontrada ou ja finalizada | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `cancelar_onda_separacao` | Nao autenticado | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `cancelar_onda_separacao` | Permissao negada: apenas admin ou supervisor cancela onda | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `cancelar_onda_separacao` | Onda nao encontrada | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `cancelar_onda_separacao` | Onda ja esta % | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `registrar_devolucao` | Nao autenticado | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `registrar_devolucao` | Quantidade invalida | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `registrar_devolucao` | Pedido obrigatorio | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `inspecionar_recebimento` | Nao autenticado | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `inspecionar_recebimento` | Permissao negada: apenas admin ou supervisor inspeciona recebimento | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `inspecionar_recebimento` | Lote nao encontrado | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `aplicar_ajuste_estoque` | Ajuste %: produto % nao tem saldo na posicao % | `supabase/migrations/_history/20261205173000_F016_ajuste_estoque_por_posicao.sql` |
| `aplicar_ajuste_estoque` | Ajuste %: informe lote_id ou posicao_id para alterar o estoque | `supabase/migrations/_history/20261205173000_F016_ajuste_estoque_por_posicao.sql` |
| `iniciar_onda_separacao` | Nao autenticado | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `iniciar_onda_separacao` | Permissao negada: apenas admin ou supervisor inicia onda | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `iniciar_onda_separacao` | Onda nao encontrada | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `iniciar_onda_separacao` | Onda ja esta % | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `sincronizar_onda_separacao` | Nao autenticado | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `sincronizar_onda_separacao` | Onda nao encontrada | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Não autenticado | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Tarefa não encontrada ou não está em andamento para este operador | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Quantidade inválida | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Quantidade coletada (%) excede a solicitada (%) | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Estoque não encontrado na posição de origem | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Estoque insuficiente na posição (disponível %, solicitado %) | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `ajustar_saldo_posicao` | Sem saldo do produto % na posicao % | `supabase/migrations/_history/20261206140000_F029_bater_troca_devolucao_no_estoque.sql` |
| `ajustar_saldo_posicao` | Saldo insuficiente do produto % na posicao % (tem %, precisa %) | `supabase/migrations/_history/20261206140000_F029_bater_troca_devolucao_no_estoque.sql` |
| `mover_status_devolucao` | Nao autenticado | `supabase/migrations/_history/20261206140000_F029_bater_troca_devolucao_no_estoque.sql` |
| `mover_status_devolucao` | Registro % nao encontrado | `supabase/migrations/_history/20261206140000_F029_bater_troca_devolucao_no_estoque.sql` |
| `mover_status_devolucao` | Troca %: informe o produto substituto que sai no lugar | `supabase/migrations/_history/20261206140000_F029_bater_troca_devolucao_no_estoque.sql` |
| `mover_status_devolucao` | Nenhuma posicao de estoque no tenant para receber o produto devolvido (registro %) | `supabase/migrations/_history/20261206140000_F029_bater_troca_devolucao_no_estoque.sql` |
| `mover_status_devolucao` | Quantidade do substituto invalida | `supabase/migrations/_history/20261206140000_F029_bater_troca_devolucao_no_estoque.sql` |
| `concluir_triagem` | sem sessao | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `concluir_triagem` | triagem % nao encontrada | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `concluir_triagem` | triagem ja concluida | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `concluir_triagem` | sem permissao para concluir esta triagem | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `concluir_triagem` | no maximo 4 grupos de reprovacao | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `concluir_triagem` | quantidade aprovada invalida | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `concluir_triagem` | informe as pecas aprovadas ou um grupo de reprovacao | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `concluir_triagem` | quantidade liberada (%) passa das aprovadas (%) | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `concluir_triagem` | sem permissao para concluir esta triagem | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `repescar_triagem` | sem sessao | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `repescar_triagem` | triagem % nao encontrada | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `repescar_triagem` | conclua a triagem antes de repescar | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `repescar_triagem` | nao ha pecas reprovadas para repescar | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `repescar_triagem` | limite de 4 repescagens atingido | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` |
| `log_audit_event` | Usuário autenticado obrigatório | `supabase/migrations/_history/20261207120000_F467b_log_audit_event_security_definer.sql` |
| `definir_status_usuario` | sessao obrigatoria | `supabase/migrations/_history/20261207120001_V008_convite_editar_desativar_usuario.sql` |
| `definir_status_usuario` | apenas admin pode alterar o status de acesso | `supabase/migrations/_history/20261207120001_V008_convite_editar_desativar_usuario.sql` |
| `definir_status_usuario` | admin nao pode desativar o proprio acesso | `supabase/migrations/_history/20261207120001_V008_convite_editar_desativar_usuario.sql` |
| `definir_status_usuario` | usuario inexistente | `supabase/migrations/_history/20261207120001_V008_convite_editar_desativar_usuario.sql` |
| `editar_usuario` | sessao obrigatoria | `supabase/migrations/_history/20261207120001_V008_convite_editar_desativar_usuario.sql` |
| `editar_usuario` | apenas admin pode editar colaboradores | `supabase/migrations/_history/20261207120001_V008_convite_editar_desativar_usuario.sql` |
| `editar_usuario` | nome obrigatorio | `supabase/migrations/_history/20261207120001_V008_convite_editar_desativar_usuario.sql` |
| `editar_usuario` | usuario inexistente | `supabase/migrations/_history/20261207120001_V008_convite_editar_desativar_usuario.sql` |
| `registrar_movimentacao_produto` | Usuário autenticado obrigatório | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | produto_id é obrigatório | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | Quantidade deve ser maior que zero (recebido: %) | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | Tipo de movimentação % não tem evento de rastreamento equivalente | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | Transferência exige posição de origem e de destino | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | Saldo insuficiente na origem: tem %, pediu % | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | Entrada (%) exige posição de destino | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | Saída (%) exige a posição de onde o material sai | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | Saldo insuficiente na posição: tem %, pediu % | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | Ajuste exige a posição a corrigir | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `registrar_movimentacao_produto` | Tipo de movimentação % não tem efeito definido sobre o saldo | `supabase/migrations/_history/20261207130000_F707_registrar_movimentacao_produto.sql` |
| `resetar_operacoes_wms` | Nao autenticado | `supabase/migrations/_history/20261207130001_V016_resetar_operacoes_wms.sql` |
| `resetar_operacoes_wms` | Apenas administradores podem resetar as operacoes | `supabase/migrations/_history/20261207130001_V016_resetar_operacoes_wms.sql` |
| `resetar_operacoes_wms` | Usuario sem tenant definido | `supabase/migrations/_history/20261207130001_V016_resetar_operacoes_wms.sql` |
| `aplicar_aprovacao_movimentacao` | Solicitação %: quantidade deve ser maior que zero | `supabase/migrations/_history/20261207150000_F709_aprovacao_movimentacao_aplica_estoque.sql` |
| `aplicar_aprovacao_movimentacao` | Aprovação de ajuste de estoque deve ser feita em /ajustes-estoque: aqui não há como saber se % é a diferença ou o saldo final | `supabase/migrations/_history/20261207150000_F709_aprovacao_movimentacao_aplica_estoque.sql` |
| `aplicar_aprovacao_movimentacao` | Transferência não pode ser aprovada aqui: a solicitação não tem posição de destino | `supabase/migrations/_history/20261207150000_F709_aprovacao_movimentacao_aplica_estoque.sql` |
| `aplicar_aprovacao_movimentacao` | Tipo de solicitação % não tem efeito definido sobre o estoque | `supabase/migrations/_history/20261207150000_F709_aprovacao_movimentacao_aplica_estoque.sql` |
| `aplicar_aprovacao_movimentacao` | Lote % da solicitação % não existe | `supabase/migrations/_history/20261207150000_F709_aprovacao_movimentacao_aplica_estoque.sql` |
| `aplicar_aprovacao_movimentacao` | Saldo insuficiente no lote: tem %, pediu % | `supabase/migrations/_history/20261207150000_F709_aprovacao_movimentacao_aplica_estoque.sql` |
| `aplicar_aprovacao_movimentacao` | Saldo insuficiente na posição: tem %, pediu % | `supabase/migrations/_history/20261207150000_F709_aprovacao_movimentacao_aplica_estoque.sql` |
| `aplicar_aprovacao_movimentacao` | Solicitação %: informe lote_id ou produto_id + posicao_id | `supabase/migrations/_history/20261207150000_F709_aprovacao_movimentacao_aplica_estoque.sql` |
| `get_automacoes_saude` | Acesso restrito a administradores | `supabase/migrations/_history/20261207200000_F716_saude_crons_resultado_http.sql` |
| `restore_entity_version` | sessao obrigatoria | `supabase/migrations/_history/20261207210000_F717_versionamento_entity_versions_tenant.sql` |
| `restore_entity_version` | restaurar versao exige admin ou supervisor | `supabase/migrations/_history/20261207210000_F717_versionamento_entity_versions_tenant.sql` |
| `restore_entity_version` | restauracao nao habilitada para % | `supabase/migrations/_history/20261207210000_F717_versionamento_entity_versions_tenant.sql` |
| `restore_entity_version` | versao nao encontrada | `supabase/migrations/_history/20261207210000_F717_versionamento_entity_versions_tenant.sql` |
| `restore_entity_version` | versao sem colunas restauraveis | `supabase/migrations/_history/20261207210000_F717_versionamento_entity_versions_tenant.sql` |
| `restore_entity_version` | registro inexistente ou fora do seu tenant | `supabase/migrations/_history/20261207210000_F717_versionamento_entity_versions_tenant.sql` |
| `aceitar_contagem_ciclica` | aceitar contagem exige admin ou supervisor | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |
| `aceitar_contagem_ciclica` | justificativa obrigatoria (minimo 5 caracteres) | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |
| `aceitar_contagem_ciclica` | contagem nao encontrada | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |
| `aceitar_contagem_ciclica` | so contagem em divergencia pode ser aceita | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |
| `aceitar_contagem_ciclica` | contagem ja ajustada | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |
| `aceitar_contagem_ciclica` | contagem sem produto: nao ha saldo a ajustar | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |
| `aceitar_contagem_ciclica` | contagem sem quantidade valida | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |
| `aceitar_contagem_ciclica` | posicao tem mais de uma linha de saldo deste produto: ajuste manual | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |
| `mfa_backup_codigos_gravar` | schema auth ausente | `supabase/migrations/_history/20261207290000_F725_mfa_codigos_backup.sql` |
| `mfa_backup_codigos_gravar` | lote de hashes invalido | `supabase/migrations/_history/20261207290000_F725_mfa_codigos_backup.sql` |
| `mfa_backup_codigos_gravar` | hash invalido no lote | `supabase/migrations/_history/20261207290000_F725_mfa_codigos_backup.sql` |
| `mfa_backup_codigos_gravar` | usuario sem fator TOTP verificado | `supabase/migrations/_history/20261207290000_F725_mfa_codigos_backup.sql` |
| `sessoes_do_usuario` | sessao obrigatoria | `supabase/migrations/_history/20261209172800_SEC_sessoes_usuario_rpc.sql` |
| `sessoes_do_usuario` | sem tenant | `supabase/migrations/_history/20261209172800_SEC_sessoes_usuario_rpc.sql` |
| `sessoes_do_usuario` | permissao insuficiente | `supabase/migrations/_history/20261209172800_SEC_sessoes_usuario_rpc.sql` |
| `sessoes_do_usuario` | usuario fora do tenant | `supabase/migrations/_history/20261209172800_SEC_sessoes_usuario_rpc.sql` |
| `revogar_sessoes_usuario` | sessao obrigatoria | `supabase/migrations/_history/20261209172800_SEC_sessoes_usuario_rpc.sql` |
| `revogar_sessoes_usuario` | sem tenant | `supabase/migrations/_history/20261209172800_SEC_sessoes_usuario_rpc.sql` |
| `revogar_sessoes_usuario` | permissao insuficiente | `supabase/migrations/_history/20261209172800_SEC_sessoes_usuario_rpc.sql` |
| `revogar_sessoes_usuario` | usuario fora do tenant | `supabase/migrations/_history/20261209172800_SEC_sessoes_usuario_rpc.sql` |
| `transferir_estoque` | Usuário autenticado obrigatório | `supabase/migrations/_history/20261210001000_FIX_transferir_estoque_recebe_user_id.sql` |
| `check_db_alert_thresholds` | Acesso restrito a administradores | `supabase/migrations/_history/20261210190000_FIX_check_db_alert_thresholds_tenant_cron_e_watchdog_26h.sql` |

## E. Estados, máquinas de estado e transições

### E.1 Colunas de status no banco

| Tabela | Coluna | Valores permitidos (enum/CHECK) | Default |
|---|---|---|---|
| `agv_devices` | `status` | `busy`, `error`, `idle`, `maintenance`, `offline` | `offline` |
| `agv_missions` | `status` | `cancelled`, `completed`, `dispatched`, `failed`, `paused`, `queued`, `running` | `queued` |
| `ajustes_estoque` | `status` | `aprovado`, `pendente`, `rejeitado` | `pendente` |
| `alertas_historico` | `status` | `ativo`, `reconhecido`, `resolvido`, `ignorado` | `ativo` |
| `aprovacoes_movimentacao` | `status` | **livre (sem enum/CHECK)** | `pendente` |
| `armazens` | `estado` | **livre (sem enum/CHECK)** |  |
| `cadastros_parceiros` | `situacao_cadastral` | **livre (sem enum/CHECK)** |  |
| `clientes` | `estado` | **livre (sem enum/CHECK)** |  |
| `comprovantes_entrega` | `status` | `pendente`, `em_rota`, `entregue`, `recusado`, `parcial`, `reagendado` | `pendente` |
| `custodia_transferencias` | `status` | **livre (sem enum/CHECK)** | `pendente` |
| `integration_logs` | `status` | **livre (sem enum/CHECK)** |  |
| `inventario_ciclos` | `status` | `agendado`, `em_andamento`, `concluido`, `cancelado` | `agendado` |
| `inventario_contagens` | `status` | `pendente`, `em_andamento`, `concluido`, `divergencia` | `pendente` |
| `inventory_lots` | `status` | **livre (sem enum/CHECK)** | `active` |
| `job_queue` | `status` | `cancelled`, `completed`, `failed`, `pending`, `processing` | `pending` |
| `locations` | `status` | **livre (sem enum/CHECK)** | `available` |
| `lotes` | `status` | `aguardando`, `em_transito`, `recebido`, `em_conferencia`, `conferido`, `divergencia`, `cancelado`, `quarentena` | `aguardando` |
| `nfe_documents` | `status` | **livre (sem enum/CHECK)** | `pendente` |
| `ocorrencias_perda` | `status` | **livre (sem enum/CHECK)** | `aberto` |
| `ondas_separacao` | `status` | `pendente`, `em_andamento`, `concluida`, `cancelada` | `pendente` |
| `orders` | `status` | `pendente`, `em_separacao`, `embalagem`, `aguardando_transporte`, `enviado`, `cancelado` | `pendente` |
| `pagamentos` | `status` | `cancelado`, `expirado`, `falhou`, `pago`, `pendente`, `processando` | `pendente` |
| `password_reset_requests` | `status` | `aprovado`, `expirado`, `pendente`, `rejeitado` | `pendente` |
| `posicao_status_log` | `status_anterior` | **livre (sem enum/CHECK)** |  |
| `posicao_status_log` | `status_novo` | **livre (sem enum/CHECK)** |  |
| `posicoes_estoque` | `status` | `livre`, `ocupado`, `reservado`, `bloqueado` | `livre` |
| `products` | `quality_status` | **livre (sem enum/CHECK)** | `pending` |
| `purchase_orders` | `status` | **livre (sem enum/CHECK)** | `pending` |
| `quality_inspections` | `status` | `approved`, `pending`, `rejected` |  |
| `receiving_items` | `quality_status` | **livre (sem enum/CHECK)** |  |
| `receiving_items` | `status` | **livre (sem enum/CHECK)** | `pending` |
| `receivings` | `status` | **livre (sem enum/CHECK)** | `pending` |
| `recuperacao_materiais` | `status` | **livre (sem enum/CHECK)** | `em_recuperacao` |
| `reorder_suggestions` | `status` | **livre (sem enum/CHECK)** | `pending` |
| `romaneios` | `status` | `rascunho`, `confirmado`, `em_transito`, `entregue`, `parcial`, `cancelado` | `rascunho` |
| `serial_numbers` | `status` | `descartado`, `devolvido`, `disponivel`, `expedido`, `reservado` | `disponivel` |
| `setores_checkpoint` | `status_integridade` | **livre (sem enum/CHECK)** | `completo` |
| `shipments` | `current_status` | **livre (sem enum/CHECK)** |  |
| `stock_alerts` | `status` | **livre (sem enum/CHECK)** | `open` |
| `tarefas` | `status` | `pendente`, `atribuida`, `em_andamento`, `concluida`, `bloqueada`, `cancelada`, `atrasada` | `pendente` |
| `trocas_devolucoes` | `status` | `aberto`, `em_analise`, `aprovado`, `recusado`, `em_transito`, `recebido`, `finalizado` | `aberto` |
| `inventory_counts` | `status` | `cancelled`, `completed`, `in_progress`, `pending` | `pending` |
| `inventory_count_items` | `status` | `counted`, `pending`, `recounted`, `verified` | `pending` |
| `stock_reservations` | `status` | `active`, `confirmed`, `expired`, `released` | `active` |
| `import_logs` | `status` | `completed`, `failed`, `pending`, `processing` | `completed` |
| `recebimentos` | `status` | `aguardando`, `em_transito`, `recebido`, `em_conferencia`, `conferido`, `divergencia`, `cancelado`, `quarentena` | `aguardando` |
| `triagens` | `status` | **livre (sem enum/CHECK)** | `aguardando` |
| `mv_alertas_severidade` | `status` | `ativo`, `reconhecido`, `resolvido`, `ignorado` |  |

### E.2 Mapas de transição declarados no código

- **loteTransitions** (`src/lib/state-machines.ts`):
  ```ts
  aguardando: ["em_transito", "cancelado"], em_transito: ["recebido", "cancelado"], recebido: ["em_conferencia"], em_conferencia: ["conferido", "divergencia"], conferido: [], divergencia: ["em_conferencia", "conferido", "cancelado", "quarentena"], cancelado: [], quarentena: ["recebido", "cancelado"],
  ```
- **tarefaTransitions** (`src/lib/state-machines.ts`):
  ```ts
  // `pendente` -> `em_andamento` direto: a tela de tarefas permite iniciar sem distribuir. pendente: ["atribuida", "em_andamento", "bloqueada"], atribuida: ["em_andamento", "pendente", "bloqueada"], em_andamento: ["concluida", "bloqueada", "pendente", "cancelada", "atrasada"], concluida: [], bloqueada: ["pendente", "atribuida", "cancelada"], atrasada: ["pendente", "em_andamento", "cancelada"], cancelada: [],
  ```
- **ondaTransitions** (`src/lib/state-machines.ts`):
  ```ts
  pendente: ["em_andamento", "cancelada"], em_andamento: ["concluida", "cancelada"], concluida: [], cancelada: [],
  ```
- **entregaTransitions** (`src/lib/state-machines.ts`):
  ```ts
  pendente: ["em_rota", "reagendado"], em_rota: ["entregue", "recusado", "parcial", "reagendado"], entregue: [], recusado: ["reagendado", "pendente"], parcial: ["em_rota", "entregue"], reagendado: ["pendente", "em_rota"],
  ```
- **cicloTransitions** (`src/lib/state-machines.ts`):
  ```ts
  agendado: ["em_andamento", "cancelado"], em_andamento: ["concluido", "cancelado"], concluido: [], cancelado: [],
  ```
- **contagemTransitions** (`src/lib/state-machines.ts`):
  ```ts
  pendente: ["em_andamento"], em_andamento: ["concluido", "divergencia"], concluido: [], divergencia: ["em_andamento", "concluido"],
  ```
- **romaneioTransitions** (`src/lib/state-machines.ts`):
  ```ts
  rascunho: ["confirmado", "em_transito", "cancelado"], confirmado: ["em_transito", "cancelado"], em_transito: ["entregue", "parcial", "cancelado"], entregue: [], parcial: ["em_transito", "entregue", "cancelado"], cancelado: [],
  ```
- **alertaTransitions** (`src/lib/state-machines.ts`):
  ```ts
  ativo: ["reconhecido", "resolvido", "ignorado"], reconhecido: ["resolvido", "ignorado"], resolvido: [], ignorado: [],
  ```
- **transitionMaps** (`src/lib/state-machines.ts`):
  ```ts
  lote: loteTransitions, tarefa: tarefaTransitions, onda: ondaTransitions, entrega: entregaTransitions, romaneio: romaneioTransitions, ciclo: cicloTransitions, contagem: contagemTransitions, alerta: alertaTransitions,
  ```

### E.3 Valores de status usados no código (escreve / compara / filtra)

| Campo | Valor | Uso | Onde |
|---|---|---|---|
| `type` | `Armazenagem` | escreve | `src/pages/Hub.tsx` |
| `type` | `Cross-docking` | escreve | `src/pages/Hub.tsx` |
| `type` | `Distribuição` | escreve | `src/pages/Hub.tsx` |
| `type` | `EAN13` | compara, escreve | `src/services/barcodeService.ts` |
| `type` | `Expedição` | escreve | `src/pages/Hub.tsx` |
| `type` | `IN` | escreve | `src/hooks/useStock.ts` |
| `type` | `SKIP_WAITING` | escreve | `src/components/pwa/UpdatePrompt.tsx` |
| `type` | `alerta` | compara, escreve | `src/components/notifications/NotificationCenter.tsx`<br>`src/hooks/useNotificationOperations.ts` |
| `type` | `approve` | compara, escreve | `src/components/security/PasswordResetApproval.tsx` |
| `type` | `asset` | escreve | `vite.config.ts` |
| `type` | `authentication` | escreve, filtra | `supabase/functions/webauthn-auth-options/index.ts`<br>`supabase/functions/webauthn-auth-verify/index.ts` |
| `type` | `both` | compara | `src/components/feedback/Celebration.tsx` |
| `type` | `broadcast` | escreve | `src/hooks/useChannel.ts`<br>`supabase/functions/broadcast-event/index.ts` |
| `type` | `card` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `checkbox` | compara | `src/hooks/useForm.ts` |
| `type` | `chunk` | compara | `vite.config.ts` |
| `type` | `confetti` | compara | `src/components/feedback/Celebration.tsx` |
| `type` | `counter` | escreve | `supabase/functions/_shared/prometheus_test.ts` |
| `type` | `create` | compara | `src/components/versioning/VersionHistory.tsx` |
| `type` | `critical` | compara | `src/components/notification/notificationHelpers.ts` |
| `type` | `dashboard` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `date` | compara | `src/components/ui/filter-panel.tsx` |
| `type` | `divergencia` | compara, escreve | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts` |
| `type` | `estoque` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `estoque_baixo` | compara | `src/components/notifications/NotificationCenter.tsx` |
| `type` | `expedicao` | compara | `src/components/dashboard/DashboardActivityFeed.tsx` |
| `type` | `fireworks` | compara | `src/components/feedback/Celebration.tsx` |
| `type` | `first-input` | escreve | `src/lib/web-vitals.ts` |
| `type` | `form` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `gauge` | escreve | `supabase/functions/_shared/prometheus_test.ts`<br>`supabase/functions/metrics/index.ts` |
| `type` | `hub` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `image_url` | escreve | `supabase/functions/scanner-ocr/index.ts` |
| `type` | `info` | escreve | `src/components/notification/notificationHelpers.ts`<br>`src/contexts/AppContext.tsx` |
| `type` | `insert` | compara, escreve | `src/hooks/useOfflineCache.ts`<br>`src/lib/filaOfflineIdb.ts`<br>`src/lib/offlineQueue.ts`<br>`src/lib/serviceWorker.ts`<br>`src/services/movimentacaoService.ts` |
| `type` | `largest-contentful-paint` | escreve | `src/lib/web-vitals.ts` |
| `type` | `layout-shift` | escreve | `src/lib/web-vitals.ts` |
| `type` | `list` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `location_label` | compara | `supabase/functions/label-print/index.ts` |
| `type` | `locations` | compara | `refs/edges-arquivadas/batch-import/index.ts` |
| `type` | `lote` | escreve | `src/components/common/GlobalSearchDialog.tsx` |
| `type` | `movimentacao` | compara | `src/features/dashboard/components/IndexAtividade.tsx` |
| `type` | `new_device` | escreve | `src/hooks/usePushNotifications.ts` |
| `type` | `number` | compara | `src/components/ui/filter-panel.tsx` |
| `type` | `offline` | escreve | `src/config/error-handler.ts` |
| `type` | `out` | filtra | `supabase/functions/reports/index.ts` |
| `type` | `pattern` | escreve | `src/hooks/use-export.ts`<br>`src/hooks/useExportData.ts`<br>`src/utils/exportExcel.ts` |
| `type` | `pedido` | compara | `src/components/dashboard/DashboardActivityFeed.tsx` |
| `type` | `posicao` | compara, escreve | `src/components/common/GlobalSearchDialog.tsx`<br>`supabase/functions/print-label/index.ts` |
| `type` | `product_label` | compara | `supabase/functions/label-print/index.ts` |
| `type` | `products` | compara, escreve | `refs/edges-arquivadas/batch-import/index.ts`<br>`supabase/functions/simulation-test/index.ts` |
| `type` | `produto` | compara, escreve | `src/components/common/GlobalSearchDialog.tsx`<br>`src/components/dashboard/DashboardActivityFeed.tsx` |
| `type` | `public-key` | escreve | `supabase/functions/_shared/schemas_webauthn_test.ts`<br>`supabase/functions/_shared/webauthn_test.ts` |
| `type` | `recebimento` | compara, escreve | `src/components/notifications/NotificationCenter.tsx`<br>`src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts` |
| `type` | `recebimento_chegou` | compara | `src/components/notifications/NotificationCenter.tsx` |
| `type` | `recebimento_conferido` | compara | `src/components/notifications/NotificationCenter.tsx` |
| `type` | `recebimento_divergencia` | compara | `src/components/notifications/NotificationCenter.tsx` |
| `type` | `receiving` | compara | `refs/edges-arquivadas/batch-import/index.ts` |
| `type` | `registration` | escreve, filtra | `supabase/functions/webauthn-register-options/index.ts`<br>`supabase/functions/webauthn-register-verify/index.ts` |
| `type` | `reject` | compara, escreve | `src/components/security/PasswordResetApproval.tsx` |
| `type` | `restore` | compara | `src/components/versioning/VersionHistory.tsx` |
| `type` | `rpc` | compara | `src/hooks/useOfflineCache.ts` |
| `type` | `screen` | escreve | `src/hooks/useWakeLock.ts` |
| `type` | `security` | compara, escreve | `src/hooks/usePushNotifications.ts` |
| `type` | `select` | compara, escreve | `src/components/ui/filter-panel.tsx`<br>`src/lib/wmsSchemas.ts` |
| `type` | `server` | escreve | `src/lib/edge/invoke.ts` |
| `type` | `shipping_label` | compara | `supabase/functions/label-print/index.ts` |
| `type` | `spring` | escreve | `src/components/common/EmptyState.tsx`<br>`src/components/common/ErrorBoundary.tsx`<br>`src/components/common/PresenceAvatars.tsx`<br>`src/components/gamificacao/DesafiosDiarios.tsx`<br>`src/components/layout/MobileMenuDrawer.tsx`<br>… +10 |
| `type` | `stock_adjustment` | compara | `refs/edges-arquivadas/batch-import/index.ts` |
| `type` | `stock_low` | escreve | `supabase/functions/alert-stock-low/index.ts`<br>`supabase/functions/stock-movement/index.ts` |
| `type` | `storage` | escreve | `src/types/wms.ts` |
| `type` | `string` | compara | `supabase/functions/stock-movement/index.ts` |
| `type` | `success` | escreve | `src/contexts/ToastContext.tsx` |
| `type` | `table` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `tarefa` | compara, escreve | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts` |
| `type` | `text` | escreve | `src/components/ui/filter-panel.tsx`<br>`src/lib/wmsSchemas.ts`<br>`supabase/functions/scanner-ocr/index.ts` |
| `type` | `thermal` | escreve | `src/hooks/usePrinter.ts` |
| `type` | `triagem` | compara, escreve | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts` |
| `type` | `triagem_pendente` | compara, escreve | `src/components/notifications/NotificationCenter.tsx`<br>`src/hooks/useNotificationOperations.ts` |
| `type` | `unhandledrejection` | escreve | `src/config/error-handler.ts` |
| `type` | `update` | compara | `src/components/versioning/VersionHistory.tsx` |
| `type` | `warning` | escreve | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `type` | `window` | escreve | `src/lib/serviceWorker.ts` |
| `status` | `SUBSCRIBED` | compara | `src/components/common/PresenceAvatars.tsx`<br>`src/features/analytics/pages/RealtimeDashboardPage.tsx`<br>`src/hooks/usePresence.ts`<br>`src/hooks/useRealtime.ts` |
| `status` | `aberto` | compara, escreve, filtra | `src/components/governanca/OcorrenciasTab.tsx`<br>`src/features/inventory/components/AlertaPerdaLogistica.tsx`<br>`src/features/quality/pages/FormularioTriagem.tsx`<br>`src/hooks/useGovernanca.ts`<br>`src/hooks/useTrocasDevolucoes.ts` |
| `status` | `active` | escreve | `supabase/functions/alert-stock-low/index.ts`<br>`supabase/functions/lot-tracking/index.ts`<br>`supabase/functions/stock-movement/index.ts` |
| `status` | `agendado` | compara, escreve, filtra | `src/components/inventario/CicloCard.tsx`<br>`src/components/inventario/InventarioDashboardTab.tsx`<br>`src/features/inventory/pages/InventarioCiclico.tsx`<br>`src/hooks/useInventarioCiclico/index.ts`<br>`src/pages/InventarioCicloDetalhe.tsx` |
| `status` | `aguardando` | compara, escreve, filtra | `src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/dashboard/pages/DashboardPage.tsx`<br>`src/features/receiving/components/NovoRecebimentoDialog.tsx`<br>`src/features/receiving/pages/RecebimentoPage.tsx`<br>`src/lib/statusColors.ts`<br>… +1 |
| `status` | `aguardando_transporte` | compara | `supabase/functions/packing-start/index.ts` |
| `status` | `alert` | compara, escreve | `src/features/shipping/components/ExpedicaoTimeline.tsx` |
| `status` | `alerta` | escreve | `src/features/inventory/components/MapaCalorOcupacao.tsx` |
| `status` | `approved` | escreve | `src/pages/admin/AutomacoesPage.tsx` |
| `status` | `aprovada` | compara | `src/pages/AprovacaoMovimentacoes.tsx` |
| `status` | `aprovado` | compara, escreve | `src/components/charts/TriagemCharts.tsx`<br>`src/components/security/PasswordResetApproval.tsx`<br>`src/features/quality/components/AmostragemProgresso.tsx`<br>`src/hooks/useAdjustments.ts`<br>`src/hooks/usePasswordResetRequests.ts`<br>… +3 |
| `status` | `armazenado` | escreve | `src/types/estoque.ts` |
| `status` | `ativa` | compara, escreve | `supabase/functions/_shared/contracts/registry.ts`<br>`supabase/functions/_shared/contracts/registry_policy_test.ts`<br>`supabase/functions/_shared/contracts/registry_test.ts`<br>`supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts` |
| `status` | `ativo` | compara, escreve, filtra | `src/components/alertas/AlertasHistoricoTable.tsx`<br>`src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/analytics/pages/RealtimeDashboardPage.tsx`<br>`src/hooks/useNotificationOperations.ts`<br>`src/pages/admin/UsersPage.tsx`<br>… +7 |
| `status` | `atribuida` | compara, escreve | `src/components/tarefas/TarefaCard.tsx`<br>`supabase/functions/_shared/distribuicaoTarefas.ts` |
| `status` | `available` | compara, escreve | `src/components/wms/LocationPicker.tsx`<br>`src/hooks/useSerialTracking.ts`<br>`src/types/wms.ts` |
| `status` | `bloqueado` | compara, escreve | `src/components/wms/WarehouseMap.tsx`<br>`src/features/inventory/components/EstoqueMapaTab.tsx`<br>`src/features/inventory/components/PosicaoDetalhesDialog.tsx`<br>`src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx`<br>`src/features/inventory/hooks/useEstoque.ts`<br>… +4 |
| `status` | `busy` | escreve | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `cancelada` | compara | `src/features/picking/services/pickingService.ts`<br>`src/pages/AprovacaoMovimentacoes.tsx`<br>`supabase/functions/wave-release/index.ts` |
| `status` | `cancelado` | compara, escreve, filtra | `src/features/shipping/services/shippingService.ts`<br>`src/hooks/useInventarioCiclico/index.ts`<br>`src/lib/statusColors.ts`<br>`src/pages/admin/cobrancas/CobrancasTabela.tsx`<br>`src/pages/warehouses/WarehouseDetailPage.tsx`<br>… +1 |
| `status` | `cancelled` | compara | `supabase/functions/nfe-validate/index.ts` |
| `status` | `complete` | compara, escreve | `src/components/security/SecurityOverview.tsx`<br>`src/pages/Rastreabilidade.tsx` |
| `status` | `completed` | compara, escreve | `src/components/data/Timeline.tsx`<br>`supabase/functions/receiving-putaway/index.ts` |
| `status` | `concluida` | compara, escreve, filtra | `src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/features/picking/hooks/usePicking.ts`<br>`src/features/picking/services/pickingService.ts`<br>`src/hooks/useGestaoTarefasPage.ts`<br>`src/hooks/useProdutividade.ts`<br>… +7 |
| `status` | `concluido` | compara, escreve | `src/components/inventario/CicloCard.tsx`<br>`src/components/inventario/InventarioDashboardTab.tsx`<br>`src/features/inventory/pages/InventarioCiclico.tsx`<br>`src/hooks/useInventarioCiclico/index.ts`<br>`src/pages/InventarioCicloDetalhe.tsx` |
| `status` | `conferido` | compara, escreve, filtra | `src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/dashboard/hooks/useDashboard.ts`<br>`src/features/receiving/pages/RecebimentoPage.tsx`<br>`src/lib/statusColors.ts`<br>`src/pages/Lotes.tsx`<br>… +1 |
| `status` | `confirmado` | compara, escreve | `src/features/shipping/services/shippingService.ts`<br>`src/hooks/useGovernanca.ts`<br>`src/pages/Romaneios.tsx` |
| `status` | `created` | escreve | `src/components/wms/ShipmentTracker.tsx`<br>`supabase/functions/create-shipment/index.ts` |
| `status` | `critical` | compara | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `status` | `crítico` | escreve | `src/features/inventory/components/MapaCalorOcupacao.tsx` |
| `status` | `current` | compara, escreve | `src/components/data/Timeline.tsx`<br>`src/features/shipping/components/ExpedicaoTimeline.tsx`<br>`src/pages/Rastreabilidade.tsx` |
| `status` | `danger` | compara, escreve | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/lib/statusColors.ts` |
| `status` | `degraded` | compara | `src/components/dashboard/SystemHealthHUD.tsx` |
| `status` | `delivered` | compara | `src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `depreciada` | compara, escreve | `supabase/functions/_shared/contracts/registry.ts`<br>`supabase/functions/_shared/contracts/registry_policy_test.ts`<br>`supabase/functions/_shared/contracts/registry_test.ts` |
| `status` | `desconhecido` | escreve | `src/hooks/useScanner.ts` |
| `status` | `dismissed` | escreve | `src/pages/admin/AutomacoesPage.tsx` |
| `status` | `dispatched` | escreve | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `divergencia` | compara, escreve, filtra | `src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/features/dashboard/pages/DashboardPage.tsx`<br>`src/features/receiving/pages/RecebimentoPage.tsx`<br>`src/hooks/useQualityControl.ts`<br>… +5 |
| `status` | `draft` | escreve | `supabase/functions/create-purchase-order/index.ts` |
| `status` | `em_analise` | compara | `src/hooks/useTrocasDevolucoes.ts`<br>`src/pages/AprovacaoMovimentacoes.tsx` |
| `status` | `em_andamento` | compara, escreve, filtra | `src/components/inventario/CicloCard.tsx`<br>`src/components/inventario/InventarioDashboardTab.tsx`<br>`src/components/tarefas/TarefaCard.tsx`<br>`src/features/inventory/pages/InventarioCiclico.tsx`<br>`src/features/picking/hooks/usePicking.ts`<br>… +10 |
| `status` | `em_conferencia` | compara | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `status` | `em_recuperacao` | escreve | `src/features/quality/services/consertoService.ts` |
| `status` | `em_separacao` | compara, filtra | `src/pages/orders/OrderDetailPage.tsx`<br>`src/pages/orders/OrdersPage.tsx`<br>`supabase/functions/picking-confirm/index.ts` |
| `status` | `em_transito` | compara, filtra | `src/components/romaneios/RomaneioDetalhesDialog.tsx`<br>`src/features/dashboard/pages/DashboardPage.tsx`<br>`src/features/shipping/services/shippingService.ts`<br>`src/lib/statusColors.ts`<br>`src/pages/IntegracaoTransportadoras.tsx`<br>… +1 |
| `status` | `embalagem` | compara, escreve | `supabase/functions/packing-start/index.ts`<br>`supabase/functions/picking-confirm/index.ts` |
| `status` | `empty` | escreve | `src/components/wms/BinGrid.tsx` |
| `status` | `encerrado` | compara, escreve | `src/components/governanca/OcorrenciasTab.tsx`<br>`src/hooks/useGovernanca.ts` |
| `status` | `entrega` | compara | `src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `entregue` | compara | `src/features/shipping/components/VolumeChecklist.tsx`<br>`src/features/shipping/services/shippingService.ts`<br>`src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `enviado` | compara, filtra | `src/pages/warehouses/WarehouseDetailPage.tsx`<br>`supabase/functions/packing-start/index.ts` |
| `status` | `error` | compara | `src/components/display/OptimizedImage.tsx` |
| `status` | `expirado` | compara | `src/components/security/PasswordResetApproval.tsx`<br>`src/pages/admin/cobrancas/CobrancasTabela.tsx` |
| `status` | `fail` | compara | `supabase/functions/health-check/index.ts` |
| `status` | `failed` | escreve, filtra | `supabase/functions/agv-dispatch/index.ts`<br>`supabase/functions/queue-retry/index.ts` |
| `status` | `falhou` | compara | `src/pages/admin/cobrancas/CobrancasTabela.tsx` |
| `status` | `finalizado` | compara | `src/hooks/useTrocasDevolucoes.ts` |
| `status` | `healthy` | escreve | `supabase/functions/health-check/index.ts`<br>`supabase/functions/health/index.ts` |
| `status` | `ideal` | escreve | `src/features/inventory/components/MapaCalorOcupacao.tsx` |
| `status` | `idle` | filtra | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `imported` | escreve | `src/types/integrations.ts`<br>`supabase/functions/nfe-import/index.ts` |
| `status` | `importing` | compara | `src/components/DataImporter.tsx`<br>`src/hooks/useImportData.ts` |
| `status` | `in_transit` | compara, escreve | `src/pages/IntegracaoTransportadoras.tsx`<br>`supabase/functions/_shared/rastreio_test.ts` |
| `status` | `incomplete` | escreve | `src/components/security/SecurityOverview.tsx` |
| `status` | `info` | compara | `src/lib/statusColors.ts` |
| `status` | `investigacao` | compara, escreve | `src/components/governanca/OcorrenciasTab.tsx`<br>`src/hooks/useGovernanca.ts` |
| `status` | `label_generated` | escreve | `supabase/functions/carrier-label/index.ts`<br>`supabase/functions/shipping-label/index.ts` |
| `status` | `limite` | compara | `src/features/quality/components/AmostragemProgresso.tsx` |
| `status` | `livre` | compara, escreve, filtra | `src/components/armazenamento/WarehouseVisualMap.tsx`<br>`src/components/wms/WarehouseMap.tsx`<br>`src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/analytics/pages/RealtimeDashboardPage.tsx`<br>`src/features/inventory/components/BoxForm.tsx`<br>… +17 |
| `status` | `loaded` | compara | `src/components/display/OptimizedImage.tsx` |
| `status` | `loading` | compara | `src/components/display/OptimizedImage.tsx` |
| `status` | `manifested` | escreve | `supabase/functions/shipping-manifest/index.ts` |
| `status` | `manutencao` | compara | `src/pages/OcupacaoVisual.tsx` |
| `status` | `occupied` | compara | `src/components/wms/LocationPicker.tsx` |
| `status` | `ocupado` | compara, escreve, filtra | `src/components/charts/EstoqueCharts.tsx`<br>`src/components/ocupacao/RackView.tsx`<br>`src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/dashboard/hooks/useDashboard.ts`<br>`src/features/inventory/components/EstoqueMapaTab.tsx`<br>… +14 |
| `status` | `offline` | escreve | `src/pages/Hub.tsx` |
| `status` | `ok` | compara, escreve | `src/components/telemetry/PerformanceHUD.tsx`<br>`src/features/analytics/hooks/useKPIAlerts.ts`<br>`src/lib/statusColors.ts` |
| `status` | `online` | compara, escreve | `src/pages/Hub.tsx` |
| `status` | `optimal` | compara | `src/components/dashboard/SystemHealthHUD.tsx` |
| `status` | `otimizada` | escreve | `supabase/functions/_shared/ondaRota.ts`<br>`supabase/functions/wave-optimize/index.ts` |
| `status` | `out_for_delivery` | compara, escreve | `src/pages/IntegracaoTransportadoras.tsx`<br>`supabase/functions/_shared/rastreio_test.ts` |
| `status` | `pago` | compara | `src/pages/admin/cobrancas/CobrancasTabela.tsx` |
| `status` | `parcial` | compara | `src/features/shipping/services/shippingService.ts` |
| `status` | `parsing` | compara | `src/components/DataImporter.tsx`<br>`src/hooks/useImportData.ts` |
| `status` | `pass` | escreve | `supabase/functions/health-check/index.ts` |
| `status` | `pendente` | compara, escreve, filtra | `refs/edges-arquivadas/batch-import/index.ts`<br>`src/components/governanca/CustodiaTab.tsx`<br>`src/components/ondas/NovoOndaDialog.tsx`<br>`src/components/security/PasswordResetApproval.tsx`<br>`src/components/tarefas/TarefaCard.tsx`<br>… +30 |
| `status` | `pending` | compara, escreve | `src/components/wms/CycleCountCard.tsx`<br>`src/features/shipping/components/ExpedicaoTimeline.tsx`<br>`src/pages/Rastreabilidade.tsx`<br>`src/pages/admin/AutomacoesPage.tsx`<br>`src/types/reports.ts`<br>… +4 |
| `status` | `planned` | escreve | `src/types/wms.ts` |
| `status` | `postado` | compara | `src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `posted` | compara, escreve | `src/pages/IntegracaoTransportadoras.tsx`<br>`supabase/functions/_shared/rastreio_test.ts` |
| `status` | `quarentena` | compara, escreve, filtra | `src/pages/Automacoes.tsx`<br>`src/pages/Lotes.tsx`<br>`supabase/functions/_shared/pick-list_test.ts` |
| `status` | `queued` | escreve | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `rascunho` | compara, escreve, filtra | `src/components/romaneios/RomaneioDetalhesDialog.tsx`<br>`src/features/shipping/services/shippingService.ts`<br>`src/pages/Romaneios.tsx` |
| `status` | `recebido` | compara, escreve, filtra | `src/features/analytics/pages/RealtimeDashboardPage.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/features/dashboard/hooks/useDashboard.ts`<br>`src/features/receiving/pages/RecebimentoPage.tsx`<br>`src/hooks/useTrocasDevolucoes.ts`<br>… +2 |
| `status` | `received` | compara, escreve | `supabase/functions/receiving-confirm/index.ts`<br>`supabase/functions/receiving-putaway/index.ts` |
| `status` | `reconhecido` | compara, escreve | `src/components/alertas/AlertasHistoricoTable.tsx`<br>`src/hooks/useNotificacoes.ts`<br>`src/hooks/useNotificationOperations.ts`<br>`src/pages/AlertasInteligentes.tsx` |
| `status` | `recuperado` | compara | `src/features/quality/services/consertoService.ts` |
| `status` | `recusado` | compara | `src/components/trocas/WorkflowProgress.tsx` |
| `status` | `rejeitada` | compara | `src/pages/AprovacaoMovimentacoes.tsx` |
| `status` | `rejeitado` | compara, escreve | `src/components/security/PasswordResetApproval.tsx`<br>`src/features/quality/components/AmostragemProgresso.tsx`<br>`src/hooks/usePasswordResetRequests.ts`<br>`src/pages/AjustesEstoque.tsx`<br>`src/pages/admin/AuditoriaCriticaPage.tsx` |
| `status` | `reprovado` | compara | `src/lib/statusColors.ts` |
| `status` | `reservado` | compara | `src/components/wms/WarehouseMap.tsx`<br>`src/features/inventory/components/EstoqueMapaTab.tsx`<br>`src/features/inventory/components/PosicaoDetalhesDialog.tsx`<br>`src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx`<br>`src/features/inventory/hooks/useEstoque.ts`<br>… +4 |
| `status` | `resolvido` | compara, escreve | `src/hooks/useNotificacoes.ts`<br>`src/pages/AlertasInteligentes.tsx` |
| `status` | `running` | escreve | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `sem_rastreio` | escreve | `src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `shipped` | escreve | `supabase/functions/create-shipment/index.ts`<br>`supabase/functions/shipping-label/index.ts` |
| `status` | `string` | compara | `src/pages/AlertasInteligentes.tsx`<br>`src/pages/GestaoTarefas.tsx`<br>`src/pages/Lotes.tsx`<br>`src/pages/Romaneios.tsx` |
| `status` | `sucata` | compara | `src/features/quality/services/consertoService.ts` |
| `status` | `success` | compara, escreve, filtra | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/features/shipping/components/ExpedicaoTimeline.tsx`<br>`src/lib/statusColors.ts`<br>`src/types/dashboard.ts`<br>… +2 |
| `status` | `syncing` | compara, escreve | `src/pages/Hub.tsx` |
| `status` | `todos` | escreve | `src/pages/AlertasInteligentes.tsx`<br>`src/pages/GestaoTarefas.tsx`<br>`src/pages/Lotes.tsx`<br>`src/pages/Romaneios.tsx` |
| `status` | `transito` | compara | `src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `triagem` | compara | `src/lib/statusColors.ts` |
| `status` | `validating` | compara | `src/components/DataImporter.tsx`<br>`src/hooks/useImportData.ts` |
| `status` | `verified` | compara, escreve | `src/components/MFAVerify.tsx`<br>`src/hooks/useMFA.ts`<br>`src/pages/profile/ProfilePage.tsx` |
| `status` | `warn` | compara | `src/components/telemetry/PerformanceHUD.tsx`<br>`supabase/functions/health-check/index.ts` |
| `status` | `warning` | compara | `src/components/security/SecurityOverview.tsx`<br>`src/features/analytics/hooks/useKPIAlerts.ts`<br>`src/features/dashboard/components/IndexAtividade.tsx`<br>`src/lib/statusColors.ts` |
| `step` | `scan` | compara | `src/components/MFAEnroll.tsx` |
| `step` | `start` | compara | `src/components/MFAEnroll.tsx` |
| `step` | `verify` | compara | `src/components/MFAEnroll.tsx` |
| `state` | `CLOSED` | compara, escreve | `src/lib/circuit-breaker.ts`<br>`src/pages/admin/CircuitBreakersPage.tsx` |
| `state` | `HALF_OPEN` | compara, escreve | `src/lib/circuit-breaker.ts` |
| `state` | `OPEN` | compara | `src/lib/circuit-breaker.ts`<br>`src/pages/admin/CircuitBreakersPage.tsx` |
| `state` | `SP` | escreve | `supabase/functions/shipping-label/index.ts` |
| `state` | `blocked` | compara | `src/components/common/LeaveGuard.tsx`<br>`src/hooks/useNavigationGuard.ts` |
| `state` | `collapsed` | compara | `src/components/ui/sidebar.tsx` |
| `state` | `expanded` | escreve | `src/components/ui/sidebar.tsx` |
| `state` | `installed` | compara | `src/components/pwa/UpdatePrompt.tsx`<br>`src/lib/register-sw.ts` |
| `state` | `suspended` | compara | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `tipo` | `ajuste_estoque` | escreve | `src/hooks/useMovimentacoes.ts` |
| `tipo` | `alerta` | compara | `src/hooks/useNotificacoes.ts`<br>`src/pages/notifications/NotificationsPage.tsx` |
| `tipo` | `alerta_estoque_baixo` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `alerta_fornecedor` | escreve | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `tipo` | `aprovacao_movimentacao` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `armazenagem` | filtra | `src/hooks/usePutaway.ts`<br>`src/pages/Armazenamento.tsx` |
| `tipo` | `armazenamento` | compara | `src/pages/Rastreabilidade.tsx` |
| `tipo` | `auto_block_vencido` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `avaria` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `box` | compara, escreve | `src/features/inventory/components/BoxForm.tsx`<br>`src/features/inventory/pages/EstoquePage.tsx` |
| `tipo` | `card` | escreve | `src/types/kpis.ts` |
| `tipo` | `completo` | escreve | `src/components/inventario/NovoCicloDialog.tsx` |
| `tipo` | `componente_faltando` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `conquista` | escreve | `src/types/gamificacao.ts` |
| `tipo` | `cor_diferente` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `critico` | escreve | `src/types/dashboard.ts` |
| `tipo` | `desconhecido` | compara, escreve | `src/hooks/useScanner.ts`<br>`src/pages/Scanner.tsx` |
| `tipo` | `detalhe` | compara, escreve | `src/features/quality/components/FotosLoteObrigatorias.tsx` |
| `tipo` | `devolucao` | compara | `src/hooks/useTrocasDevolucoes.ts`<br>`src/pages/Relatorios.tsx`<br>`src/pages/TrocasDevolucoes.tsx` |
| `tipo` | `diario` | escreve | `src/types/gamificacao.ts` |
| `tipo` | `divergencia_fornecedor` | escreve | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `tipo` | `divergencia_inventario` | escreve, filtra | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `tipo` | `embalagem` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `entrada` | compara, escreve, filtra | `src/components/governanca/CheckpointsTab.tsx`<br>`src/hooks/useGovernanca.ts`<br>`src/types/armazenamento.ts`<br>`supabase/functions/stock-movement/index.ts` |
| `tipo` | `entrega` | compara | `src/pages/Rastreabilidade.tsx`<br>`src/pages/Relatorios.tsx` |
| `tipo` | `error` | compara | `src/plugins/host/PluginContextProvider.tsx` |
| `tipo` | `estoque` | escreve | `src/pages/RelatoriosAgendados.tsx` |
| `tipo` | `estoque_maximo` | escreve | `supabase/functions/_shared/alertas.ts`<br>`supabase/functions/_shared/alertas_test.ts` |
| `tipo` | `estoque_minimo` | compara, escreve, filtra | `supabase/functions/_shared/alertas.ts`<br>`supabase/functions/_shared/alertas_test.ts`<br>`supabase/functions/stock-alert/index.ts` |
| `tipo` | `etiqueta` | compara, escreve | `src/features/quality/components/FotosLoteObrigatorias.tsx`<br>`src/hooks/useTriagemFotos.ts` |
| `tipo` | `extravio` | escreve | `src/features/quality/pages/FormularioTriagem.tsx` |
| `tipo` | `falta` | compara, escreve | `src/components/divergencias/DivergenciasDetalhes.tsx`<br>`src/hooks/useDivergencias.ts` |
| `tipo` | `funcionalidade` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `geral` | compara, escreve | `src/features/quality/components/FotosLoteObrigatorias.tsx`<br>`src/features/quality/types/index.ts`<br>`src/hooks/useTriagemFotos.ts` |
| `tipo` | `inicio` | escreve | `src/types/triagem.ts` |
| `tipo` | `linha` | escreve | `src/types/relatorios.ts` |
| `tipo` | `lote` | compara, escreve | `src/hooks/useScanner.ts`<br>`src/pages/AjustesEstoque.tsx`<br>`src/pages/Scanner.tsx` |
| `tipo` | `lote_vencido` | escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `maior_melhor` | compara, escreve | `src/components/kpis-page/KPIMetasTable.tsx`<br>`src/features/analytics/hooks/useKPIsOperacionais/index.ts`<br>`src/features/analytics/pages/KPIsPage.tsx` |
| `tipo` | `mancha` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `monitor_cron` | escreve | `supabase/functions/alert-monitor/index.ts` |
| `tipo` | `normal` | escreve | `src/features/quality/components/amostragemUtils.ts` |
| `tipo` | `obrigatorio` | escreve | `supabase/functions/return-order/index.ts` |
| `tipo` | `pdf` | escreve | `src/pages/Relatorios.tsx` |
| `tipo` | `pedidos_parados` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `perda` | escreve | `src/components/governanca/OcorrenciasTab.tsx` |
| `tipo` | `picking` | escreve | `src/features/analytics/hooks/useOperationalLive.ts` |
| `tipo` | `ponto_pedido` | escreve | `supabase/functions/_shared/alertas.ts`<br>`supabase/functions/_shared/alertas_test.ts` |
| `tipo` | `porta-palete` | escreve | `src/types/estoque.ts` |
| `tipo` | `porta_palete` | compara, escreve | `src/features/inventory/components/PortaPaleteForm.tsx`<br>`src/features/inventory/pages/EstoquePage.tsx`<br>`src/pages/EndereçamentoAutomatico.tsx`<br>`src/pages/Posicoes.tsx` |
| `tipo` | `posicao` | compara, escreve | `src/hooks/useScanner.ts`<br>`src/pages/Scanner.tsx` |
| `tipo` | `prateleira` | compara | `src/pages/EndereçamentoAutomatico.tsx` |
| `tipo` | `qualidade` | escreve | `supabase/functions/gerar-desafios-diarios/index.ts` |
| `tipo` | `recebimento` | compara, escreve | `src/hooks/useScanner.ts`<br>`src/pages/Scanner.tsx`<br>`src/types/dashboard.ts` |
| `tipo` | `recebimento_nf` | compara, escreve | `src/hooks/useMovimentacoes.ts`<br>`src/pages/Rastreabilidade.tsx`<br>`src/pages/Relatorios.tsx` |
| `tipo` | `relatorio_agendado` | escreve | `supabase/functions/relatorios-agendados-enviar/index.ts` |
| `tipo` | `resumo_diario` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `saida` | compara, filtra | `src/hooks/useGovernanca.ts`<br>`supabase/functions/stock-movement/index.ts` |
| `tipo` | `saida_transporte` | compara, escreve | `src/hooks/useMovimentacoes.ts`<br>`src/pages/Rastreabilidade.tsx`<br>`src/pages/Relatorios.tsx` |
| `tipo` | `separacao` | escreve, filtra | `src/components/ondas/NovoOndaDialog.tsx`<br>`src/features/picking/services/pickingService.ts`<br>`src/hooks/useGestaoTarefasPage.ts`<br>`supabase/functions/generate-pick-list/index.ts`<br>`supabase/functions/inventory-reserve/index.ts`<br>… +2 |
| `tipo` | `sistema` | escreve, filtra | `supabase/functions/_shared/pedidosParados.ts`<br>`supabase/functions/alert-pending-orders/index.ts`<br>`supabase/functions/simulation-test/index.ts` |
| `tipo` | `sobra` | compara | `src/hooks/useDivergencias.ts` |
| `tipo` | `stable` | compara, escreve | `src/features/analytics/hooks/useKPIsOperacionais/index.ts`<br>`src/features/analytics/pages/KPIsPage.tsx` |
| `tipo` | `streak` | escreve | `supabase/functions/gerar-desafios-diarios/index.ts` |
| `tipo` | `string` | compara | `src/pages/GestaoTarefas.tsx`<br>`src/pages/inventory/StockMovementsPage.tsx` |
| `tipo` | `success` | compara | `src/plugins/host/PluginContextProvider.tsx` |
| `tipo` | `tamanho_errado` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `tarefa` | escreve | `supabase/functions/gerar-desafios-diarios/index.ts` |
| `tipo` | `texto` | escreve | `src/types/relatorios.ts` |
| `tipo` | `todos` | escreve | `src/pages/GestaoTarefas.tsx`<br>`src/pages/inventory/StockMovementsPage.tsx` |
| `tipo` | `transferencia` | compara, escreve | `src/hooks/useMovimentacoes.ts`<br>`src/lib/offlineQueue.ts`<br>`src/services/movimentacaoService.ts`<br>`supabase/functions/stock-movement/index.ts` |
| `tipo` | `triagem` | compara, escreve | `src/features/analytics/hooks/useOperationalLive.ts`<br>`src/pages/Scanner.tsx`<br>`supabase/functions/gerar-desafios-diarios/index.ts` |
| `tipo` | `triagem_aprovada` | escreve | `src/features/quality/pages/FormularioTriagem.tsx` |
| `tipo` | `triagens` | escreve | `src/types/produtividade.ts` |
| `tipo` | `troca` | compara, escreve | `src/components/trocas-page/DetalheRegistroDialog.tsx`<br>`src/components/trocas/TipoBadge.tsx`<br>`src/components/trocas/TrocaRegistroItem.tsx`<br>`src/hooks/useTrocasDevolucoes.ts`<br>`src/pages/DashboardTrocas.tsx`<br>… +1 |
| `tipo` | `up` | compara, escreve | `src/features/analytics/hooks/useKPIsOperacionais/index.ts`<br>`src/features/analytics/hooks/useKPIsOperacionais/types.ts`<br>`src/features/analytics/pages/KPIsPage.tsx` |
| `tipo` | `velocidade` | escreve | `supabase/functions/gerar-desafios-diarios/index.ts` |
| `tipo` | `vencimento_proximo` | escreve, filtra | `supabase/functions/alert-expiration/index.ts` |
| `tipo` | `webhook` | escreve | `supabase/functions/webhook-handler/index.ts` |
| `tipo` | `xp` | escreve | `src/services/gamificacaoService.ts`<br>`supabase/functions/gerar-desafios-diarios/index.ts` |
| `role` | `admin` | compara | `src/components/layout/sidebar/sidebarNavData.ts`<br>`src/components/security/PermissionsManager.tsx`<br>`src/features/receiving/pages/RecebimentoPage.tsx`<br>`src/pages/AjustesEstoque.tsx`<br>`src/pages/AprovacaoMovimentacoes.tsx`<br>… +9 |
| `role` | `assistant` | escreve | `src/pages/AssistenteIA.tsx` |
| `role` | `operador` | escreve | `src/hooks/usePermissions.ts`<br>`src/pages/admin/UsersPage.tsx`<br>`supabase/functions/_shared/distribuicaoTarefas_test.ts` |
| `role` | `supervisor` | compara | `src/components/layout/sidebar/sidebarNavData.ts`<br>`src/features/receiving/pages/RecebimentoPage.tsx`<br>`src/pages/AjustesEstoque.tsx`<br>`src/pages/AprovacaoMovimentacoes.tsx`<br>`src/pages/InventarioCicloDetalhe.tsx`<br>… +5 |
| `role` | `system` | escreve | `supabase/functions/ai-assistant/index.ts`<br>`supabase/functions/previsao-demanda/index.ts` |
| `role` | `user` | compara, escreve | `src/pages/AssistenteIA.tsx`<br>`supabase/functions/ai-assistant/index.ts`<br>`supabase/functions/ai-classify/index.ts`<br>`supabase/functions/ai-completion/index.ts`<br>`supabase/functions/ai-summarize/index.ts`<br>… +3 |
| `ultimo_status` | `failed` | compara | `src/pages/admin/AutomacoesPage.tsx` |
| `current_status` | `delivered` | compara | `supabase/functions/carrier-label/index.ts` |
| … +2 linhas — lista completa em `context.json` | | | |

### E.4 Enums e listas de valores

| Nome | Valores | Onde |
|---|---|---|
| app_role | `operador`, `supervisor`, `admin` | banco |
| motivo_td | `defeito`, `cor_errada`, `tamanho_errado`, `quantidade_errada`, `produto_errado`, `avaria_transporte`, `desistencia`, `outro` | banco |
| order_status | `pendente`, `em_separacao`, `embalagem`, `aguardando_transporte`, `enviado`, `cancelado` | banco |
| prioridade_tarefa | `baixa`, `media`, `alta`, `urgente` | banco |
| severidade_alerta | `info`, `aviso`, `critico`, `urgente` | banco |
| status_alerta | `ativo`, `reconhecido`, `resolvido`, `ignorado` | banco |
| status_ciclo_inventario | `agendado`, `em_andamento`, `concluido`, `cancelado` | banco |
| status_contagem | `pendente`, `em_andamento`, `concluido`, `divergencia` | banco |
| status_entrega | `pendente`, `em_rota`, `entregue`, `recusado`, `parcial`, `reagendado` | banco |
| status_onda | `pendente`, `em_andamento`, `concluida`, `cancelada` | banco |
| status_posicao | `livre`, `ocupado`, `reservado`, `bloqueado` | banco |
| status_recebimento | `aguardando`, `em_transito`, `recebido`, `em_conferencia`, `conferido`, `divergencia`, `cancelado`, `quarentena` | banco |
| status_registro_td | `aberto`, `em_analise`, `aprovado`, `recusado`, `em_transito`, `recebido`, `finalizado` | banco |
| status_romaneio | `rascunho`, `confirmado`, `em_transito`, `entregue`, `parcial`, `cancelado` | banco |
| status_tarefa | `pendente`, `atribuida`, `em_andamento`, `concluida`, `bloqueada`, `cancelada`, `atrasada` | banco |
| tipo_alerta | `estoque_minimo`, `estoque_maximo`, `ponto_pedido`, `posicao_ociosa`, `vencimento_proximo`, `gargalo_triagem`, `divergencia_inventario`, `item_sem_movimentacao`, `webhook`, `sistema` | banco |
| tipo_evento_rastreamento | `recebimento_nf`, `conferencia`, `triagem_inicio`, `triagem_fim`, `armazenamento`, `reserva`, `separacao`, `conferencia_expedicao`, `carregamento`, `saida_transporte`, `entrega`, `devolucao`, `ajuste_estoque`, `perda_confirmada` | banco |
| tipo_evento_rastreamento_v2 | `recebimento_entrada`, `triagem_conferencia`, `armazenamento_pallet`, `saida_para_gravacao`, `retorno_da_gravacao`, `saida_para_manuseio`, `retorno_do_manuseio`, `setor_conserto_entrada`, `setor_conserto_saida`, `expedicao_saida_conferencia`, `expedicao_saida_liberado`, `devolucao_fornecedor`, `perda_confirmada` | banco |
| tipo_posicao | `porta_palete`, `box` | banco |
| tipo_registro_td | `troca`, `devolucao` | banco |
| tipo_tarefa | `separacao`, `armazenagem`, `transferencia`, `inventario`, `expedicao`, `recebimento`, `triagem`, `manutencao` | banco |
| tipo_embalagem | `original`, `plastica`, `generica` | banco |
| StatusPosicao | livre \| ocupado \| reservado \| bloqueado | `src/components/armazenamento/PosicaoStatusBadge.tsx` |
| StatusRecebimento | aguardando \| em_transito \| recebido \| em_conferencia \| conferido \| divergencia \| cancelado | `src/components/conferencia/types.ts` |
| TipoEmbalagem | original \| plastica \| generica | `src/components/conferencia/types.ts` |
| FonteData | lotes \| entregas | `src/components/etiquetas/types.ts` |
| TamanhoEtiqueta | 10x15 \| 10x7 \| 8x5 | `src/components/etiquetas/types.ts` |
| StatusCiclo | planejado \| em_andamento \| concluido \| cancelado | `src/components/inventario/StatusCicloCard.tsx` |
| Trend | up \| down \| stable | `src/components/kpis/KPITrendIndicator.tsx` |
| FeatureDeAmbiente | gamification \| offlineMode | `src/components/layout/sidebar/sidebarNavData.ts` |
| ViewMode | rack \| grid \| heatmap | `src/components/ocupacao/types.ts` |
| SortMode | codigo \| status \| ocupacao | `src/components/ocupacao/types.ts` |
| UIStatus | pendente \| em_analise \| autorizado \| enviado \| recebido \| concluido \| recusado | `src/components/trocas/StatusBadge.tsx` |
| TrendDirection | up \| down \| neutral | `src/components/ui/stats-card.tsx` |
| EventCategory | USER = "user", INVENTORY = "inventory", RECEIVING = "receiving", SHIPPING = "shipping", PICKING = "picking", ERROR = "error", PERFORMANCE = "performance", | `src/config/analytics.ts` |
| EventAction | // User LOGIN = "login", LOGOUT = "logout", PAGE_VIEW = "page_view", // Inventory STOCK_UPDATE = "stock_update", INVENTORY_COUNT = "inventory_count", LOW_STOCK_ALERT = "low_stock_alert", // Receiving RECEIPT_CREATED = "receipt_created", RECEIPT_COMPLETED = "receipt_completed", // Shipping SHIPMENT_C … | `src/config/analytics.ts` |
| Environment | development \| staging \| production | `src/config/environment.ts` |
| ErrorCode | NETWORK_ERROR = "NETWORK_ERROR", TIMEOUT = "TIMEOUT", UNAUTHORIZED = "UNAUTHORIZED", FORBIDDEN = "FORBIDDEN", NOT_FOUND = "NOT_FOUND", VALIDATION_ERROR = "VALIDATION_ERROR", SERVER_ERROR = "SERVER_ERROR", UNKNOWN_ERROR = "UNKNOWN_ERROR", OFFLINE = "OFFLINE", RATE_LIMITED = "RATE_LIMITED", | `src/config/error-handler.ts` |
| ClassificacaoABC | A \| B \| C | `src/features/analytics/hooks/useCurvaABC.ts` |
| Rotatividade | alta \| media \| baixa | `src/features/inventory/enderecamento.ts` |
| FiltroDivergencia | todos \| divergentes \| ok | `src/features/inventory/components/inventory-page/InventorySessionList.tsx` |
| StatusPosicao | livre \| ocupado \| reservado \| bloqueado | `src/features/inventory/types/index.ts` |
| TipoPosicao | porta_palete \| box | `src/features/inventory/types/index.ts` |
| ModoExcecaoPicking | cancelar \| pular | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| MetodoAmostragem | raiz_quadrada \| aql_normal \| aql_rigoroso \| aql_reduzido | `src/features/quality/components/amostragemUtils.ts` |
| StatusAmostragem | em_andamento \| rejeitado \| aprovado \| limite | `src/features/quality/components/amostragemUtils.ts` |
| StatusTriagem | em_andamento \| aprovado \| ressalva \| reprovado | `src/features/quality/components/formulario/constants.ts` |
| STATUS_CONSERTO | "em_recuperacao", "recuperado", "sucata" | `src/features/quality/services/consertoService.ts` |
| ResultadoConclusao | aprovado \| aprovado_parcial \| reprovado | `src/features/quality/services/triagemConclusao.ts` |
| MOTIVOS_REPROVACAO | "risco", "mancha", "amassado", "quebrado", "faltando_pecas", "cor_diferente", "tamanho_incorreto", "rachadura", "rasgado_perfurado", "modelo_diferente", "ziper", "embalagem", "outro", | `src/features/quality/services/triagemConclusao.ts` |
| DESTINOS_REPROVACAO | "troca", "conserto" | `src/features/quality/services/triagemConclusao.ts` |
| FILAS_TRIAGEM | "urgente", "evento", "diaria", "programada" | `src/features/quality/services/triagemConclusao.ts` |
| StatusTriagem | em_andamento \| aprovado \| reprovado \| ressalva \| pendente | `src/features/quality/types/index.ts` |
| ResultadoTriagem | aprovado \| reprovado \| ressalva | `src/features/quality/types/index.ts` |
| StatusRecebimento | aguardando \| em_transito \| recebido \| em_conferencia \| conferido \| divergencia \| cancelado | `src/features/receiving/types/index.ts` |
| TipoEmbalagem | original \| pallet \| caixa \| unidade | `src/features/receiving/types/index.ts` |
| StatusRomaneio | rascunho \| confirmado \| em_transito \| entregue \| parcial \| cancelado | `src/features/shipping/types/index.ts` |
| StatusEntrega | pendente \| em_rota \| entregue \| recusado \| parcial \| reagendado | `src/features/shipping/types/index.ts` |
| ExportFormat | pdf \| excel \| csv \| json \| print | `src/hooks/use-export.ts` |
| ModifierKey | ctrl \| alt \| shift \| meta | `src/hooks/use-keyboard-shortcuts.ts` |
| BACKUPS_QUERY_KEY | "backups" | `src/hooks/useBackups.ts` |
| BulkActionType | delete \| update \| duplicate \| export \| restore \| archive | `src/hooks/useBulkActions.ts` |
| BadgeRarity | comum \| raro \| epico \| lendario | `src/hooks/useConquistas.ts` |
| BadgeCategory | produtividade \| qualidade \| consistencia \| especial \| sazonal | `src/hooks/useConquistas.ts` |
| ExportFormat | csv \| xlsx \| pdf | `src/hooks/useExportData.ts` |
| ImportStatus | idle \| parsing \| validating \| importing \| complete \| error | `src/hooks/useImportData.ts` |
| CategoriaAtalho | navegacao \| acoes \| ajuda \| gestos | `src/hooks/useNavigationShortcuts.ts` |
| PeriodoRanking | semanal \| mensal \| geral | `src/hooks/useRanking.ts` |
| SortDirection | asc \| desc | `src/hooks/useTable.ts` |
| TipoRegistro | troca \| devolucao | `src/hooks/useTrocasDevolucoes.ts` |
| StatusRegistro | aberto \| em_analise \| aprovado \| recusado \| em_transito \| recebido \| finalizado | `src/hooks/useTrocasDevolucoes.ts` |
| MotivoTD | defeito \| cor_errada \| tamanho_errado \| quantidade_errada \| produto_errado \| avaria_transporte \| desistencia \| outro | `src/hooks/useTrocasDevolucoes.ts` |
| StatusCiclo | agendado \| em_andamento \| concluido \| cancelado | `src/hooks/useInventarioCiclico/types.ts` |
| TipoCiclo | completo \| amostragem \| curva_a \| curva_b \| curva_c \| posicao \| zona | `src/hooks/useInventarioCiclico/types.ts` |
| StatusContagem | pendente \| em_andamento \| concluido \| divergencia | `src/hooks/useInventarioCiclico/types.ts` |
| NomeFluxo | triagem \| conferencia \| picking | `src/lib/flowTelemetry.ts` |
| ESCALAS_FONTE | "md", "lg", "xl" | `src/lib/fontScale.ts` |
| ClassificacaoFornecedor | A \| B \| C \| D | `src/lib/fornecedorScore.ts` |
| TendenciaFornecedor | subindo \| estavel \| descendo \| sem_dados | `src/lib/fornecedorScore.ts` |
| RESULTADOS_COM_PROBLEMA | "reprovado", "conserto" | `src/lib/fornecedorScore.ts` |
| StatusVariant | success \| danger \| warning \| info \| default | `src/lib/statusColors.ts` |
| EstrategiaConsumo | FEFO \| FIFO \| LIFO | `src/lib/sugestaoLote.ts` |
| PedidoStatus | pendente \| em_separacao \| embalagem \| aguardando_transporte \| enviado \| cancelado | `src/lib/schemas/pedidoFormSchema.ts` |
| TransitionName | fade \| slide-left \| slide-right \| slide-up \| slide-down \| zoom-in \| zoom-out \| parallax \| none | `src/lib/transitions/types.ts` |
| UFS | "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO", | `src/lib/validations/cadastros.ts` |
| ICONES_CATEGORIA | "Tag", "Coffee", "Shirt", "Pen", "Book", "KeyRound", "Briefcase", "CupSoda", "Smartphone", "Package", "Box", "Gift", "Palette", "Laptop", "Home", | `src/lib/validations/cadastros.ts` |
| PERMISSOES_VALIDAS | "read:estoque", "read:pedidos", "write:notificacoes", "invoke:ai", | `src/plugins/sdk.ts` |
| PluginRole | admin \| supervisor \| operador | `src/plugins/host/permissaoDeRota.ts` |
| AuditAction | create \| update \| delete \| view \| login \| logout \| export \| import \| approve \| reject \| transfer \| adjust \| bulk_create \| error | `src/services/auditService.ts` |
| AppRole | operador \| supervisor \| admin | `src/services/authService.ts` |
| StatusPedido | draft \| pending \| sent \| received \| cancelled | `src/services/comprasService.ts` |
| STATUS_PAGAMENTO | "pendente", "processando", "pago", "expirado", "cancelado", "falhou", | `src/services/pagamentosService.ts` |
| METODOS_PAGAMENTO | "pix", "boleto", "cartao", "transferencia" | `src/services/pagamentosService.ts` |
| ORIGENS_PAGAMENTO | "edge", "fatura", "nfe" | `src/services/pagamentosService.ts` |
| ESTRATEGIAS_SEPARACAO | "FIFO", "FEFO", "LOCATION" | `src/services/pickingPedidoService.ts` |
| HttpMethod | GET \| POST \| PUT \| PATCH \| DELETE | `src/types/api.ts` |
| TipoPosicao | picking \| pulmao \| blocado \| reserva | `src/types/armazenamento.ts` |
| StatusPosicao | disponivel \| ocupado \| bloqueado \| manutencao | `src/types/armazenamento.ts` |
| ZonaArmazem | A \| B \| C \| D \| E \| F | `src/types/armazenamento.ts` |
| StatusPosicao | livre \| ocupado \| reservado \| bloqueado | `src/types/estoque.ts` |
| StatusRecebimento | aguardando \| chegou \| conferencia \| divergencia \| ok \| finalizado | `src/types/estoque.ts` |
| StatusTriagem | aguardando \| em_triagem \| aprovado \| ressalva \| reprovado \| conserto \| descarte | `src/types/estoque.ts` |
| StatusItem | aguardando \| recebido \| triagem \| aprovado \| armazenado \| separado | `src/types/estoque.ts` |
| TipoMovimentacao | recebimento \| armazenamento \| transferencia \| saida_gravacao \| retorno_gravacao \| expedicao \| ajuste | `src/types/estoque.ts` |
| TipoEmbalagem | original \| plastica \| generica | `src/types/estoque.ts` |
| TipoDefeito | arranhao \| mancha \| costura \| componente_faltando \| cor_diferente \| tamanho_errado \| deformacao \| quebra \| outro | `src/types/estoque.ts` |
| ClassificacaoFornecedor | A \| B \| C \| N | `src/types/fornecedor.ts` |
| BadgeRarity | comum \| raro \| epico \| lendario | `src/types/gamificacao.ts` |
| BadgeCategory | produtividade \| qualidade \| consistencia \| especial \| sazonal | `src/types/gamificacao.ts` |
| PeriodoRanking | semanal \| mensal \| geral | `src/types/gamificacao.ts` |
| StatusDesafio | ativo \| concluido \| expirado \| cancelado | `src/types/gamificacao.ts` |
| TipoEventoXP | triagem_concluida \| triagem_rapida \| triagem_perfeita \| desafio_concluido \| conquista_desbloqueado \| streak_mantido \| bonus_diario | `src/types/gamificacao.ts` |
| SortDirection | asc \| desc | `src/types/index.ts` |
| StatusCiclo | planejado \| em_andamento \| concluido \| cancelado | `src/types/inventario.ts` |
| TipoCiclo | curva_a \| curva_b \| curva_c \| geral \| amostragem | `src/types/inventario.ts` |
| StatusContagem | pendente \| em_contagem \| conferido \| divergente \| ajustado | `src/types/inventario.ts` |
| TipoKPI | triagem \| picking \| armazenamento \| recebimento \| expedicao \| qualidade \| produtividade | `src/types/kpis.ts` |
| TipoMeta | maior_melhor \| menor_melhor | `src/types/kpis.ts` |
| StatusAlerta | ativo \| reconhecido \| resolvido \| ignorado | `src/types/kpis.ts` |
| SeveridadeAlerta | info \| warning \| critical | `src/types/kpis.ts` |
| PeriodoAnalise | hoje \| semana \| mes \| trimestre \| ano | `src/types/kpis.ts` |
| TipoNotificacao | estoque_baixo \| triagem_pendente \| recebimento \| recebimento_chegou \| recebimento_divergencia \| recebimento_conferido \| alerta \| info \| success \| warning | `src/types/notifications.ts` |
| PosicaoTipo | picking \| pulmao \| blocado \| chao | `src/types/posicao.ts` |
| PosicaoStatus | livre \| ocupado \| reservado \| bloqueado | `src/types/posicao.ts` |
| StatusRecebimento | aguardando \| em_transito \| recebido \| em_conferencia \| conferido \| divergencia \| cancelado | `src/types/recebimento.ts` |
| TipoRelatorio | estoque \| movimentacoes \| recebimentos \| triagens \| produtividade \| divergencias \| fornecedores \| trocas \| inventario \| kpis | `src/types/relatorios.ts` |
| FormatoExportacao | pdf \| xlsx \| csv | `src/types/relatorios.ts` |
| PeriodoRelatorio | hoje \| semana \| mes \| trimestre \| ano \| personalizado | `src/types/relatorios.ts` |
| StatusTriagem | pendente \| em_andamento \| pausado \| concluido \| cancelado | `src/types/triagem.ts` |
| ResultadoTriagem | aprovado \| aprovado_parcial \| reprovado \| pendente | `src/types/triagem.ts` |
| TipoDefeito | risco \| mancha \| amassado \| quebrado \| faltando_pecas \| cor_diferente \| tamanho_incorreto \| outro | `src/types/triagem.ts` |
| SeveridadeDefeito | leve \| moderado \| grave \| critico | `src/types/triagem.ts` |
| TipoFotoTriagem | geral \| etiqueta \| detalhe \| defeito | `src/types/triagem.ts` |
| TipoRegistro | troca \| devolucao | `src/types/trocas.ts` |
| StatusRegistro | pendente \| em_analise \| autorizado \| em_transito \| recebido \| finalizado \| cancelado | `src/types/trocas.ts` |
| UIStatus | pendente \| em_analise \| autorizado \| enviado \| concluido \| cancelado | `src/types/trocas.ts` |
| MotivoTD | defeito \| tamanho_errado \| cor_errada \| produto_errado \| arrependimento \| avaria_transporte \| outro | `src/types/trocas.ts` |
| UsuarioRole | admin \| supervisor \| operador \| visualizador | `src/types/usuario.ts` |
| AppRoleValue | operador \| supervisor \| admin | `src/utils/role.ts` |
| AgvProtocol | vda5050 \| rest \| mqtt \| custom | `supabase/functions/_shared/agv.ts` |
| Papel | operador \| supervisor \| admin | `supabase/functions/_shared/auth.ts` |
| ForecastModel | naive \| sma \| ses \| holt \| holt_winters_additive | `supabase/functions/_shared/forecast.ts` |
| LogLevel | debug \| info \| warn \| error | `supabase/functions/_shared/logger.ts` |
| MetricType | counter \| gauge \| histogram \| summary | `supabase/functions/_shared/prometheus.ts` |
| ModoRastreio | real \| indisponivel | `supabase/functions/_shared/rastreio.ts` |
| MotivoRecusa | ausente \| timestamp_ausente \| timestamp_invalido \| expirada \| invalida | `supabase/functions/_shared/webhooks.ts` |
| StatusVersao | ativa \| depreciada | `supabase/functions/_shared/contracts/registry.ts` |
| OrigemVersao | header \| header-ou-path | `supabase/functions/_shared/contracts/registry.ts` |
| EVENTOS_TRATADOS | "checkout.session.completed", "checkout.session.expired", "payment_intent.succeeded", "payment_intent.payment_failed", "payment_intent.canceled", "charge.refunded", "invoice.paid", "invoice.payment_failed", "customer.subscription.created", "customer.subscription.updated", "customer.subscription.dele … | `supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts` |

## F. Validações de entrada

### F.1 Schemas Zod

- **alteracaoSchema** (`src/components/alertas/AlertasConfigTable.tsx`, z.object):
  ```ts
  { ativo: z.boolean().optional(), threshold_valor: z.number().int().min(0).nullable().optional(), threshold_dias: z.number().int().min(0).nullable().optional(), severidade: z.enum(["info", "aviso", "critico", "urgente"]).optional(), notificar_email: z.boolean().optional(), notificar_push: z.boolean().optional(), }
  ```
- **loginSchema** (`src/components/auth/authSchema.ts`, z.object):
  ```ts
  { email: z.string().trim().email({ message: "Email inválido" }), password: z.string().min(6, { message: "Senha deve ter no mínimo 6 caracteres" }), }
  ```
- **produtoSchema** (`src/components/produtos/produtoSchema.ts`, z.object):
  ```ts
  { sku: z.string().min(1, "SKU é obrigatório").max(50), nome: z.string().min(1, "Nome é obrigatório").max(200), descricao: z.string().max(500).optional().nullable(), unidade: z.string().default("UN"), estoque_minimo: z.number().min(0, "Estoque mínimo deve ser positivo").default(0), estoque_maximo: z.number().min(0, "Estoque máximo deve ser positivo").default(0), ponto_pedido: z.number().min(0).default(0), peso_unitario: z.number().min(0).default(0), fornecedor_principal: z.string().max(200).optional().nullable(), barcode: z.string().max(50).optional().nullable(), }
  ```
- **boxSchema** (`src/features/inventory/components/BoxForm.tsx`, z.object):
  ```ts
  { box: z.string().min(1, "Número do box é obrigatório").max(10), zona: z.string().max(20).optional(), capacidade_kg: z.coerce.number().min(0).max(10000).optional(), }
  ```
- **portaPaleteSchema** (`src/features/inventory/components/PortaPaleteForm.tsx`, z.object):
  ```ts
  { porta_palete: z.string().min(1, "Porta-palete é obrigatório").max(10), secao: z.string().min(1, "Seção é obrigatória").max(10), nivel: z.string().min(1, "Nível é obrigatório").max(10), zona: z.string().max(20).optional(), capacidade_kg: z.coerce.number().min(0).max(10000).optional(), }
  ```
- **ParametrosSegurancaSchema** (`src/features/inventory/services/estoqueSegurancaService.ts`, z.object):
  ```ts
  { fator_seguranca: z.coerce.number().min(1).max(3), lead_time_dias: z.coerce.number().int().min(0).max(365), }
  ```
- **ProdutoSegurancaSchema** (`src/features/inventory/services/estoqueSegurancaService.ts`, z.object):
  ```ts
  { produto_id: z.string(), sku: z.string().nullable(), nome: z.string().nullable(), giro_mensal: z.number(), estoque_atual: z.number(), estoque_seguranca: z.number(), ponto_pedido: z.number(), estoque_maximo: z.number().nullable(), abaixo_do_seguro: z.boolean(), abaixo_do_ponto: z.boolean(), quantidade_sugerida: z.number(), }
  ```
- **RespostaSegurancaSchema** (`src/features/inventory/services/estoqueSegurancaService.ts`, z.object):
  ```ts
  { total_produtos: z.number(), total_abaixo_do_seguro: z.number(), total_abaixo_do_ponto: z.number(), produtos: z.array(ProdutoSegurancaSchema), timestamp: z.string(), }
  ```
- **RegraPontoPedidoSchema** (`src/features/inventory/services/regraPontoPedidoService.ts`, z.object):
  ```ts
  { produto_id: z.string().min(1), tenant_id: z.string().min(1), ativo: z.boolean(), ponto_pedido: z.number().int().min(0), estoque_minimo: z.number().int().min(0), estoque_maximo: z.number().int().min(0).nullable(), lead_time_dias: z.number().int().min(0).max(365).nullable(), quantidade_pedido_sugerida: z.number().int().min(0).nullable(), fornecedor_preferencial: z.string().nullable(), }
  ```
- **parsed** (`src/features/inventory/services/regraPontoPedidoService.ts`, z.array):
  ```ts
  RegraPontoPedidoSchema
  ```
- **LinhaRotaSchema** (`src/features/picking/services/rotaColetaService.ts`, z.object):
  ```ts
  { sequencia: z.number(), posicao_id: z.string(), posicao_codigo: z.string().nullable(), produto_id: z.string(), sku: z.string().nullable(), produto_nome: z.string().nullable(), quantidade: z.number(), order_id: z.string(), }
  ```
- **RespostaRotaSchema** (`src/features/picking/services/rotaColetaService.ts`, z.object):
  ```ts
  { success: z.boolean(), total_itens: z.number(), total_posicoes: z.number(), otimizacao: z.object({ algoritmo: z.string(), distancia_base: z.number(), distancia_otimizada: z.number(), melhoria_pct: z.number(), }), lista_separacao: z.array(LinhaRotaSchema), sem_endereco: z.array(z.object({ produto_id: z.string(), order_id: z.string() })), }
  ```
- **recebimentoSchema** (`src/features/receiving/components/novo-recebimento/types.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid({ message: "Selecione um produto" }), numero_lote: z .string() .trim() .min(1, { message: "Número do lote é obrigatório" }) .max(50, { message: "Máximo 50 caracteres" }), fornecedor: z.string().trim().max(100, { message: "Máximo 100 caracteres" }).optional(), nf_entrada: z.string().trim().max(50, { message: "Máximo 50 caracteres" }).optional(), quantidade_pedida: z.number().int().positive({ message: "Quantidade deve ser maior que 0" }), quantidade: z.number().int().positive({ message: "Quantidade deve ser maior que 0" }), previsao_chegada: z.string().optional(), pedido_compra: z.string().trim().max(50, { message: "Máximo 50 caracteres" }).optional(), data_validade: z.string().optional(), data_fabricacao: z.string().optional(), status: z.enum([ "aguardando", "e …
  ```
- **CotacaoFormSchema** (`src/features/shipping/services/cotacaoFreteService.ts`, z.object):
  ```ts
  { origin_zip: z.string().regex(CEP), destination_zip: z.string().regex(CEP), weight: z.number().positive().max(1000), length: z.number().positive().max(500), width: z.number().positive().max(500), height: z.number().positive().max(500), }
  ```
- **CotacaoSchema** (`src/features/shipping/services/cotacaoFreteService.ts`, z.object):
  ```ts
  { service: z.string(), code: z.string(), price: z.number(), delivery_days: z.number(), delivery_date: z.string().nullable().optional(), carrier: z.string(), }
  ```
- **RespostaSchema** (`src/features/shipping/services/cotacaoFreteService.ts`, z.object):
  ```ts
  { success: z.boolean(), mode: z.enum(["real", "simulated"]), quotes: z.array(CotacaoSchema), }
  ```
- **RomaneioInputSchema** (`src/features/shipping/services/shippingService.ts`, z.object):
  ```ts
  { motorista: z.string().optional(), placa_veiculo: z.string().optional(), tipo_veiculo: z.string().optional(), data_prevista_entrega: z.string().optional(), rota: z.string().optional(), observacoes: z.string().optional(), }
  ```
- **RomaneioItemInputSchema** (`src/features/shipping/services/shippingService.ts`, z.object):
  ```ts
  { cliente: z.string().min(1), endereco_entrega: z.string().min(1), telefone_cliente: z.string().optional(), quantidade: z.number(), peso_kg: z.number().optional(), nf_saida: z.string().optional(), observacoes: z.string().optional(), }
  ```
- **movimentacaoSchema** (`src/lib/validations.ts`, z.object):
  ```ts
  { tipo: z.enum(["armazenamento", "separacao", "saida_transporte", "devolucao", "ajuste_estoque"], { error: "Selecione o tipo de movimentação", }), localizacao: z.string().trim().max(50, msg.max(50)).optional(), quantidade: z.number({ error: msg.required }).int().min(1, msg.positive), descricao: z.string().trim().min(3, msg.min(3)).max(500, msg.max(500)), }
  ```
- **produtoSchema** (`src/lib/validations.ts`, z.object, encadeia refine):
  ```ts
  { sku: z .string() .trim() .min(1, msg.required) .max(50, msg.max(50)) .regex(/^[A-Za-z0-9\-_.]+$/, msg.invalidSku), nome: z.string().trim().min(2, msg.min(2)).max(200, msg.max(200)), descricao: z.string().trim().max(500, msg.max(500)).optional().or(z.literal("")), unidade: z.string().min(1, msg.required), estoque_minimo: z.number().int().min(0, msg.nonNegative), estoque_maximo: z.number().int().min(0, msg.nonNegative), ponto_pedido: z.number().int().min(0, msg.nonNegative), peso_unitario: z.number().min(0, msg.nonNegative).optional().or(z.literal(0)), fornecedor_principal: z.string().trim().max(200, msg.max(200)).optional().or(z.literal("")), }
  ```
- **romaneioSchema** (`src/lib/validations.ts`, z.object):
  ```ts
  { motorista: z.string().trim().min(2, msg.min(2)).max(100, msg.max(100)), placa_veiculo: z .string() .trim() .min(7, "Placa deve ter pelo menos 7 caracteres") .max(10, msg.max(10)) .regex(/^[A-Za-z0-9-]+$/, msg.invalidPlaca), tipo_veiculo: z.string().trim().max(50, msg.max(50)).optional().or(z.literal("")), data_prevista_entrega: z.string().min(1, "Selecione a data prevista"), rota: z.string().trim().max(200, msg.max(200)).optional().or(z.literal("")), }
  ```
- **romaneioItemSchema** (`src/lib/validations.ts`, z.object):
  ```ts
  { cliente: z.string().trim().min(2, msg.min(2)).max(200, msg.max(200)), endereco_entrega: z.string().trim().min(5, msg.min(5)).max(300, msg.max(300)), quantidade: z.coerce.number().int().min(1, msg.positive), peso_kg: z.coerce.number().min(0, msg.nonNegative).optional(), }
  ```
- **produtoEstoqueSchema** (`src/lib/wmsSchemas.ts`, z.object):
  ```ts
  { codigo: z.string().min(1), nome: z.string().min(1), descricao: z.string().optional(), unidade: z.string().default("UN"), quantidade: z.coerce.number().int().min(0).default(0), localizacao: z.string().optional(), lote: z.string().optional(), validade: z.string().optional(), custo_unitario: z.coerce.number().positive().optional(), ativo: z.coerce.boolean().default(true), }
  ```
- **movimentacaoSchema** (`src/lib/wmsSchemas.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid(), tipo: z.enum(["entrada", "saida", "transferencia", "ajuste"]), quantidade: z.coerce.number().int().positive(), origem: z.string().optional(), destino: z.string().optional(), documento: z.string().optional(), observacoes: z.string().optional(), }
  ```
- **inventarioSchema** (`src/lib/wmsSchemas.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid(), quantidade_sistema: z.coerce.number().int().min(0), quantidade_fisica: z.coerce.number().int().min(0), diferenca: z.coerce.number().int(), justificativa: z.string().optional(), status: z.enum(["pendente", "aprovado", "rejeitado"]).default("pendente"), }
  ```
- **adjustmentSchema** (`src/lib/schemas/adjustmentSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), adjustment_number: z.string(), warehouse_id: z.string().uuid(), type: z.enum(["increase", "decrease"]), reason: z.enum([ "count", "damage", "expiration", "theft", "return", "correction", "write_off", "found", "other", ]), status: z.enum(["draft", "pending_approval", "approved", "rejected", "completed"]), items: z .array( z.object({ product_id: z.string().uuid(), location_id: z.string().uuid(), lot_id: z.string().uuid().nullable().optional(), quantity: z.number().int(), unit_cost: z.number().nonnegative(), serial_numbers: z.array(z.string()).optional(), }) ) .min(1), total_items: z.number().int().positive(), total_value: z.number(), reference_document: z.string().nullable().optional(), requested_by: z.string().uuid(), approved_by: z.string().uuid().nullable().option …
  ```
- **loginFormSchema** (`src/lib/schemas/authFormSchemas.ts`, z.object):
  ```ts
  { email: z.string().email("Email inválido"), password: z.string().min(8, "Senha deve ter pelo menos 8 caracteres"), remember: z.boolean().default(false), }
  ```
- **forgotPasswordFormSchema** (`src/lib/schemas/authFormSchemas.ts`, z.object):
  ```ts
  { email: z.string().email("Email inválido"), }
  ```
- **resetPasswordFormSchema** (`src/lib/schemas/authFormSchemas.ts`, z.object, encadeia refine):
  ```ts
  { password: z.string().min(8, "Senha deve ter pelo menos 8 caracteres"), confirmPassword: z.string(), }
  ```
  - Regras cruzadas (refine): “As senhas não conferem”
- **carrierSchema** (`src/lib/schemas/carrierSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), code: z.string().min(1).max(20), name: z.string().min(2), cnpj: z .string() .regex(/^\d{14}$/) .nullable() .optional(), type: z.enum(["correios", "transportadora", "motoboy", "proprio", "marketplace"]), contact_email: z.string().email().nullable().optional(), contact_phone: z.string().nullable().optional(), tracking_url: z.string().url().nullable().optional(), api_credentials: z .object({ api_key: z.string().optional(), api_secret: z.string().optional(), environment: z.enum(["sandbox", "production"]).default("sandbox"), }) .nullable() .optional(), delivery_time_days: z.number().int().nonnegative().default(5), is_active: z.boolean().default(true), supported_services: z.array(z.string()).optional(), coverage_states: z.array(z.string().length(2)).optional(), created_a …
  ```
- **customerSchema** (`src/lib/schemas/customerSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), code: z.string().min(1).max(20), type: z.enum(["pf", "pj"]), name: z.string().min(2), document: z.string(), email: z.string().email().nullable().optional(), phone: z.string().nullable().optional(), mobile: z.string().nullable().optional(), address: z .object({ street: z.string(), number: z.string(), complement: z.string().nullable().optional(), neighborhood: z.string(), city: z.string(), state: z.string().length(2), zip_code: z.string(), country: z.string().default("BR"), }) .nullable() .optional(), credit_limit: z.number().nonnegative().default(0), is_active: z.boolean().default(true), tags: z.array(z.string()).optional(), notes: z.string().nullable().optional(), created_at: z.string().datetime(), updated_at: z.string().datetime(), }
  ```
- **cycleCountItemSchema** (`src/lib/schemas/cycleCountFormSchema.ts`, z.object):
  ```ts
  { productId: z.string().min(1, "Produto é obrigatório"), productSku: z.string().min(1, "SKU é obrigatório"), productName: z.string().min(1, "Nome é obrigatório"), locationId: z.string().min(1, "Localização é obrigatória"), locationCode: z.string().min(1, "Código da localização é obrigatório"), systemQuantity: z.number().min(0), countedQuantity: z.number().min(0, "Quantidade não pode ser negativa").nullable(), variance: z.number().nullable(), variancePercentage: z.number().nullable(), lotNumber: z.string().optional(), serialNumber: z.string().optional(), countedBy: z.string().optional(), countedAt: z.string().optional(), status: z.enum(["pending", "counted", "verified", "adjusted"]).default("pending"), notes: z.string().optional(), }
  ```
- **cycleCountFormSchema** (`src/lib/schemas/cycleCountFormSchema.ts`, z.object):
  ```ts
  { countName: z.string().min(1, "Nome da contagem é obrigatório"), countType: z.enum(["full", "abc", "location", "product", "random"]).default("full"), scheduledDate: z.string().min(1, "Data é obrigatória"), locations: z.array(z.string()).optional(), products: z.array(z.string()).optional(), abcClass: z.enum(["A", "B", "C"]).optional(), items: z.array(cycleCountItemSchema).optional(), assignedTo: z.array(z.string()).optional(), blindCount: z.boolean().default(false), requiresRecount: z.boolean().default(false), varianceThreshold: z.number().min(0).max(100).default(5), status: z.enum(["draft", "scheduled", "in_progress", "completed", "cancelled"]).default("draft"), notes: z.string().optional(), }
  ```
- **cycleCountItemSchema** (`src/lib/schemas/cycleCountSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), product_id: z.string().uuid(), location_id: z.string().uuid(), system_quantity: z.number().int().nonnegative(), counted_quantity: z.number().int().nonnegative().nullable(), variance: z.number().int().nullable(), variance_value: z.number().nullable(), status: z.enum(["pending", "counted", "recounted", "approved", "adjusted"]), counted_by: z.string().uuid().nullable().optional(), counted_at: z.string().datetime().nullable().optional(), notes: z.string().nullable().optional(), }
  ```
- **cycleCountSchema** (`src/lib/schemas/cycleCountSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), count_number: z.string(), warehouse_id: z.string().uuid(), type: z.enum(["full", "partial", "abc", "random", "location"]), status: z.enum(["planned", "in_progress", "review", "completed", "cancelled"]), scheduled_date: z.string().datetime(), started_at: z.string().datetime().nullable().optional(), completed_at: z.string().datetime().nullable().optional(), items: z.array(cycleCountItemSchema), total_items: z.number().int().nonnegative(), counted_items: z.number().int().nonnegative().default(0), variance_items: z.number().int().nonnegative().default(0), total_variance_value: z.number().default(0), assigned_to: z.array(z.string().uuid()).default([]), approved_by: z.string().uuid().nullable().optional(), notes: z.string().nullable().optional(), created_at: z.string().d …
  ```
- **inventoryAdjustmentItemSchema** (`src/lib/schemas/inventoryFormSchema.ts`, z.object):
  ```ts
  { productId: z.string().min(1, "Produto é obrigatório"), productSku: z.string().min(1, "SKU é obrigatório"), locationId: z.string().min(1, "Localização é obrigatória"), currentQuantity: z.number().min(0), newQuantity: z.number().min(0, "Quantidade não pode ser negativa"), adjustmentQuantity: z.number(), lotNumber: z.string().optional(), serialNumber: z.string().optional(), reason: z.string().min(1, "Motivo é obrigatório"), }
  ```
- **inventoryFormSchema** (`src/lib/schemas/inventoryFormSchema.ts`, z.object):
  ```ts
  { adjustmentType: z.enum(["add", "remove", "transfer", "correction", "damage", "expiry"]), items: z.array(inventoryAdjustmentItemSchema).min(1, "Pelo menos um item é obrigatório"), referenceNumber: z.string().optional(), notes: z.string().optional(), approvedBy: z.string().optional(), requiresApproval: z.boolean().default(false), }
  ```
- **inventoryTransferFormSchema** (`src/lib/schemas/inventoryFormSchema.ts`, z.object):
  ```ts
  { sourceLocationId: z.string().min(1, "Localização de origem é obrigatória"), destinationLocationId: z.string().min(1, "Localização de destino é obrigatória"), items: z .array( z.object({ productId: z.string().min(1), quantity: z.number().min(1, "Quantidade deve ser maior que 0"), lotNumber: z.string().optional(), serialNumber: z.string().optional(), }) ) .min(1, "Pelo menos um item é obrigatório"), reason: z.string().optional(), priority: z.enum(["low", "normal", "high"]).default("normal"), }
  ```
- **inventorySchema** (`src/lib/schemas/inventorySchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), product_id: z.string().uuid(), warehouse_id: z.string().uuid(), location_id: z.string().uuid(), lot_id: z.string().uuid().nullable().optional(), quantity: z.number().int().nonnegative(), reserved_quantity: z.number().int().nonnegative().default(0), available_quantity: z.number().int().nonnegative(), unit_cost: z.number().nonnegative().default(0), total_cost: z.number().nonnegative().default(0), last_count_date: z.string().datetime().nullable().optional(), last_movement_date: z.string().datetime().nullable().optional(), created_at: z.string().datetime(), updated_at: z.string().datetime(), }
  ```
- **inventoryAdjustSchema** (`src/lib/schemas/inventorySchema.ts`, z.object):
  ```ts
  { product_id: z.string().uuid(), warehouse_id: z.string().uuid(), location_id: z.string().uuid(), adjustment_type: z.enum(["increase", "decrease", "set"]), quantity: z.number().int(), reason: z.enum(["count", "damage", "expiration", "return", "correction", "other"]), notes: z.string().nullable().optional(), }
  ```
- **locationSchema** (`src/lib/schemas/locationSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), warehouse_id: z.string().uuid(), code: z.string().min(1).max(30), aisle: z.string().nullable().optional(), rack: z.string().nullable().optional(), shelf: z.string().nullable().optional(), bin: z.string().nullable().optional(), zone: z .enum(["receiving", "storage", "picking", "packing", "shipping", "quarantine", "returns"]) .default("storage"), type: z.enum(["floor", "shelf", "pallet", "bulk", "rack", "mezzanine"]).default("shelf"), is_pickable: z.boolean().default(true), is_storable: z.boolean().default(true), is_active: z.boolean().default(true), max_weight_kg: z.number().positive().nullable().optional(), max_volume_m3: z.number().positive().nullable().optional(), width_cm: z.number().positive().nullable().optional(), height_cm: z.number().positive().nullable().o …
  ```
- **lotSchema** (`src/lib/schemas/lotSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), lot_number: z.string().min(1), product_id: z.string().uuid(), supplier_id: z.string().uuid().nullable().optional(), manufacturing_date: z.string().datetime().nullable().optional(), expiration_date: z.string().datetime().nullable().optional(), receiving_id: z.string().uuid().nullable().optional(), initial_quantity: z.number().int().positive(), current_quantity: z.number().int().nonnegative(), unit_cost: z.number().nonnegative(), status: z.enum(["active", "quarantine", "expired", "depleted", "recalled"]), certificate_url: z.string().url().nullable().optional(), notes: z.string().nullable().optional(), created_at: z.string().datetime(), updated_at: z.string().datetime(), }
  ```
- **orderItemFormSchema** (`src/lib/schemas/orderFormSchema.ts`, z.object):
  ```ts
  { product_id: z.string().uuid("Selecione um produto"), quantity: z.number().int().positive("Quantidade deve ser positiva"), unit_price: z.number().nonnegative("Preço inválido"), discount: z.number().nonnegative().default(0), }
  ```
- **addressFormSchema** (`src/lib/schemas/orderFormSchema.ts`, z.object):
  ```ts
  { street: z.string().min(1, "Rua obrigatória"), number: z.string().min(1, "Número obrigatório"), complement: z.string().optional(), neighborhood: z.string().min(1, "Bairro obrigatório"), city: z.string().min(1, "Cidade obrigatória"), state: z.string().length(2, "UF inválida"), zip_code: z.string().regex(/^\d{5}-?\d{3}$/, "CEP inválido"), }
  ```
- **orderFormSchema** (`src/lib/schemas/orderFormSchema.ts`, z.object):
  ```ts
  { customer_id: z.string().uuid("Selecione um cliente"), warehouse_id: z.string().uuid("Selecione um armazém"), priority: z.enum(["low", "normal", "high", "urgent"]), channel: z.enum(["ecommerce", "marketplace", "b2b", "pos", "manual"]), shipping_method: z.string().optional(), carrier_id: z.string().uuid().optional(), shipping_address: addressFormSchema, items: z.array(orderItemFormSchema).min(1, "Adicione pelo menos um item"), discount: z.number().nonnegative().default(0), shipping_cost: z.number().nonnegative().default(0), notes: z.string().optional(), promised_date: z.string().datetime().optional(), }
  ```
- **orderItemSchema** (`src/lib/schemas/orderSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), product_id: z.string().uuid(), quantity: z.number().int().positive("Quantidade deve ser positiva"), unit_price: z.number().nonnegative(), discount: z.number().nonnegative().default(0), total: z.number().nonnegative(), picked_quantity: z.number().int().nonnegative().default(0), packed_quantity: z.number().int().nonnegative().default(0), lot_id: z.string().uuid().nullable().optional(), serial_numbers: z.array(z.string()).optional(), }
  ```
- **orderSchema** (`src/lib/schemas/orderSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), order_number: z.string().min(1), external_id: z.string().nullable().optional(), customer_id: z.string().uuid(), warehouse_id: z.string().uuid(), status: z.enum([ "pending", "approved", "picking", "packing", "shipped", "delivered", "cancelled", "returned", ]), priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"), channel: z.enum(["ecommerce", "marketplace", "b2b", "pos", "manual"]).default("manual"), shipping_method: z.string().nullable().optional(), carrier_id: z.string().uuid().nullable().optional(), tracking_code: z.string().nullable().optional(), shipping_address: z.object({ street: z.string(), number: z.string(), complement: z.string().nullable().optional(), neighborhood: z.string(), city: z.string(), state: z.string().length(2), zip_code: z. …
  ```
- **packingItemSchema** (`src/lib/schemas/packingFormSchema.ts`, z.object):
  ```ts
  { productId: z.string().min(1, "Produto é obrigatório"), productSku: z.string().min(1, "SKU é obrigatório"), productName: z.string().min(1, "Nome é obrigatório"), quantity: z.number().min(1, "Quantidade deve ser maior que 0"), weight: z.number().min(0).optional(), dimensions: z .object({ length: z.number().min(0).optional(), width: z.number().min(0).optional(), height: z.number().min(0).optional(), }) .optional(), lotNumber: z.string().optional(), serialNumber: z.string().optional(), }
  ```
- **packageSchema** (`src/lib/schemas/packingFormSchema.ts`, z.object):
  ```ts
  { packageNumber: z.string().min(1, "Número do pacote é obrigatório"), packageType: z.enum(["box", "envelope", "pallet", "custom"]), weight: z.number().min(0, "Peso não pode ser negativo"), dimensions: z.object({ length: z.number().min(0), width: z.number().min(0), height: z.number().min(0), }), items: z.array(packingItemSchema), trackingNumber: z.string().optional(), labelPrinted: z.boolean().default(false), }
  ```
- **packingFormSchema** (`src/lib/schemas/packingFormSchema.ts`, z.object):
  ```ts
  { orderId: z.string().min(1, "Pedido é obrigatório"), orderNumber: z.string().min(1, "Número do pedido é obrigatório"), pickingId: z.string().optional(), packages: z.array(packageSchema).min(1, "Pelo menos um pacote é obrigatório"), totalWeight: z.number().min(0), carrierId: z.string().optional(), shippingMethod: z.string().optional(), specialInstructions: z.string().optional(), status: z.enum(["pending", "in_progress", "completed", "shipped"]).default("pending"), packedBy: z.string().optional(), packedAt: z.string().optional(), }
  ```
- **packageSchema** (`src/lib/schemas/packingSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), package_number: z.string(), weight_kg: z.number().positive(), width_cm: z.number().positive(), height_cm: z.number().positive(), depth_cm: z.number().positive(), items: z.array( z.object({ product_id: z.string().uuid(), quantity: z.number().int().positive(), serial_numbers: z.array(z.string()).optional(), }) ), }
  ```
- **packingSchema** (`src/lib/schemas/packingSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), packing_number: z.string(), order_id: z.string().uuid(), picking_id: z.string().uuid(), warehouse_id: z.string().uuid(), status: z.enum(["pending", "in_progress", "completed", "cancelled"]), packer_id: z.string().uuid().nullable().optional(), station_id: z.string().nullable().optional(), packages: z.array(packageSchema).default([]), total_packages: z.number().int().nonnegative().default(0), total_weight_kg: z.number().nonnegative().default(0), started_at: z.string().datetime().nullable().optional(), completed_at: z.string().datetime().nullable().optional(), notes: z.string().nullable().optional(), created_at: z.string().datetime(), updated_at: z.string().datetime(), }
  ```
- **pedidoItemFormSchema** (`src/lib/schemas/pedidoFormSchema.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid("Selecione o produto"), quantidade: z .number() .int("Quantidade deve ser um número inteiro") .positive("Quantidade deve ser maior que zero"), }
  ```
- **pedidoFormSchema** (`src/lib/schemas/pedidoFormSchema.ts`, z.object):
  ```ts
  { codigo: z.string().trim().min(1, "Informe o código do pedido").max(40, "Código muito longo"), cliente_nome: z .string() .trim() .min(1, "Informe o cliente") .max(120, "Nome do cliente muito longo"), prioridade: z.number().int().min(1).max(3), data_prometida: z.string().trim().optional().default(""), observacoes: z.string().trim().max(500, "Máximo de 500 caracteres").optional().default(""), warehouse_id: z.string().uuid().optional().or(z.literal("")), itens: z.array(pedidoItemFormSchema).min(1, "Adicione pelo menos um item"), }
  ```
- **pickingItemSchema** (`src/lib/schemas/pickingFormSchema.ts`, z.object):
  ```ts
  { productId: z.string().min(1, "Produto é obrigatório"), productSku: z.string().min(1, "SKU é obrigatório"), productName: z.string().min(1, "Nome do produto é obrigatório"), quantityRequested: z.number().min(1, "Quantidade deve ser maior que 0"), quantityPicked: z.number().min(0, "Quantidade não pode ser negativa"), locationId: z.string().min(1, "Localização é obrigatória"), locationCode: z.string().min(1, "Código da localização é obrigatório"), lotNumber: z.string().optional(), serialNumber: z.string().optional(), expirationDate: z.string().optional(), notes: z.string().optional(), }
  ```
- **pickingFormSchema** (`src/lib/schemas/pickingFormSchema.ts`, z.object):
  ```ts
  { orderId: z.string().min(1, "Pedido é obrigatório"), orderNumber: z.string().min(1, "Número do pedido é obrigatório"), waveId: z.string().optional(), priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"), assignedTo: z.string().optional(), items: z.array(pickingItemSchema).min(1, "Pelo menos um item é obrigatório"), startTime: z.string().optional(), endTime: z.string().optional(), status: z.enum(["pending", "in_progress", "completed", "cancelled"]).default("pending"), notes: z.string().optional(), }
  ```
- **pickingBatchFormSchema** (`src/lib/schemas/pickingFormSchema.ts`, z.object):
  ```ts
  { pickingIds: z.array(z.string()).min(1, "Selecione pelo menos uma coleta"), batchName: z.string().optional(), assignedTo: z.string().optional(), priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"), }
  ```
- **pickingItemSchema** (`src/lib/schemas/pickingSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), order_item_id: z.string().uuid(), product_id: z.string().uuid(), location_id: z.string().uuid(), quantity_to_pick: z.number().int().positive(), quantity_picked: z.number().int().nonnegative().default(0), lot_id: z.string().uuid().nullable().optional(), serial_numbers: z.array(z.string()).optional(), picked_at: z.string().datetime().nullable().optional(), picked_by: z.string().uuid().nullable().optional(), }
  ```
- **pickingSchema** (`src/lib/schemas/pickingSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), picking_number: z.string(), wave_id: z.string().uuid().nullable().optional(), order_id: z.string().uuid(), warehouse_id: z.string().uuid(), status: z.enum(["pending", "assigned", "in_progress", "completed", "cancelled"]), priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"), assigned_to: z.string().uuid().nullable().optional(), items: z.array(pickingItemSchema).min(1), total_items: z.number().int().positive(), picked_items: z.number().int().nonnegative().default(0), started_at: z.string().datetime().nullable().optional(), completed_at: z.string().datetime().nullable().optional(), route_sequence: z.array(z.string().uuid()).optional(), notes: z.string().nullable().optional(), created_at: z.string().datetime(), updated_at: z.string().datetime(), }
  ```
- **productFormSchema** (`src/lib/schemas/productFormSchema.ts`, z.object):
  ```ts
  { sku: z.string().min(1, "SKU obrigatório").max(50, "SKU muito longo"), barcode: z.string().optional(), name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"), description: z.string().optional(), category_id: z.string().uuid().optional(), brand: z.string().optional(), unit: z.enum(["UN", "KG", "L", "M", "M2", "M3", "CX", "PC", "PAR"]), weight: z.number().positive().optional(), width: z.number().positive().optional(), height: z.number().positive().optional(), depth: z.number().positive().optional(), cost_price: z.number().nonnegative(), sale_price: z.number().nonnegative(), min_stock: z.number().int().nonnegative(), max_stock: z.number().int().nonnegative().optional(), reorder_point: z.number().int().nonnegative(), lead_time_days: z.number().int().nonnegative(), is_active: z.boole …
  ```
- **productSchema** (`src/lib/schemas/productSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), sku: z.string().min(1, "SKU obrigatório").max(50), barcode: z.string().nullable().optional(), name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"), description: z.string().nullable().optional(), category_id: z.string().uuid().nullable().optional(), brand: z.string().nullable().optional(), unit: z.enum(["UN", "KG", "L", "M", "M2", "M3", "CX", "PC", "PAR"]).default("UN"), weight: z.number().positive().nullable().optional(), width: z.number().positive().nullable().optional(), height: z.number().positive().nullable().optional(), depth: z.number().positive().nullable().optional(), volume: z.number().positive().nullable().optional(), cost_price: z.number().nonnegative().default(0), sale_price: z.number().nonnegative().default(0), min_stock: z.number().int().n …
  ```
- **qualityInspectionSchema** (`src/lib/schemas/qualitySchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), inspection_number: z.string(), type: z.enum(["receiving", "in_process", "final", "return"]), reference_type: z.enum(["receiving", "order", "lot", "product"]), reference_id: z.string().uuid(), product_id: z.string().uuid(), lot_id: z.string().uuid().nullable().optional(), status: z.enum(["pending", "in_progress", "passed", "failed", "conditional"]), inspected_quantity: z.number().int().positive(), passed_quantity: z.number().int().nonnegative().default(0), failed_quantity: z.number().int().nonnegative().default(0), defects: z .array( z.object({ type: z.string(), quantity: z.number().int().positive(), severity: z.enum(["minor", "major", "critical"]), description: z.string().nullable().optional(), }) ) .default([]), inspector_id: z.string().uuid(), inspected_at: z.str …
  ```
- **receivingItemFormSchema** (`src/lib/schemas/receivingFormSchema.ts`, z.object):
  ```ts
  { product_id: z.string().uuid("Selecione um produto"), expected_quantity: z.number().int().positive("Quantidade deve ser positiva"), unit_cost: z.number().nonnegative("Custo inválido"), lot_number: z.string().optional(), expiration_date: z.string().optional(), }
  ```
- **receivingFormSchema** (`src/lib/schemas/receivingFormSchema.ts`, z.object):
  ```ts
  { supplier_id: z.string().uuid("Selecione um fornecedor"), warehouse_id: z.string().uuid("Selecione um armazém"), purchase_order_id: z.string().uuid().optional(), invoice_number: z.string().optional(), invoice_key: z.string().length(44).optional().or(z.literal("")), expected_date: z.string().optional(), items: z.array(receivingItemFormSchema).min(1, "Adicione pelo menos um item"), notes: z.string().optional(), }
  ```
- **receivingConfirmFormSchema** (`src/lib/schemas/receivingFormSchema.ts`, z.object):
  ```ts
  { item_id: z.string().uuid(), received_quantity: z.number().int().nonnegative(), damaged_quantity: z.number().int().nonnegative().default(0), location_id: z.string().uuid("Selecione uma localização"), lot_number: z.string().optional(), expiration_date: z.string().optional(), serial_numbers: z.array(z.string()).optional(), notes: z.string().optional(), }
  ```
- **receivingItemSchema** (`src/lib/schemas/receivingSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), product_id: z.string().uuid(), expected_quantity: z.number().int().positive(), received_quantity: z.number().int().nonnegative().default(0), damaged_quantity: z.number().int().nonnegative().default(0), unit_cost: z.number().nonnegative(), lot_number: z.string().nullable().optional(), expiration_date: z.string().datetime().nullable().optional(), location_id: z.string().uuid().nullable().optional(), serial_numbers: z.array(z.string()).optional(), notes: z.string().nullable().optional(), }
  ```
- **receivingSchema** (`src/lib/schemas/receivingSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), receiving_number: z.string(), supplier_id: z.string().uuid(), warehouse_id: z.string().uuid(), purchase_order_id: z.string().uuid().nullable().optional(), invoice_number: z.string().nullable().optional(), invoice_key: z.string().length(44).nullable().optional(), status: z.enum(["pending", "in_progress", "inspection", "putaway", "completed", "cancelled"]), expected_date: z.string().datetime().nullable().optional(), received_at: z.string().datetime().nullable().optional(), items: z.array(receivingItemSchema).min(1), total_items: z.number().int().nonnegative(), total_value: z.number().nonnegative(), received_by: z.string().uuid().nullable().optional(), notes: z.string().nullable().optional(), created_at: z.string().datetime(), updated_at: z.string().datetime(), }
  ```
- **serialSchema** (`src/lib/schemas/serialSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), serial_number: z.string().min(1), product_id: z.string().uuid(), lot_id: z.string().uuid().nullable().optional(), status: z.enum(["available", "reserved", "sold", "returned", "damaged", "scrapped"]), warehouse_id: z.string().uuid().nullable().optional(), location_id: z.string().uuid().nullable().optional(), receiving_id: z.string().uuid().nullable().optional(), order_id: z.string().uuid().nullable().optional(), warranty_expiration: z.string().datetime().nullable().optional(), manufacturing_date: z.string().datetime().nullable().optional(), last_movement_at: z.string().datetime().nullable().optional(), notes: z.string().nullable().optional(), created_at: z.string().datetime(), updated_at: z.string().datetime(), }
  ```
- **profileFormSchema** (`src/lib/schemas/settingsFormSchemas.ts`, z.object):
  ```ts
  { name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"), email: z.string().email("Email inválido"), phone: z.string().optional(), avatar_url: z.string().url().optional().or(z.literal("")), }
  ```
- **passwordChangeFormSchema** (`src/lib/schemas/settingsFormSchemas.ts`, z.object, encadeia refine):
  ```ts
  { current_password: z.string().min(1, "Senha atual obrigatória"), new_password: z.string().min(8, "Nova senha deve ter pelo menos 8 caracteres"), confirm_password: z.string(), }
  ```
  - Regras cruzadas (refine): “As senhas não conferem”
- **preferencesFormSchema** (`src/lib/schemas/settingsFormSchemas.ts`, z.object):
  ```ts
  { theme: z.enum(["light", "dark", "system"]), language: z.enum(["pt-BR", "en-US", "es"]), notifications_enabled: z.boolean(), email_notifications: z.boolean(), sound_enabled: z.boolean(), default_warehouse_id: z.string().uuid().optional(), }
  ```
- **companySettingsFormSchema** (`src/lib/schemas/settingsFormSchemas.ts`, z.object):
  ```ts
  { company_name: z.string().min(2), trade_name: z.string().optional(), cnpj: z.string().regex(/^\d{14}$/), ie: z.string().optional(), phone: z.string().optional(), email: z.string().email().optional(), logo_url: z.string().url().optional().or(z.literal("")), address: z.object({ street: z.string(), number: z.string(), complement: z.string().optional(), neighborhood: z.string(), city: z.string(), state: z.string().length(2), zip_code: z.string(), }), }
  ```
- **shipmentAddressSchema** (`src/lib/schemas/shipmentFormSchema.ts`, z.object):
  ```ts
  { name: z.string().min(1, "Nome é obrigatório"), street: z.string().min(1, "Endereço é obrigatório"), number: z.string().min(1, "Número é obrigatório"), complement: z.string().optional(), neighborhood: z.string().min(1, "Bairro é obrigatório"), city: z.string().min(1, "Cidade é obrigatória"), state: z.string().min(2, "Estado é obrigatório").max(2), zipCode: z.string().min(8, "CEP inválido").max(9), country: z.string().default("BR"), phone: z.string().optional(), email: z.string().email("Email inválido").optional(), }
  ```
- **shipmentFormSchema** (`src/lib/schemas/shipmentFormSchema.ts`, z.object):
  ```ts
  { orderId: z.string().min(1, "Pedido é obrigatório"), orderNumber: z.string().min(1, "Número do pedido é obrigatório"), packingId: z.string().optional(), carrierId: z.string().min(1, "Transportadora é obrigatória"), carrierName: z.string().optional(), serviceType: z.string().min(1, "Tipo de serviço é obrigatório"), shippingAddress: shipmentAddressSchema, billingAddress: shipmentAddressSchema.optional(), packages: z .array( z.object({ packageNumber: z.string(), weight: z.number().min(0), trackingNumber: z.string().optional(), }) ) .min(1), totalWeight: z.number().min(0), shippingCost: z.number().min(0).optional(), insuranceValue: z.number().min(0).optional(), declaredValue: z.number().min(0).optional(), specialInstructions: z.string().optional(), scheduledDate: z.string().optional(), status …
  ```
- **shipmentSchema** (`src/lib/schemas/shipmentSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), shipment_number: z.string(), order_id: z.string().uuid(), carrier_id: z.string().uuid(), warehouse_id: z.string().uuid(), status: z.enum([ "pending", "picked", "packed", "labeled", "dispatched", "in_transit", "delivered", "returned", ]), tracking_code: z.string().nullable().optional(), service_type: z.string().nullable().optional(), weight_kg: z.number().positive().nullable().optional(), volume_m3: z.number().positive().nullable().optional(), packages_count: z.number().int().positive().default(1), shipping_cost: z.number().nonnegative().default(0), insurance_value: z.number().nonnegative().default(0), estimated_delivery: z.string().datetime().nullable().optional(), shipped_at: z.string().datetime().nullable().optional(), delivered_at: z.string().datetime().nullable …
  ```
- **supplierSchema** (`src/lib/schemas/supplierSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), code: z.string().min(1).max(20), company_name: z.string().min(2), trade_name: z.string().nullable().optional(), cnpj: z.string().regex(/^\d{14}$/, "CNPJ deve ter 14 dígitos"), ie: z.string().nullable().optional(), contact_name: z.string().nullable().optional(), email: z.string().email().nullable().optional(), phone: z.string().nullable().optional(), address: z .object({ street: z.string(), number: z.string(), complement: z.string().nullable().optional(), neighborhood: z.string(), city: z.string(), state: z.string().length(2), zip_code: z.string(), country: z.string().default("BR"), }) .nullable() .optional(), payment_terms: z.number().int().nonnegative().default(30), lead_time_days: z.number().int().nonnegative().default(7), min_order_value: z.number().nonnegative( …
  ```
- **transferItemSchema** (`src/lib/schemas/transferSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), product_id: z.string().uuid(), quantity: z.number().int().positive(), lot_id: z.string().uuid().nullable().optional(), serial_numbers: z.array(z.string()).optional(), source_location_id: z.string().uuid(), destination_location_id: z.string().uuid(), }
  ```
- **transferSchema** (`src/lib/schemas/transferSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), transfer_number: z.string(), type: z.enum(["internal", "warehouse", "location"]), source_warehouse_id: z.string().uuid(), destination_warehouse_id: z.string().uuid(), status: z.enum(["draft", "pending", "in_transit", "received", "completed", "cancelled"]), priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"), items: z.array(transferItemSchema).min(1), total_items: z.number().int().positive(), requested_by: z.string().uuid(), approved_by: z.string().uuid().nullable().optional(), shipped_by: z.string().uuid().nullable().optional(), received_by: z.string().uuid().nullable().optional(), requested_date: z.string().datetime(), shipped_at: z.string().datetime().nullable().optional(), received_at: z.string().datetime().nullable().optional(), notes: z.str …
  ```
- **userSchema** (`src/lib/schemas/userSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), email: z.string().email("Email inválido"), name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"), avatar_url: z.string().url().nullable().optional(), role: z.enum(["admin", "manager", "operator", "viewer"]), warehouse_id: z.string().uuid().nullable().optional(), phone: z .string() .regex(/^\+?[1-9]\d{1,14}$/, "Telefone inválido") .nullable() .optional(), is_active: z.boolean().default(true), last_login: z.string().datetime().nullable().optional(), preferences: z .object({ theme: z.enum(["light", "dark", "system"]).default("system"), language: z.enum(["pt-BR", "en-US", "es"]).default("pt-BR"), notifications: z.boolean().default(true), }) .optional(), created_at: z.string().datetime(), updated_at: z.string().datetime(), }
  ```
- **warehouseSchema** (`src/lib/schemas/warehouseSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), code: z.string().min(1).max(20), name: z.string().min(2), type: z.enum(["main", "branch", "transit", "third_party"]).default("main"), address: z.object({ street: z.string(), number: z.string(), complement: z.string().nullable().optional(), neighborhood: z.string(), city: z.string(), state: z.string().length(2), zip_code: z.string(), country: z.string().default("BR"), latitude: z.number().nullable().optional(), longitude: z.number().nullable().optional(), }), phone: z.string().nullable().optional(), email: z.string().email().nullable().optional(), manager_id: z.string().uuid().nullable().optional(), is_active: z.boolean().default(true), capacity_m3: z.number().positive().nullable().optional(), working_hours: z .object({ monday: z.object({ open: z.string(), close: z. …
  ```
- **waveOrderSchema** (`src/lib/schemas/waveFormSchema.ts`, z.object):
  ```ts
  { orderId: z.string().min(1), orderNumber: z.string().min(1), priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"), itemCount: z.number().min(1), totalQuantity: z.number().min(1), estimatedTime: z.number().optional(), }
  ```
- **waveFormSchema** (`src/lib/schemas/waveFormSchema.ts`, z.object):
  ```ts
  { waveName: z.string().min(1, "Nome da wave é obrigatório"), waveType: z.enum(["manual", "automatic", "scheduled"]).default("manual"), orders: z.array(waveOrderSchema).min(1, "Selecione pelo menos um pedido"), assignedTo: z.array(z.string()).optional(), priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"), scheduledStart: z.string().optional(), deadline: z.string().optional(), zoneRestrictions: z.array(z.string()).optional(), maxOrders: z.number().min(1).optional(), maxItems: z.number().min(1).optional(), pickingStrategy: z.enum(["fifo", "fefo", "lifo", "zone", "batch"]).default("fifo"), notes: z.string().optional(), status: z .enum(["draft", "planned", "released", "in_progress", "completed", "cancelled"]) .default("draft"), }
  ```
- **waveOptimizationSchema** (`src/lib/schemas/waveFormSchema.ts`, z.object):
  ```ts
  { waveId: z.string().min(1), optimizationType: z.enum(["route", "zone", "picker", "time"]), constraints: z .object({ maxDistance: z.number().optional(), maxTime: z.number().optional(), balanceWorkload: z.boolean().default(true), }) .optional(), }
  ```
- **waveSchema** (`src/lib/schemas/waveSchema.ts`, z.object):
  ```ts
  { id: z.string().uuid(), wave_number: z.string(), warehouse_id: z.string().uuid(), status: z.enum(["planning", "ready", "released", "in_progress", "completed", "cancelled"]), type: z.enum(["single", "batch", "cluster", "zone"]).default("batch"), priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"), order_ids: z.array(z.string().uuid()).min(1), total_orders: z.number().int().positive(), total_items: z.number().int().positive(), total_lines: z.number().int().positive(), completed_orders: z.number().int().nonnegative().default(0), assigned_pickers: z.array(z.string().uuid()).default([]), planned_start: z.string().datetime().nullable().optional(), released_at: z.string().datetime().nullable().optional(), started_at: z.string().datetime().nullable().optional(), completed_at: …
  ```
- **ufOpcional** (`src/lib/validations/cadastros.ts`, z.enum):
  ```ts
  UFS
  ```
- **cepOpcional** (`src/lib/validations/cadastros.ts`, z.string):
  ```ts
  
  ```
- **armazemSchema** (`src/lib/validations/cadastros.ts`, z.object):
  ```ts
  { codigo: z .string() .trim() .min(2, "Código obrigatório (mínimo 2 caracteres)") .max(20, "Código com no máximo 20 caracteres") .regex(/^[A-Z0-9][A-Z0-9-]*$/, "Use maiúsculas, números e hífen (ex.: ARM-01)"), nome: z.string().trim().min(2, "Nome obrigatório (mínimo 2 caracteres)").max(120), endereco: textoOpcional(200), cidade: textoOpcional(80), estado: ufOpcional, cep: cepOpcional, capacidade_total: z .number() .min(0, "Capacidade não pode ser negativa") .max(100000000, "Capacidade acima do limite"), }
  ```
- **categoriaSchema** (`src/lib/validations/cadastros.ts`, z.object):
  ```ts
  { nome: z.string().trim().min(2, "Nome obrigatório (mínimo 2 caracteres)").max(80), descricao: textoOpcional(300), cor: z .string() .trim() .regex(/^#[0-9A-Fa-f]{6}$/, "Cor deve estar no formato #RRGGBB"), icone: z.enum(ICONES_CATEGORIA, { message: "Escolha um ícone da lista" }), }
  ```
- **estoqueSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { codigo: z.string().min(1, "Código obrigatório").max(50), descricao: z.string().min(1, "Descrição obrigatória").max(500), quantidade: z.number().min(0, "Quantidade deve ser >= 0"), unidade: z.string().min(1, "Unidade obrigatória").max(10), }
  ```
- **triagemSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { lote: z.string().min(1, "Lote obrigatório"), quantidade_total: z.number().min(1, "Quantidade deve ser > 0"), tipo_triagem: z.enum(["completa", "amostragem"]), }
  ```
- **recebimentoSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { nota_fiscal: z.string().min(1, "NF obrigatória").max(100), fornecedor: z.string().min(1, "Fornecedor obrigatório").max(200), data_recebimento: z.string().datetime(), }
  ```
- **usuarioSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { email: z.string().email("Email inválido").max(255), nome: z.string().min(2, "Nome deve ter no mínimo 2 caracteres").max(100), cargo: z.string().max(100).optional(), }
  ```
- **produtoSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { sku: z.string().min(1, "SKU obrigatório").max(50), nome: z.string().min(1, "Nome obrigatório").max(200), descricao: z.string().max(1000).optional().nullable(), unidade: z.string().max(10).default("UN"), peso_unitario: z.number().min(0).optional().nullable(), volume_unitario: z.number().min(0).optional().nullable(), estoque_minimo: z.number().int().min(0).default(0), estoque_maximo: z.number().int().min(0).optional().nullable(), ponto_pedido: z.number().int().min(0).default(0), curva_abc: z.enum(["A", "B", "C"]).default("C"), fornecedor_principal: z.string().max(200).optional().nullable(), }
  ```
- **loteSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { numero_lote: z.string().min(1, "Número do lote obrigatório").max(100), produto_id: z.string().uuid("ID do produto inválido"), quantidade_inicial: z.number().int().min(1, "Quantidade deve ser > 0"), quantidade_atual: z.number().int().min(0), fornecedor: z.string().max(200).optional().nullable(), nf_entrada: z.string().max(100).optional().nullable(), data_fabricacao: z.string().optional().nullable(), data_validade: z.string().optional().nullable(), pedido_compra: z.string().max(100).optional().nullable(), }
  ```
- **posicaoEstoqueSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { codigo: z.string().min(1, "Código obrigatório").max(50), tipo: z.enum(["pallet", "prateleira", "box", "chao", "mezanino"]), zona: z.string().max(20).optional().nullable(), porta_palete: z.string().max(20).optional().nullable(), secao: z.string().max(20).optional().nullable(), nivel: z.string().max(20).optional().nullable(), box: z.string().max(20).optional().nullable(), capacidade_kg: z.number().min(0).default(500), }
  ```
- **tarefaSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { tipo: z.enum(["separacao", "armazenamento", "reposicao", "inventario", "transferencia"]), prioridade: z.enum(["baixa", "media", "alta", "urgente"]).default("media"), produto_id: z.string().uuid().optional().nullable(), posicao_origem_id: z.string().uuid().optional().nullable(), posicao_destino_id: z.string().uuid().optional().nullable(), quantidade: z.number().int().min(1, "Quantidade deve ser > 0"), zona: z.string().max(20).optional().nullable(), instrucoes: z.string().max(1000).optional().nullable(), }
  ```
- **romaneioSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { codigo: z.string().min(1, "Código obrigatório").max(50), motorista: z.string().max(200).optional().nullable(), placa_veiculo: z.string().max(20).optional().nullable(), tipo_veiculo: z.string().max(50).optional().nullable(), rota: z.string().max(200).optional().nullable(), data_prevista_entrega: z.string().optional().nullable(), observacoes: z.string().max(1000).optional().nullable(), }
  ```
- **romaneioItemSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { romaneio_id: z.string().uuid("ID do romaneio inválido"), cliente: z.string().min(1, "Cliente obrigatório").max(200), endereco_entrega: z.string().min(1, "Endereço obrigatório").max(500), quantidade: z.number().int().min(1).default(1), peso_kg: z.number().min(0).optional().nullable(), contato_cliente: z.string().max(200).optional().nullable(), telefone_cliente: z.string().max(20).optional().nullable(), pedido_referencia: z.string().max(100).optional().nullable(), nf_saida: z.string().max(100).optional().nullable(), observacoes: z.string().max(1000).optional().nullable(), }
  ```
- **trocaDevolucaoSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { tipo: z.enum(["troca", "devolucao"]), pedido: z.string().min(1, "Pedido obrigatório").max(100), cliente: z.string().min(1, "Cliente obrigatório").max(200), produto: z.string().min(1, "Produto obrigatório").max(200), quantidade: z.number().int().min(1, "Quantidade deve ser > 0"), motivo: z.enum([ "defeito", "cor_errada", "tamanho_errado", "produto_errado", "qualidade", "outro", ]), descricao_problema: z.string().max(2000).optional().nullable(), fornecedor: z.string().max(200).optional().nullable(), sku: z.string().max(50).optional().nullable(), valor_unitario: z.number().min(0).optional().nullable(), }
  ```
- **alertaSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { titulo: z.string().min(1, "Título obrigatório").max(200), mensagem: z.string().min(1, "Mensagem obrigatória").max(1000), tipo: z.enum([ "estoque_baixo", "vencimento_proximo", "divergencia", "posicao_ociosa", "ponto_pedido", "ruptura", ]), severidade: z.enum(["info", "aviso", "critico"]), }
  ```
- **inventarioCicloSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { nome: z.string().min(1, "Nome obrigatório").max(200), data_agendada: z.string().min(1, "Data obrigatória"), tipo: z.string().default("ciclico"), zona_alvo: z.string().max(20).optional().nullable(), porta_palete_alvo: z.string().max(20).optional().nullable(), descricao: z.string().max(1000).optional().nullable(), }
  ```
- **BackupArquivoSchema** (`src/services/backupService.ts`, z.object):
  ```ts
  { nome: z.string(), tamanhoBytes: z.number(), criadoEm: z.string().nullable(), }
  ```
- **ListaSchema** (`src/services/backupService.ts`, z.object):
  ```ts
  { backups: z.array(BackupArquivoSchema) }
  ```
- **ResultadoBackupSchema** (`src/services/backupService.ts`, z.object):
  ```ts
  { success: z.boolean(), fileName: z.string(), tables: z.array(z.string()), counts: z.record(z.string(), z.number()), falhas: z.array(z.string()), timestamp: z.string(), }
  ```
- **LinkSchema** (`src/services/backupService.ts`, z.object):
  ```ts
  { url: z.string().url(), nome: z.string() }
  ```
- **OperadorSchema** (`src/services/distribuicaoTarefasService.ts`, z.object):
  ```ts
  { id: z.string().uuid(), nome: z.string().nullable(), carga: z.number().int().nonnegative(), }
  ```
- **ListaOperadoresSchema** (`src/services/distribuicaoTarefasService.ts`, z.object):
  ```ts
  { success: z.literal(true), operadores: z.array(OperadorSchema), responsaveis: z.record(z.string(), z.string().nullable()).default({}), }
  ```
- **AtribuicaoSchema** (`src/services/distribuicaoTarefasService.ts`, z.object):
  ```ts
  { success: z.literal(true), atribuidas: z.number().int().nonnegative(), operador_id: z.string().uuid().optional(), automatico: z.boolean().optional(), mensagem: z.string().optional(), }
  ```
- **RespostaSchema** (`src/services/pedidosParadosService.ts`, z.object):
  ```ts
  { success: z.literal(true), horas_limite: z.number(), pedidos_parados: z.number(), alertas_criados: z.number(), ja_alertados: z.number(), }
  ```
- **LinhaListaSchema** (`src/services/pickingPedidoService.ts`, z.object):
  ```ts
  { produto_id: z.string(), posicao_id: z.string().nullable(), posicao_codigo: z.string().nullable(), zona: z.string().nullable(), nivel: z.union([z.string(), z.number()]).nullable(), box: z.string().nullable(), secao: z.string().nullable(), lote_id: z.string().nullable(), lote_numero: z.string().nullable(), validade: z.string().nullable(), quantidade_separar: z.number(), estoque_posicao_id: z.string(), }
  ```
- **RespostaGerarListaSchema** (`src/services/pickingPedidoService.ts`, z.object):
  ```ts
  { success: z.boolean(), pedido: z.object({ id: z.string(), codigo: z.string().nullable(), status: z.string().nullable(), }), estrategia: z.string(), itens: z.array(LinhaListaSchema), tarefas_criadas: z.number(), faltantes: z.array(z.object({ produto_id: z.string(), faltante: z.number() })), completo: z.boolean(), }
  ```
- **TriagemUpdateSchema** (`src/services/qualityService.ts`, z.object):
  ```ts
  { resultado: z.enum(["aprovado", "reprovado", "ressalva"]).optional().nullable(), observacoes: z.string().optional().nullable(), data_fim: z.string().optional().nullable(), data_inicio: z.string().optional(), lote_id: z.string().optional().nullable(), operador_id: z.string().optional().nullable(), produto_id: z.string().optional().nullable(), fotos: z.array(z.string()).optional().nullable(), }
  ```
- **LoteInsertSchema** (`src/services/receivingService.ts`, z.object):
  ```ts
  { numero_lote: z.string().min(1), produto_id: z.string().min(1), quantidade_inicial: z.number(), quantidade_atual: z.number(), quantidade_pedida: z.number().optional().nullable(), fornecedor: z.string().optional().nullable(), nf_entrada: z.string().optional().nullable(), previsao_chegada: z.string().optional().nullable(), pedido_compra: z.string().optional().nullable(), data_validade: z.string().optional().nullable(), data_fabricacao: z.string().optional().nullable(), status: z.enum([ "aguardando", "em_transito", "recebido", "em_conferencia", "conferido", "divergencia", "cancelado", "quarentena", ]), }
  ```
- **Schema** (`supabase/functions/_shared/codemod_422_test.ts`, z.object):
  ```ts
  { tracking_number: z.string().min(8), peso: z.number().positive() }
  ```
- **PostSchema** (`supabase/functions/_shared/http_test.ts`, z.object):
  ```ts
  { titulo: z.string().min(1), peso: z.number().positive() }
  ```
- **QuerySchema** (`supabase/functions/_shared/http_test.ts`, z.object):
  ```ts
  { page: z.coerce.number().int().positive().default(1) }
  ```
- **Multi** (`supabase/functions/_shared/http_test.ts`, z.object):
  ```ts
  { id: z.array(z.string()) }
  ```
- **LoginSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { email: z.string().email("E-mail inválido").max(255), password: z.string().min(6, "Senha deve ter ao menos 6 caracteres").max(128), }
  ```
- **RegisterSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { email: z.string().email("E-mail inválido").max(255), password: z.string().min(8, "Senha deve ter ao menos 8 caracteres").max(128), nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres").max(200).optional(), }
  ```
- **ResetPasswordSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { email: z.string().email("E-mail inválido").max(255), }
  ```
- **ChangePasswordSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { currentPassword: z.string().min(1), newPassword: z.string().min(8).max(128), }
  ```
- **VerifyEmailSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { token: z.string().min(10).max(2048), }
  ```
- **RefreshTokenSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { refresh_token: z.string().min(10).max(4096), }
  ```
- **TwoFactorSetupSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { action: z.enum(["enroll", "unenroll", "list"]), factorId: z.string().min(1).optional(), }
  ```
- **TwoFactorVerifySchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { factorId: z.string().min(1), code: z.string().regex(/^\d{6}$/, "Código deve ter 6 dígitos"), action: z.enum(["verify-enrollment", "verify-login", "challenge"]).optional(), challengeId: z.string().optional(), }
  ```
- **ChangePasswordOnlySchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { newPassword: z.string().min(8).max(128), }
  ```
- **BoletoGenerateSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { amount: z.number().positive().max(1_000_000), due_date: z.string().min(8).max(40), payer: z.object({ name: z.string().min(2).max(200), document: z.string().min(11).max(20), address: z.string().max(500).optional(), }), description: z.string().min(1).max(500), instructions: z.array(z.string().max(200)).max(20).optional(), }
  ```
- **NfeImportSchema** (`supabase/functions/_shared/schemas.ts`, z.object, encadeia refine):
  ```ts
  { xml_content: z.string().min(1).max(5_000_000).optional(), access_key: z .string() .min(44) .max(44) .regex(/^\d{44}$/, "Chave de acesso deve ter 44 dígitos") .optional(), }
  ```
  - Regras cruzadas (refine): “xml_content ou access_key é obrigatório”
- **IdSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { id: z.string().uuid("ID inválido"), }
  ```
- **PaginationSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { page: z.number().int().min(1).default(1), limit: z.number().int().min(1).max(100).default(20), }
  ```
- **DateRangeSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { start_date: z.string().datetime().optional(), end_date: z.string().datetime().optional(), }
  ```
- **StockMovementSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid(), posicao_origem_id: z.string().uuid().optional(), posicao_destino_id: z.string().uuid().optional(), quantidade: z.number().positive("Quantidade deve ser positiva"), tipo: z.enum(["entrada", "saida", "transferencia", "ajuste"]), lote_id: z.string().uuid().optional(), motivo: z.string().max(500).optional(), }
  ```
- **InventoryAdjustSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid(), posicao_id: z.string().uuid(), quantidade_nova: z.number().min(0), motivo: z.string().min(3, "Motivo obrigatório").max(500), lote_id: z.string().uuid().optional(), }
  ```
- **InventoryReserveSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid(), quantidade: z.number().positive(), pedido_id: z.string().uuid().optional(), prioridade: z.enum(["baixa", "media", "alta"]).optional().default("media"), }
  ```
- **ShippingQuoteSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { carrier: z.enum(["correios", "jadlog", "azul", "fedex", "dhl"]), originZip: z.string().regex(/^\d{8}$/, "CEP de origem inválido (8 dígitos)"), destZip: z.string().regex(/^\d{8}$/, "CEP de destino inválido (8 dígitos)"), weight: z.number().positive("Peso deve ser maior que zero"), dimensions: z .object({ width: z.number().positive(), height: z.number().positive(), length: z.number().positive(), }) .optional(), }
  ```
- **CarrierQuoteRequestSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { origin_cep: z.string().regex(/^\d{8}$/, "CEP de origem inválido"), destination_cep: z.string().regex(/^\d{8}$/, "CEP de destino inválido"), weight: z.number().positive(), dimensions: z.object({ width: z.number().positive(), height: z.number().positive(), length: z.number().positive(), }), carriers: z.array(z.string()).optional().default(["correios", "jadlog", "azul"]), }
  ```
- **CreateShipmentSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { orderId: z.string().uuid("ID do pedido inválido"), carrier: z.string().min(1, "Transportadora é obrigatória"), trackingNumber: z.string().min(1, "Número de rastreio é obrigatório"), }
  ```
- **PickingConfirmSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { pick_list_id: z.string().uuid("ID do Pick List inválido"), picker_id: z.string().uuid("ID do Separador inválido"), items: z .array( z.object({ pick_item_id: z.string().uuid("ID do Item de Pick inválido"), picked_quantity: z.number().min(0, "Quantidade não pode ser negativa"), location_id: z.string().uuid().optional(), lot_number: z.string().optional(), }), ) .min(1, "É necessário ao menos um item"), }
  ```
- **CarrierTrackSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { tracking_number: z.string().min(1, "Número de rastreio é obrigatório"), carrier: z.string().optional().default("auto"), }
  ```
- **WebhookEventSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { event: z.string().min(1).max(200), data: z.record(z.unknown()).optional().default({}), // Identificador do emissor externo (etapa E-033). Opcional: sem ele o webhook-handler ainda // processa o evento, só não consegue detectar retry do mesmo emissor. event_id: z.string().min(1).max(200).optional(), }
  ```
- **AiClassificationSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { text: z.string().min(1, "Texto é obrigatório").max(10000), categories: z.array(z.string()).min(1, "Ao menos uma categoria é obrigatória"), model: z.enum(["simple", "advanced"]).optional().default("simple"), }
  ```
- **InventoryTransferSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid("ID do produto inválido"), origem_id: z.string().uuid("ID da posição de origem inválido"), destino_id: z.string().uuid("ID da posição de destino inválido"), quantidade: z.number().positive("Quantidade deve ser positiva"), lote_id: z.string().uuid().optional(), }
  ```
- **PixGenerateSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { amount: z.number().positive("amount deve ser maior que zero").max(1_000_000), description: z.string().max(140).optional(), payer_name: z.string().max(120).optional(), expiration_minutes: z.number().int().min(1).max(1440).optional(), }
  ```
- **CreateSalesOrderSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { customerId: z.string().uuid("customerId inválido"), items: z .array( z.object({ productId: z.string().uuid().optional(), sku: z.string().min(1).max(64).optional(), quantity: z.number().positive(), unitPrice: z.number().nonnegative(), }), ) .min(1, "Ao menos um item é obrigatório") .max(500), shippingAddress: z.record(z.unknown()).optional(), notes: z.string().max(2000).optional(), }
  ```
- **CancelOrderSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { orderId: z.string().uuid("orderId inválido"), reason: z.string().min(1).max(500), userId: z.string().uuid().optional(), }
  ```
- **CarrierBookSchema** (`supabase/functions/_shared/schemas.ts`, z.object):
  ```ts
  { order_id: z.string().uuid().optional(), shipment_id: z.string().uuid().optional(), carrier: z.string().min(1).max(64), service: z.string().max(64).optional(), weight_kg: z.number().positive().max(1000).optional(), destination_zip: z.string().min(3).max(16).optional(), }
  ```
- **BulkTableEnum** (`supabase/functions/_shared/schemas.ts`, z.enum):
  ```ts
  [ "lotes", "tarefas", "notificacoes", "alertas_historico", "produtos", "produtos_precos", "posicoes_estoque", "estoque_posicao", "ondas_separacao", "eventos_picking", "eventos_triagem", "romaneios", "romaneio_itens", "orders", "order_items", "rastreamento_historico", "inspecoes_qualidade", "saved_filters", "metricas_dashboard", "metricas_operacionais", ]
  ```
- **Amostra1** (`supabase/functions/_shared/contracts/registry_policy_test.ts`, z.object):
  ```ts
  { a: z.string() }
  ```
- **Amostra2** (`supabase/functions/_shared/contracts/registry_policy_test.ts`, z.object):
  ```ts
  { a: z.string(), b: z.string() }
  ```
- **PedidoV1** (`supabase/functions/_shared/contracts/registry_test.ts`, z.object):
  ```ts
  { cliente: z.string(), total: z.number() }
  ```
- **PedidoV2** (`supabase/functions/_shared/contracts/registry_test.ts`, z.object):
  ```ts
  { cliente: z.string(), total: z.number(), moeda: z.string(), }
  ```
- **V1** (`supabase/functions/_shared/contracts/registry_test.ts`, z.object):
  ```ts
  { nome: z.string() }
  ```
- **V2** (`supabase/functions/_shared/contracts/registry_test.ts`, z.object):
  ```ts
  { nome: z.string(), apelido: z.string() }
  ```
- **V3** (`supabase/functions/_shared/contracts/registry_test.ts`, z.object):
  ```ts
  { nome: z.string(), apelido: z.string(), ativo: z.boolean() }
  ```
- **StripeRequisicaoOrigemSchema** (`supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts`, z.object):
  ```ts
  { id: z.string().max(255).nullable().optional(), idempotency_key: z.string().max(255).nullable().optional(), }
  ```
- **StripeDadosEventoSchema** (`supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts`, z.object):
  ```ts
  { object: z.record(z.unknown()), previous_attributes: z.record(z.unknown()).nullable().optional(), }
  ```
- **StripeEventoV1Schema** (`supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts`, z.object):
  ```ts
  { id: z.string().regex(PADRAO_ID_EVENTO, "id de evento da Stripe deve comecar com evt_"), object: z.literal("event"), type: z .string() .max(100) .regex(PADRAO_TIPO_EVENTO, "type deve ser um event type da Stripe, ex. invoice.paid"), api_version: z.string().max(32).nullable().optional(), created: z.number().int().nonnegative(), data: StripeDadosEventoSchema, livemode: z.boolean(), pending_webhooks: z.number().int().nonnegative().optional(), request: StripeRequisicaoOrigemSchema.nullable().optional(), account: z.string().max(255).optional(), }
  ```
- **Filtro** (`supabase/functions/_shared/testing/consulta_test.ts`, z.object):
  ```ts
  { limite: z.coerce.number().int().min(1).max(100).default(20), status: z.enum(["ativo", "inativo"]).optional(), }
  ```
- **Schema** (`supabase/functions/_shared/testing/validate_compat_test.ts`, z.object):
  ```ts
  { quantidade: z.number().int().positive() }
  ```
- **CortesSchema** (`supabase/functions/abc-analysis/index.ts`, z.object):
  ```ts
  { a: z.coerce.number().min(1).max(99).default(80), b: z.coerce.number().min(1).max(99).default(95), }
  ```
- **ConvidarSchema** (`supabase/functions/admin-convidar-usuario/index.ts`, z.object):
  ```ts
  { email: z.string().trim().email().max(255), nome: z.string().trim().min(2).max(120), role: z.enum(["operador", "supervisor", "admin"]).default("operador"), }
  ```
- **ActionSchema** (`supabase/functions/agv-dispatch/index.ts`, z.object):
  ```ts
  { actionType: z.string().min(1), actionId: z.string().min(1), actionDescription: z.string().optional(), blockingType: z.enum(["NONE", "SOFT", "HARD"]).optional(), actionParameters: z.array(z.object({ key: z.string(), value: z.union([z.string(), z.number(), z.boolean()]), })).optional(), }
  ```
- **BodySchema** (`supabase/functions/agv-dispatch/index.ts`, z.object):
  ```ts
  { device_id: z.string().uuid().optional(), // se ausente, aloca AGV idle mais próximo mission_type: z.enum(["pickup", "dropoff", "transfer", "charge", "custom"]), origem: z.string().max(64).optional(), destino: z.string().min(1).max(64), order_id: z.string().uuid().optional(), prioridade: z.number().int().min(1).max(10).optional(), actions: z.array(ActionSchema).max(20).optional(), }
  ```
- **BackupAdminSchema** (`supabase/functions/backup-database/index.ts`, z.discriminatedUnion):
  ```ts
  "acao", [ z.object({ acao: z.literal("listar") }), z.object({ acao: z.literal("baixar"), // Só o formato que esta função gera: impede caminho arbitrário no bucket. nome: z.string().regex(/^backup_\d{4}-\d{2}-\d{2}(_\d+)?\.json$/, "Nome de backup inválido"), }), ]
  ```
- **BroadcastSchema** (`supabase/functions/broadcast-event/index.ts`, z.object):
  ```ts
  { channel: z.string().min(1).max(100), event: z.string().min(1).max(100), payload: z.record(z.unknown()).default({}), }
  ```
- **CustomerSchema** (`supabase/functions/create-customer/index.ts`, z.object):
  ```ts
  { email: z.string().email().max(254), name: z.string().min(1).max(200), metadata: z.record(z.string()).optional().default({}), }
  ```
- **DashboardStatsSchema** (`supabase/functions/dashboard-stats/index.ts`, z.object):
  ```ts
  { dias: z.coerce.number().int().min(1).max(365).default(30), }
  ```
- **DbAlertMonitorSchema** (`supabase/functions/db-alert-monitor/index.ts`, z.object):
  ```ts
  { walLimitMb: z.number().int().min(64).max(102400).default(500), rollbackRatio: z.number().min(0.001).max(1).default(0.05), }
  ```
- **RequestSchema** (`supabase/functions/demand-forecast/index.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid().optional(), horizon_days: z.number().int().min(1).max(90).default(14), history_days: z.number().int().min(30).max(365).default(90), holdout_days: z.number().int().min(7).max(60).default(14), model: z .enum(["auto", "naive", "sma", "ses", "holt", "holt_winters_additive"]) .default("auto"), }
  ```
- **ExportSchema** (`supabase/functions/export-data/index.ts`, z.object):
  ```ts
  { table: z.string().min(1).max(100), columns: z.string().max(500).default("*"), filters: z.record(z.unknown()).default({}), format: z.enum(["json", "csv"]).default("json"), limit: z.number().int().min(1).max(10000).default(10000), }
  ```
- **ImportSchema** (`supabase/functions/import-data/index.ts`, z.object):
  ```ts
  { table: z.string().min(1).max(100), data: z.array(z.record(z.unknown())).min(1).max(10000), mode: z.enum(["insert", "upsert"]).default("insert"), unique_key: z.string().max(100).optional(), }
  ```
- **NotificationEmailSchema** (`supabase/functions/notification-email/index.ts`, z.object):
  ```ts
  { to: z.union([z.string().email(), z.array(z.string().email()).min(1).max(50)]), subject: z.string().min(1).max(500).optional(), html: z.string().min(1).max(100000).optional(), text: z.string().max(50000).optional(), titulo: z.string().max(300).optional(), mensagem: z.string().max(50000).optional(), }
  ```
- **NotifySlackSchema** (`supabase/functions/notify-slack/index.ts`, z.object):
  ```ts
  { channel: z.string().max(100).optional(), message: z.string().min(1).max(4000), webhook: z.string().url().max(2048).optional(), blocks: z.array(z.record(z.unknown())).max(50).optional(), }
  ```
- **NotifyUserSchema** (`supabase/functions/notify-user/index.ts`, z.object):
  ```ts
  { userId: z.string().uuid(), titulo: z.string().min(1).max(255), mensagem: z.string().min(1).max(2000), tipo: z.string().min(1).max(50).default("info"), referencia_id: z.string().max(200).nullish(), referencia_tipo: z.string().max(100).nullish(), tenant_id: z.string().uuid().nullish(), }
  ```
- **PrintLabelSchema** (`supabase/functions/print-label/index.ts`, z.discriminatedUnion):
  ```ts
  "type", [ z.object({ type: z.literal("produto"), produto_id: z.string().uuid(), quantidade: z.coerce.number().int().min(1).max(500).default(1), template: z.string().max(50).default("default"), }), z.object({ type: z.literal("posicao"), posicao_id: z.string().uuid(), }), ]
  ```
- **RelatorioExportSchema** (`supabase/functions/report-custom/index.ts`, z.object):
  ```ts
  { start_date: z.string().max(40).optional(), end_date: z.string().max(40).optional(), formato: z.enum(["json", "csv", "xlsx", "pdf"]).optional(), campos: z.array(z.string().max(100)).max(200).optional(), filtros: z.record(z.unknown()).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-daily/index.ts`, z.object):
  ```ts
  { start_date: z.string().datetime({ offset: true }).default(() => diasAtras(1)), end_date: z.string().datetime({ offset: true }).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioExportSchema** (`supabase/functions/report-export-excel/index.ts`, z.object):
  ```ts
  { start_date: z.string().max(40).optional(), end_date: z.string().max(40).optional(), formato: z.enum(["json", "csv", "xlsx", "pdf"]).optional(), campos: z.array(z.string().max(100)).max(200).optional(), filtros: z.record(z.unknown()).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioExportSchema** (`supabase/functions/report-export-pdf/index.ts`, z.object):
  ```ts
  { start_date: z.string().max(40).optional(), end_date: z.string().max(40).optional(), formato: z.enum(["json", "csv", "xlsx", "pdf"]).optional(), campos: z.array(z.string().max(100)).max(200).optional(), filtros: z.record(z.unknown()).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-inventory/index.ts`, z.object):
  ```ts
  { start_date: z.string().datetime({ offset: true }).default(() => diasAtras(90)), end_date: z.string().datetime({ offset: true }).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-inventory-accuracy/index.ts`, z.object):
  ```ts
  { start_date: z.string().max(40).optional(), end_date: z.string().max(40).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-monthly/index.ts`, z.object):
  ```ts
  { start_date: z.string().datetime({ offset: true }).default(() => diasAtras(30)), end_date: z.string().datetime({ offset: true }).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-picking-performance/index.ts`, z.object):
  ```ts
  { start_date: z.string().max(40).optional(), end_date: z.string().max(40).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-receiving/index.ts`, z.object):
  ```ts
  { start_date: z.string().max(40).optional(), end_date: z.string().max(40).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-shipping/index.ts`, z.object):
  ```ts
  { start_date: z.string().max(40).optional(), end_date: z.string().max(40).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-supplier-performance/index.ts`, z.object):
  ```ts
  { start_date: z.string().max(40).optional(), end_date: z.string().max(40).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-turnover/index.ts`, z.object):
  ```ts
  { start_date: z.string().max(40).optional(), end_date: z.string().max(40).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **RelatorioPeriodoSchema** (`supabase/functions/report-weekly/index.ts`, z.object):
  ```ts
  { start_date: z.string().datetime({ offset: true }).default(() => diasAtras(7)), end_date: z.string().datetime({ offset: true }).optional(), limit: z.coerce.number().int().min(1).max(10000).default(1000), }
  ```
- **ParametrosSchema** (`supabase/functions/reports/index.ts`, z.object):
  ```ts
  { start_date: z.string().datetime({ offset: true }).optional(), end_date: z.string().datetime({ offset: true }).optional(), type: z.string().max(40).optional(), limit: z.number().int().min(1).max(5000).optional(), threshold_percentage: z.number().min(0).max(1000).optional(), days_ahead: z.number().int().min(0).max(730).optional(), period_days: z.number().int().min(1).max(365).optional(), format: z.enum(["json", "csv", "pdf", "xlsx"]).optional(), }
  ```
- **RelatorioSchema** (`supabase/functions/reports/index.ts`, z.object):
  ```ts
  { report: z.enum([ "inventory_summary", "stock_movement_history", "low_stock_report", "receiving_performance", "shipping_performance", "location_utilization", "product_abc_analysis", "expiry_report", "inventory_valuation", "kpi_dashboard", "picking_performance", "supplier_performance", "inventory_accuracy", ]), params: ParametrosSchema.optional(), }
  ```
- **SafetyStockSchema** (`supabase/functions/safety-stock/index.ts`, z.object):
  ```ts
  { fator_seguranca: z.coerce.number().min(1).max(3).default(1.5), lead_time_dias: z.coerce.number().int().min(0).max(365).default(15), somente_abaixo: z.coerce.boolean().default(false), }
  ```
- **SendEmailSchema** (`supabase/functions/send-email/index.ts`, z.object):
  ```ts
  { to: z.union([z.string().email(), z.array(z.string().email()).min(1)]), subject: z.string().min(1).max(500), body: z.string().max(50000).optional(), template: z.string().max(100).optional(), }
  ```
- **EmailAlertSchema** (`supabase/functions/send-email-alert/index.ts`, z.object):
  ```ts
  { // `to` so e aceito de chamada INTERNA (service_role/cron, ex.: relatorios-agendados-enviar // repassando `relatorios_agendados.destinatarios`); chamada externa (sessao admin) nunca escolhe // destinatario -- ver ALERT_EMAIL_TO abaixo. to: z.union([z.string().email(), z.array(z.string().email()).min(1)]).optional(), subject: z.string().min(1).max(500).optional(), html: z.string().max(100000).optional(), tipo: z.string().max(100).optional(), }
  ```
- **BodySchema** (`supabase/functions/wave-optimize/index.ts`, z.object, encadeia refine):
  ```ts
  { wave_id: z.string().uuid().optional(), order_ids: z.array(z.string().uuid()).optional(), seeds: z.number().int().min(1).max(10).optional(), }
  ```
  - Regras cruzadas (refine): “Informe wave_id ou order_ids”

### F.2 react-hook-form (register/rules)

_nenhum item encontrado_

### F.3 Restrições em inputs HTML (required/min/max/pattern)

| Campo | Restrições | Arquivo |
|---|---|---|
| `peso-por-volume` | type=number | `src/components/armazenamento/ArmazenamentoItemCard.tsx` |
| `login-email` | type=email | `src/components/auth/LoginForm.tsx` |
| `id` | type=number, min=HORAS_MIN, max=HORAS_MAX, step=1, disabled=disabled | `src/components/automacoes/HorasLimiteInput.tsx` |
| `forn-email` | type=email | `src/components/compras/FornecedorDialog.tsx` |
| `forn-prazo` | type=number, min=0 | `src/components/compras/FornecedorDialog.tsx` |
| `po-entrega` | type=date | `src/components/compras/PedidoCompraDialog.tsx` |
| `quantidade` | type=number | `src/components/conferencia/ConferenciaForm.tsx` |
| `peso` | type=number, step=0.001 | `src/components/conferencia/ConferenciaForm.tsx` |
| `dias-para-alerta` | type=number | `src/components/configuracoes/AlertasConfigCard.tsx` |
| `dias-para-critico` | type=number | `src/components/configuracoes/AlertasConfigCard.tsx` |
| `estoque-minimo-padrao` | min, type=number | `src/components/configuracoes/AlertasConfigCard.tsx` |
| `nivel-minimo-geral` | min, type=number | `src/components/configuracoes/EstoqueConfigCard.tsx` |
| `nivel-critico-geral` | type=number | `src/components/configuracoes/EstoqueConfigCard.tsx` |
| `dias-de-giro-ideal` | type=number | `src/components/configuracoes/EstoqueConfigCard.tsx` |
| `capacidade-porta-palete` | type=number | `src/components/configuracoes/EstoqueConfigCard.tsx` |
| `capacidade-box` | type=number | `src/components/configuracoes/EstoqueConfigCard.tsx` |
| `qtdEtiquetas` | type=number, min=1, max=50 | `src/components/etiquetas/GeradorEtiquetas.tsx` |
| `file-upload` | accept=accept, multiple=multiple | `src/components/forms/FileUpload.tsx` |
| `image-upload` | accept=image/*, multiple=multiple | `src/components/forms/ImageUpload.tsx` |
| `uid` | type=number, min=min, max=max, step=step | `src/components/forms/NumberInput.tsx` |
| `uid` | type=tel | `src/components/forms/PhoneInput.tsx` |
| `uid` | type=number, min=0, max=23 | `src/components/forms/TimePicker.tsx` |
| `campo.id` | type=number, min=campo.min, max=campo.max, disabled=!podeEditar \|\| salvando | `src/components/inventario/InventarioConfigTab.tsx` |
| `campo.id` | type=number, min=campo.min, disabled=!podeEditar \|\| salvando | `src/components/inventario/InventarioConfigTab.tsx` |
| `valor-da-meta` | type=number | `src/components/kpis-page/KPIMetaDialog.tsx` |
| `quantidade` | type=number, min=1 | `src/components/movimentacao/MovimentacaoDetalhesForm.tsx` |
| `csv-upload` | accept=.csv | `src/components/produtos/BulkImportDialog.tsx` |
| `meta-diaria-un` | type=number, min=0 | `src/components/relatorios/RelatorioFilters.tsx` |
| `data-prevista` | type=date | `src/components/romaneios/NovoRomaneioDialog.tsx` |
| `novo-qtd` | type=number, min=1 | `src/components/romaneios/RomaneioDetalhesDialog.tsx` |
| `novo-peso` | type=number, min=0, step=0.001 | `src/components/romaneios/RomaneioDetalhesDialog.tsx` |
| `motivo-da-solicitacao` | min | `src/components/security/PasswordResetApproval.tsx` |
| `distribuir-limite` | type=number, min=LIMITE_MIN, max=LIMITE_MAX | `src/components/tarefas/DistribuirAutomaticoDialog.tsx` |
| `quantidade` | type=number | `src/components/tarefas/NovaTarefaDialog.tsx` |
| `substituto-qtd` | type=number, min=1 | `src/components/trocas-page/DetalheRegistroDialog.tsx` |
| `valor-credito` | type=number, min=0, step=0.01 | `src/components/trocas-page/DetalheRegistroDialog.tsx` |
| `quantidade` | type=number, min=1, step=1 | `src/components/trocas-page/NovoRegistroDialog.tsx` |
| `valor-unitario` | type=number, min=0, step=0.01 | `src/components/trocas-page/NovoRegistroDialog.tsx` |
| `file-input` | accept=accept, multiple=multiple | `src/components/ui/file-upload.tsx` |
| `lote-qtd` | type=number, min=1 | `src/features/inventory/components/NovoLoteDialog.tsx` |
| `lote-fab` | type=date | `src/features/inventory/components/NovoLoteDialog.tsx` |
| `lote-val` | type=date | `src/features/inventory/components/NovoLoteDialog.tsx` |
| `fator-seguranca` | type=number, step=0.1, min=1, max=3 | `src/features/inventory/components/seguranca/ParametrosSegurancaForm.tsx` |
| `lead-time-dias` | type=number, step=1, min=0, max=365 | `src/features/inventory/components/seguranca/ParametrosSegurancaForm.tsx` |
| `regra-ponto` | type=number, min=0 | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| `regra-minimo` | min, type=number, min=0, min | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| `regra-lead` | type=number, min=0, max=365 | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| `regra-quantidade` | type=number, min=0 | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| `quantidade-coletada` | type=number | `src/features/picking/pages/PickingPage.tsx` |
| `aprovados` | type=number | `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx` |
| `liberadas` | type=number | `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx` |
| `reprovados` | type=number, readOnly, min=0 | `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx` |
| `nf-file` | accept=.xml, disabled=loading | `src/features/receiving/components/ImportarNFDialog.tsx` |
| `quantidade_pedida` | type=number, min=1 | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `quantidade` | type=number, min=1 | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `previsao_chegada` | type=date | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `data_validade` | type=date | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `data_fabricacao` | type=date | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `qtd-atual` | type=number | `src/pages/AjustesEstoque.tsx` |
| `nova-qtd` | type=number | `src/pages/AjustesEstoque.tsx` |
| `volumes-por-lote` | type=number, min=1, max=50 | `src/pages/Etiquetas.tsx` |
| `recuperada` | type=number, min=0 | `src/pages/SetorConserto.tsx` |
| `perda` | type=number, min=0 | `src/pages/SetorConserto.tsx` |
| `sessao-minutos` | min, type=number, min=5, max=1440 | `src/pages/admin/SettingsPage.tsx` |
| `tentativas` | type=number, min=1, max=20 | `src/pages/admin/SettingsPage.tsx` |
| `count` | type=number | `src/pages/admin/SimulationPage.tsx` |
| `ip-expira` | type=date | `src/pages/admin/acessoIp/IpNovoForm.tsx` |
| `email` | type=email | `src/pages/auth/ForgotPassword.tsx` |
| `password` | type=password | `src/pages/auth/ResetPassword.tsx` |
| `confirm` | type=password | `src/pages/auth/ResetPassword.tsx` |
| `pedido-data` | type=date | `src/pages/orders/OrdersPage.tsx` |
| `nome` | disabled=!isEditing | `src/pages/profile/ProfilePage.tsx` |
| `email` | disabled | `src/pages/profile/ProfilePage.tsx` |
| `nova-senha` | type=password, min, required | `src/pages/profile/ProfilePage.tsx` |
| `confirmar-senha` | type=password, min, required | `src/pages/profile/ProfilePage.tsx` |
| `mfa-codigo` | max | `src/pages/profile/ProfilePage.tsx` |
| `quantidade-armazenada` | type=number | `src/pages/putaway/PutawayPage.tsx` |
| `ins-pontuacao` | type=number, min=0, max=100, step=1 | `src/pages/quality/QualityPage.tsx` |

## G. Fórmulas e derivações (como valores são calculados)

### G.1 Colunas calculadas no banco

| Tabela | Coluna | Expressão |
|---|---|---|
| `ajustes_estoque` | `diferenca` | `quantidade_nova - quantidade_anterior` |
| `metricas_operacionais` | `tempo_medio_triagem_minutos` | `CASE WHEN itens_triados > 0 THEN tempo_total_triagem_minutos::numeric / itens_triados ELSE 0 END` |
| `metricas_operacionais` | `taxa_aprovacao` | `CASE WHEN itens_triados > 0 THEN (itens_aprovados::numeric / itens_triados) * 100 ELSE 0 END` |
| `metricas_operacionais` | `taxa_ocupacao` | `CASE WHEN posicoes_totais > 0 THEN (posicoes_ocupadas::numeric / posicoes_totais) * 100 ELSE 0 END` |

### G.2 Views (consultas derivadas)

| View | SELECT |
|---|---|
| `mv_alertas_severidade` | `SELECT date_trunc('day', created_at)::date AS dia, severidade, tipo, status, count(*) AS total FROM public.alertas_historico WHERE created_at >= now() - interval '90 days' GROUP BY 1, 2, 3, 4` |
| `mv_audit_daily` | `SELECT date_trunc('day', created_at)::date AS dia, entity_type, action, count(*) AS total, count(DISTINCT user_id) AS usuarios_distintos FROM public.audit_log WHERE created_at >= now() - interval '90 days' GROUP BY 1, 2, 3` |
| `mv_notificacoes_tipo` | `SELECT date_trunc('day', created_at)::date AS dia, tipo, count(*) AS enviadas, count(*) FILTER (WHERE lida) AS lidas, ROUND(100.0 * count(*) FILTER (WHERE lida) / NULLIF(count(*), 0), 2) AS taxa_leitura_pct FROM public.notificacoes WHERE created_at >= now() - interval '90 days' GROUP BY 1, 2` |

### G.3 Funções de cálculo/decisão no código

- **generateQRCodes()** — `src/components/etiquetas/GeradorEtiquetas.tsx`
  ```
  const urls: string[] = []; for (let i = 1; i <= qtdEtiquetas; i++) { const qrData = JSON.stringify({ pedido: data.pedido, lote: data.lote, volume: i, totalVolumes: qtdEtiquetas, url: `https://app.promobrindes.com.br/estoque/item/${data.pedido}?vol=${i}`, }); try { const url = await QRCode.toDataURL(qrData, { width: 200, margin: 1, color: { dark: "#000000", light: "#ffffff" }, }); urls.push(url); } catch (err) { if (import.meta.env.DEV) console.error("Erro ao gerar QR Code:", err); } } setQrCodeU …
  ```
- **gerarCodigoUnico(prefix: string, id: string)** — `src/components/etiquetas/etiquetaUtils.ts`
  ```
  // Gera um código único baseado no prefixo e nos últimos 6 caracteres do UUID return `${prefix}-${id.substring(0, 8).toUpperCase()}`;
  ```
- **generateEtiquetasPDF(data: EtiquetaData, qtdEtiquetas: number, tamanho: TamanhoEtiqueta, qrCodeUrls: string[], nomeArquivo?: string)** — `src/components/etiquetas/pdfGenerators.ts`
  ```
  const { width, height } = tamanhos[tamanho]; const { jsPDF } = await import("jspdf"); const doc = new jsPDF({ orientation: width > height ? "landscape" : "portrait", unit: "mm", format: [width, height], }); for (let i = 0; i < qtdEtiquetas; i++) { if (i > 0) { doc.addPage([width, height]); } doc.setFillColor(255, 255, 255); doc.rect(0, 0, width, height, "F"); doc.setFillColor(37, 99, 235); doc.rect(0, 0, width, 8, "F"); doc.setTextColor(255, 255, 255); doc.setFontSize(8); doc.setFont("helvetica" …
  ```
- **formatCurrency(val: number)** — `src/components/forms/CurrencyInput.tsx`
  ```
  
  ```
- **fetchSaldo()** — `src/components/gamificacao/GamificacaoLoja.tsx`
  ```
  if (!user) return; const { data } = await supabase .from("gamificacao_usuarios") .select("pontos") .eq("user_id", user.id) .single(); if (data) setPontos(data.pontos || 0);
  ```
- **validar(form: Formulario)** — `src/components/inventario/InventarioConfigTab.tsx`
  ```
  const convertido: Partial<InventarioConfigEditavel> = {}; for (const campo of CAMPOS) { const valor = Number(form[campo.chave]); if ( !Number.isFinite(valor) || valor < campo.min || (campo.max !== undefined && valor > campo.max) ) { return `${campo.rotulo} precisa estar entre ${campo.min} e ${campo.max ?? "sem limite"}.`; } convertido[campo.chave] = valor; } return convertido as InventarioConfigEditavel;
  ```
- **validar()** — `src/components/movimentacao/NovaMovimentacaoDialog.tsx`
  ```
  const erros: Record<string, string> = {}; if (!produtoId) erros.produto_id = t("movimentacoes.nova.erroProduto"); if (!formData.localizacao.trim()) erros.localizacao = t("movimentacoes.nova.erroLocalizacao"); if (exigeOrigem && !formData.localizacao_origem.trim()) erros.localizacao_origem = t("movimentacoes.nova.erroOrigem"); if (!formData.quantidade || formData.quantidade < 1) erros.quantidade = t("movimentacoes.nova.erroQuantidade"); if (formData.descricao.trim().length < 3) erros.descricao = …
  ```
- **gerarCodigo()** — `src/components/produtos/ProdutoFormDialog.tsx`
  ```
  if (gerandoRef.current) return; gerandoRef.current = true; setGerando(true); try { form.setValue("barcode", await barcodeService.generateBarcode("EAN13"), { shouldDirty: true, shouldValidate: true, }); } catch { toast.error(t("produtos.form.erroGerarBarcode")); } finally { gerandoRef.current = false; setGerando(false); }
  ```
- **calculateTimeLeft()** — `src/components/ui/countdown.tsx`
  ```
  const diff = targetDate.getTime() - Date.now(); if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }; return { days: Math.floor(diff / (1000 * 60 * 60 * 24)), hours: Math.floor((diff / (1000 * 60 * 60)) % 24), minutes: Math.floor((diff / 1000 / 60) % 60), seconds: Math.floor((diff / 1000) % 60), };
  ```
- **validateConfig()** — `src/config/environment.ts`
  ```
  valid: boolean; errors: string[]
  ```
- **canAccess(allowedRoles: AppRole[])** — `src/contexts/AuthContext.tsx`
  ```
  if (!role) return false; return allowedRoles.includes(role);
  ```
- **calcularCurvaABC()** — `src/features/analytics/hooks/useCurvaABC.ts`
  ```
  // Paginado e ordenado, nao `.limit(500)`: `giroTotal` abaixo e o denominador dos cortes 80/95 e // o resultado e GRAVADO em produtos.curva_abc, que o enderecamento automatico le // (src/pages/EnderecamentoAutomatico.tsx:107). Um subconjunto arbitrario deslocaria toda classe. const produtosPg = await buscarPaginado((de, ate) => supabase .from("produtos") .select("id, nome, sku, curva_abc, giro_mensal, peso_unitario") .order("id") .range(de, ate) ); const lotesPg = await buscarPaginado((de, ate) …
  ```
- **gerarPrevisaoIA(produtoId?: string)** — `src/features/analytics/hooks/useDemandForecast.ts`
  ```
  setLoading(true); try { const { data: response, error, circuitOpen, } = await aiInvoke<{ success: boolean; previsoes: PrevisaoDemanda[]; resumo?: string; periodo?: PeriodoAnalise; fallback?: boolean; }>("previsao-demanda", { produto_id: produtoId }); if (error) { toast.error( circuitOpen ? "IA indisponível no momento. Aguarde alguns segundos e tente novamente." : "Não foi possível gerar a previsão com IA." ); return; } if (response?.success) { setPrevisoesIA(response.previsoes ?? []); setResumoI …
  ```
- **calcularKPIsConsolidados(metricas: MetricaOperacional[])** — `src/features/analytics/hooks/useKPIsOperacionais/utils.ts`
  ```
  if (metricas.length === 0) { return { totalItensTriados: 0, tempoMedioTriagem: 0, taxaAprovacao: 0, itensAprovados: 0, itensReprovados: 0, pedidosSeparados: 0, itensSeparados: 0, errosPicking: 0, acuracidadePicking: 0, taxaOcupacao: 0, posicoesTotais: 0, posicoesOcupadas: 0, volumesRecebidos: 0, nfsProcessadas: 0, tempoMedioRecebimento: 0, movimentacoesRealizadas: 0, }; } const soma = metricas.reduce( (acc, m) => ({ itensTriados: acc.itensTriados + (m.itens_triados || 0), itensAprovados: acc.ite …
  ```
- **calcularPrevisao(produto: Produto)** — `src/features/analytics/pages/DemandForecastPage.tsx`
  ```
  // Buscar estoque atual const { data: estoque, error: estoqueError } = await supabase .from("estoque_posicao") .select("quantidade") .eq("produto_id", produto.id); if (estoqueError) throw estoqueError; const estoqueAtual = (estoque || []).reduce((s, e) => s + e.quantidade, 0); // F197: consumo real dos últimos 60 dias manda; o giro do cadastro é o segundo critério e o // padrão de 1 un/dia só entra quando os dois não existem. Com `?? 30`, giro zero (produto // sem cadastro de giro) virava 30 un/ …
  ```
- **recarregarFeedAgrupado()** — `src/features/analytics/pages/RealtimeDashboardPage.tsx`
  ```
  if (timerFeed) clearTimeout(timerFeed); timerFeed = setTimeout( () => queryClient.invalidateQueries({ queryKey: ["realtime-feed"] }), 400 );
  ```
- **calcularSugestoes(posicoes: PosicaoEstoque[], item: Pick<ItemArmazenar, "peso" | "rotatividade">)** — `src/features/inventory/enderecamento.ts`
  ```
  const { peso, rotatividade } = item; const faixaPeso = peso <= 10 ? "leve" : peso <= 30 ? "medio" : "pesado"; return posicoes .filter((p) => p.status === "livre") .map((p) => { const parsed = parsePosicaoCodigo(p.codigo); let score = 100; const motivos: string[] = []; // Lógica de Peso/Nível if (faixaPeso === "pesado") { if (parsed.nivel === 1) { score += 60; motivos.push("Nível 1 é ideal para itens pesados (Segurança)"); } else if (parsed.nivel === 2) { score += 30; motivos.push("Nível ergonômi …
  ```
- **taxaPorTipo(tipo: PosicaoEstoque["tipo"])** — `src/features/inventory/hooks/useEstoque.ts`
  ```
  const grupo = lista.filter((p: PosicaoEstoque) => p.tipo === tipo); if (grupo.length === 0) return 0; const ocupadosGrupo = grupo.filter((p: PosicaoEstoque) => p.status === "ocupado").length; return (ocupadosGrupo / grupo.length) * 100;
  ```
- **invalidar()** — `src/features/inventory/hooks/useRegrasPontoPedido.ts`
  ```
  queryClient.invalidateQueries({ queryKey: ["regras-ponto-pedido"] }); // A regra altera ponto e quantidade sugerida que a edge `safety-stock` devolve. queryClient.invalidateQueries({ queryKey: ["estoque-seguranca"] });
  ```
- **calcular(params: ParametrosSeguranca)** — `src/features/inventory/services/estoqueSegurancaService.ts`
  ```
  const bruto = await invokeFn("safety-stock", { ...params, somente_abaixo: true }); return RespostaSegurancaSchema.parse(bruto);
  ```
- **cancelarTarefa(taskId: string, motivo?: string)** — `src/features/picking/services/pickingService.ts`
  ```
  const { error } = await supabase.rpc( "cancelar_tarefa_picking" as never, { p_tarefa_id: taskId, p_motivo: motivo?.trim() || null, } as never ); if (error) { logger.error("Erro ao cancelar tarefa de picking", error, { taskId }); throw error; }
  ```
- **calcularAmostraRaizQuadrada(tamanhoLote: number)** — `src/features/quality/components/amostragemUtils.ts`
  ```
  const raiz = Math.ceil(Math.sqrt(tamanhoLote)); const minimo = Math.min(5, tamanhoLote); const maximo = Math.ceil(tamanhoLote * 0.1); return Math.max(minimo, Math.min(raiz, maximo));
  ```
- **calcularAmostraAQL(tamanhoLote: number, tipo: "normal" | "rigoroso" | "reduzido")** — `src/features/quality/components/amostragemUtils.ts`
  ```
  const faixa = getFaixaLote(tamanhoLote); const dados = tabelaAQL[faixa]; if (!dados) return calcularAmostraRaizQuadrada(tamanhoLote); return dados[tipo];
  ```
- **validarResultado(original: number, resultado: ResultadoConserto)** — `src/features/quality/services/consertoService.ts`
  ```
  const { recuperada, perda, status } = resultado; if (!Number.isInteger(recuperada) || recuperada < 0) return "Quantidade recuperada inválida"; if (!Number.isInteger(perda) || perda < 0) return "Quantidade de perda inválida"; if (recuperada + perda === 0) return "Informe quanto foi recuperado ou perdido"; if (recuperada + perda > original) return `Recuperado + perda (${recuperada + perda}) passa das ${original} unidades que entraram no setor`; if (status === "recuperado" && recuperada === 0) retu …
  ```
- **validarConclusao(dados: DadosConclusao)** — `src/features/quality/services/triagemConclusao.ts`
  ```
  const { aprovada, liberada, recebida, grupos } = dados; if (grupos.length > MAX_GRUPOS_REPROVACAO) return { chave: "maxGrupos", valores: { max: MAX_GRUPOS_REPROVACAO } }; if (!inteiroNaoNegativo(aprovada)) return { chave: "aprovadaInvalida" }; const grupoInvalido = grupos.findIndex( (g) => !Number.isInteger(g.quantidade) || g.quantidade < 1 ); if (grupoInvalido >= 0) return { chave: "grupoSemQuantidade", valores: { grupo: grupoInvalido + 1 } }; const reprovada = somaReprovada(grupos); if (aprova …
  ```
- **podeRepescar(triagem: { data_fim?: string | null; quantidade_reprovada?: number | null; repescagem?: number | null; })** — `src/features/quality/services/triagemConclusao.ts`
  ```
  return ( !!triagem.data_fim && (triagem.quantidade_reprovada ?? 0) > 0 && (triagem.repescagem ?? 0) < MAX_REPESCAGENS );
  ```
- **formatCurrency(value: number)** — `src/features/receiving/components/ImportarNFDialog.tsx`
  ```
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  ```
- **validateForm()** — `src/features/receiving/components/NovoRecebimentoDialog.tsx`
  ```
  try { recebimentoSchema.parse(formData); setErrors({}); return true; } catch (err) { if (err instanceof z.ZodError) { const newErrors: Record<string, string> = {}; err.issues.forEach((e) => { if (e.path[0]) { newErrors[e.path[0] as string] = e.message; } }); setErrors(newErrors); } return false; }
  ```
- **calculateReceivingProgress(initial: number, current: number)** — `src/features/receiving/utils/receivingUtils.ts`
  ```
  if (!initial || initial <= 0) return 0; return Math.min(100, (current / initial) * 100);
  ```
- **cancelarRomaneio(id: string, motivo?: string)** — `src/features/shipping/services/shippingService.ts`
  ```
  const { data: atual, error: fetchError } = await supabase .from("romaneios") .select("status") .eq("id", id) .single(); if (fetchError) { logger.error("Erro ao buscar romaneio para cancelar", fetchError, { id }); throw fetchError; } if (!atual) { throw new Error("Romaneio não encontrado"); } if (atual.status === "entregue" || atual.status === "cancelado") { throw new Error("Este romaneio não pode ser cancelado"); } const updates: TablesUpdate<"romaneios"> = { status: "cancelado" }; if (motivo) { …
  ```
- **arredondar1(valor: number)** — `src/hooks/useFornecedores.ts`
  ```
  Math.round(valor * 10) / 10;
  ```
- **invalidar()** — `src/hooks/useIpWhitelist.ts`
  ```
  qc.invalidateQueries({ queryKey: CHAVE });
  ```
- **compute()** — `src/hooks/useMotionTemplate.ts`
  ```
  
  ```
- **calculate()** — `src/hooks/useTimeAgo.ts`
  ```
  const now = Date.now(); const then = new Date(date).getTime(); const diff = now - then; const seconds = Math.floor(diff / 1000); const minutes = Math.floor(seconds / 60); const hours = Math.floor(minutes / 60); const days = Math.floor(hours / 24); if (days > 0) return `${days}d atrás`; if (hours > 0) return `${hours}h atrás`; if (minutes > 0) return `${minutes}min atrás`; return "agora";
  ```
- **gerarCredito(id: string, valor: number)** — `src/hooks/useTrocasDevolucoes.ts`
  ```
  try { // Mesmo motivo de atualizarStatus: sem `.select()` o 0-linhas da RLS passava // por sucesso e a tela dizia que o credito foi gerado. const resultado = await supabase .from("trocas_devolucoes") .update({ credito_gerado: true, valor_credito: valor, }) .eq("id", id) .select("id"); exigirLinhaAfetada(resultado, "gerar o credito"); setRegistros((prev) => prev.map((r) => r.id === id ? { ...r, credito_gerado: true, valor_credito: valor, updated_at: new Date().toISOString(), } : r ) ); toast({ ti …
  ```
- **generateA11yId(prefix = "a11y")** — `src/lib/a11y.ts`
  ```
  return `${prefix}-${++idCounter}`;
  ```
- **shouldAttemptReset()** — `src/lib/circuit-breaker.ts`
  ```
  if (!this.lastFailure) return false; return Date.now() - this.lastFailure >= this.resetTimeout;
  ```
- **generateCSVTemplate(headers: string[])** — `src/lib/csvImporter.ts`
  ```
  return headers.join(",") + "\n";
  ```
- **validateCSVHeaders(file: File, requiredHeaders: string[])** — `src/lib/csvImporter.ts`
  ```
  valid: boolean; missing: string[]; extra: string[]
  ```
- **gerarEtiquetasPosicao(posicoes: PosicaoParaEtiqueta[])** — `src/lib/etiquetasPosicao.ts`
  ```
  const { jsPDF } = await import("jspdf"); const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: [LARGURA_MM, ALTURA_MM], }); for (let i = 0; i < posicoes.length; i++) { const posicao = posicoes[i]; if (i > 0) doc.addPage([LARGURA_MM, ALTURA_MM], "landscape"); doc.setFillColor(255, 255, 255); doc.rect(0, 0, LARGURA_MM, ALTURA_MM, "F"); doc.setFillColor(37, 99, 235); doc.rect(0, 0, LARGURA_MM, 9, "F"); doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "bold"); doc.setFontSiz …
  ```
- **generateExcelTemplate(headers: string[], filename: string, exampleData?: Record<string, unknown>[])** — `src/lib/excelImporter.ts`
  ```
  const ExcelJS = (await import("exceljs")).default; const workbook = new ExcelJS.Workbook(); const worksheet = workbook.addWorksheet("Template"); worksheet.addRow(headers); const headerRow = worksheet.getRow(1); headerRow.font = { bold: true }; if (exampleData) { exampleData.forEach((row) => { worksheet.addRow(headers.map((h) => row[h] ?? "")); }); } headers.forEach((h, i) => { worksheet.getColumn(i + 1).width = Math.max(h.length + 5, 15); }); const buffer = await workbook.xlsx.writeBuffer(); con …
  ```
- **percentisFluxo(fluxo: NomeFluxo)** — `src/lib/flowTelemetry.ts`
  ```
  p50: number | null; p90: number | null; amostras: number;
  ```
- **aplicarEscalaFonte(escala: EscalaFonte)** — `src/lib/fontScale.ts`
  ```
  if (typeof document === "undefined") return; const html = document.documentElement; if (escala === ESCALA_FONTE_PADRAO) { html.removeAttribute("data-font-scale"); } else { html.setAttribute("data-font-scale", escala); }
  ```
- **formatCurrency(value: number | null | undefined, currency = "BRL")** — `src/lib/formatters.ts`
  ```
  if (value === null || value === undefined || isNaN(value)) return "-"; return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(value);
  ```
- **arredondar1(valor: number)** — `src/lib/fornecedorScore.ts`
  ```
  Math.round(valor * 10) / 10;
  ```
- **calcularScoreFornecedor({ totalEntregas, entregasConformes, desviosDias, }: MetricasScoreFornecedor)** — `src/lib/fornecedorScore.ts`
  ```
  const base = Math.max(0, Math.floor(totalEntregas)); if (base === 0) { return { conformidade: null, leadTimeMedioDias: null, score: null }; } const conformes = Math.min(Math.max(0, Math.floor(entregasConformes)), base); const conformidade = arredondar1((conformes / base) * 100); const leadTimeMedioDias = desviosDias.length ? arredondar1(desviosDias.reduce((acc, dias) => acc + Math.abs(dias), 0) / desviosDias.length) : null; const score = arredondar1( Math.min(100, Math.max(0, conformidade - (lea …
  ```
- **calcularTendencia(conformidadeRecente: number | null, conformidadeAnterior: number | null)** — `src/lib/fornecedorScore.ts`
  ```
  if (conformidadeRecente === null || conformidadeAnterior === null) return "sem_dados"; const delta = conformidadeRecente - conformidadeAnterior; if (delta >= 5) return "subindo"; if (delta <= -5) return "descendo"; return "estavel";
  ```
- **gerarCodigoBackup(aleatorio: ()** — `src/lib/mfaCodigosBackup.ts`
  ```
  number = Math.random): string {
  ```
- **gerarHashCodigo(codigo: string)** — `src/lib/mfaCodigosBackup.ts`
  ```
  const normalizado = normalizarCodigoBackup(codigo); const bytes = new TextEncoder().encode(normalizado); const digest = await crypto.subtle.digest("SHA-256", bytes); return Array.from(new Uint8Array(digest)) .map((b) => b.toString(16).padStart(2, "0")) .join("");
  ```
- **gerarCodigosBackup(aleatorio: ()** — `src/lib/mfaCodigosBackup.ts`
  ```
  number = Math.random
  ```
- **generateFileName(originalName: string)** — `src/lib/storage.ts`
  ```
  const ext = originalName.split(".").pop(); const timestamp = Date.now(); const suffix = crypto.randomUUID().slice(0, 8); return `${timestamp}-${suffix}.${ext}`;
  ```
- **generateId()** — `src/lib/web-vitals.ts`
  ```
  return `v${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  ```
- **podeTransicionar(de: string, para: string)** — `src/lib/schemas/pedidoFormSchema.ts`
  ```
  const permitidos = TRANSICOES_PEDIDO[de as PedidoStatus]; return Boolean(permitidos && permitidos.includes(para as PedidoStatus));
  ```
- **cpfValido(valor: string)** — `src/lib/validations/cadastros.ts`
  ```
  const digitos = apenasDigitos(valor); if (digitos.length !== 11 || /^(\d)\1{10}$/.test(digitos)) return false; const primeiro = digitoVerificador(digitos, [10, 9, 8, 7, 6, 5, 4, 3, 2]); if (primeiro !== Number(digitos[9])) return false; const segundo = digitoVerificador(digitos, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]); return segundo === Number(digitos[10]);
  ```
- **cnpjValido(valor: string)** — `src/lib/validations/cadastros.ts`
  ```
  const digitos = apenasDigitos(valor); if (digitos.length !== 14 || /^(\d)\1{13}$/.test(digitos)) return false; const primeiro = digitoVerificador(digitos, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]); if (primeiro !== Number(digitos[12])) return false; const segundo = digitoVerificador(digitos, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]); return segundo === Number(digitos[13]);
  ```
- **documentoValido(valor: string)** — `src/lib/validations/cadastros.ts`
  ```
  const digitos = apenasDigitos(valor); if (digitos.length === 11) return cpfValido(digitos); if (digitos.length === 14) return cnpjValido(digitos); return false;
  ```
- **calcularSugestoes()** — `src/pages/EndereçamentoAutomatico.tsx`
  ```
  if (!selectedProduto) { toast.error("Selecione um produto"); return; } setLoading(true); const produto = produtos.find((p) => p.id === selectedProduto)!; const livres = posicoes.filter((p) => p.status === "livre"); // Buscar posições que já têm este produto const { data: estoqueExistente } = await supabase .from("estoque_posicao") .select("posicao_id") .eq("produto_id", selectedProduto); const posicoesComProduto = new Set((estoqueExistente || []).map((e) => e.posicao_id)); // Buscar posições com …
  ```
- **recalcularScores()** — `src/pages/FornecedoresAvancado.tsx`
  ```
  setRecalculando(true); try { const resultado = await recalcularFornecedorScores(); if (resultado.fornecedores === 0) { toast.warning("Nenhum lote com fornecedor encontrado"); return; } if (resultado.falhas.length > 0) { toast.error( `${resultado.atualizados} de ${resultado.fornecedores} fornecedores atualizados. Falhas: ${resultado.falhas.join(", ")}` ); } else { toast.success(`${resultado.atualizados} fornecedores recalculados`); } queryClient.invalidateQueries({ queryKey: ["fornecedor-scores"] …
  ```
- **corScore(score: number | null)** — `src/pages/FornecedoresAvancado.tsx`
  ```
  
  ```
- **converterEventos(events: CarrierTrackEvent[])** — `src/pages/IntegracaoTransportadoras.tsx`
  ```
  
  ```
- **calcDelta(current: number, previous: number)** — `src/pages/Relatorios.tsx`
  ```
  if (previous === 0) return current > 0 ? 100 : 0; return ((current - previous) / previous) * 100;
  ```
- **statusValido(status: string | null)** — `src/pages/SetorConserto.tsx`
  ```
  return STATUS_CONSERTO.includes(status as StatusConserto) ? (status as StatusConserto) : "em_recuperacao";
  ```
- **aoGerar()** — `src/pages/admin/BackupsPage.tsx`
  ```
  
  ```
- **GerarBackupButton({ gerando, onGerar }: GerarBackupButtonProps)** — `src/pages/admin/backups/GerarBackupButton.tsx`
  ```
  const { t } = useTranslation(); return ( <Button onClick={onGerar} disabled={gerando} className="gap-2"> {gerando ? ( <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> ) : ( <DatabaseBackup className="h-4 w-4" aria-hidden="true" /> )} {gerando ? t("backups.gerando") : t("backups.gerar")} </Button> );
  ```
- **GerarListaSeparacaoDialog({ pedidoId, codigo, itens }: Props)** — `src/pages/orders/components/GerarListaSeparacaoDialog.tsx`
  ```
  const { t } = useTranslation(); const [open, setOpen] = useState(false); const [estrategia, setEstrategia] = useState<EstrategiaSeparacao>("FIFO"); const gerar = useGerarListaSeparacao(pedidoId); const paraSeparar = itensParaSeparar(itens); const unidades = paraSeparar.reduce((soma, item) => soma + item.quantity, 0); const nomes = new Map(itens.map((i) => [i.produto_id ?? "", i.produto?.nome ?? ""])); const nomeProduto = (id: string) => nomes.get(id) || id; const aoMudarAberto = (aberto: boolean …
  ```
- **gerarCodigoBarras(type: "EAN13" | "CODE128", random: ()** — `src/services/barcodeService.ts`
  ```
  number = Math.random
  ```
- **generateBarcode(type: "EAN13" | "CODE128")** — `src/services/barcodeService.ts`
  ```
  for (let tentativa = 0; tentativa < TENTATIVAS_BARCODE; tentativa++) { const candidato = gerarCodigoBarras(type); const { data, error } = await supabase .from("produtos") .select("id") .eq("barcode", candidato) .maybeSingle(); if (error) throw error; if (!data) return candidato; } throw new Error("Nao foi possivel gerar um codigo de barras unico");
  ```
- **totalDosItens(itens: ItemPedido[])** — `src/services/comprasService.ts`
  ```
  const total = itens.reduce((soma, i) => soma + i.quantity * i.unitPrice, 0); return Math.round(total * 100) / 100;
  ```
- **calcularMetricasPorFornecedor()** — `src/services/fornecedorScoreService.ts`
  ```
  const { data: lotes, error: erroLotes } = await supabase .from("lotes") .select( "id, fornecedor, quantidade_inicial, status, created_at, data_recebimento, previsao_chegada" ) .not("fornecedor", "is", null) .limit(2000); if (erroLotes) throw erroLotes; const { data: triagens, error: erroTriagens } = await supabase .from("eventos_triagem") .select("id, resultado, lote_id") .limit(2000); if (erroTriagens) throw erroTriagens; const referencia = (lotes || []).reduce<string | null>((maior, lote) => { …
  ```
- **recalcularFornecedorScores()** — `src/services/fornecedorScoreService.ts`
  ```
  const metricas = await calcularMetricasPorFornecedor(); if (metricas.length === 0) return { fornecedores: 0, atualizados: 0, falhas: [] }; const falhas: string[] = []; let atualizados = 0; for (const metrica of metricas) { const { score, leadTimeMedioDias } = calcularScoreFornecedor({ totalEntregas: metrica.entregasTotais, entregasConformes: metrica.entregasConformes, desviosDias: metrica.desviosDias, }); const { error } = await supabase.from("fornecedor_scores").upsert( { fornecedor: metrica.no …
  ```
- **ipValido(texto: string)** — `src/services/ipWhitelistService.ts`
  ```
  const ip = texto.trim(); if (IPV4.test(ip)) { return ip .split("/")[0] .split(".") .every((n) => Number(n) <= 255); } return ip.includes(":") && IPV6.test(ip);
  ```
- **horasValidas(horas: number)** — `src/services/pedidosParadosService.ts`
  ```
  return Number.isInteger(horas) && horas >= HORAS_MIN && horas <= HORAS_MAX;
  ```
- **gerarLista(orderId: string, items: ItemParaSeparar[], strategy: EstrategiaSeparacao)** — `src/services/pickingPedidoService.ts`
  ```
  const resposta = await invokeFn("generate-pick-list", { orderId, items, strategy }); return RespostaGerarListaSchema.parse(resposta);
  ```
- **generateA11yId(prefix: string = "a11y")** — `src/utils/accessibility.ts`
  ```
  return `${prefix}-${++idCounter}`;
  ```
- **formatMoney(val: number | Decimal)** — `src/utils/money.ts`
  ```
  const num = Decimal.isDecimal(val) ? val.toNumber() : val; return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", }).format(num);
  ```
- **formatCurrency(value: number)** — `src/utils/number.ts`
  ```
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", }).format(value);
  ```
- **roundTo(value: number, decimals: number)** — `src/utils/number.ts`
  ```
  const factor = Math.pow(10, decimals); return Math.round(value * factor) / factor;
  ```
- **validateNFeXML(xmlString: string)** — `src/utils/parseNFXML.ts`
  ```
  valid: boolean; error?: string
  ```
- **papeisDoUsuario(userId: string, tenantId: string)** — `supabase/functions/_shared/auth.ts`
  ```
  const admin = createClient( Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")! ); const { data, error } = await admin .from("user_roles") .select("role") .eq("user_id", userId) .eq("tenant_id", tenantId); if (error) throw error; return ((data ?? []) as { role: Papel }[]).map((linha) => linha.role);
  ```
- **responsaveisDasTarefas(supabase: Cliente, tenantId: string, warehouseId?: string | null,)** — `supabase/functions/_shared/distribuicaoTarefas.ts`
  ```
  let consulta = supabase .from("tarefas") .select("operador_id") .eq("tenant_id", tenantId) .not("operador_id", "is", null); if (warehouseId) consulta = consulta.eq("warehouse_id", warehouseId); const { data, error } = await consulta; if (error) throw error; const ids = [...new Set(((data ?? []) as { operador_id: string }[]).map((l) => l.operador_id))]; const mapa: Record<string, string | null> = {}; for (const id of ids) mapa[id] = null; if (!ids.length) return mapa; const { data: perfis, error: …
  ```
- **semValidacao(req: Request, details: ValidationDetails | Record<string, unknown>, mensagem = "Dados inválidos",)** — `supabase/functions/_shared/envelope.ts`
  ```
  return erro(req, 422, CODIGOS.VALIDATION_ERROR, mensagem, details);
  ```
- **podePersistir(resultado: ResultadoRastreio)** — `supabase/functions/_shared/rastreio.ts`
  ```
  return resultado.modo === "real" && resultado.eventos.length > 0 && resultado.statusAtual !== null;
  ```
- **expectValidationError(res: Response, campos: string[] = [],)** — `supabase/functions/_shared/testing/contract.ts`
  ```
  const json = await corpo(res); assertEquals(res.status, 422, `esperava 422, veio ${res.status}: ${JSON.stringify(json)}`); assertEquals(json.success, false); assertEquals(json.code, "VALIDATION_ERROR"); const details = (json.details ?? {}) as Record<string, unknown>; for (const c of campos) { assertExists(details[c], `campo "${c}" ausente em details: ${JSON.stringify(details)}`); } return json;
  ```
- **validar(raw: unknown)** — `supabase/functions/_shared/testing/error_contract_test.ts`
  ```
  const v = validateInput(CarrierTrackSchema, raw); if (!v.success) return semValidacao(REQ, v.details ?? {}, "Dados invalidos"); return new Response(JSON.stringify({ ok: true }));
  ```
- **saldoDoSistema(supabase: Cliente, produtoId: string, posicaoId: string, loteId: string | null,)** — `supabase/functions/adjust-inventory/index.ts`
  ```
  if (loteId) { const { data, error } = await supabase .from("lotes") .select("quantidade_atual") .eq("id", loteId) .maybeSingle(); if (error) throw error; return (data?.quantidade_atual as number | null) ?? 0; } const { data, error } = await supabase .from("estoque_posicao") .select("quantidade") .eq("produto_id", produtoId) .eq("posicao_id", posicaoId) .maybeSingle(); if (error) throw error; return (data?.quantidade as number | null) ?? 0;
  ```
- **gerarSenha()** — `supabase/functions/admin-convidar-usuario/index.ts`
  ```
  const bytes = new Uint8Array(24); crypto.getRandomValues(bytes); return Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("") + "Aa1!";
  ```
- **validateTelemetryPayload(payload: unknown)** — `supabase/functions/external-db-bridge/index.ts`
  ```
  valid: boolean; error?: string; data?: TelemetryPayload;
  ```
- **generatePixPayload(pixKey: string, amount: number, merchantName: string, description: string, txId: string,)** — `supabase/functions/pix-generate/index.ts`
  ```
  const formatField = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`; let payload = ""; payload += formatField("00", "01"); // Payload Format Indicator payload += formatField("26", formatField("00", "br.gov.bcb.pix") + formatField("01", pixKey)); payload += formatField("52", "0000"); // Merchant Category Code payload += formatField("53", "986"); // Transaction Currency (BRL) payload += formatField("54", amount.toFixed(2)); // Transaction Amount payload += fo …
  ```
- **arredondar(valor: number, casas: number)** — `supabase/functions/produtos-sync/index.ts`
  ```
  const fator = 10 ** casas; return Math.round(valor * fator) / fator;
  ```
- **calcularVolume(fisico: Fisico | null)** — `supabase/functions/produtos-sync/index.ts`
  ```
  if (!fisico) return null; const { length_cm, width_cm, height_cm, box_volume_cm3 } = fisico; if (length_cm && width_cm && height_cm) { return arredondar((length_cm * width_cm * height_cm) / 1_000_000, 6); } if (box_volume_cm3) return arredondar(box_volume_cm3 / 1_000_000, 6); return null;
  ```
- **precosPorProduto(supabase: Cliente)** — `supabase/functions/reports/index.ts`
  ```
  const { data } = await supabase .from("lotes") .select("produto_id, quantidade_inicial, valor_unitario") .order("data_recebimento", { ascending: false }) .limit(20000); const mapa = new Map<string, number>(); for (const item of (data ?? []) as { produto_id: string | null; valor_unitario?: number }[]) { if (!item.produto_id || mapa.has(item.produto_id)) continue; const valor = Number(item.valor_unitario ?? 0); if (valor > 0) mapa.set(item.produto_id, valor); } return mapa;
  ```
- **shippingPerformance(supabase: Cliente, params: Parametros)** — `supabase/functions/reports/index.ts`
  ```
  let query = supabase .from("shipments") .select("id, current_status, carrier, created_at, last_tracking_update") .order("created_at", { ascending: false }) .limit(5000); if (params.start_date) query = query.gte("created_at", params.start_date); if (params.end_date) query = query.lte("created_at", params.end_date); const { data, error } = await query; if (error) { throw new ErroPublico("Falha ao ler expedições: " + error.message, 502, "DEPENDENCY_ERROR"); } const envios = (data ?? []) as { curren …
  ```
- **corpoValido(corpo: unknown)** — `supabase/functions/stock-movement/index.ts`
  ```
  ok: true; action: string; data: Record<string, unknown>
  ```
- **saldoDoProduto(supabase: Cliente, produtoId: string)** — `supabase/functions/stock-movement/index.ts`
  ```
  const { data, error } = await supabase .from("estoque_posicao") .select("quantidade") .eq("produto_id", produtoId); if (error) throw error; return ((data ?? []) as { quantidade: number | null }[]).reduce( (soma, linha) => soma + (linha.quantidade ?? 0), 0, );
  ```
- **aplicarDelta(supabase: Cliente, produtoId: string, posicaoId: string, loteId: string | null, delta: number, operadorId: string | null)** — `supabase/functions/stock-movement/index.ts`
  ```
  if (loteId) { const { error } = await supabase.rpc("move_stock", { p_lote_id: loteId, p_from_posicao_id: delta < 0 ? posicaoId : null, p_to_posicao_id: delta > 0 ? posicaoId : null, p_quantidade: Math.abs(delta), // Etapa 174: sob service_role auth.uid() e nulo; move_stock exige o operador da sessao // validada por `usuarioDaSessao` — antes ia `null` e o RPC recusava toda movimentacao. p_operador_id: operadorId, // Etapa 198: "entrada"/"saida" nao existem no enum tipo_evento_rastreamento. // mov …
  ```

### G.4 Percentuais e multiplicadores no código

| Trecho | Arquivo |
|---|---|
| `r = size * 0.4;` | `src/components/charts/Radar.tsx` |
| `/** Tempo entre chegar a 100% e sair de cena. */` | `src/components/common/GlobalLoadingBar.tsx` |
| `// U-061: só completa para 100% quando os contadores zeram; antes disso para em 90%.` | `src/components/common/GlobalLoadingBar.tsx` |
| `transition={{ delay: index * 0.1 }}` | `src/components/dashboard/DashboardActivityFeed.tsx` |
| `transition={{ delay: index * 0.05 }}` | `src/components/gamificacao/GamificacaoLoja.tsx` |
| `transition={{ delay: i * 0.02 }}` | `src/components/gamificacao/StreakSystem.tsx` |
| `transition={{ delay: entry.posicao * 0.05 }}` | `src/components/gamificacao/placar/RankingItem.tsx` |
| `<br />• ⚠️ Atenção: 10-20% fora da meta` | `src/components/kpis/AlertIndicator.tsx` |
| `<br />• 🚨 Crítico: mais de 20% fora da meta` | `src/components/kpis/AlertIndicator.tsx` |
| `transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}` | `src/components/layout/AuthLoading.tsx` |
| `transition={{ delay: i * 0.05 }}` | `src/components/layout/MobileNavigation.tsx` |
| `newOffset = -ACTION_WIDTH + (newOffset + ACTION_WIDTH) * 0.3;` | `src/components/mobile/SwipeableListItem.tsx` |
| `newOffset = ACTION_WIDTH + (newOffset - ACTION_WIDTH) * 0.3;` | `src/components/mobile/SwipeableListItem.tsx` |
| `transition={{ delay: i * 0.05 }}` | `src/components/organisms/layout/MobileNavigation.tsx` |
| `* cada produto sobre o movimento total e corta em 80% (A) e 95% (B); o resto e C.` | `src/features/analytics/hooks/useCurvaABC.ts` |
| `if (last < first * 0.9) return "decreasing";` | `src/features/analytics/hooks/useDemandForecast.ts` |
| `// Critical: more than 20% off target` | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `// Warning: more than 10% off target` | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `const startTime = audioContext.currentTime + i * 0.3;` | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `const threshold = meta.valor_meta * 0.9;` | `src/features/analytics/hooks/useKPIsOperacionais/index.ts` |
| `15%, C = 5%. Atualizar grava o resultado em produtos.curva_abc` | `src/features/analytics/pages/ABCAnalysisPage.tsx` |
| `Classificação por movimento acumulado dos últimos 30 dias: A = 80% das saídas, B =` | `src/features/analytics/pages/ABCAnalysisPage.tsx` |
| `: consumo.ultimos30d < consumo.anteriores30d * 0.9` | `src/features/analytics/pages/DemandForecastPage.tsx` |
| `transition={{ delay: i * 0.03 }}` | `src/features/analytics/pages/RealtimeDashboardPage.tsx` |
| `transition={{ delay: i * 0.05 }}` | `src/features/analytics/pages/RealtimeDashboardPage.tsx` |
| `transition={{ duration: 0.3, delay: index * 0.08 }}` | `src/features/dashboard/components/IndexKPIs.tsx` |
| `// Antes era o literal 98.4% com tooltip dizendo que vinha do tempo de triagem.` | `src/features/dashboard/components/IndexQuickStats.tsx` |
| `transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}` | `src/features/dashboard/components/IndexQuickStats.tsx` |
| `transition={{ delay: idx * 0.05 }}` | `src/features/inventory/components/inventory-page/InventorySessionList.tsx` |
| `Meta 99%` | `src/features/inventory/components/inventory-page/InventoryStats.tsx` |
| `// Ocupacao real por tipo de posicao (E-153): o painel inferia "boxes" como 82% da taxa global` | `src/features/inventory/hooks/useEstoque.ts` |
| `// Fast-Track Platinum: 100% clean history for 30 days (>= 10 triagens sem falhas)` | `src/features/quality/components/AmostragemAutomatica.tsx` |
| `// Se tem defeito recorrente (algum com > 50% de ocorrência), sugere Rigoroso` | `src/features/quality/components/AmostragemAutomatica.tsx` |
| `<strong>AQL:</strong> 2.5% (Padrão ISO 2859-1)` | `src/features/quality/components/AmostragemSelecao.tsx` |
| `// Nível de inspeção II, AQL 2.5%` | `src/features/quality/components/amostragemUtils.ts` |
| `const maximo = Math.ceil(tamanhoLote * 0.1);` | `src/features/quality/components/amostragemUtils.ts` |
| `transition={{ duration: 0.3, delay: Math.min(idx, 10) * 0.03 }}` | `src/features/quality/components/triagem-page/TriagemListItem.tsx` |
| `// Aprovado parcial segue liberado: e o caso de lote reprovado na amostra e triado a 100%.` | `src/features/quality/pages/FormularioTriagem.tsx` |
| `// Precisao real do HUD: fracao de volumes ja conferidos (100% quando nao ha volumes).` | `src/features/quality/pages/FormularioTriagem.tsx` |
| `transition={{ delay: 0.1 + Math.min(index, 10) * 0.05 }}` | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `transition={{ delay: index * 0.1 }}` | `src/features/shipping/components/ExpedicaoTimeline.tsx` |
| `const criticos = getTopFornecedoresCriticos(5).filter((f) => f.taxa_divergencia > 10); // Apenas com taxa > 10%` | `src/hooks/useDivergencias.ts` |
| `setPullDistance(Math.min(distance * 0.5, PULL_THRESHOLD * 1.5));` | `src/hooks/useTouchGestures.ts` |
| `* Linha 100% vazia e descartada (Excel costuma terminar com varias). Cabecalho duplicado ou` | `src/lib/csv.ts` |
| `transition={{ delay: i * 0.05 }}` | `src/pages/AprovacaoMovimentacoes.tsx` |
| `transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}` | `src/pages/AssistenteIA.tsx` |
| `transition={{ delay: index * 0.1 }}` | `src/pages/Automacoes.tsx` |
| `transition={{ delay: i * 0.05 }}` | `src/pages/EndereçamentoAutomatico.tsx` |
| `transition={{ delay: i * 0.05 }}` | `src/pages/FornecedoresAvancado.tsx` |
| `transition={{ delay: i * 0.05 }}` | `src/pages/IntegracaoTransportadoras.tsx` |
| `transition={{ delay: index * 0.03 }}` | `src/pages/Lotes.tsx` |
| `transition={{ delay: 0.1 + i * 0.05 }}` | `src/pages/ModoOffline.tsx` |
| `transition={{ delay: i * 0.05 }}` | `src/pages/ModoOffline.tsx` |
| `transition={{ delay: index * 0.03 }}` | `src/pages/Ondas.tsx` |
| `transition={{ delay: index * 0.02 }}` | `src/pages/Posicoes.tsx` |
| `transition={{ delay: i * 0.05 }}` | `src/pages/RelatoriosAgendados.tsx` |
| `transition={{ delay: idx * 0.05 }}` | `src/pages/Romaneios.tsx` |
| `p95Ms: Math.round(ds[Math.floor(ds.length * 0.95)] ?? 0),` | `src/pages/admin/SimulationPage.tsx` |
| `transition={{ duration: 0.3, delay: idx * 0.03 }}` | `src/pages/inventory/StockMovementsPage.tsx` |
| `const trend = 10 + t * 0.3;` | `supabase/functions/_shared/forecast_test.ts` |
| `s.push(Math.max(0, trend + seasonal + noise * 0.5));` | `supabase/functions/_shared/forecast_test.ts` |
| `* antiga exigia exatamente `correios`, entao a consulta real NUNCA era tentada e 100% das chamadas` | `supabase/functions/_shared/rastreio.ts` |
| `/** Cortes da curva: A ate 80% do valor acumulado, B ate 95%, C o resto. */` | `supabase/functions/abc-analysis/index.ts` |
| `negativeScore = temp * 0.5;` | `supabase/functions/ai-sentiment/index.ts` |
| `positiveScore = negativeScore * 0.5;` | `supabase/functions/ai-sentiment/index.ts` |
| `const THRESHOLD_TAXA_DIVERGENCIA = 0.15; // 15% de divergência` | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `const basePrice = weight * 0.8 +` | `supabase/functions/carrier-quote/index.ts` |
| `const adValorem = (value \|\| 0) * 0.003;` | `supabase/functions/carrier-quote-jadlog/index.ts` |
| `const basePrice = peso * 0.5 + (comprimento * altura * largura) / 6000;` | `supabase/functions/integration-correios/index.ts` |
| `const tax = subtotal * 0.05; // 5% tax example` | `supabase/functions/invoice-generate/index.ts` |
| `totalCofins += valor * 0.076;` | `supabase/functions/nfe-process/index.ts` |
| `totalPis += valor * 0.0165;` | `supabase/functions/nfe-process/index.ts` |
| `: base < giroReferencia * 0.8` | `supabase/functions/previsao-demanda/index.ts` |
| `const p50 = durations[Math.floor(durations.length * 0.5)] ?? 0;` | `supabase/functions/simulation-test/index.ts` |
| `const p95 = durations[Math.floor(durations.length * 0.95)] ?? 0;` | `supabase/functions/simulation-test/index.ts` |
| `const p99 = durations[Math.floor(durations.length * 0.99)] ?? 0;` | `supabase/functions/simulation-test/index.ts` |
| `p95Ms: Math.round(ds[Math.floor(ds.length * 0.95)] ?? 0),` | `supabase/functions/simulation-test/index.ts` |
| `* em 401 — com `STRIPE_WEBHOOK_SECRET` configurado, a função rejeita **100% dos eventos reais**.` | `supabase/functions/stripe-webhook/verificar-assinatura.ts` |
| `// 100% das chamadas reais da Stripe caiam em 401 mesmo com o segredo certo configurado.` | `supabase/functions/stripe-webhook/verificar-assinatura_test.ts` |

## H. Parâmetros de negócio (constantes, prazos, limites)

### H.1 Constantes

| Constante | Valor | Arquivo |
|---|---|---|
| `TAMANHO_PAGINA_EXPORT` | `500` | `src/components/ImportExport/ExportSection.tsx` |
| `LIMITE_MAXIMO_EXPORT` | `20000` | `src/components/ImportExport/ExportSection.tsx` |
| `DURACAO_NAVEGACAO_MS` | `800` | `src/components/common/GlobalLoadingBar.tsx` |
| `DURACAO_FECHAMENTO_MS` | `220` | `src/components/common/GlobalLoadingBar.tsx` |
| `FOCAVEIS` | `"input, select, textarea, button, [tabindex]:not([tabindex='` | `src/components/common/PendenciasEtapa.tsx` |
| `LIMITE` | `50` | `src/components/common/ProdutoSearchSelect.tsx` |
| `MINIMO` | `5` | `src/components/inventario/AceitarContagemDialog.tsx` |
| `CHAVE_GRUPOS` | `"sidebar_groups_open"` | `src/components/layout/sidebar/SidebarAccordionGroup.tsx` |
| `ACTION_WIDTH` | `80` | `src/components/mobile/SwipeableListItem.tsx` |
| `THRESHOLD` | `40` | `src/components/mobile/SwipeableListItem.tsx` |
| `MOBILE_NAV_ROTULO` | `"line-clamp-2 text-center text-[11px] leading-tight uppercase"` | `src/components/organisms/layout/MobileNavItem.tsx` |
| `ROTULO_ERRO` | `"Codigo invalido ou ja utilizado. Tente outro."` | `src/components/security/CodigosDeRecuperacao.tsx` |
| `SIDEBAR_COOKIE_MAX_AGE` | `60` | `src/components/ui/sidebar.tsx` |
| `SIDEBAR_WIDTH` | `"16rem"` | `src/components/ui/sidebar.tsx` |
| `SIDEBAR_WIDTH_MOBILE` | `"18rem"` | `src/components/ui/sidebar.tsx` |
| `CHAVE_TENANT` | `"estoki.tenant-atual"` | `src/contexts/TenantContext.tsx` |
| `CHAVE_FILIAL` | `"estoki.filial-atual"` | `src/contexts/TenantContext.tsx` |
| `GIRO_PADRAO_MENSAL` | `30` | `src/features/analytics/pages/DemandForecastPage.tsx` |
| `HISTORICO_MINIMO_DIAS` | `14` | `src/features/analytics/services/backtestDemanda.ts` |
| `POR_PAGINA` | `20` | `src/features/inventory/components/seguranca/TabelaSeguranca.tsx` |
| `MOTIVO_MINIMO` | `3` | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| `SEM_FOTO` | `"__sem_foto__"` | `src/features/quality/components/formulario/GruposReprovacaoCard.tsx` |
| `TOTAL_ETAPAS` | `5` | `src/features/quality/pages/FormularioTriagem.tsx` |
| `ITEMS_PER_PAGE` | `10` | `src/features/quality/pages/TriagemPage.tsx` |
| `MAX_GRUPOS_REPROVACAO` | `4` | `src/features/quality/services/triagemConclusao.ts` |
| `MAX_REPESCAGENS` | `4` | `src/features/quality/services/triagemConclusao.ts` |
| `CHAVE_ULTIMO_ABERTO` | `"estoki:recebimento:ultimoAberto"` | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `JANELA_LEITOR_MS` | `50` | `src/hooks/useBarcodeScanner.ts` |
| `CINCO_MIN` | `1000` | `src/hooks/useCompras.ts` |
| `DEBOUNCE_PADRAO` | `800` | `src/hooks/useDraft.ts` |
| `CHAVE_BANCO` | `"operador"` | `src/hooks/useNotificacaoPushAtiva.ts` |
| `CHAVE` | `"rotas_recentes"` | `src/hooks/useRecentRoutes.ts` |
| `MAXIMO` | `6` | `src/hooks/useRecentRoutes.ts` |
| `MAX_FAVORITES` | `6` | `src/hooks/useSidebarFavorites.ts` |
| `PULL_THRESHOLD` | `80` | `src/hooks/useTouchGestures.ts` |
| `TICK_MS` | `1000` | `src/hooks/useTriagemTimer.ts` |
| `PAGE_SIZE` | `50` | `src/hooks/useWebhookEvents.ts` |
| `CHAVE_LOCAL` | `"app-configuracoes"` | `src/lib/configuracoesOperador.ts` |
| `LARGURA_MM` | `100` | `src/lib/etiquetasPosicao.ts` |
| `ALTURA_MM` | `50` | `src/lib/etiquetasPosicao.ts` |
| `BOM` | `"\ufeff"` | `src/lib/export.ts` |
| `BANCO_FILA_OFFLINE` | `"estoki-offline"` | `src/lib/filaOfflineIdb.ts` |
| `STORE_FILA_OFFLINE` | `"fila"` | `src/lib/filaOfflineIdb.ts` |
| `CHAVE_SNAPSHOT_FILA` | `"snapshot"` | `src/lib/filaOfflineIdb.ts` |
| `CHAVE_AMOSTRAS` | `"estoki:fluxo:amostras"` | `src/lib/flowTelemetry.ts` |
| `CHAVE_INICIOS` | `"estoki:fluxo:inicios"` | `src/lib/flowTelemetry.ts` |
| `MAX_AMOSTRAS` | `50` | `src/lib/flowTelemetry.ts` |
| `ESCALA_FONTE_PADRAO` | `"md"` | `src/lib/fontScale.ts` |
| `RESULTADO_APROVADO` | `"aprovado"` | `src/lib/fornecedorScore.ts` |
| `ALFABETO` | `"ABCDEFGHJKMNPQRSTUVWXYZ23456789"` | `src/lib/mfaCodigosBackup.ts` |
| `TAMANHO` | `10` | `src/lib/mfaCodigosBackup.ts` |
| `TOTAL_CODIGOS_BACKUP` | `10` | `src/lib/mfaCodigosBackup.ts` |
| `MAX_ERROS_DISTINTOS` | `20` | `src/lib/monitoring.ts` |
| `PENDING_OPS_EVENT` | `"wms-pending-ops-changed"` | `src/lib/offlineQueue.ts` |
| `SLA_DIAS_RESOLUCAO` | `5` | `src/lib/slaTrocas.ts` |
| `MILISSEGUNDOS_POR_DIA` | `1000` | `src/lib/sugestaoLote.ts` |
| `PAGINA_SUPABASE` | `500` | `src/lib/supabasePaginacao.ts` |
| `MAX_PAGINAS_SUPABASE` | `40` | `src/lib/supabasePaginacao.ts` |
| `CHAVE_CONFIG` | `"app-configuracoes"` | `src/lib/navigation/navPrefs.ts` |
| `ROTA_PAI_PADRAO` | `"/dashboard"` | `src/lib/navigation/parents.ts` |
| `CHAVE_BANCO` | `"operador"` | `src/pages/Configuracoes.tsx` |
| `PAGE_SIZE` | `50` | `src/pages/Movimentacao.tsx` |
| `PAGE_SIZE` | `50` | `src/pages/Produtos.tsx` |
| `MAX_EVENTOS` | `200` | `src/pages/admin/SimulationPage.tsx` |
| `CONCURRENCY` | `20` | `src/pages/admin/SimulationPage.tsx` |
| `TODOS` | `"todos"` | `src/pages/admin/cobrancas/CobrancasFiltros.tsx` |
| `CAMPOS_PEDIDO` | `"id, codigo, status, data_prometida, created_at"` | `src/pages/customers/CustomerDetailPage.tsx` |
| `PAGE_SIZE` | `24` | `src/pages/customers/CustomersPage.tsx` |
| `EMAIL_SUPORTE` | `"suporte@promobrindes.com.br"` | `src/pages/help/HelpPage.tsx` |
| `MOTIVO_SEM_PAPEL` | `"Reconhecer alerta é ação de supervisor"` | `src/pages/notifications/NotificationsPage.tsx` |
| `LIMITE_PEDIDOS` | `500` | `src/pages/orders/OrdersPage.tsx` |
| `HOST_VERSION` | `"1.0.0"` | `src/plugins/sdk.ts` |
| `ROLE_TENTATIVAS` | `3` | `src/services/authService.ts` |
| `ROLE_RETRY_MS` | `200` | `src/services/authService.ts` |
| `TENTATIVAS_BARCODE` | `5` | `src/services/barcodeService.ts` |
| `TENTATIVAS_CONFLITO` | `3` | `src/services/batchService.ts` |
| `LIMITE_MIN` | `1` | `src/services/distribuicaoTarefasService.ts` |
| `LIMITE_MAX` | `50` | `src/services/distribuicaoTarefasService.ts` |
| `JANELA_DIAS` | `30` | `src/services/fornecedorScoreService.ts` |
| `MS_POR_DIA` | `86` | `src/services/fornecedorScoreService.ts` |
| `LIMITE_IPS` | `500` | `src/services/ipWhitelistService.ts` |
| `LIMITE_PAGAMENTOS` | `500` | `src/services/pagamentosService.ts` |
| `FONTE_PEDIDO_PARADO` | `"alert-pending-orders"` | `src/services/pedidosParadosService.ts` |
| `HORAS_MIN` | `1` | `src/services/pedidosParadosService.ts` |
| `HORAS_MAX` | `720` | `src/services/pedidosParadosService.ts` |
| `HORAS_PADRAO` | `24` | `src/services/pedidosParadosService.ts` |
| `BREAKER_THRESHOLD` | `5` | `supabase/functions/_shared/erp.ts` |
| `BREAKER_COOLDOWN_MS` | `30` | `supabase/functions/_shared/erp.ts` |
| `TIMEOUT_PADRAO_MS` | `10` | `supabase/functions/_shared/fetch-resiliente.ts` |
| `TRECHO_CORPO` | `500` | `supabase/functions/_shared/fetch-resiliente.ts` |
| `TAMANHO_MAXIMO_UPLOAD` | `10` | `supabase/functions/_shared/http.ts` |
| `CABECALHO_IDEMPOTENCIA` | `"idempotency-key"` | `supabase/functions/_shared/idempotencia.ts` |
| `TAMANHO_MAXIMO_CHAVE` | `128` | `supabase/functions/_shared/idempotencia.ts` |
| `MAX_IDS` | `20` | `supabase/functions/_shared/integration-log.ts` |
| `ENDERECO_AUSENTE` | `"SEM POSICAO"` | `supabase/functions/_shared/ondaRota.ts` |
| `MAX_ENDERECOS_NO_RESUMO` | `8` | `supabase/functions/_shared/ondaRota.ts` |
| `FONTE_PEDIDO_PARADO` | `"alert-pending-orders"` | `supabase/functions/_shared/pedidosParados.ts` |
| `HORAS_CRITICO` | `48` | `supabase/functions/_shared/pedidosParados.ts` |
| `POSICAO_INDISPONIVEL` | `"bloqueado"` | `supabase/functions/_shared/pick-list.ts` |
| `LOTE_INDISPONIVEL` | `"quarentena"` | `supabase/functions/_shared/pick-list.ts` |
| `PROM_CONTENT_TYPE` | `"text/plain; version=0.0.4; charset=utf-8"` | `supabase/functions/_shared/prometheus.ts` |
| `DIA` | `86` | `supabase/functions/_shared/relatorios.ts` |
| `CORPO_MAX` | `500` | `supabase/functions/_shared/upstream.ts` |
| `MSG` | `"base_url nao permitida"` | `supabase/functions/_shared/url-guard.ts` |
| `ORIGIN` | `"https://estoki.test"` | `supabase/functions/_shared/webauthn_test.ts` |
| `HEADER_ASSINATURA` | `"x-webhook-signature"` | `supabase/functions/_shared/webhooks.ts` |
| `HEADER_TIMESTAMP` | `"x-webhook-timestamp"` | `supabase/functions/_shared/webhooks.ts` |
| `TOLERANCIA_SEGUNDOS` | `300` | `supabase/functions/_shared/webhooks.ts` |
| `SEGREDO` | `"segredo-de-teste-nao-usado-em-producao"` | `supabase/functions/_shared/webhooks_test.ts` |
| `AGORA` | `1` | `supabase/functions/_shared/webhooks_test.ts` |
| `HEADER_VERSAO_CONTRATO` | `"X-Estoki-Contract-Version"` | `supabase/functions/_shared/contracts/registry.ts` |
| `CODIGO_VERSAO_NAO_SUPORTADA` | `"UNSUPPORTED_VERSION"` | `supabase/functions/_shared/contracts/registry.ts` |
| `MARCA_CONTRATO` | `"estoki.contrato.v1"` | `supabase/functions/_shared/contracts/registry.ts` |
| `DIA` | `24` | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| `DIA` | `24` | `supabase/functions/_shared/contracts/registry_test.ts` |
| `ORIGEM_STRIPE` | `"stripe"` | `supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts` |
| `MENSAGEM_CORTE` | `"O corte B precisa ser maior que o corte A"` | `supabase/functions/abc-analysis/index.ts` |
| `LIMITE_HORAS` | `26` | `supabase/functions/alert-monitor/index.ts` |
| `LIMITE_PEDIDOS` | `500` | `supabase/functions/alert-pending-orders/index.ts` |
| `TAMANHO_LOTE` | `500` | `supabase/functions/alert-stock-low/index.ts` |
| `THRESHOLD_TAXA_DIVERGENCIA` | `0.15` | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `MIN_LOTES_PARA_ALERTA` | `3` | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `BUCKET` | `"backups"` | `supabase/functions/backup-database/index.ts` |
| `VALIDADE_LINK_SEGUNDOS` | `60` | `supabase/functions/backup-database/index.ts` |
| `LIMITE_LISTA` | `500` | `supabase/functions/backup-database/index.ts` |
| `TAMANHO_LOTE` | `200` | `supabase/functions/cycle-count/index.ts` |
| `AMAZON_SP_API_BASE` | `"https://sellingpartnerapi-na.amazon.com"` | `supabase/functions/integration-amazon/index.ts` |
| `IFOOD_API_BASE` | `"https://merchant-api.ifood.com.br"` | `supabase/functions/integration-ifood/index.ts` |
| `ML_API_BASE` | `"https://api.mercadolibre.com"` | `supabase/functions/integration-mercado-livre/index.ts` |
| `RAPPI_API_BASE` | `"https://services.rappi.com.br"` | `supabase/functions/integration-rappi/index.ts` |
| `PAGINA_ORIGEM` | `500` | `supabase/functions/mestres-sync/index.ts` |
| `LOTE_DESTINO` | `200` | `supabase/functions/mestres-sync/index.ts` |
| `LIMITE_PADRAO` | `5000` | `supabase/functions/mestres-sync/index.ts` |
| `LIMITE_MAXIMO` | `20000` | `supabase/functions/mestres-sync/index.ts` |
| `FALTA` | `"integrar web-push (chaves VAPID)"` | `supabase/functions/notification-push/index.ts` |
| `FALTA` | `"integrar provedor de SMS (ex.: Twilio/Zenvia)"` | `supabase/functions/notification-sms/index.ts` |
| `FALTA` | `"integrar API do WhatsApp (Meta Cloud API/Evolution)"` | `supabase/functions/notification-whatsapp/index.ts` |
| `GIRO_PADRAO_MENSAL` | `30` | `supabase/functions/previsao-demanda/index.ts` |
| `PAGINA_ORIGEM` | `500` | `supabase/functions/produtos-sync/index.ts` |
| `LOTE_DESTINO` | `200` | `supabase/functions/produtos-sync/index.ts` |
| `LIMITE_PADRAO` | `5000` | `supabase/functions/produtos-sync/index.ts` |
| `LIMITE_MAXIMO` | `20000` | `supabase/functions/produtos-sync/index.ts` |
| `NOME_MAXIMO` | `300` | `supabase/functions/produtos-sync/index.ts` |
| `SELECAO` | `"sku,updated_at,color_name,size_code,last_sync_supplier_id,"` | `supabase/functions/produtos-sync/index.ts` |
| `LEAD_TIME_PADRAO` | `15` | `supabase/functions/reorder-check/index.ts` |
| `FATOR_SEGURANCA` | `1.5` | `supabase/functions/reorder-check/index.ts` |
| `DIA_MS` | `86` | `supabase/functions/report-daily/index.ts` |
| `DIA_MS` | `86` | `supabase/functions/report-inventory/index.ts` |
| `DIA_MS` | `86` | `supabase/functions/report-monthly/index.ts` |
| `DIA_MS` | `86` | `supabase/functions/report-weekly/index.ts` |
| `LIMITE_BYTES` | `8` | `supabase/functions/scanner-ocr/index.ts` |
| `TAMANHO_BLOCO` | `3` | `supabase/functions/scanner-ocr/index.ts` |
| `HEADER_ASSINATURA_STRIPE` | `"Stripe-Signature"` | `supabase/functions/stripe-webhook/verificar-assinatura.ts` |
| `TOLERANCIA_SEGUNDOS` | `300` | `supabase/functions/stripe-webhook/verificar-assinatura.ts` |
| `SEGREDO` | `"whsec_teste_nao_e_segredo_real_0123456789"` | `supabase/functions/stripe-webhook/verificar-assinatura_test.ts` |
| `SEGREDO_NOVO` | `"whsec_novo_0000000000000000000000000"` | `supabase/functions/stripe-webhook/verificar-assinatura_test.ts` |
| `BUCKET_PADRAO` | `"triagem-fotos"` | `supabase/functions/upload-file/index.ts` |
| `MAX_BYTES` | `10` | `supabase/functions/upload-image/index.ts` |

### H.2 Prazos, expirações e janelas de tempo

| Trecho | Arquivo |
|---|---|
| `timeout: 120 * 1000,` | `playwright.config.ts` |
| `timeout: 180 * 1000,` | `playwright.config.ts` |
| `setTimeout(() => setCopied(false), 2000);` | `src/components/MFAEnroll.tsx` |
| `return 30 * 60 * 1000; // 30 min` | `src/components/admin/telemetry/TelemetryCharts.tsx` |
| `return 5 * 60 * 1000; // 5 min` | `src/components/admin/telemetry/TelemetryCharts.tsx` |
| `return 6 * 60 * 60 * 1000; // 6 hours` | `src/components/admin/telemetry/TelemetryCharts.tsx` |
| `return 60 * 60 * 1000;` | `src/components/admin/telemetry/TelemetryCharts.tsx` |
| `return 60 * 60 * 1000; // 1 hour` | `src/components/admin/telemetry/TelemetryCharts.tsx` |
| `gcTime: 10 * 60 * 1000,` | `src/components/common/AppProviders.tsx` |
| `staleTime: 5 * 60 * 1000,` | `src/components/common/AppProviders.tsx` |
| `setTimeout(() => this.setState({ copied: false }), 2000);` | `src/components/common/ErrorBoundary.tsx` |
| `setTimeout(() => { setIsSyncing(false); setLastSync(new Date()); }, 1500);` | `src/components/common/WMSStatusBadge.tsx` |
| `Semana {getWeek(w)}: {format(w, "dd/MM")} - {format(addWeeks(w, 1), "dd/MM")}` | `src/components/forms/WeekPicker.tsx` |
| `const timer = setTimeout(onClose, 5000);` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `setTimeout(() => notification.close(), 5000);` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `setTimeout(() => setShowCelebration(false), 3000);` | `src/components/gamificacao/StreakSystem.tsx` |
| `timeout: 500,` | `src/components/mobile/SwipeableListItem.tsx` |
| `const timer = setTimeout(() => { if (!hasSeenTour) { setIsActive(true); } }, 2000);` | `src/components/onboarding/OnboardingTour.tsx` |
| `setTimeout(() => setCopied(false), 2000);` | `src/components/scanner/ScannerOCR.tsx` |
| `days: Math.floor(diff / (1000 * 60 * 60 * 24)),` | `src/components/ui/countdown.tsx` |
| `hours: Math.floor((diff / (1000 * 60 * 60)) % 24),` | `src/components/ui/countdown.tsx` |
| `const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));` | `src/components/wms/ExpirationWarning.tsx` |
| `expirationDate && new Date(expirationDate).getTime() - Date.now() < 30 * 24 * 60 * 60 * 1000;` | `src/components/wms/ProductCard.tsx` |
| `flushTimeout = setTimeout(() => { flushTimeout = null; flushEvents(); }, 5000); // Flush a cada 5 segundos` | `src/config/analytics.ts` |
| `baseConfig.limits.cacheExpiry = 15 * 60 * 1000; // 15 minutos em produção` | `src/config/environment.ts` |
| `cacheExpiry: 5 * 60 * 1000, // 5 minutos` | `src/config/environment.ts` |
| `const safety = setTimeout(() => { if (mounted) { setLoading((prev) => { if (prev) logger.warn("Auth safety net triggered: forcing loading=false"); return false; …` | `src/contexts/AuthContext.tsx` |
| `setTimeout(() => setToasts((t) => t.filter((toast) => toast.id !== id)), 5000);` | `src/contexts/ToastContext.tsx` |
| `5 * 60 * 1000` | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `const corte30d = Date.now() - 30 * 24 * 60 * 60 * 1000;` | `src/features/analytics/pages/DemandForecastPage.tsx` |
| `setTimeout(() => setIsUpdating(false), 1000);` | `src/features/analytics/pages/KPIsPage.tsx` |
| `.gte("created_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())` | `src/features/dashboard/hooks/useDashboard.ts` |
| `gcTime: 5 * 60 * 1000,` | `src/features/dashboard/hooks/useDashboard.ts` |
| `staleTime: 2 * 60 * 1000,` | `src/features/dashboard/hooks/useDashboard.ts` |
| `const timer = window.setTimeout(() => setIdRealcado(null), 2000);` | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `export function useCache<T>(defaultTtl: number = 5 * 60 * 1000) {` | `src/hooks/useCache.ts` |
| `const { timeout = 2000, onSuccess, onError } = options;` | `src/hooks/useClipboard.ts` |
| `const horas = Math.floor(diff / (1000 * 60 * 60));` | `src/hooks/useDesafiosDiarios.ts` |
| `const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));` | `src/hooks/useDesafiosDiarios.ts` |
| `setTimeout(() => updateProgress(0), 1000);` | `src/hooks/useExport.ts` |
| `const horasDecorridas = (agora - new Date(cp.created_at).getTime()) / (1000 * 60 * 60);` | `src/hooks/useGovernanca.ts` |
| `export function useIdle(timeout = 60000) {` | `src/hooks/useIdle.ts` |
| `export function useIdleCallback(callback: () => void, timeout = 5000) {` | `src/hooks/useIdleCallback.ts` |
| `setTimeout(() => { setStatus("idle"); setResult(null); setProgress(0); }, 2000);` | `src/hooks/useImportData.ts` |
| `(Date.now() - new Date(tarefa.created_at).getTime()) / (1000 * 60 * 60)` | `src/hooks/useNotificationOperations.ts` |
| `const { threshold = 50, timeout = 300, preventScroll = false } = options;` | `src/hooks/useTouchGestures.ts` |
| `setTimeout(() => { document.body.removeChild(el); }, 3000);` | `src/lib/a11y.ts` |
| `refreshInterval: 5 * 60 * 1000, // 5 minutes` | `src/lib/featureFlags.ts` |
| `this.refreshInterval = config.refreshInterval \|\| 5 * 60 * 1000; // 5 minutes default` | `src/lib/featureFlags.ts` |
| `setInterval(() => registration.update(), 60 * 60 * 1000);` | `src/lib/register-sw.ts` |
| `return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;` | `src/pages/AssistenteIA.tsx` |
| `5 * 60 * 1000` | `src/pages/ModoOffline.tsx` |
| `Math.max(1, Math.ceil((dataFim.getTime() - dataInicio.getTime()) / (1000 * 60 * 60 * 24))),` | `src/pages/Relatorios.tsx` |
| `const [dataInicio, setDataInicio] = useState<Date>(subDays(new Date(), 30));` | `src/pages/Relatorios.tsx` |
| `const prevEnd = subDays(dataInicio, 1);` | `src/pages/Relatorios.tsx` |
| `setTimeout(() => { refetch(); setIsRefreshing(false); }, 1000);` | `src/pages/Romaneios.tsx` |
| `const threshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();` | `src/pages/admin/AdminTelemetriaPage.tsx` |
| `return { from: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(), to };` | `src/pages/admin/AdminTelemetriaPage.tsx` |
| `return { from: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(), to };` | `src/pages/admin/AdminTelemetriaPage.tsx` |
| `return { from: new Date(now.getTime() - 60 * 60 * 1000).toISOString(), to };` | `src/pages/admin/AdminTelemetriaPage.tsx` |
| `return { from: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(), to };` | `src/pages/admin/AdminTelemetriaPage.tsx` |
| `staleTime: 5 * 60 * 1000,` | `src/pages/admin/AutomacoesPage.tsx` |
| `setTimeout(() => { document.body.removeChild(el); }, 1000);` | `src/utils/accessibility.ts` |
| `const DIA = 24 * 60 * 60 * 1000;` | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| `const DIA = 24 * 60 * 60 * 1000;` | `supabase/functions/_shared/contracts/registry_test.ts` |
| `(24 * 60 * 60 * 1000),` | `supabase/functions/alert-expiration/index.ts` |
| `Date.now() + days_threshold * 24 * 60 * 60 * 1000,` | `supabase/functions/alert-expiration/index.ts` |
| `const limiteHoras = LIMITE_HORAS * 60 * 60 * 1000; // ms` | `supabase/functions/alert-monitor/index.ts` |
| `const limite = new Date(Date.now() - hours_threshold * 60 * 60 * 1000).toISOString();` | `supabase/functions/alert-pending-orders/index.ts` |
| `const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/backend-health/index.ts` |
| `const { action, key, value, ttl = 300 } = v.data;` | `supabase/functions/cache/index.ts` |
| `delivery_date: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(` | `supabase/functions/carrier-quote-correios/index.ts` |
| `delivery_date: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),` | `supabase/functions/carrier-quote-jadlog/index.ts` |
| `const corte = new Date(Date.now() - max_age_hours * 60 * 60 * 1000).toISOString();` | `supabase/functions/cleanup-sessions/index.ts` |
| `const threshold = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/external-db-bridge/index.ts` |
| `data?.created_after \|\| new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()` | `supabase/functions/integration-amazon/index.ts` |
| `new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),` | `supabase/functions/invoice-generate/index.ts` |
| `expires_in: 3600,` | `supabase/functions/merge-pdfs/index.ts` |
| `const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/metrics/index.ts` |
| `const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();` | `supabase/functions/webauthn-auth-options/index.ts` |
| `AND created_at > now() - interval '6 hours'` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `IF v_ultimo_sucesso IS NULL OR v_ultimo_sucesso < now() - interval '26 hours' THEN` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `SET idle_in_transaction_session_timeout = 0;` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `SET lock_timeout = 0;` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `SET statement_timeout = 0;` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `SET transaction_timeout = 0;` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `WHERE ep.data_entrada < now() - interval '30 days'` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `WHERE ep.data_entrada < now() - interval '30 days';` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `and d.start_time > now() - interval '48 hours'` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `and o.start_time < e.start_time + interval '3 minutes'` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `and o.start_time > e.start_time - interval '3 minutes'` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `and r.created < e.start_time + interval '3 minutes'` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `where d.start_time > now() - interval '6 hours'` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '5 minutes')` | `supabase/migrations/_history/20251231124632_61fac196-4d1d-4b54-9db4-68ba0a722a42.sql` |
| `expira_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '24 hours'),` | `supabase/migrations/_history/20251231131407_5a31fa3a-e3e6-4850-93e6-d3b6b82c5d12.sql` |
| `WHERE created_at >= now() - interval '90 days'` | `supabase/migrations/_history/20260723162825_46412ce8-6c5c-4fd6-99a5-44c0e1e5b2e8.sql` |
| `AND created_at > now() - interval '6 hours'` | `supabase/migrations/_history/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql` |
| `and d.start_time > now() - interval '48 hours'` | `supabase/migrations/_history/20261126220000_AUT_saude_crons.sql` |
| `WHERE ep.data_entrada < now() - interval '30 days'` | `supabase/migrations/_history/20261206090000_F343_dashboard_agregados.sql` |
| `WHERE ep.data_entrada < now() - interval '30 days';` | `supabase/migrations/_history/20261206090000_F343_dashboard_agregados.sql` |
| `and d.start_time > now() - interval '48 hours'` | `supabase/migrations/_history/20261207200000_F716_saude_crons_resultado_http.sql` |
| `and o.start_time < e.start_time + interval '3 minutes'` | `supabase/migrations/_history/20261207200000_F716_saude_crons_resultado_http.sql` |
| `and o.start_time > e.start_time - interval '3 minutes'` | `supabase/migrations/_history/20261207200000_F716_saude_crons_resultado_http.sql` |
| `and r.created < e.start_time + interval '3 minutes'` | `supabase/migrations/_history/20261207200000_F716_saude_crons_resultado_http.sql` |
| `where d.start_time > now() - interval '6 hours'` | `supabase/migrations/_history/20261207200000_F716_saude_crons_resultado_http.sql` |
| `AND created_at > now() - interval '6 hours'` | `supabase/migrations/_history/20261210190000_FIX_check_db_alert_thresholds_tenant_cron_e_watchdog_26h.sql` |
| `IF v_ultimo_sucesso IS NULL OR v_ultimo_sucesso < now() - interval '26 hours' THEN` | `supabase/migrations/_history/20261210190000_FIX_check_db_alert_thresholds_tenant_cron_e_watchdog_26h.sql` |

### H.3 Limites de paginação

| Limite | Arquivo |
|---|---|
| 5000 | `src/components/ImportExport/ExportSection.tsx` |
| 3 | `src/components/common/GlobalSearchDialog.tsx` |
| 1 | `src/components/dashboard/SystemHealthHUD.tsx` |
| 50 | `src/components/gamificacao/GamificacaoLoja.tsx` |
| 500 | `src/components/kanban/useKanbanData.ts` |
| 1 | `src/components/ondas/NovoOndaDialog.tsx` |
| 20 | `src/components/security/ActiveSessions.tsx` |
| 50 | `src/components/security/SecurityAlerts.tsx` |
| 10 | `src/components/security/SecurityOverview.tsx` |
| 500 | `src/contexts/TenantContext.tsx` |
| 500 | `src/features/analytics/hooks/useCurvaABC.ts` |
| 5 | `src/features/analytics/hooks/useOperationalLive.ts` |
| 500 | `src/features/analytics/hooks/useKPIsOperacionais/index.ts` |
| 500 | `src/features/analytics/pages/DemandForecastPage.tsx` |
| 5000 | `src/features/analytics/pages/DemandForecastPage.tsx` |
| 12 | `src/features/analytics/pages/RealtimeDashboardPage.tsx` |
| 8 | `src/features/analytics/pages/RealtimeDashboardPage.tsx` |
| 10 | `src/features/dashboard/components/SystemHealthMonitor.tsx` |
| 5 | `src/features/dashboard/hooks/useAtividadeRecente.ts` |
| 1 | `src/features/dashboard/hooks/useDashboard.ts` |
| 2000 | `src/features/dashboard/hooks/useDashboard.ts` |
| 50 | `src/features/dashboard/hooks/useDashboard.ts` |
| 5 | `src/features/inventory/components/AlertaPerdaLogistica.tsx` |
| 500 | `src/features/inventory/components/NovoLoteDialog.tsx` |
| 5 | `src/features/inventory/hooks/usePosicaoDetalhes.ts` |
| 500 | `src/features/picking/services/pickingService.ts` |
| 5 | `src/features/quality/pages/DashboardTriador.tsx` |
| 200 | `src/features/quality/services/consertoService.ts` |
| 500 | `src/features/receiving/components/NovoRecebimentoDialog.tsx` |
| 1 | `src/features/shipping/services/shippingService.ts` |
| 500 | `src/features/shipping/services/shippingService.ts` |
| 200 | `src/hooks/useGovernanca.ts` |
| 500 | `src/hooks/useGovernanca.ts` |
| 1 | `src/hooks/useInventarioConfig.ts` |
| 500 | `src/hooks/useInventoryCount.ts` |
| 20 | `src/hooks/useNotificationOperations.ts` |
| 30 | `src/hooks/useNotificationOperations.ts` |
| 5 | `src/hooks/useNotificationOperations.ts` |
| 500 | `src/hooks/useProdutividade.ts` |
| 500 | `src/hooks/usePutaway.ts` |
| 5 | `src/hooks/useScanner.ts` |
| 30 | `src/hooks/useStreaks.ts` |
| 500 | `src/hooks/useTarefas.ts` |
| 500 | `src/hooks/useTrocasDevolucoes.ts` |
| 1 | `src/hooks/useInventarioCiclico/index.ts` |
| 500 | `src/hooks/useInventarioCiclico/index.ts` |
| 500 | `src/lib/supabasePaginacao.ts` |
| 50 | `src/pages/AlertasInteligentes.tsx` |
| 1 | `src/pages/Armazenamento.tsx` |
| 5 | `src/pages/Armazenamento.tsx` |
| 100 | `src/pages/AssistenteIA.tsx` |
| 50 | `src/pages/AssistenteIA.tsx` |
| 200 | `src/pages/Etiquetas.tsx` |
| 20 | `src/pages/IntegracaoTransportadoras.tsx` |
| 500 | `src/pages/Ondas.tsx` |
| 500 | `src/pages/admin/AdminTelemetriaPage.tsx` |
| 200 | `src/pages/admin/AuditoriaCriticaPage.tsx` |
| 300 | `src/pages/admin/AuditoriaCriticaPage.tsx` |
| 1000 | `src/pages/admin/AutomacoesPage.tsx` |
| 200 | `src/pages/admin/AutomacoesPage.tsx` |
| 500 | `src/pages/admin/UsersPage.tsx` |
| 5 | `src/pages/warehouses/WarehouseDetailPage.tsx` |
| 100 | `src/services/batchService.ts` |
| 500 | `src/services/batchService.ts` |
| 500 | `src/services/comprasService.ts` |
| 2000 | `src/services/fornecedorScoreService.ts` |
| 500 | `src/services/gamificacaoService.ts` |
| 500 | `src/services/inventoryService.ts` |
| 500 | `src/services/movimentacaoService.ts` |
| 500 | `src/services/notificacaoService.ts` |
| 500 | `src/services/qualityService.ts` |
| 500 | `src/services/receivingService.ts` |
| 20000 | `supabase/functions/_shared/paginar.ts` |
| 20000 | `supabase/functions/abc-analysis/index.ts` |
| 1 | `supabase/functions/admin-convidar-usuario/index.ts` |
| 1 | `supabase/functions/agv-dispatch/index.ts` |
| 1 | `supabase/functions/alert-monitor/index.ts` |
| 5000 | `supabase/functions/alert-pending-orders/index.ts` |
| 5000 | `supabase/functions/backend-health/index.ts` |
| 50000 | `supabase/functions/backup-database/index.ts` |
| 2 | `supabase/functions/carrier-track/index.ts` |
| 500 | `supabase/functions/cron-weekly/index.ts` |
| 1 | `supabase/functions/cycle-count/index.ts` |
| 50 | `supabase/functions/demand-forecast/index.ts` |
| 2000 | `supabase/functions/generate-pdf-report/index.ts` |
| 5000 | `supabase/functions/generate-pdf-report/index.ts` |
| 1 | `supabase/functions/health-check/index.ts` |
| 5000 | `supabase/functions/metrics/index.ts` |
| 5000 | `supabase/functions/notifications/index.ts` |
| 1 | `supabase/functions/picking-confirm/index.ts` |
| 20 | `supabase/functions/previsao-demanda/index.ts` |
| 1000 | `supabase/functions/reports/index.ts` |
| 20000 | `supabase/functions/reports/index.ts` |
| 30000 | `supabase/functions/reports/index.ts` |
| 5000 | `supabase/functions/reports/index.ts` |
| 50000 | `supabase/functions/reports/index.ts` |
| 500 | `supabase/functions/stock-alert/index.ts` |
| 1000 | `supabase/functions/stock-movement/index.ts` |
| 1 | `supabase/functions/webauthn-register-verify/index.ts` |
| 2000 | `supabase/migrations/_history/20261206090000_F343_dashboard_agregados.sql` |
| 50 | `supabase/migrations/_history/20261206090000_F343_dashboard_agregados.sql` |

## I. Regras implícitas em mensagens de erro/validação

| Mensagem | Arquivo |
|---|---|
| [ESTOKI] Build sem as envs do Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).  | `vite.config.ts` |
| Endereco ${codigo} ja existe | `refs/edges-arquivadas/batch-import/index.ts` |
| Endereco nao encontrado: ${codigoPosicao} | `refs/edges-arquivadas/batch-import/index.ts` |
| Produto nao encontrado: ${ajuste.sku} | `refs/edges-arquivadas/batch-import/index.ts` |
| Produto nao encontrado: ${item.sku} | `refs/edges-arquivadas/batch-import/index.ts` |
| SKU ${sku} ja existe | `refs/edges-arquivadas/batch-import/index.ts` |
| Tipo de importacao nao suportado: ${type} | `refs/edges-arquivadas/batch-import/index.ts` |
| codigo e obrigatorio | `refs/edges-arquivadas/batch-import/index.ts` |
| quantidade precisa ser diferente de zero | `refs/edges-arquivadas/batch-import/index.ts` |
| saldo ficaria negativo (${saldoNovo}) | `refs/edges-arquivadas/batch-import/index.ts` |
| sku e nome sao obrigatorios | `refs/edges-arquivadas/batch-import/index.ts` |
| falha fixture | `scripts/automation.unit.mjs` |
| HTTP ${res.status} | `scripts/dep-audit.mjs` |
| ${msg}: esperado ${JSON.stringify(b)} obtido ${JSON.stringify(a)} | `scripts/ai-context/cenarios.mjs` |
| ${metodo} ${caminho} -> ${r.status} | `scripts/ci/actions-kpi.mjs` |
| PR sem headRefName | `scripts/ci/branch-podaveis.mjs` |
| a lista de PRs abertas não é um array | `scripts/ci/branch-podaveis.mjs` |
| a lista de PRs abertas veio cheia (${dados.length} >= limite ${limite}); pode haver PR que não veio | `scripts/ci/branch-podaveis.mjs` |
| argumento inválido: ${chave} | `scripts/ci/branch-podaveis.mjs` |
| falta --${obrigatorio} | `scripts/ci/branch-podaveis.mjs` |
| gh mock não coberto: ${method} ${path} | `scripts/ci/issue-rotativa.unit.mjs` |
| Management API ${caminho} respondeu HTTP ${res.status}: ${limpo.slice(0, 900)} | `scripts/db-audit/aplicar-pendentes.mjs` |
| continua pendente depois de aplicar: ${restou.map((p) => p.arquivo).join( | `scripts/db-audit/aplicar-pendentes.mjs` |
| dependencias ausentes no banco: aplicar criaria objeto quebrado (nada foi aplicado) | `scripts/db-audit/aplicar-pendentes.mjs` |
| migration sem entrada em PENDENCIAS (nunca seria lida nem aplicada): ${semEntrada.join( | `scripts/db-audit/aplicar-pendentes.mjs` |
| resposta sem o objeto esperado: nada foi aplicado | `scripts/db-audit/aplicar-pendentes.mjs` |
| sem SUPABASE_ACCESS_TOKEN: nada foi lido nem aplicado | `scripts/db-audit/aplicar-pendentes.mjs` |
| a raiz precisa ser um objeto JSON | `scripts/db-audit/check-catalog-fresh.mjs` |
| identidade versionada invalida ( | `scripts/db-audit/database-identity.mjs` |
| Invalid or unsupported PostgreSQL connection parameters (details omitted) | `scripts/db-audit/psql-environment.mjs` |
| --entrada exige o caminho do arquivo com a resposta do banco.sql | `scripts/inventario/gerar-banco.mjs` |
| Management API ${caminho} respondeu HTTP ${res.status} | `scripts/inventario/gerar-banco.mjs` |
| SUPABASE_PROJECT_REF=${ref} nao e o banco oficial (${PROJETO_OFICIAL}). | `scripts/inventario/gerar-banco.mjs` |
| a resposta nao parece ser do banco oficial: ${comuns} tabelas em comum com o manifesto  | `scripts/inventario/gerar-banco.mjs` |
| a resposta nao parece ser do banco oficial: ${estranhos.length} de ${registros} registros do ledger  | `scripts/inventario/gerar-banco.mjs` |
| a resposta nao parece ser do banco oficial: ledger com ${registros} registros contra  | `scripts/inventario/gerar-banco.mjs` |
| a resposta nao parece ser do banco oficial: ledger com maior versao ${max};  | `scripts/inventario/gerar-banco.mjs` |
| a resposta nao traz resumo.ledger_versao_max/ledger_registros; rode o banco.sql atual. | `scripts/inventario/gerar-banco.mjs` |
| a saida tem algo com cara de credencial; nada foi gravado. Revise banco.sql. | `scripts/inventario/gerar-banco.mjs` |
| entrada sem as chaves: ${faltando.join( | `scripts/inventario/gerar-banco.mjs` |
| entrada sem tabelas | `scripts/inventario/gerar-banco.mjs` |
| format_version ${dado.format_version} desconhecido (esperado 1) | `scripts/inventario/gerar-banco.mjs` |
| sem --entrada e sem SUPABASE_ACCESS_TOKEN: nada para ler (veja o cabecalho do script). | `scripts/inventario/gerar-banco.mjs` |
| ripgrep (rg) falhou com exit ${status}; o inventário não foi gerado. | `scripts/inventario/gerar-repo.mjs` |
| ripgrep (rg) não encontrado; o inventário não pode ser gerado com segurança. | `scripts/inventario/gerar-repo.mjs` |
| caminho de  | `scripts/lib/seguranca-processo.mjs` |
| comando nao encontrado no PATH:  | `scripts/lib/seguranca-processo.mjs` |
| failed | `scripts/maintenance/lib.mjs` |
| missing_dependencies | `scripts/maintenance/lib.mjs` |
| skipped_busy | `scripts/maintenance/lib.mjs` |
| formatter fixture failed | `scripts/maintenance/maintenance.unit.mjs` |
| blocked_network_sandbox | `scripts/maintenance/run.mjs` |
| pending_patch | `scripts/maintenance/run.mjs` |
| O teste offline não permite consultas ao banco | `scripts/supabase_snapshot/test_snapshot.py` |
| banco indisponível na fixture | `scripts/supabase_snapshot/test_snapshot.py` |
| catálogo indisponível na fixture | `scripts/supabase_snapshot/test_snapshot.py` |
| permission denied for schema auth | `scripts/supabase_snapshot/test_snapshot.py` |
| relation  | `scripts/supabase_snapshot/test_snapshot.py` |
| statement timeout simulado | `scripts/supabase_snapshot/test_snapshot.py` |
| view removida depois da consulta ao catálogo | `scripts/supabase_snapshot/test_snapshot.py` |
| view sem permissão na fixture | `scripts/supabase_snapshot/test_snapshot.py` |
| Root element #root not found | `src/main.tsx` |
| ; import {   Dialog,   DialogContent,   DialogDescription,   DialogFooter,   DialogHeader,   DialogTitle,   DialogTrigger, } from  | `src/components/DataImporter.tsx` |
| ; import { OTPInput } from  | `src/components/MFAEnroll.tsx` |
| ; import { OTPInput } from  | `src/components/MFAVerify.tsx` |
| ${data.length} registros exportados — o limite de ${LIMITE_MAXIMO_EXPORT} foi atingido e há mais linhas na tabela. | `src/components/ImportExport/ExportSection.tsx` |
| Erro na exportação: ${error.message \|\| String(err)} | `src/components/ImportExport/ExportSection.tsx` |
| Código e tipo são obrigatórios | `src/components/ImportExport/ImportSection.tsx` |
| Erro ao ler arquivo: ${err.message} | `src/components/ImportExport/ImportSection.tsx` |
| Não foi possível consultar os SKUs: ${erroProdutos.message} | `src/components/ImportExport/ImportSection.tsx` |
| Número do lote e SKU do produto são obrigatórios | `src/components/ImportExport/ImportSection.tsx` |
| Produto SKU  | `src/components/ImportExport/ImportSection.tsx` |
| SKU e nome são obrigatórios | `src/components/ImportExport/ImportSection.tsx` |
| >             {errors.email}           </p>         )}       </div>       <div className= | `src/components/auth/LoginForm.tsx` |
| >             {errors.password}           </p>         )}       </div>       <Button         type= | `src/components/auth/LoginForm.tsx` |
|        aria-live= | `src/components/common/AsyncStates.tsx` |
|  className= | `src/components/common/ProdutoSearchSelect.tsx` |
| Erro ao salvar filtro | `src/components/common/SavedFiltersManager.tsx` |
| Não autenticado | `src/components/common/SavedFiltersManager.tsx` |
| Erro ao sincronizar dados | `src/components/common/WMSStatusBadge.tsx` |
|  className= | `src/components/compras/PedidoCompraDialog.tsx` |
| Erro ao salvar assinatura. Tente novamente. | `src/components/conferencia/AssinaturaConferenciaDialog.tsx` |
| Erro ao conectar | `src/components/conferencia/BalancaCard.tsx` |
| ; import { Progress } from  | `src/components/data/DataImporter.tsx` |
| Nenhuma divergência no filtro atual para exportar | `src/components/divergencias/DivergenciasDetalhes.tsx` |
| Erro ao gerar PDF | `src/components/etiquetas/GeradorEtiquetas.tsx` |
|      >       <Icon className= | `src/components/feedback/Alert.tsx` |
| Erro ao processar compra. | `src/components/gamificacao/GamificacaoLoja.tsx` |
| Não foi possível carregar o histórico de compras. | `src/components/gamificacao/GamificacaoLoja.tsx` |
| Pontos insuficientes! | `src/components/gamificacao/GamificacaoLoja.tsx` |
|  className= | `src/components/inventario/InventarioConfigTab.tsx` |
| Configuração inválida | `src/components/inventario/InventarioConfigTab.tsx` |
| Erro ao salvar | `src/components/inventario/InventarioConfigTab.tsx` |
| Nome é obrigatório | `src/components/inventario/NovoCicloDialog.tsx` |
|                  initial={{ scale: 0 }}                 animate={{ scale: 1 }}                 exit={{ scale: 0 }}                 className= | `src/components/kpis/AlertIndicator.tsx` |
| useOnboardingTour must be used within OnboardingTourProvider | `src/components/onboarding/OnboardingTour.tsx` |
| Erro ao criar onda | `src/components/ondas/NovoOndaDialog.tsx` |
| Onda criada, mas não foi possível vincular as tarefas pendentes. | `src/components/ondas/NovoOndaDialog.tsx` |
| Arquivo vazio ou sem dados válidos. | `src/components/produtos/BulkImportDialog.tsx` |
| Por favor, selecione um arquivo CSV. | `src/components/produtos/BulkImportDialog.tsx` |
| Erro no OCR:  | `src/components/scanner/ScannerOCR.tsx` |
| Nao foi possivel gerar os codigos: ${erro} | `src/components/security/CodigosDeRecuperacao.tsx` |
| O codigo tem 10 caracteres. | `src/components/security/CodigosDeRecuperacao.tsx` |
| O navegador bloqueou a copia. Selecione os codigos manualmente. | `src/components/security/CodigosDeRecuperacao.tsx` |
| Erro ao atualizar dispositivo | `src/components/security/DeviceManagement.tsx` |
| Erro ao remover dispositivo | `src/components/security/DeviceManagement.tsx` |
| Erro ao remover método de autenticação | `src/components/security/MFASettings.tsx` |
| É preciso estar logado com e-mail para verificar a passkey | `src/components/security/PasskeySettings.tsx` |
| Não é possível alterar permissões do Administrador | `src/components/security/PermissionsManager.tsx` |
| Ative as notificações primeiro | `src/components/security/SecurityAlerts.tsx` |
| Quantidade deve ser um numero inteiro maior que zero | `src/components/trocas-page/NovoRegistroDialog.tsx` |
|  className={cn(alertVariants({ variant }), className)} {...props} /> )); Alert.displayName =  | `src/components/ui/alert.tsx` |
| useCarousel must be used within a <Carousel /> | `src/components/ui/carousel.tsx` |
| useChart must be used within a <ChartContainer /> | `src/components/ui/chart.tsx` |
| useFormField should be used within <FormField> | `src/components/ui/form.tsx` |
| useSidebar must be used within a SidebarProvider. | `src/components/ui/sidebar.tsx` |
| ; import { Button } from  | `src/components/wms/ReorderAlert.tsx` |
| Bitrix24 Error: ${error.error} - ${error.error_description} | `src/config/bitrix24-client.ts` |
| Bitrix24: webhookUrl obrigatorio | `src/config/bitrix24-client.ts` |
| HTTP ${response.status} | `src/config/bitrix24-client.ts` |
| useApp must be used within AppProvider | `src/contexts/AppContext.tsx` |
| useAuth must be used within an AuthProvider | `src/contexts/AuthContext.tsx` |
| Não foi possível marcar como lida | `src/contexts/NotificationContext.tsx` |
| Não foi possível marcar todas como lidas | `src/contexts/NotificationContext.tsx` |
| useNotifications must be used within a NotificationProvider | `src/contexts/NotificationContext.tsx` |
| useTenant precisa estar dentro de <TenantProvider> | `src/contexts/TenantContext.tsx` |
| useToast must be used within ToastProvider | `src/contexts/ToastContext.tsx` |
| ⚠️ Atenção: ${kpi.nome} | `src/features/analytics/hooks/useKPIAlerts.ts` |
| 🚨 Alerta Crítico: ${kpi.nome} | `src/features/analytics/hooks/useKPIAlerts.ts` |
| Campos obrigatórios faltando | `src/features/analytics/hooks/useKPIsOperacionais/index.ts` |
| Histórico de 60 dias acima do limite de leitura: a previsão pode estar subestimada. | `src/features/analytics/pages/DemandForecastPage.tsx` |
| Produto não encontrado na lista carregada | `src/features/analytics/pages/DemandForecastPage.tsx` |
| Selecione um produto | `src/features/analytics/pages/DemandForecastPage.tsx` |
| Erro ao excluir meta | `src/features/analytics/pages/KPIsPage.tsx` |
| Erro ao salvar meta | `src/features/analytics/pages/KPIsPage.tsx` |
| O ${codigo} já está cadastrado | `src/features/inventory/components/BoxForm.tsx` |
| Informe o número do lote | `src/features/inventory/components/NovoLoteDialog.tsx` |
| Quantidade deve ser maior que zero | `src/features/inventory/components/NovoLoteDialog.tsx` |
| Selecione o produto | `src/features/inventory/components/NovoLoteDialog.tsx` |
| A posição ${codigo} já está cadastrada | `src/features/inventory/components/PortaPaleteForm.tsx` |
| Informe o porta-palete | `src/features/inventory/components/PortaPaleteForm.tsx` |
|  className= | `src/features/inventory/components/TrilhaLoteDialog.tsx` |
|  className= | `src/features/inventory/components/seguranca/ParametrosSegurancaForm.tsx` |
|  className= | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| Falha ao atualizar posição | `src/features/inventory/hooks/useEstoque.ts` |
| Falha ao criar posição | `src/features/inventory/hooks/useEstoque.ts` |
| ID não fornecido | `src/features/inventory/hooks/useEstoque.ts` |
| Erro ao realizar atualização em massa | `src/features/inventory/pages/EstoquePage.tsx` |
| Nenhuma posicao para exportar | `src/features/inventory/pages/EstoquePage.tsx` |
| Resposta de regras de ponto de pedido inválida | `src/features/inventory/services/regraPontoPedidoService.ts` |
|  className= | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| ; import type { ResultadoRota } from  | `src/features/picking/components/RotaColetaResultado.tsx` |
| Erro ao atualizar tarefa: ${err.message} | `src/features/picking/hooks/usePicking.ts` |
| Código escaneado não corresponde ao produto da tarefa | `src/features/picking/pages/PickingPage.tsx` |
| Quantidade inválida | `src/features/picking/pages/PickingPage.tsx` |
| Quantidade é obrigatória para concluir a tarefa | `src/features/picking/services/pickingService.ts` |
| Alerta de Amostragem Progressiva | `src/features/quality/components/AmostragemAutomatica.tsx` |
| Falha ao iniciar triagem | `src/features/quality/hooks/useTriagens.ts` |
| Alerta de Extravio Emitido | `src/features/quality/pages/FormularioTriagem.tsx` |
| Amostragem reprovou o lote | `src/features/quality/pages/FormularioTriagem.tsx` |
| Complete a fase atual para prosseguir. | `src/features/quality/pages/FormularioTriagem.tsx` |
| Conserto não registrado | `src/features/quality/pages/FormularioTriagem.tsx` |
| Falha ao emitir o alerta de extravio | `src/features/quality/pages/FormularioTriagem.tsx` |
| Fotos obrigatórias | `src/features/quality/pages/FormularioTriagem.tsx` |
| Triagem reprovada | `src/features/quality/pages/FormularioTriagem.tsx` |
| Erro ao iniciar triagem | `src/features/quality/pages/TriagemPage.tsx` |
| Conserto precisa de lote ou produto para rastrear a origem | `src/features/quality/services/consertoService.ts` |
| Cadastre os produtos antes de importar. SKUs sem cadastro: ${desconhecidos.join( | `src/features/receiving/components/ImportarNFDialog.tsx` |
| Erro ao importar NF-e:  | `src/features/receiving/components/ImportarNFDialog.tsx` |
| Erro ao registrar recebimento | `src/features/receiving/hooks/useRecebimentos.ts` |
| ID do produto é obrigatório | `src/features/receiving/hooks/useRecebimentos.ts` |
| Quantidade deve ser maior que zero | `src/features/receiving/hooks/useRecebimentos.ts` |
| A posição ${posicao.codigo} está ${posicao.status}. | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| Erro ao salvar | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| Handoff não gravado | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| Item não validado | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| Local não validado | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| Não foi possível validar | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| Erro na Operação | `src/features/receiving/utils/receivingUtils.ts` |
| ; import type { ResultadoCotacao } from  | `src/features/shipping/components/CotacaoResultado.tsx` |
|  className= | `src/features/shipping/components/CotarFreteForm.tsx` |
|                              ?  | `src/features/shipping/components/ExpedicaoTimeline.tsx` |
| , icon: AlertCircle },   cancelado: { label:  | `src/features/shipping/components/ExpedicaoTimeline.tsx` |
| Erro ao adicionar item: ${err.message} | `src/features/shipping/hooks/useRomaneios.ts` |
| Erro ao atualizar status: ${err.message} | `src/features/shipping/hooks/useRomaneios.ts` |
| Erro ao cancelar romaneio: ${err.message} | `src/features/shipping/hooks/useRomaneios.ts` |
| Erro ao confirmar romaneio: ${err.message} | `src/features/shipping/hooks/useRomaneios.ts` |
| Erro ao criar romaneio: ${err.message} | `src/features/shipping/hooks/useRomaneios.ts` |
| Erro ao remover item: ${err.message} | `src/features/shipping/hooks/useRomaneios.ts` |
| Adicione ao menos um item ao romaneio antes de confirmar | `src/features/shipping/services/shippingService.ts` |
| Este romaneio não pode ser cancelado | `src/features/shipping/services/shippingService.ts` |
| Nao autenticado | `src/features/shipping/services/shippingService.ts` |
| Romaneio já foi alterado por outro usuário; tente novamente | `src/features/shipping/services/shippingService.ts` |
| Romaneio n?o encontrado | `src/features/shipping/services/shippingService.ts` |
| Romaneio nao encontrado | `src/features/shipping/services/shippingService.ts` |
| Romaneio não encontrado | `src/features/shipping/services/shippingService.ts` |
| Romaneio não encontrado ou sem permissão para atualizar o status | `src/features/shipping/services/shippingService.ts` |
| So e possivel adicionar itens em romaneios no estado rascunho | `src/features/shipping/services/shippingService.ts` |
| So e possivel remover itens de romaneios no estado rascunho | `src/features/shipping/services/shippingService.ts` |
| Somente romaneios em rascunho podem ser confirmados | `src/features/shipping/services/shippingService.ts` |
| Erro ao solicitar ajuste | `src/hooks/useAdjustments.ts` |
| Não foi possível mudar o status do ajuste | `src/hooks/useAdjustments.ts` |
| Usuário não autenticado | `src/hooks/useAdjustments.ts` |
| Falha ao registrar auditoria: ${error instanceof Error ? error.message : String(error)} | `src/hooks/useAuditLog.ts` |
| Aguarde estabilização | `src/hooks/useBalanca.ts` |
| Erro: ${msg} | `src/hooks/useBalanca.ts` |
| Navegador não suporta conexão serial | `src/hooks/useBalanca.ts` |
| Nenhuma leitura | `src/hooks/useBalanca.ts` |
| Erro ao atualizar: ${error.message} | `src/hooks/useBulkActions.ts` |
| Erro ao duplicar: ${error.message} | `src/hooks/useBulkActions.ts` |
| Erro ao excluir: ${error.message} | `src/hooks/useBulkActions.ts` |
| Erro ao restaurar: ${error.message} | `src/hooks/useBulkActions.ts` |
| Erro na exclusão em massa | `src/hooks/useCRUD.ts` |
| Não foi possível gerar novos desafios | `src/hooks/useDesafiosDiarios.ts` |
| Erro ao enviar alerta: ${mensagem} | `src/hooks/useDivergencias.ts` |
| Erro ao duplicar: ${error.message} | `src/hooks/useDuplicate.ts` |
| Registro não encontrado | `src/hooks/useDuplicate.ts` |
| Erro ao restaurar: ${error.message} | `src/hooks/useEntityVersions.ts` |
| Erro ao exportar: ${exportError.message} | `src/hooks/useExport.ts` |
| Nenhum registro selecionado | `src/hooks/useExport.ts` |
| Erro: ${e instanceof Error ? e.message :  | `src/hooks/useExportData.ts` |
| Sem dados | `src/hooks/useExportData.ts` |
| useFormContext must be used within FormProvider | `src/hooks/useFormContext.tsx` |
| Erro ao adicionar país | `src/hooks/useGeoWhitelist.ts` |
| Erro ao atualizar status | `src/hooks/useGeoWhitelist.ts` |
| Erro ao carregar países permitidos | `src/hooks/useGeoWhitelist.ts` |
| Erro ao remover país | `src/hooks/useGeoWhitelist.ts` |
| Este país já está na lista | `src/hooks/useGeoWhitelist.ts` |
| Coluna desconhecida: ${novaColuna} | `src/hooks/useGestaoTarefasPage.ts` |
| Descrição é obrigatória | `src/hooks/useGestaoTarefasPage.ts` |
| Erro ao criar tarefa | `src/hooks/useGestaoTarefasPage.ts` |
| Erro ao atualizar ocorrência | `src/hooks/useGovernanca.ts` |
| Erro ao confirmar recebimento | `src/hooks/useGovernanca.ts` |
| Erro ao registrar checkpoint | `src/hooks/useGovernanca.ts` |
| Erro ao registrar ocorrência | `src/hooks/useGovernanca.ts` |
| Erro ao registrar transferência | `src/hooks/useGovernanca.ts` |
| Não autenticado | `src/hooks/useGovernanca.ts` |
| Erro ao importar: ${error instanceof Error ? error.message :  | `src/hooks/useImportData.ts` |
| Erro ao processar arquivo: ${error instanceof Error ? error.message :  | `src/hooks/useImportData.ts` |
| Nenhum dado válido para importar | `src/hooks/useImportData.ts` |
| Usuário não autenticado | `src/hooks/useMovimentacoes.ts` |
| Erro ao aprovar solicitação | `src/hooks/usePasswordResetRequests.ts` |
| Erro ao criar solicitação | `src/hooks/usePasswordResetRequests.ts` |
| Erro ao rejeitar solicitação | `src/hooks/usePasswordResetRequests.ts` |
| Usuário não autenticado | `src/hooks/usePasswordResetRequests.ts` |
| Você já possui uma solicitação pendente | `src/hooks/usePasswordResetRequests.ts` |
| Erro ao atualizar permissão | `src/hooks/usePermissions.ts` |
| Erro ao atualizar permissões | `src/hooks/usePermissions.ts` |
| Erro ao solicitar permissão de notificações | `src/hooks/usePushNotifications.ts` |
| Notificações não são suportadas neste navegador | `src/hooks/usePushNotifications.ts` |
| Permissão de notificações negada | `src/hooks/usePushNotifications.ts` |
| Erro ao salvar filtro: ${error.message} | `src/hooks/useSavedFilters.ts` |
| Usuário não autenticado | `src/hooks/useSavedFilters.ts` |
| Nenhum resultado do OCR | `src/hooks/useScanner.ts` |
| Share not supported | `src/hooks/useShare.ts` |
| Erro ao remover: ${error.message} | `src/hooks/useSoftDelete.ts` |
| Erro ao restaurar: ${error.message} | `src/hooks/useSoftDelete.ts` |
| Nenhuma filial selecionada para a tarefa | `src/hooks/useTarefas.ts` |
| Tarefa com status  | `src/hooks/useTarefas.ts` |
| Erro no upload | `src/hooks/useTriagemFotos.ts` |
| Falha ao salvar fotos na triagem | `src/hooks/useTriagemFotos.ts` |
| Você precisa estar autenticado para fazer upload | `src/hooks/useTriagemFotos.ts` |
| Erro ao atualizar status | `src/hooks/useTrocasDevolucoes.ts` |
| Erro ao criar registro | `src/hooks/useTrocasDevolucoes.ts` |
| Erro ao gerar crédito | `src/hooks/useTrocasDevolucoes.ts` |
| Já existe ${input.tipo ===  | `src/hooks/useTrocasDevolucoes.ts` |
| Versão não encontrada | `src/hooks/useVersions.ts` |
| Autenticação cancelada | `src/hooks/useWebAuthn.ts` |
| Autenticação falhou | `src/hooks/useWebAuthn.ts` |
| Erro ao remover passkey | `src/hooks/useWebAuthn.ts` |
| Falha ao criar credencial | `src/hooks/useWebAuthn.ts` |
| Resposta inválida do servidor | `src/hooks/useWebAuthn.ts` |
| Seu dispositivo não suporta autenticação biométrica | `src/hooks/useWebAuthn.ts` |
| Você precisa estar logado para registrar uma passkey | `src/hooks/useWebAuthn.ts` |
| Você precisa estar logado para usar a passkey | `src/hooks/useWebAuthn.ts` |
| Ciclo não encontrado | `src/hooks/useInventarioCiclico/index.ts` |
| Ciclo não excluído | `src/hooks/useInventarioCiclico/index.ts` |
| Posição com mais de uma contagem neste ciclo (lotes ou produtos diferentes). Chame o supervisor. | `src/hooks/useInventarioCiclico/index.ts` |
| Transição inválida | `src/hooks/useInventarioCiclico/index.ts` |
| Missing Supabase environment variables. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in .env | `src/integrations/supabase/client.ts` |
| Circuit breaker  | `src/lib/circuit-breaker.ts` |
| Cabecalho do CSV repete a coluna  | `src/lib/csv.ts` |
| Cabecalho do CSV tem coluna sem nome. | `src/lib/csv.ts` |
| Planilha  | `src/lib/excelImporter.ts` |
| Sem permissão para ${acao}, ou o registro não existe mais. | `src/lib/exigirLinhaAfetada.ts` |
| Não foi possível concluir a ação | `src/lib/mutationCache.ts` |
| Invalid ${entity} transition:  | `src/lib/state-machines.ts` |
| Marcar o alerta como ${status} é ação de supervisor | `src/pages/AlertasInteligentes.tsx` |
| Não foi possível marcar o alerta como ${status} | `src/pages/AlertasInteligentes.tsx` |
| Não foi possível salvar a configuração | `src/pages/AlertasInteligentes.tsx` |
| Erro ao processar | `src/pages/AprovacaoMovimentacoes.tsx` |
| Erro de Local | `src/pages/Armazenamento.tsx` |
| Erro no registro | `src/pages/Armazenamento.tsx` |
| Falha no leitor | `src/pages/Armazenamento.tsx` |
| Item sem produto associado | `src/pages/Armazenamento.tsx` |
| Nao foi possivel carregar a fila de armazenagem | `src/pages/Armazenamento.tsx` |
| Erro ao consultar o assistente IA | `src/pages/AssistenteIA.tsx` |
| IA em modo degradado. | `src/pages/AssistenteIA.tsx` |
| Erro no login | `src/pages/Auth.tsx` |
| Falha ao entrar com Google | `src/pages/Auth.tsx` |
| … +488 linhas — lista completa em `context.json` | |

## J. Controle de acesso no código (checagens de perfil/permissão)

| Valor comparado | Arquivo |
|---|---|
| `supervisor` | `src/components/compras/FornecedoresPainel.tsx` |
| `denied` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `granted` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `admin` | `src/components/layout/SidebarContent.tsx` |
| `admin` | `src/components/organisms/layout/Sidebar.tsx` |
| `admin` | `src/components/security/AccessControl.tsx` |
| `operador` | `src/components/security/AccessControl.tsx` |
| `permissionId` | `src/components/security/AccessControl.tsx` |
| `role` | `src/components/security/AccessControl.tsx` |
| `supervisor` | `src/components/security/AccessControl.tsx` |
| `admin` | `src/components/security/PermissionsManager.tsx` |
| `permissionId` | `src/components/security/PermissionsManager.tsx` |
| `role` | `src/components/security/PermissionsManager.tsx` |
| `selectedRole` | `src/components/security/PermissionsManager.tsx` |
| `denied` | `src/components/security/SecurityAlerts.tsx` |
| `granted` | `src/components/security/SecurityAlerts.tsx` |
| `supervisor` | `src/features/analytics/pages/ABCAnalysisPage.tsx` |
| `admin` | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `supervisor` | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `supervisor` | `src/hooks/useDistribuicaoTarefas.ts` |
| `admin` | `src/hooks/useInventarioConfig.ts` |
| `denied` | `src/hooks/useNotificationPermission.ts` |
| `granted` | `src/hooks/useNotificationPermission.ts` |
| `admin` | `src/hooks/usePermissions.ts` |
| `permission` | `src/hooks/usePermissions.ts` |
| `permissionId` | `src/hooks/usePermissions.ts` |
| `role` | `src/hooks/usePermissions.ts` |
| `update` | `src/hooks/usePermissions.ts` |
| `granted` | `src/hooks/usePushNotifications.ts` |
| `r` | `src/hooks/useRoles.ts` |
| `role` | `src/hooks/useRoles.ts` |
| `denied` | `src/lib/register-sw.ts` |
| `granted` | `src/lib/register-sw.ts` |
| `admin` | `src/pages/AjustesEstoque.tsx` |
| `supervisor` | `src/pages/AjustesEstoque.tsx` |
| `admin` | `src/pages/AlertasInteligentes.tsx` |
| `supervisor` | `src/pages/AlertasInteligentes.tsx` |
| `admin` | `src/pages/AprovacaoMovimentacoes.tsx` |
| `supervisor` | `src/pages/AprovacaoMovimentacoes.tsx` |
| `user` | `src/pages/AssistenteIA.tsx` |
| `admin` | `src/pages/Automacoes.tsx` |
| `granted` | `src/pages/Gamificacao.tsx` |
| `admin` | `src/pages/InventarioCicloDetalhe.tsx` |
| `supervisor` | `src/pages/InventarioCicloDetalhe.tsx` |
| `admin` | `src/pages/Lotes.tsx` |
| `supervisor` | `src/pages/Lotes.tsx` |
| `admin` | `src/pages/Produtos.tsx` |
| `supervisor` | `src/pages/Produtos.tsx` |
| `admin` | `src/pages/Scanner.tsx` |
| `supervisor` | `src/pages/Scanner.tsx` |
| `p` | `src/pages/admin/RolesPage.tsx` |
| `perm` | `src/pages/admin/RolesPage.tsx` |
| `role` | `src/pages/admin/RolesPage.tsx` |
| `roleId` | `src/pages/admin/RolesPage.tsx` |
| `supervisor` | `src/pages/notifications/NotificationsPage.tsx` |
| `supervisor` | `src/pages/orders/OrderDetailPage.tsx` |
| `admin` | `src/pages/profile/ProfilePage.tsx` |
| `supervisor` | `src/pages/profile/ProfilePage.tsx` |
| `admin` | `supabase/functions/backend-health/index.ts` |
| `admin` | `supabase/functions/db-alert-monitor/index.ts` |
| `admin` | `supabase/functions/metrics/index.ts` |
| `admin` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `operador` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `supervisor` | `supabase/migrations/00000000000000_baseline_public.sql` |
| `admin` | `supabase/migrations/20261212091000_F028_import_nfe_transacional_207.sql` |
| `supervisor` | `supabase/migrations/20261212091000_F028_import_nfe_transacional_207.sql` |
| `admin` | `supabase/migrations/20261216140000_SEC174_transferir_estoque_escopo_tenant.sql` |
| `admin` | `supabase/migrations/20261216150000_SEC174_move_stock_service_role.sql` |
| `supervisor` | `supabase/migrations/20261216150000_SEC174_move_stock_service_role.sql` |
| `admin` | `supabase/migrations/_history/20260619150921_322af6f6-8d6b-46f0-b213-fe999435edc1.sql` |
| `operador` | `supabase/migrations/_history/20260619150921_322af6f6-8d6b-46f0-b213-fe999435edc1.sql` |
| `supervisor` | `supabase/migrations/_history/20260619150921_322af6f6-8d6b-46f0-b213-fe999435edc1.sql` |
| `admin` | `supabase/migrations/_history/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql` |
| `supervisor` | `supabase/migrations/_history/20260619152035_0550e51e-8155-46a7-a362-b07422016f27.sql` |
| `admin` | `supabase/migrations/_history/20261122150000_WMS9_fase3b_isola_user_roles.sql` |
| `admin` | `supabase/migrations/_history/20261128230000_WMS_move_stock_chave_upsert.sql` |
| `supervisor` | `supabase/migrations/_history/20261128230000_WMS_move_stock_chave_upsert.sql` |
| `admin` | `supabase/migrations/_history/20261129000000_WMS_move_stock_cast_enum.sql` |
| `supervisor` | `supabase/migrations/_history/20261129000000_WMS_move_stock_cast_enum.sql` |
| `admin` | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `supervisor` | `supabase/migrations/_history/20261202130000_SEC_move_stock_guarda_tenant_filial.sql` |
| `admin` | `supabase/migrations/_history/20261202140000_SEC_profiles_tenant_isolation.sql` |
| `supervisor` | `supabase/migrations/_history/20261202140000_SEC_profiles_tenant_isolation.sql` |
| `admin` | `supabase/migrations/_history/20261203090000_SEC_definir_papel_usuario_e_auditoria.sql` |
| `admin` | `supabase/migrations/_history/20261207120001_V008_convite_editar_desativar_usuario.sql` |
| `admin` | `supabase/migrations/_history/20261207130001_V016_resetar_operacoes_wms.sql` |
| `admin` | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |
| `supervisor` | `supabase/migrations/_history/20261207250000_F721_aceitar_contagem_ciclica.sql` |

## K. Testes como especificação (1459 testes em 262 arquivos — nomes completos em `context.json`)

| Arquivo | Testes | Exemplos do que o sistema DEVE fazer |
|---|---|---|
| `src/lib/__tests__/fornecedorScore.test.ts` | 19 | calcularScoreFornecedor · sem entregas não inventa score · penaliza atraso médio em dobro sobre a conformidade · usa o valor absoluto do desvio (adiantamento também é desvio) … |
| `scripts/db-audit/check-catalog-fresh.test.mjs` | 18 | aceita conjuntos identicos em ordem diferente · falha quando surge coluna nova no banco · falha quando o tipo de uma coluna muda · falha quando a nulabilidade de uma coluna muda … |
| `src/lib/csv.test.ts` | 18 | parseCsv · quebra CSV simples · mantem virgula dentro de campo entre aspas · trata aspas escapadas como aspas literal … |
| `src/lib/__tests__/export.test.ts` | 16 | rowsToCSV · escapa aspas duplas dobrando o caractere dentro das aspas · escapa virgula, ponto e virgula e quebra de linha · neutraliza formula ao abrir no Excel … |
| `src/lib/edge/__tests__/invoke.test.ts` | 16 | invokeFn · devolve o corpo quando não há erro · lança EdgeValidationError com os campos do 422 · lança EdgeHttpError quando o corpo não tem campos … |
| `src/lib/validations/__tests__/cadastros.test.ts` | 16 | cnpjValido / cpfValido · aceita CNPJ e CPF com dígito verificador correto · recusa dígito verificador errado, sequência repetida e tamanho inválido · armazemSchema … |
| `scripts/db-audit/check-grants-fresh.test.mjs` | 15 | aceita baselines identicas · ignora mudanca so em metadados (generated_at/note/how_to_regenerate) · falha quando um grant novo aparece no banco (anon_execute) · falha quando um grant e removido do banco (anon_table_select) … |
| `scripts/db-audit/check-manifest-fresh.test.mjs` | 15 | aceita manifesto identico apesar da ordem e do generated_at · detecta objeto novo na secao  · detecta alteracao de default pelo hash · detecta constraint removida do banco … |
| `src/features/picking/pages/__tests__/PickingPage.fluxo.test.tsx` | 15 | PickingPage — fluxo de coleta · U-148: ordena a fila por prioridade e depois pela rota (corredor numerico) · U-148: mostra a proxima posicao da rota no card · U-014: iniciar a tarefa navega para a URL da execucao … |
| `src/features/quality/services/__tests__/consertoService.test.ts` | 15 | validarResultado · aceita recuperação parcial que fecha a conta · recusa soma acima do que entrou no setor · recusa resultado vazio … |
| `src/services/__tests__/fornecedorScoreService.test.ts` | 15 | calcularMetricasPorFornecedor · só mede pontualidade nos lotes que têm previsão de chegada · conta divergência pelo status do lote · agrupa triagens por lote e trata conserto/reprovado como problema … |
| `supabase/functions/health-check/index.test.ts` | 15 | health-check returns 200 · health-check returns valid response body · health-check handles OPTIONS (CORS) · calculate-kpis returns JSON with KPI fields … |
| `src/features/picking/services/pickingService.test.ts` | 14 | pickingService · getTasks normaliza produto/posição ausentes · getTasks propaga erros do banco · getTasks filtra por warehouse_id quando a filial vem do chamador … |
| `scripts/db-audit/database-identity.test.mjs` | 13 | fingerprint versionado corresponde ao projeto oficial documentado · extrai project-ref do host direto sem depender de senha · extrai project-ref do usuario do pooler · rejeita host parecido que nao e Supabase Cloud … |
| `src/features/quality/services/__tests__/triagemConclusao.test.ts` | 13 | RB-100 · regras da conclusao da triagem · inclui os 5 motivos que faltavam no Bitrix · deriva aprovado, aprovado parcial e reprovado das quantidades · aceita triagem com 2 grupos de reprovacao e liberada ate o aprovado … |
| `src/components/alertas/__tests__/AlertasConfigTable.test.tsx` | 12 | AlertasConfigTable · mostra o limiar na unidade certa e o estado ativo de cada regra · liga e desliga a regra direto no switch · so habilita o salvar depois de mudar limiar ou severidade … |
| `src/features/shipping/services/shippingService.test.ts` | 12 | shippingService · should fetch romaneios successfully · should handle errors when fetching romaneios · should create a new romaneio … |
| `src/lib/__tests__/pedidosParados.test.ts` | 12 | regra de pedidos parados (alert-pending-orders) · calcula as horas parado arredondando para baixo · vira crítico só acima de 48h · monta alerta de alertas_historico com tenant, fonte e pedido_id … |
| `src/services/__tests__/productService.test.ts` | 12 | productService.getAll · filtra a busca e a curva no banco e pagina com range · nao envia filtros quando a busca e a curva estao vazias · nao filtra por ativo quando o catalogo pede os inativos … |
| `scripts/db-audit/psql-environment.test.mjs` | 11 | separates URI parameters, preserves TLS and hides credentials in private temporary passfile · cleans the exact temporary password file on child failure · IPv6, escaped usernames/databases and empty password preserve libpq semantics · rejects URI overrides/ambiguous options: ${query.split( … |
| `src/lib/navigation/__tests__/breadcrumbLabels.test.ts` | 11 | montarCrumbs · resolve rotulo de rota conhecida e nao deixa a atual como link · mascara segmento identificador como Detalhes · titulo publicado pela tela vence o mapa e o mascaramento … |
| `supabase/functions/_shared/envelope.test.ts` | 11 | montarErro devolve success:false, codigo e sem details vazio · semValidacao responde 422 com details por campo · erro interno é 500, nunca 400, e não vaza a mensagem · ErroPublico mantém status e mensagem … |
| `scripts/lib/seguranca-processo.test.mjs` | 10 | resolverExecutavel devolve caminho absoluto existente igual ao do shell · resolverExecutavel lanca para comando inexistente · estaDentro aceita a raiz e subpastas · estaDentro recusa  … |
| `src/features/inventory/pages/__tests__/EstoqueSegurancaPage.test.tsx` | 10 | EstoqueSegurancaPage · lista produtos abaixo do ponto com a quantidade sugerida · mostra estado vazio quando nada está abaixo do ponto · avisa quantos produtos estão sem giro mensal … |
| `src/hooks/__tests__/useBackNavigation.test.tsx` | 10 | useBackNavigation · sem history.state (aba aberta direto na URL) sobe para o pai da rota · com idx=0 (primeira entrada da sessao) nao chama navigate(-1) · com idx=3 volta pelo historico, sem recalcular pai … |
| `src/hooks/__tests__/useNavigationShortcuts.test.tsx` | 10 | useNavigationShortcuts · navega com Alt+H quando o foco esta fora de campos · nao captura mais Ctrl+letra nem Cmd+letra, que pertencem ao navegador · nao dispara enquanto o usuario digita em input … |
| `src/services/__tests__/batchService.test.ts` | 10 | batchService · createBatch grava apenas status do enum do banco · updateQuantity zera o lote sem marcar como cancelado · updateQuantity recusa deixar o lote negativo … |
| `src/services/__tests__/distribuicaoTarefasService.test.ts` | 10 | distribuicaoTarefasService · listarOperadores chama picking-assign (listar_operadores) e valida a resposta · listarOperadores devolve o mapa de responsáveis e envia a filial quando existe · atribuirTarefa e distribuirAutomaticamente enviam warehouse_id só com filial … |
| `src/services/__tests__/movimentacaoService.test.ts` | 10 | movimentacaoService · getAll pagina, normaliza campos aninhados e retorna total · getAll recorta por período quando dataInicio/dataFim são informadas · getAll sem período não filtra por data … |
| `scripts/db-audit/psql-safe.test.mjs` | 9 | forwards flags/args to psql without the connection string in argv · propagates psql stdin (heredoc), stdout and stderr, and its exit code · propagates a non-zero psql exit code unchanged · derives PGHOST/PGPORT/PGUSER/PGDATABASE/PGPASSFILE from DESTINO_URL and never leaks DESTINO_URL to the child … |
| `src/components/auth/__tests__/ProtectedRoute.test.tsx` | 9 | ProtectedRoute · libera o conteudo quando o papel esta na lista permitida · nega com  · manda para o login com o destino quando nao ha usuario … |
| `src/components/common/__tests__/LeaveGuard.test.tsx` | 9 | LeaveGuard sem data router (<BrowserRouter>, que e o que o app usa) · renderiza sem lancar, com e sem alteracao pendente · nao derruba a tela que o monta · protege F5 e fechar a aba: beforeunload registrado e pedindo confirmacao … |
| `src/contexts/__tests__/TenantContext.test.tsx` | 9 | TenantContext · cai na primeira filial quando nada foi persistido · troca de filial persiste e volta do localStorage · id persistido que saiu da lista cai na primeira filial, nao trava a tela … |
| `src/features/analytics/hooks/__tests__/useCurvaABC.test.tsx` | 9 | useCurvaABC · classifica pelo acumulado de movimento em 80/15/5, nao por faixas absolutas · deixa tudo em C quando nao houve movimento, em vez de forcar uma reparticao · ordena por giro: produto pesado e parado nao vira classe A … |
| `src/features/inventory/__tests__/enderecamento.test.ts` | 9 | parsePosicaoCodigo · lê o código padrão rua/nível/coluna · lê o código de porta-palete · cai no padrão seguro quando o código não bate … |
| `src/features/quality/pages/__tests__/FormularioTriagem.etapas.test.tsx` | 9 | FormularioTriagem — etapa na URL e rascunho · U-015: sem ?etapa= comeca na fase 1 · U-015: ?etapa=2 abre direto na fase do checklist · U-015: etapa fora da faixa e limitada ao ultimo passo … |
| `src/hooks/__tests__/useDistribuicaoTarefas.test.tsx` | 9 | useDistribuicaoTarefas · supervisor/admin carrega a lista de operadores · com filial atual, lista, atribui e distribui enviando warehouse_id · expõe o mapa de responsáveis (admin/supervisor) separado dos operadores elegíveis … |
| `src/hooks/__tests__/useInventoryCount.test.ts` | 9 | agregarContagensPorSku (etapas 224/247) · soma todas as posicoes do mesmo SKU em vez de descartar as repetidas · mantem SKUs distintos separados e preserva a ordem de aparicao · descarta linhas sem produto em vez de funde-las num SKU  … |
| `src/pages/admin/__tests__/CobrancasPage.test.tsx` | 9 | CobrancasPage · mostra o aviso de somente consulta · estado de carregamento · estado de erro com nova tentativa … |
| `src/services/__tests__/orderService.test.ts` | 9 | orderService.updateStatus · grava o novo status e retorna a linha afetada · falha quando a RLS bloqueia (0 linhas afetadas em silêncio) · orderService.create … |
| `src/services/__tests__/pagamentosService.test.ts` | 9 | pagamentosService.listar · lê a tabela pagamentos, mais recentes primeiro, com teto de 500 · aplica status, método e origem no servidor · busca por pagador ou referência com o termo limpo … |
| `src/components/tarefas/__tests__/DistribuicaoTarefasUI.test.tsx` | 8 | DistribuirAutomaticoDialog · mostra quantas pendentes sem operador e envia o limite digitado · bloqueia limite fora de 1..50 e o caso sem tarefas · AtribuirOperadorSelect … |
| `src/features/analytics/hooks/__tests__/useOperationalLive.test.tsx` | 8 | useOperationalLive — contagens no servidor (E-155) · deriva os KPIs dos counts, não das linhas baixadas · faz 16 contagens head:true e só 2 selects de atividade · propaga o erro do banco em vez de mostrar zeros … |
| `src/hooks/__tests__/useSwipeBack.test.tsx` | 8 | useSwipeBack · volta ao arrastar da borda esquerda além do limiar · ignora o gesto que começa longe da borda · ignora arrasto curto ou muito vertical … |
| `src/lib/navigation/__tests__/sugerirRota.test.ts` | 8 | distanciaEdicao · devolve 0 para strings iguais e o tamanho quando uma e vazia · conta uma troca de caractere como distancia 1 · sugerirRota … |
| `src/lib/schemas/__tests__/pedidoFormSchema.test.ts` | 8 | podeTransicionar · permite o fluxo normal do pedido · permite cancelar antes do envio e voltar uma etapa · bloqueia pular etapas e sair de estados finais … |
| `src/pages/__tests__/GestaoTarefasDistribuicao.test.tsx` | 8 | GestaoTarefas - distribuição aos operadores · supervisor vê o operador de cada tarefa, a coluna Atribuída e o botão de distribuir · mostra o nome de responsável admin/supervisor (fora do rodízio) e rótulo neutro sem nome, nunca UUID · o seletor de uma tarefa de admin mostra o nome dele em vez de ficar vazio … |
| `src/services/__tests__/ipWhitelistService.test.ts` | 8 | ipValido · aceita %s · recusa %s · ipWhitelistService … |
| `scripts/rls-audit.test.mjs` | 7 | tabela com RLS e sem nenhuma policy reprova (etapa 109) · policy nova sem cláusula TO reprova e é nomeada com arquivo e linha (etapa 261) · policy nova FOR UPDATE sem WITH CHECK reprova (etapa 265) · passivo congelado no baseline não reprova, e comentário não conta como policy … |
| `src/components/ImportExport/__tests__/ExportButton.test.tsx` | 7 | ExportButton · renderiza label default  · respeita a prop disabled · exibe spinner e texto  … |
| `src/components/common/__tests__/page-states-lote7.test.ts` | 7 | estados de tela (erro + nova tentativa) — lote 7 · SecurityOverview não finge conta segura quando a consulta falha · SecurityAlerts não mostra zero alertas quando a consulta falha · DeviceManagement mostra erro dos dispositivos com nova tentativa … |
| `src/components/organisms/layout/__tests__/MobileNavigation.test.tsx` | 7 | MobileNavigation — acessibilidade do FAB (U-116) · fecha com clique fora e aria-expanded acompanha o estado · abre com clique, mostra o painel como dialog e aria-expanded vira true · abre com Enter no FAB … |
| `src/features/inventory/services/estoqueSegurancaService.test.ts` | 7 | estoqueSegurancaService · calcular chama a edge com somente_abaixo=true (evita ~21 mil linhas) · calcular rejeita resposta fora do contrato · calcular propaga o erro da edge … |
| `src/hooks/__tests__/useDraft.test.ts` | 7 | useDraft (U-128) · grava o rascunho depois do debounce e le de volta · nao grava antes do debounce · expoe o rascunho anterior sem aplica-lo e descarta quando pedido … |
| `src/hooks/__tests__/useInventarioCiclico.transicoes.test.ts` | 7 | useInventarioCiclico — transicoes do ciclo (etapa 244) · nao chama update ao iniciar ciclo concluido · nao reescreve data_inicio quando o ciclo ja tem valor · filtra o update de iniciar por status agendado … |
| `src/pages/admin/__tests__/BackupsPage.test.tsx` | 7 | BackupsPage · lista os arquivos com nome e tamanho · mostra o estado vazio quando não há backup · mostra erro com nova tentativa quando a lista falha … |
| `src/pages/orders/__tests__/OrderDetailPage.test.tsx` | 7 | OrderDetailPage · mostra o pedido, o armazém vinculado e o vazio de itens · lista os itens com o progresso de atendimento · mostra estado de erro quando a consulta do pedido falha … |
| `src/pages/orders/__tests__/OrdersPage.test.tsx` | 7 | OrdersPage · carrega os pedidos do serviço e mostra a contagem real · mostra o pedido cancelado no board em vez de escondê-lo · arrastar para uma coluna válida grava o novo status … |
| `src/plugins/__tests__/registry.test.ts` | 7 | Plugin SDK · satisfiesMinVersion respeita semver simples · registra, ativa e desativa plugin · concede so as permissoes declaradas e validas … |
| `src/services/__tests__/gamificacaoService.test.ts` | 7 | gamificacaoService.addXP · grava o historico com as colunas reais da tabela · nao devolve false quando o historico falha depois do saldo gravado · gamificacaoService.checkConquistas … |
| `src/services/__tests__/pedidosParadosService.test.ts` | 7 | pedidosParadosService · chama a edge alert-pending-orders com o limite e devolve a resposta validada · usa 24h quando o limite não é informado · falha quando a resposta não tem o formato esperado (edge antiga/errada) … |
| `src/services/__tests__/receivingService.test.ts` | 7 | receivingService · getRecebimentos retorna lista ordenada · getRecebimentos propaga erro via handleReceivingError · createRecebimento aplica defaults obrigatórios … |
| `src/components/common/__tests__/PendenciasEtapa.test.tsx` | 6 | PendenciasEtapa (U-133) · nao renderiza nada sem pendencia · lista cada pendencia e pluraliza o titulo · usa o singular com uma pendencia … |
| `src/components/common/__tests__/confirmacao-destrutiva.test.tsx` | 6 | confirmacao destrutiva · nao usa confirm() nativo em nenhum arquivo de src · mantem dialogo de confirmacao nas acoes destrutivas que nao tinham · MutationCache global … |
| `src/components/common/__tests__/page-states-lote6.test.ts` | 6 | estados de tela (erro + nova tentativa) — lote 6 · AdminTelemetria mostra erro no lugar da tabela e permite tentar novamente · Etiquetas não mostra lista vazia quando a consulta falha · Integração de transportadoras sinaliza erro dos romaneios em trânsito … |
| `src/components/forms/__tests__/RichTextEditor.test.tsx` | 6 | RichTextEditor (forms) · renderiza o conteúdo inicial e a barra de formatação · botão de negrito executa o comando sem erro · barra reflete o negrito ativo no cursor (re-render por transação) … |
| `src/components/inventario/__tests__/InventarioConfigTab.test.tsx` | 6 | InventarioConfigTab · mostra os valores gravados no banco, nao as constantes do codigo · grava a tolerancia editada na tabela inventario_config · nao deixa quem nao e admin editar … |
| `src/config/__tests__/supabaseEnvAlias.test.ts` | 6 | aliasSupabaseEnv · usa os nomes da integração quando faltam as VITE_* · nunca sobrescreve VITE_* já definidas · prefere a publishable à anon legada e ignora valores vazios … |
| `src/features/analytics/services/__tests__/backtestDemanda.test.ts` | 6 | preverConsumoDiario · usa o backtest walk-forward e escolhe um modelo quando a série é longa · zero-fill de dias sem saída: o buraco de 5 dias entra na série como 0 · reflete queda recente no consumo em vez de repetir a média cheia … |
| `src/features/dashboard/hooks/__tests__/useDashboard.test.tsx` | 6 | useDashboard hook · should fetch and return dashboard metrics · monta a serie de 7 dias com os eventos reais de rastreamento (F194) · filtra entradas, saidas e triagens pelo inicio do dia local … |
| `src/features/quality/components/__tests__/amostragemUtils.test.ts` | 6 | avaliarAmostragem · reprova no proprio numero de rejeite (Ac=0 / Re=1 com 1 defeito) · aprova quando os defeitos ficam no limite de aceite · marca limite entre aceite e rejeite (Ac=1 / Re=3 com 2 defeitos) … |
| `src/features/receiving/components/__tests__/ResumoRevisaoConferencia.test.tsx` | 6 | ResumoRevisaoConferencia (U-139) · mostra zero de diferenca quando bate com o esperado · mostra o delta negativo da quantidade quando falta item · mostra o delta positivo com sinal explicito … |
| `src/features/shipping/services/__tests__/shippingService.getRomaneios.test.ts` | 6 | shippingService.getRomaneios · limita a consulta a 500 romaneios · ignora o campo status do item (coluna inexistente em romaneio_itens) e usa pendente · usa o status do comprovante mais recente do item … |
| `src/features/shipping/services/__tests__/shippingService.transicoes.test.ts` | 6 | shippingService — transicoes de status (V12) · recusa entregar de novo um romaneio ja entregue · recusa pular do cancelado para em transito · confirma a transicao permitida confirmado -> em_transito … |
| `src/hooks/__tests__/useProdutividade.test.tsx` | 6 | useProdutividade · mantem as metricas por operador e nao perde quem nao tem gamificacao · faz 5 consultas no total, nao 3 por operador · agrega todas as paginas: a triagem 501 nao e perdida nem some do operador … |
| `src/hooks/__tests__/useScrollRestoration.test.tsx` | 6 | useScrollRestoration · vai ao topo ao abrir uma tela nova (PUSH) · restaura a posição guardada no Voltar (POP) · assume o controle do scroll do navegador … |
| `src/hooks/__tests__/useTriagemTimer.test.ts` | 6 | useTriagemTimer (F419) · conta o tempo real do relogio, nao o numero de ticks · nao atrasa quando a aba fica em segundo plano e o setInterval e estrangulado · desconta o tempo pausado … |
| `src/lib/__tests__/flowTelemetry.test.ts` | 6 | flowTelemetry (U-166) · emite flow_start, flow_step e flow_finish como eventos · mede a duracao entre start e finish e guarda a amostra · devolve null quando o inicio nao foi registrado (recarregou no meio) … |
| `src/lib/__tests__/monitoring.test.ts` | 6 | logError · grava uma vez por erro distinto, mas sempre reporta ao Sentry · trata a mesma mensagem de origens diferentes como registros distintos · para de gravar depois de 20 mensagens distintas na mesma sessao … |
| `src/lib/__tests__/seo-canonico.test.ts` | 6 | SEO canônico e tema único · canonical e og:url usam o domínio próprio, nunca o preview do Lovable · theme-color é única e igual em index.html, manifest e SEO · telas internas são noindex por padrão … |
| `src/lib/__tests__/seo-pwa.test.ts` | 6 | SEO/PWA — manifest único e rotas públicas (E-184) · não emite dois manifests concorrentes · usa a mesma cor de tema no HTML e no manifest · robots.txt bloqueia rotas internas e libera só raiz e login … |
| `src/lib/__tests__/sugestaoLote.test.ts` | 6 | sugestaoLote — rotacao de consumo · FEFO traz primeiro o lote que vence antes e joga lote sem validade para o fim · FIFO pega o recebido primeiro e LIFO o recebido por ultimo · escolhe FEFO quando existe validade e FIFO quando nenhum lote vence … |
| `src/pages/__tests__/AutomacoesPedidosParados.test.tsx` | 6 | Automações — alerta de pedidos parados · dispara a edge com o limite digitado, avisa o resultado e recarrega os alertas · mostra o estado vazio quando nenhum pedido está parado · avisa que os pedidos já tinham alerta aberto (dedupe) … |
| `src/pages/__tests__/ProdutosPage.test.tsx` | 6 | ProdutosPage · should display skeletons during search transition · envia a busca para o servidor usando o valor com debounce · mostra o recorte da pagina e avanca para a proxima pagina … |
| `src/pages/orders/components/__tests__/GerarListaSeparacaoDialog.test.tsx` | 6 | GerarListaSeparacaoDialog · mostra o resumo e envia o pedido com a estratégia escolhida · exibe linhas da lista, selo de estoque insuficiente e faltantes · avisa quando não há saldo para nenhum item … |
| `src/services/__tests__/backupService.test.ts` | 6 | backupService · lista chama backup-database com acao listar e devolve os arquivos · rejeita resposta de lista fora do contrato · gera backup pela edge backup-database … |
| `src/services/__tests__/barcodeService.test.ts` | 6 | gerarCodigoBarras · gera EAN-13 com prefixo brasileiro e digito verificador valido · gera CODE128 interno com prefixo EST · barcodeService.generateBarcode … |
| `src/services/__tests__/comprasService.test.ts` | 6 | comprasService · só deixa avançar o pedido pelo fluxo permitido · soma os itens com arredondamento de centavos · cria o pedido pela edge, sem mandar campo vazio … |
| `src/services/__tests__/pickingPedidoService.test.ts` | 6 | itensParaSeparar · usa o que falta atender, soma o mesmo produto e ignora linha concluída ou sem produto · pickingPedidoService.gerarLista · chama a edge generate-pick-list com o contrato e valida a resposta … |
| `src/services/__tests__/qualityService.test.ts` | 6 | qualityService · getAll retorna lista · getAll lança erro do banco · create injeta data_inicio ISO … |
| `src/components/admin/__tests__/CronHttpBadge.test.tsx` | 5 | CronHttpBadge · trata 4xx/5xx e ausência de resposta como falha, 2xx como ok · avisa quando não há retorno HTTP medido · mostra o erro da edge quando a última execução falhou … |
| `src/components/alertas/__tests__/AlertasHistoricoTable.test.tsx` | 5 | AlertasHistoricoTable · renderiza o status ignorado sem derrubar a aba · não quebra com severidade fora da lista conhecida · mantém os botões de tratamento do alerta ativo … |
| `src/components/common/__tests__/page-states-lote4.test.ts` | 5 | estados de tela nas paginas administrativas (E-181 lote 4) · %s trata erro com nova tentativa · %s nao recarrega a pagina inteira como retry · %s tem estado de carregamento … |
| `src/components/common/__tests__/page-states-lote5.test.ts` | 5 | E-181 lote 5 — falha de carregamento visível e recuperável · ${arquivo} mostra erro com nova tentativa · SerialsPage não cai em  · UsersPage substitui o card de erro sem saída por ErrorState com nova tentativa … |
| `src/components/common/__tests__/page-states.test.ts` | 5 | estados de tela nas paginas operacionais (E-181) · %s trata erro com nova tentativa · %s nao recarrega a pagina inteira como retry · %s tem estado de carregamento … |
| `src/components/filters/__tests__/SavedFiltersDropdown.test.tsx` | 5 | SavedFiltersDropdown · mostra estado vazio quando o usuário não tem filtro salvo · aplica o filtro salvo e conta o uso ao clicar · salva o filtro atual com o nome digitado … |
| `src/components/layout/__tests__/MobileMenuDrawer.test.tsx` | 5 | MobileMenuDrawer · não renderiza nada quando fechada · é um diálogo modal e recebe o foco ao abrir · fecha no Escape … |
| `src/components/layout/header/__tests__/FilialSwitcher.test.tsx` | 5 | FilialSwitcher · nao aparece quando o usuario tem uma filial so · nao aparece enquanto a lista carrega · aparece com o codigo e o nome da filial em uso … |
| `src/components/layout/sidebar/__tests__/SidebarNavButton.test.tsx` | 5 | SidebarNavButton · tem min-h-11 (44px) no item expandido · mantem min-h-11 tambem no item colapsado (alem do h-11 fixo) · ativo: icone recebe stroke-width maior que o inativo … |
| `src/components/layout/sidebar/__tests__/sidebarNavFlag.test.ts` | 5 | menu lateral — item que depende de flag de ambiente · mostra gamificacao e modo offline quando as duas flags estao ligadas · esconde cada item so pela sua propria flag · nao mexe em item sem flag declarada … |
| `src/components/layout/sidebar/__tests__/sidebarNavPapel.test.ts` | 5 | menu lateral — itens de rota fechada por papel · esconde do operador todo item cuja rota exige admin/supervisor · mantem esses itens para supervisor e admin · nao esconde nada enquanto o papel ainda e desconhecido … |
| `src/components/trocas/__tests__/slaTrocas.test.tsx` | 5 | SLA de trocas e devolucoes · conta dias corridos desde a abertura · vence so depois do prazo e enquanto nao estiver concluido · mostra o aviso de SLA no card do registro vencido … |
| `src/components/trocas/__tests__/statusTrocas.test.ts` | 5 | status de trocas/devolucoes · distingue recebido de em_transito · leva recebido de volta para o enum do banco · coloca recebido entre enviado e concluido no fluxo … |
| `src/features/receiving/__tests__/RecebimentoPagePapel.test.tsx` | 5 | RecebimentoPage — acoes de escrita por papel · nao oferece registrar nem importar para o operador, e explica o motivo · oferece registrar e importar para o supervisor · nao leva o operador a tela de conferencia pelo cartao … |
| `src/features/shipping/services/__tests__/romaneiopdf.test.ts` | 5 | montarEntregasDoRomaneio · mapeia cada parada para uma etiqueta de entrega · preserva nulos quando o romaneio não tem peso ou nota fiscal · usa o código do romaneio como nome do produto quando pedido … |
| `src/hooks/__tests__/useDocumentTitle.test.tsx` | 5 | useDocumentTitle · define o título da aba e restaura o anterior ao desmontar · sem título (layout aninhado) não mexe no título atual · acompanha a troca de rota … |
| `src/hooks/__tests__/useIndexedDB.test.tsx` | 5 | useIndexedDB (F418) · fecha a conexao que realmente foi aberta ao desmontar · fecha a conexao quando o banco e trocado · grava, le e remove o registro … |
| `src/hooks/__tests__/useNotificacaoPushAtiva.test.ts` | 5 | useNotificacaoPushAtiva · assume ativo quando ainda nao ha preferencia gravada · desliga quando o operador desmarcou o switch · acompanha o aviso de configuracao alterada sem recarregar a pagina … |
| `src/hooks/__tests__/useNotificationOperations.test.ts` | 5 | useNotificationOperations — linha afetada no UPDATE de lida · markAsRead propaga erro quando notificacoes e alertas_historico afetam 0 linhas · markAsRead resolve sem cair no fallback quando notificacoes afeta 1 linha · markAsRead cai no fallback de alertas_historico e resolve quando esse afeta 1 linha … |
| `src/hooks/__tests__/useSelecaoPersistida.test.tsx` | 5 | useSelecaoPersistida · começa vazia e grava na sessão · restaura a seleção gravada ao montar de novo · aceita atualização por função e limpa a chave quando esvazia … |
| `src/hooks/__tests__/useTrocasDevolucoes.sucesso-falso.test.tsx` | 5 | useTrocasDevolucoes — sucesso falso em UPDATE de 0 linhas · atualizarStatus devolve false e avisa quando a RLS barra (0 linhas) · atualizarStatus devolve true e confirma quando a linha e gravada · atualizarStatus grava analisado_por quando o status sai de aberto … |
| `src/hooks/useInventarioCiclico/__tests__/registrarContagem.test.ts` | 5 | registrarContagem — contagem fantasma (etapa 133) · busca o saldo real em estoque_posicao e cria a contagem quando a posicao nao tem linha no ciclo · propaga erro do select em vez de fabricar uma linha · explica o caso de dois lotes em vez de repassar o texto do PostgREST … |
| `src/lib/__tests__/erroPermissao.test.ts` | 5 | mensagemDeErro · explica falta de permissao a partir do codigo 42501 · explica falta de permissao quando so a mensagem cita RLS · mantem a mensagem do Error quando nao e permissao … |
| `src/lib/__tests__/exigeSegundoFator.test.ts` | 5 | exigeSegundoFator · exige /2fa quando o usuario tem fator verificado e a sessao esta em aal1 · nao exige quando a sessao ja esta em aal2 · nao exige quando o usuario nao tem 2FA habilitado … |
| `src/lib/__tests__/initAnalytics.test.ts` | 5 | initAnalytics · loader do GA4 · sem VITE_GA_ID não injeta script nem define gtag · com VITE_GA_ID injeta o script, define gtag e envia config · boot · validação de ambiente e telemetria ligadas no main.tsx … |
| `src/lib/__tests__/mfaCodigosBackup.test.ts` | 5 | codigos de recuperacao do MFA · gera 10 caracteres agrupados e fora do alfabeto ambiguo · aceita o mesmo codigo com hifen, espaco ou minuscula · recusa codigo com tamanho errado … |
| `src/lib/__tests__/offlineQueue.test.ts` | 5 | fila de operacoes offline · enfileira e conta as operacoes pendentes · remove a operacao quando o PostgREST confirma · mantem a operacao quando o PostgREST devolve erro sem lancar excecao … |
| `src/pages/__tests__/AlertasInteligentesPapel.test.tsx` | 5 | AlertasInteligentes — reconhecer alerta por papel · nao grava nada quando o papel nao pode tratar alerta · grava o reconhecimento quando o papel e supervisor · so reconhece alerta que ainda esta ativo (filtro de status de origem) … |
| `src/pages/__tests__/OndasRota.test.tsx` | 5 | Ondas — planejar e otimizar rota · planejar chama wave-planning e avisa quantas ondas nasceram · sem tarefa pendente avisa em vez de comemorar onda criada · otimizar rota abre o dialogo com a sequencia devolvida pela funcao … |
| `src/pages/__tests__/ProdutosPapel.test.tsx` | 5 | ProdutosPage — acoes de escrita por papel · esconde  · mostra  · nao oferece  … |
| `src/pages/admin/__tests__/AcessoIpPage.test.tsx` | 5 | AcessoIpPage · mostra o aviso de que a lista ainda não bloqueia o login · mostra erro com tentar novamente · lista os IPs cadastrados … |
| `src/pages/auth/__tests__/ResetPassword.test.tsx` | 5 | ResetPassword · barra senha que nao cumpre as 5 regras · barra quando a confirmacao nao bate · aceita senha que cumpre as 5 regras e chama o Supabase … |
| `src/pages/customers/__tests__/CustomerDetailPage.test.tsx` | 5 | CustomerDetailPage · mostra o cadastro do cliente buscado por id · lista os pedidos vinculados ao cliente · avisa quando o cliente não existe … |
| `src/pages/warehouses/__tests__/WarehousesPage.test.tsx` | 5 | WarehousesPage — desativação (soft delete) · desativa com update ativo=false em vez de apagar a linha · bloqueia a desativação quando há posições ocupadas e não chama update · bloqueia a desativação quando há tarefas em aberto e pedidos em andamento … |
| `src/plugins/__tests__/host.test.tsx` | 5 | Plugin host · monta caminho da rota dentro do prefixo de plugin · converte nav de plugin em item de sidebar com papel e icone · entrega evento de dominio ao handler do plugin ativo … |
| `src/services/__tests__/authService.test.ts` | 5 | authService.getRole fail-closed · retorna null quando o banco falha (nao libera operador) · retorna null quando usuario nao tem role cadastrada · tenta de novo e devolve a role quando a 1a leitura falha por erro transitorio … |
| `src/utils/__tests__/role.test.ts` | 5 | highestRole · escolhe a role de maior poder entre tenants · devolve null quando nao ha role · ignora valores desconhecidos … |
| `supabase/functions/create-sales-order/contract.test.ts` | 5 | Contract: create-sales-order - valid payload · Contract: create-sales-order - empty items · Contract: create-sales-order - invalid customerId · Contract: create-sales-order - negative quantity … |
| `supabase/functions/webhook-handler/contract.test.ts` | 5 | Contract: Valid Webhook Payload · Contract: Missing Event field · Contract: Event name too long (>200 chars) · Contract: Empty event name … |
| `tests/e2e/auth-navigation.spec.ts` | 5 | Auth and Navigation Flow · Redirect to login when unauthenticated · Login and Logout Flow · Protected Routes access control … |
| `tests/e2e/basic-flow.spec.ts` | 5 | E2E: Fluxos Críticos do Sistema WMS · Módulo: Inventário (estoque) - navegação e renderização · Módulo: Recebimento - renderização do módulo · Módulo: Romaneios - verificação de entrega … |
| `scripts/gen-openapi.test.mjs` | 4 | adiciona 422 so onde ha requestBody · cria os schemas do envelope · declara request_id e fields no schema · e idempotente: a segunda passada nao muda nada |
| `src/components/ImportExport/__tests__/ExportButton.error.test.tsx` | 4 | ExportButton — telemetria de erro · registra breadcrumb de start em cada exportação · chama captureException quando onExport lança · reseta o spinner mesmo após onExport falhar |
| `src/components/ImportExport/__tests__/ExportSection.paginacao.test.tsx` | 4 | ExportSection — paginacao (F423) · pagina ate a ultima linha em vez de cortar em 5.000 · avisa quando atinge o teto de seguranca · ordena por created_at decrescente para o recorte ser deterministico |
| `src/components/a11y/__tests__/SkipLinks.test.tsx` | 4 | SkipLinks · expõe os alvos existentes no AppLayout: #main-content e #main-nav · usa um landmark de navegação rotulado · respeita alvos customizados |
| `src/components/auth/__tests__/RoleRoute.test.tsx` | 4 | RoleRoute · mostra carregamento enquanto o papel ainda nao chegou, sem renderizar a rota filha · nega acesso quando o papel nao esta na lista permitida · renderiza a rota filha quando o papel esta na lista permitida |
| `src/components/common/__tests__/Breadcrumbs.test.tsx` | 4 | Breadcrumbs (U-152) · monta a trilha de uma rota de detalhe de recebimento · mascara id longo como Detalhes · nao renderiza na home nem no dashboard |
| `src/components/common/__tests__/FiltroRolavel.test.tsx` | 4 | FiltroRolavel (U-114) · aplica scroll-snap na lista e mantem role/aria-label · traz a aba focada para a viewport · nao mostra seta quando nada esta fora da viewport |
| `src/components/common/__tests__/GlobalLoadingBar.test.tsx` | 4 | GlobalLoadingBar · fica fora do DOM quando não há busca nem navegação · usa o tom discreto quando só há refetch de dados · usa o tom primary quando a rota muda |
| `src/components/common/__tests__/ProdutoSearchSelect.test.tsx` | 4 | ProdutoSearchSelect · busca no servidor, 50 por vez, em vez de carregar o catalogo inteiro · escolher devolve id e produto · termo digitado vira filtro por nome ou SKU, sem caracteres que quebram o filtro |
| `src/components/common/__tests__/async-states.dom.test.tsx` | 4 | estados de tela (E-181) · erro e anunciado como alert e o botao repete a busca · erro sem onRetry nao mostra botao morto · vazio e carregamento sao anunciados (role=status) |
| `src/components/common/__tests__/page-states-lote3.test.ts` | 4 | estados de tela nas paginas de estoque (E-181 lote 3) · %s trata erro com nova tentativa · %s nao recarrega a pagina inteira como retry · %s tem estado de carregamento e lista |
| `src/components/gamificacao/__tests__/ConquistaNotificacoes.test.tsx` | 4 | useConquistaNotificacoes · avisa a conquista desbloqueada que ainda nao foi notificada · nao avisa de novo o que ja esta no localStorage · nao avisa nada com enabled false |
| `src/components/integracoes/__tests__/CatalogoMestreCard.test.tsx` | 4 | CatalogoMestreCard · mostra o resumo da ultima execucao e o cursor guardado · avisa quando o catalogo nunca foi sincronizado · mostra o erro quando a leitura do estado falha |
| `src/components/inventario/__tests__/AceitarContagemDialog.test.tsx` | 4 | AceitarContagemDialog · so confirma com justificativa de ao menos 5 caracteres · mantem aberto quando a acao falha · nao renderiza sem contagem |
| `src/components/inventario/__tests__/CicloCard.test.tsx` | 4 | CicloCard · usa a meta configurada em vez do limite fixo de 98 · fica ambar ate 3 pontos abaixo da meta e vermelho abaixo disso · acompanha a meta quando ela muda |
| `src/components/kpis-page/KPIMetasTable.test.tsx` | 4 | KPIMetasTable — exclusão com confirmação (E-156) · não exclui ao clicar na lixeira: pede confirmação primeiro · exclui somente depois de confirmar · cancelar fecha o diálogo sem excluir |
| `src/components/layout/sidebar/__tests__/SidebarAccordionGroup.test.tsx` | 4 | SidebarAccordionGroup · anuncia o grupo fechado com aria-expanded=false · ao abrir, liga aria-expanded=true e aria-controls ao conteudo no DOM · abre ja expandido quando a rota atual esta no grupo |
| `src/components/mobile/__tests__/viewport-mobile.test.ts` | 4 | viewport mobile (E-179) · nao usa vh/screen em altura de tela (so dvh) · o breakpoint mobile nao colide com o md do Tailwind (768px) · a casca do app usa min-h-dvh e mantem a navegacao mobile montada |
| `src/components/movimentacao/__tests__/NovaMovimentacaoDialog.test.tsx` | 4 | NovaMovimentacaoDialog · nao registra quando o formulario esta vazio · registra a alocacao com produto, origem, destino, quantidade e descricao · nao exige origem em tipo que nao e remanejamento |
| `src/components/navigation/__tests__/Stepper.keyboard.test.tsx` | 4 | Stepper por teclado · expõe cada passo como botão e marca o atual com aria-current · Tab alcança os passos e Enter/Espaço disparam onChange · sem onChange os passos ficam desabilitados (nada de clique morto) |
| `src/components/notification/__tests__/notificationHelpers.test.ts` | 4 | getTipoSeveridade · nao trata falta de estoque como sucesso · mantem os tipos antigos e cai em info no desconhecido · mapSeveridade continua traduzindo a severidade do banco |
| `src/components/produtos/__tests__/ProductGrid.test.tsx` | 4 | ProductGrid · should display skeletons when loading prop is true · should display product list when loading is false and products are provided · should display empty state when no products and not loading |
| `src/components/ui/__tests__/field-label-a11y.test.ts` | 4 | rótulo associado em todos os campos (E-172) · todo controle de formulário tem nome acessível · todo htmlFor estático aponta para um id existente no mesmo arquivo · nenhum id estático se repete no mesmo arquivo |
| `src/components/ui/kanban/__tests__/KanbanBoard.test.tsx` | 4 | KanbanBoard · mostra os itens na coluna certa e permite arrastar entre colunas · não avisa movimento quando o card cai na mesma coluna · sem onMoveItem o card não é arrastável |
| `src/features/analytics/hooks/__tests__/useDemandForecast.test.ts` | 4 | useDemandForecast · resumo e período da análise IA · expõe o resumo e o período devolvidos pela edge previsao-demanda · resposta sem resumo e sem período (formato antigo) não quebra a tela · erro na edge não mantém resumo/período de uma execução anterior |
| `src/features/analytics/hooks/__tests__/useRealtimeKPIs.test.tsx` | 4 | useRealtimeKPIs · assina as nove tabelas de KPI · invalida as chaves reais quando %s muda · nao invalida chaves inexistentes (bug do E-154) |
| `src/features/inventory/__tests__/bulk-guards.test.ts` | 4 | atualização em massa não dispara duas vezes · %s ignora clique repetido e seleção vazia · %s desabilita os dois botoes durante a mutacao · Posicoes trata a falha do clique em massa com aviso |
| `src/features/receiving/components/__tests__/ImportarNFDialog.rpc.test.tsx` | 4 | ImportarNFDialog Ã¢â‚¬â€ etapa 207 · grava documento, itens e lotes numa unica RPC transacional · nao escreve em nfe_documents nem em lotes direto do cliente · barra a importacao quando o XML traz SKU sem cadastro, sem chamar a RPC |
| `src/features/receiving/pages/__tests__/ConferenciaRecebimento.concorrencia.test.tsx` | 4 | ConferenciaRecebimento — lock otimista no salvamento · filtra por id e version e navega quando a linha e gravada · com outro lote na fila, oferece o proximo item em vez de voltar a lista (U-138) · nao navega e avisa quando o UPDATE afeta 0 linhas (version divergente ou RLS) |
| `src/features/shipping/components/__tests__/CotarFreteForm.test.tsx` | 4 | CotarFreteForm · valida antes de chamar a edge · modo real mostra preço e prazo e envia o corpo certo · modo simulado NÃO mostra preço, só o aviso de integração |
| `src/hooks/__tests__/useBarcodeScanner.test.tsx` | 4 | useBarcodeScanner — leitor USB · entrega o codigo lido quando termina com Enter · ignora digitacao dentro de campo de texto para nao capturar busca por nome · nao dispara com leitura curta nem quando desabilitado |
| `src/hooks/__tests__/useInventarioCiclico.acuracidade.test.ts` | 4 | mapCiclo.acuracidade · preserva 0 do banco em vez de transformar em ausente · devolve undefined quando o ciclo ainda nao foi avaliado · preserva o valor decimal do banco |
| `src/hooks/__tests__/useRecentRoutes.test.ts` | 4 | registrarRotaRecente · empilha a mais recente primeiro, sem repetir rota · limita a pilha a 6 entradas · ignora registro sem rótulo |
| `src/hooks/__tests__/useRouteFocus.test.tsx` | 4 | useRouteFocus · não rouba o foco no primeiro render · foca o container na troca de rota · respeita o flag de desabilitado (instância aninhada do layout) |
| `src/hooks/__tests__/useTarefas.transicoes.test.ts` | 4 | useTarefas - transicoes da maquina de estados (V12) · recusa concluir tarefa pendente sem gravar · permite iniciar tarefa pendente direto · recusa iniciar tarefa cancelada |
| `src/hooks/__tests__/useWebAuthn.autenticacao.test.ts` | 4 | useWebAuthn · authenticateWithPasskey · sem sessão não chama a edge e avisa que precisa estar logado · verifica a assertion e devolve success quando a edge aprova · assertion reprovada pela edge vira erro na tela e retorno nulo |
| `src/i18n/__tests__/i18n-lang.test.ts` | 4 | idioma do documento · atualiza <html lang> quando o idioma muda · carrega en e es sob demanda, sem tirar pt-BR do bundle inicial · carrega apenas os idiomas suportados, sem en-US duplicado |
| `src/lib/__tests__/cache-unico.test.ts` | 4 | cache e helpers sem duplicata · existe um único QueryClient no app (o de AppProviders) · módulos duplicados e mortos foram removidos · nenhum arquivo importa o helper de head removido |
| `src/lib/__tests__/create-lot-tabela-real.test.ts` | 4 | create-lot grava na tabela e nas colunas que existem · usa a tabela lotes, nunca a tabela lots · toda coluna do insert existe no Insert de lotes · nao sobra nome de coluna do modelo antigo em ingles |
| `src/lib/__tests__/edges-tabelas-existentes.test.ts` | 4 | edge functions so consultam tabela que existe · a lista medida bate com o baseline, tabela por tabela · os totais do baseline batem com o diff medido · nenhuma funcao quebrada le tabela que nao existe em silencio |
| `src/lib/__tests__/exigirLinhaAfetada.test.ts` | 4 | exigirLinhaAfetada · aceita quando ao menos uma linha foi afetada · 0 linhas (bloqueado pela RLS) vira erro de permissão · repassa o erro do PostgREST |
| `src/lib/__tests__/filaArmazenagem.test.ts` | 4 | mapearTarefasArmazenagem · mapeia as tarefas reais para a fila · nao inventa dados quando produto ou posicao estao ausentes · devolve fila vazia quando a consulta nao retorna nada |
| `src/lib/__tests__/rotuloRota.test.ts` | 4 | rotuloDaRota · usa o último segmento legível · pula segmento que parece id · devolve vazio na raiz |
| `src/lib/__tests__/validators-documentos.test.ts` | 4 | validacao de documentos brasileiros (F363) · aceita CPF/CNPJ validos com e sem mascara · recusa digito verificador errado, tamanho errado e sequencia repetida · formata progressivamente sem deixar passar do tamanho |
| `src/pages/__tests__/FornecedoresAvancado.test.tsx` | 4 | FornecedoresAvancado · mostra travessão em vez de 0% quando o score é desconhecido · informa erro real quando o recálculo falha · avisa quando parte dos fornecedores não foi atualizada |
| `src/pages/__tests__/PedidosCompra.test.tsx` | 4 | PedidosCompra · mostra o estado vazio quando não há pedidos · bloqueia o cadastro de fornecedor para quem não é admin nem supervisor (etapa 259) · lista o pedido com o fornecedor e dispara a mudança de status |
| `src/pages/__tests__/Produtos.barcode.test.tsx` | 4 | Produtos: codigo de barras no cadastro · preenche o campo pelo botao de gerar e envia o codigo no cadastro · salva barcode nulo quando o campo fica vazio · mostra o erro de validacao e nao salva quando o formulario esta vazio |
| `src/pages/admin/__tests__/AdminTelemetriaPageLimpeza.test.tsx` | 4 | AdminTelemetriaPage — Limpar +7d · clicar no botão não apaga nada: só abre a confirmação com a contagem · confirmar apaga e registra a auditoria com a contagem · cancelar não apaga nem audita |
| `src/pages/admin/__tests__/AutomacoesPage.test.tsx` | 4 | AutomacoesPage · mostra os totais de execucoes, falhas e sugestoes pendentes · mostra a saude dos jobs de cron e do catalogo replicado · aprova uma sugestao de reposicao |
| `src/pages/admin/__tests__/FeatureFlagsPage.test.tsx` | 4 | FeatureFlagsPage · lista as funcionalidades com a contagem de ligadas, desligadas e ocultas · desliga uma funcionalidade ligada e propaga para o servico de flags · nao deixa criar chave fora do formato area.nome |
| `src/pages/admin/__tests__/IntegrationsPage.test.tsx` | 4 | IntegrationsPage — badge de conexao · marca Falha quando a edge function responde mas o ERP nao (sem upstream_ok) · marca Testado agora so quando upstream_ok vem true · mostra o status HTTP do terceiro quando vem upstream_status |
| `src/pages/admin/__tests__/ObservabilidadePage.test.tsx` | 4 | ObservabilidadePage · mostra os totais agregados que a RPC devolve · avisa quando nao ha indicadores no periodo · mostra o erro da RPC em vez de tela vazia |
| `src/pages/admin/__tests__/WebhookEventsPage.test.tsx` | 4 | WebhookEventsPage · mostra estado vazio sem eventos · lista origem, tipo, ID externo e se foi processado · mostra erro com a mensagem traduzida |
| `src/pages/warehouses/__tests__/WarehouseDetailPage.test.tsx` | 4 | WarehouseDetailPage · mostra o armazém e os indicadores contados no banco · avisa quando o armazém não existe · mostra estado de erro quando a consulta de indicadores falha |
| `src/routes/__tests__/publicRoutes.test.tsx` | 4 | rotas publicas — F429 · erro dentro de uma rota publica cai no boundary, sem tela branca · rota publica saudavel continua renderizando normalmente · as outras rotas publicas tambem estao montadas |
| `src/services/__tests__/inventoryService.test.ts` | 4 | inventoryService.updateStatus · grava status_anterior e o operador no log (F404) · grava o log mesmo sem operador (operador_id nulo) · propaga falha do log em vez de engolir |
| `src/utils/__tests__/logger.producao.test.ts` | 4 | logger.info em producao (F345) · nao descarta a metrica: entra no buffer consultavel · repassa para o Sentry como breadcrumb quando configurado · limita o buffer a 200 entradas |
| `src/utils/__tests__/logger.test.ts` | 4 | Logger utility · should format info messages correctly · should format error messages correctly · mascara campos sensiveis antes de escrever no console |
| `supabase/functions/adjust-inventory/contract.test.ts` | 4 | Contract Test: adjust-inventory - Valid Payload · Contract Test: adjust-inventory - Invalid UUIDs · Contract Test: adjust-inventory - Negative Quantity · Contract Test: adjust-inventory - Missing Motivo |
| `supabase/functions/alert-monitor/contract.test.ts` | 4 | alert-monitor: aceita payload vazio · alert-monitor: aceita severidade válida · alert-monitor: rejeita severidade inválida · alert-monitor: rejeita limite negativo |
| `supabase/functions/calculate-shipping/contract.test.ts` | 4 | Contract Test: calculate-shipping - Valid Request · Contract Test: calculate-shipping - Invalid Carrier · Contract Test: calculate-shipping - Invalid Zip Code · Contract Test: calculate-shipping - Missing Fields |
| `supabase/functions/carrier-book/contract.test.ts` | 4 | Contract: carrier-book - valid payload · Contract: carrier-book - missing carrier · Contract: carrier-book - weight above limit · Contract: carrier-book - invalid shipment_id |
| `supabase/functions/create-shipment/contract.test.ts` | 4 | Contract: create-shipment - valid payload · Contract: create-shipment - invalid orderId · Contract: create-shipment - missing carrier · Contract: create-shipment - missing trackingNumber |
| `supabase/functions/inventory-transfer/contract.test.ts` | 4 | Contract: inventory-transfer - valid payload · Contract: inventory-transfer - negative quantity · Contract: inventory-transfer - invalid UUIDs · Contract: inventory-transfer - optional lote_id UUID |
| `supabase/functions/nfe-import/contract.test.ts` | 4 | nfe-import: aceita access_key de 44 dígitos · nfe-import: rejeita access_key inválida · nfe-import: exige xml_content OU access_key · nfe-import: aceita xml_content |
| `supabase/functions/pix-generate/contract.test.ts` | 4 | Contract: pix-generate - valid payload · Contract: pix-generate - amount zero · Contract: pix-generate - amount above cap · Contract: pix-generate - expiration out of range |
| `supabase/functions/webhook-handler/index.test.ts` | 4 | webhook-handler: unit - schema validation should fail on empty event · webhook-handler: unit - schema validation should fail on very long event · webhook-handler: unit - schema validation should succeed on valid payload · webhook-handler: unit - fuzzing - should handle nested invalid data |
| `tests/e2e/auth-flow.spec.ts` | 4 | Fluxo crítico: autenticação · redireciona rotas protegidas para /auth quando deslogado · sessão persistida no localStorage mantém acesso após reload · credenciais inválidas exibem mensagem de erro |
| `tests/e2e/global-search.spec.ts` | 4 | Fluxo crítico: busca global (Ctrl+K) · abre o dialog com Ctrl+K e fecha com Esc · abre o dialog pelo clique no gatilho e fecha com Esc · prefetch do chunk GlobalSearchDialog dispara ao hover no gatilho |
| `tests/e2e/routes-smoke.spec.ts` | 4 | Smoke: todas as rotas montam no preview/build · renderiza ${path} · Smoke: rota inexistente mostra a pagina 404, nao tela em branco · rota fantasma renderiza o 404 com o caminho tentado |
| `scripts/db-audit/diff.test.mjs` | 3 | aceita estruturas identicas de bancos com identidades diferentes · retorna 1 e identifica objeto divergente · retorna 2 para manifesto invalido |
| `src/components/__tests__/dialogos-enter.test.ts` | 3 | diálogos de criação: Enter envia e ação não é ambígua · %s tem form com onSubmit e submit explícito · %s não deixa botão sem type dentro do form |
| `src/components/admin/__tests__/AuditoriaEnterpriseViewer.caminhos.test.ts` | 3 | AuditoriaEnterpriseViewer · cita ao menos 20 caminhos · %s existe no repositorio |
| `src/components/auth/__tests__/rotas-admin-guard.test.ts` | 3 | contrato de acesso das rotas administrativas · o arquivo tem rotas admin/* para conferir · toda rota admin/* exige admin |
| `src/components/charts/__tests__/TriagemCharts.recomendacao.test.tsx` | 3 | TriagemCharts — recomendação estratégica · deriva a recomendação das triagens reais e não de literais fixos · avisa quando não há triagem concluída no período |
| `src/components/common/__tests__/PageViewTracker.test.tsx` | 3 | PageViewTracker · envia page_view na entrada e a cada troca de rota · nao quebra quando o GA4 nao esta configurado |
| `src/components/common/__tests__/ProximoItemFila.test.tsx` | 3 | ProximoItemFila (U-137/U-138) · oferece o proximo item como acao principal e a lista como secundaria · com fila vazia mostra so o retorno a lista |
| `src/components/forms/__tests__/MarkdownEditor.test.tsx` | 3 | MarkdownEditor.parseMarkdown · converte markdown básico em html permitido · remove script e atributos de evento mesmo antes da sanitiza??o |
| `src/components/forms/__tests__/field-labels.dom.test.tsx` | 3 | E-172: nome acessível dos campos · getByLabelText encontra o campo pelo texto do rótulo · instâncias repetidas do mesmo componente geram ids distintos |
| `src/components/trocas-page/__tests__/NovoRegistroDialog.falha.test.tsx` | 3 | NovoRegistroDialog — gravacao que falha · mantem o dialogo aberto e os campos quando onSave devolve null · fecha e limpa os campos quando onSave devolve o registro gravado |
| `src/components/ui/__tests__/dialog-a11y.test.ts` | 3 | diálogos acessíveis · todo DialogContent tem DialogTitle · todo DialogContent declara descrição ou aria-describedby={undefined} |
| `src/components/ui/__tests__/keyboard-shortcuts-help.test.tsx` | 3 | KeyboardShortcutsHelp (F355) · lista exatamente os atalhos registrados, com o Alt de verdade · abre com ? (Shift+/) e fecha com Escape |
| `src/components/ui/__tests__/table-a11y.test.tsx` | 3 | tabelas semânticas · TableHead usa scope= · todo <th> escrito à mão declara scope |
| `src/config/__tests__/initializeApp.test.ts` | 3 | initializeApp (V36/V41) · devolve true e nao avisa quando a configuracao esta completa · devolve false quando falta variavel obrigatoria |
| `src/features/dashboard/__tests__/status-sistema.test.ts` | 3 | status do sistema e permissoes nao mentem ao operador · monitor de saude marca indisponivel quando a telemetria falha · monitor nao exibe marca de outro produto |
| `src/features/inventory/hooks/__tests__/useEstoque.test.tsx` | 3 | useEstoque — ocupação por tipo de posição (E-153) · calcula porta-paletes e boxes separadamente · devolve 0 (sem NaN) quando não existe posição do tipo |
| `src/features/picking/components/__tests__/RotaColetaDialog.test.tsx` | 3 | RotaColetaDialog · estado vazio quando não há pedidos · botão desabilitado sem seleção e mostra a rota após calcular |
| `src/features/picking/services/rotaColetaService.test.ts` | 3 | rotaColetaService.otimizar · chama picking-optimize com os pedidos e valida a resposta · rejeita resposta fora do contrato |
| `src/hooks/__tests__/useApplyDefaultSavedFilter.test.tsx` | 3 | useApplyDefaultSavedFilter · aplica o filtro padrão uma única vez, mesmo após mudanças de filtro · não aplica nada quando nenhum filtro é padrão |
| `src/hooks/__tests__/useFeatureFlag.test.tsx` | 3 | useFeatureFlag (F360) · le o valor do servico de flags e re-renderiza quando a tabela muda · devolve o default quando a flag nao existe e assina uma unica vez |
| `src/hooks/useInventarioCiclico/__tests__/mapContagem.test.ts` | 3 | mapContagem · preserva contagem zero (nao vira indefinido) · ausencia continua indefinida e ajuste_realizado so e true quando true |
| `src/lib/__tests__/codigoOnda.test.ts` | 3 | gerarCodigoOnda · segue o formato ON-<6 digitos>-<3 digitos> · muda quando o instante da abertura muda |
| `src/lib/__tests__/funcoes-edge-sem-chamador.test.ts` | 3 | edge functions x classificacao (F175) · toda funcao no repositorio tem classificacao medida no inventario · o app nao chama funcao que o inventario diz nunca publicada |
| `src/pages/__tests__/RelatorioFornecedores.test.tsx` | 3 | RelatorioFornecedores · mostra travessão e  · não quebra a tela quando nenhum fornecedor tem métrica |
| `src/pages/admin/__tests__/UsersPagePapelProprio.test.tsx` | 3 | UsersPage — alteracao do proprio cargo · desabilita  · mantem  |
| `src/pages/auth/__tests__/Auth.test.tsx` | 3 | Authentication Flow · should render login form · should call supabase signInWithPassword on form submit |
| `src/pages/categories/__tests__/CategoriesPage.rls.test.tsx` | 3 | CategoriesPage — desativação bloqueada pela RLS · 0 linhas afetadas mostra erro de permissão, não sucesso · 1 linha afetada mostra sucesso e desativa em vez de apagar |
| `src/pages/serials/__tests__/SerialsPage.test.tsx` | 3 | SerialsPage · consulta serial_numbers ordenando pela coluna real  · busca filtra pelo código e pelo nome do produto |
| `src/routes/__tests__/rotas-smoke-completas.test.ts` | 3 | smoke de rotas (F261) · cobre toda rota estatica declarada no router · nao lista rota que o router nao declara |
| `src/test/__tests__/simulation-test-scenarios.test.ts` | 3 | simulation-test scenarios não apontam para casca · extraiu ao menos um cenário do arquivo-fonte · %s não é classificada como stub |
| `src/utils/__tests__/haptics.test.ts` | 3 | haptics · vibra quando o usuário não pediu movimento reduzido · não vibra com prefers-reduced-motion: reduce |
| `supabase/functions/ai-assistant/contract.test.ts` | 3 | ai-assistant: aceita mensagem válida · ai-assistant: rejeita mensagem vazia · ai-assistant: rejeita mensagem gigante (>8k) |
| `supabase/functions/boleto-generate/contract.test.ts` | 3 | boleto-generate: payload válido · boleto-generate: rejeita amount <= 0 · boleto-generate: rejeita documento curto |
| `supabase/functions/carrier-quote-correios/contract.test.ts` | 3 | carrier-quote-correios: rejects missing weight · carrier-quote-correios: rejects invalid CEP · carrier-quote-correios: accepts valid payload |
| `supabase/functions/carrier-track/contract.test.ts` | 3 | Contract: carrier-track - valid payload · Contract: carrier-track - default carrier=auto · Contract: carrier-track - missing tracking_number |
| `supabase/functions/inventory-reserve/contract.test.ts` | 3 | inventory-reserve: reserva válida · inventory-reserve: rejeita quantidade 0 · inventory-reserve: aceita prioridade alta |
| `supabase/functions/picking-confirm/contract.test.ts` | 3 | Contract Test: picking-confirm - Valid Payload · Contract Test: picking-confirm - Negative Quantity · Contract Test: picking-confirm - Empty items |
| `supabase/functions/stock-movement/contract.test.ts` | 3 | stock-movement: entrada válida · stock-movement: rejeita quantidade negativa · stock-movement: rejeita tipo inválido |
| `supabase/functions/tests/webhook-handler_test.ts` | 3 | webhook-handler: should reject invalid method · webhook-handler: should reject invalid secret · webhook-handler: should validate payload schema |
| `tests/e2e/auth-real.spec.ts` | 3 | fluxo logado real (sem mocks) · login, sessão real e RPCs de picking autorizadas · edge com sessao obrigatoria recusa a chave publica sem login |
| `tests/e2e/stress.spec.ts` | 3 | Testes de Carga e Estresse · simulação de múltiplas cargas ao dashboard (sequencial) · estabilidade sob erro de rede (abort das queries) |
| `src/components/ImportExport/__tests__/ImportSection.lote.test.tsx` | 2 | ImportSection — importacao em lote (F239) · manda um unico INSERT com todas as linhas validas e resolve os SKUs numa consulta so |
| `src/components/data/__tests__/Lightbox.a11y.test.tsx` | 2 | Lightbox acessível · expõe nome acessível no diálogo via DialogTitle sr-only |
| `src/components/layout/__tests__/AppLayout.test.tsx` | 2 | AppLayout · não declara role=application, mas preserva o aria-label do container raiz |
| `src/components/ui/__tests__/focus-visible-a11y.test.ts` | 2 | foco visível em quem remove o contorno (E-176) · toda classe com outline-hidden tem indicador de foco visível |
| `src/components/ui/__tests__/icon-button-a11y.test.ts` | 2 | botões de ícone · todo <Button size= |
| `src/hooks/__tests__/useMovimentacoes.concorrencia.test.ts` | 2 | useMovimentacoes concorrência · descarta a resposta da requisição mais antiga quando uma nova chega depois |
| `src/pages/__tests__/AjustesEstoqueLote.test.tsx` | 2 | AjustesEstoque — lote obrigatorio · nao envia ajuste sem lote escolhido |
| `src/pages/__tests__/filtros-salvos-nas-telas.test.ts` | 2 | filtros salvos montados nas telas · $arquivo usa o dropdown e aplica o filtro padrao |
| `src/services/__tests__/relatorioService.test.ts` | 2 | relatorioService.getOcupacaoEstoque · conta no banco (count + head) em vez de baixar as linhas |
| `supabase/functions/ai-classification/ai-classification.test.ts` | 2 | AiClassificationSchema validation - Valid inputs · AiClassificationSchema validation - Invalid inputs |
| `supabase/functions/carrier-quote/carrier-quote.test.ts` | 2 | CarrierQuoteRequestSchema validation - Valid inputs · CarrierQuoteRequestSchema validation - Invalid inputs |
| `supabase/functions/create-shipment/create-shipment.test.ts` | 2 | CreateShipmentSchema validation - Valid inputs · CreateShipmentSchema validation - Invalid inputs |
| `supabase/functions/inventory-reserve/inventory-reserve.test.ts` | 2 | InventoryReserveSchema validation - Valid inputs · InventoryReserveSchema validation - Invalid inputs |
| `supabase/functions/nfe-import/nfe-import.test.ts` | 2 | NfeImportSchema validation - Valid inputs · NfeImportSchema validation - Invalid inputs |
| `supabase/functions/tests/xp_test.ts` | 2 | bonusPorTipo devolve a quantidade e a descricao do tipo pedido · todo tipo de bonus tem quantidade positiva e descricao |
| `tests/e2e/export-reports.spec.ts` | 2 | Fluxo crítico: exportação de relatórios (admin) · rota /admin/auditoria existe e bloqueia perfil sem role admin |
| `tests/e2e/wms-flow.spec.ts` | 2 | WMS: rota ${route.path} renderiza sem crash · WMS: fluxo picking → expedição (navegação sequencial) |
| `tests/e2e/a11y-private.spec.ts` | 1 | a11y privada: ${route} sem violação critical/serious |
| `tests/e2e/a11y-smoke.spec.ts` | 1 | a11y: ${route} has no critical/serious violations |
| `tests/e2e/touch-targets.spec.ts` | 1 | bottom nav e FAB respeitam o alvo de toque minimo de 48px |

## L. Eventos de webhook tratados (contratos com sistemas externos)

| Evento | Arquivo |
|---|---|
| `cleanup_telemetry` | `supabase/functions/external-db-bridge/index.ts` |
| `emit_telemetry` | `supabase/functions/external-db-bridge/index.ts` |
| `query_telemetry` | `supabase/functions/external-db-bridge/index.ts` |
| `string` | `supabase/functions/stock-movement/index.ts` |

## M. Efeitos colaterais (e-mail, SMS, cobrança, fila — não são idempotentes por padrão)

| Chamada | Arquivo |
|---|---|
| `notifyColumn` | `src/components/alertas/AlertasConfigTable.tsx` |
| `notifyEmail` | `src/components/alertas/AlertasConfigTable.tsx` |
| `notifyPush` | `src/components/alertas/AlertasConfigTable.tsx` |
| `notifyWithoutChannel` | `src/components/alertas/AlertasConfigTable.tsx` |
| `notifyAchievement` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `notifyManually` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `invoke(` | `src/features/inventory/components/NovoLoteDialog.tsx` |
| `notify` | `src/hooks/use-toast.ts` |
| `.add("animate-pulse"` | `src/hooks/useAppLayoutState.ts` |
| `messages.create` | `src/hooks/useCRUD.ts` |
| `notifyListeners` | `src/lib/featureFlags.ts` |
| `invoke(` | `src/lib/edge/invoke.ts` |
| `invoke(` | `src/pages/Automacoes.tsx` |
| `invoke(` | `src/pages/admin/UsersPage.tsx` |
| `notify` | `src/plugins/registry.ts` |
| `invoke(` | `src/plugins/host/PluginContextProvider.tsx` |
| `notify` | `src/utils/performance.ts` |
| `.add("m"` | `supabase/functions/_shared/prometheus_test.ts` |
| `.add("x"` | `supabase/functions/_shared/prometheus_test.ts` |
| `stripe.customers.create` | `supabase/functions/create-customer/index.ts` |
| `stripe.paymentIntents.create` | `supabase/functions/create-payment-intent/index.ts` |
| `.add("estoki_alerts_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_audit_events_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_metrics_scrape_duration_ms"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_metrics_up"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_operation_errors_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_operation_requests_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_queries_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_query_duration_ms"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_query_errors_total"` | `supabase/functions/metrics/index.ts` |
| `notify` | `supabase/functions/notify-slack/index.ts` |
| `notify` | `supabase/functions/notify-user/index.ts` |
| `invoke(` | `supabase/migrations/_history/20261210001000_FIX_transferir_estoque_recebe_user_id.sql` |

## N. Regras citadas em comentários do código

| Comentário | Arquivo |
|---|---|
| e não deve decidir contra qual servidor o teste roda. | `playwright.config.ts` |
| Retém trace, vídeo e screenshot somente quando o teste falhar — essenciais para debug no CI */ | `playwright.config.ts` |
| apenas as chaves que FALTAM (src/config/supabaseEnvAlias.ts:18-20: `if (url && !env.VITE_...)`). | `vite.config.ts` |
| e o orcamento em `.size-limit.json` deve medir o payload inicial — nao eles. | `vite.config.ts` |
| createClient at module load) does not throw "supabaseUrl is required" | `vitest.config.ts` |
| limpeza apenas no unmount | `src/components/MFAEnroll.tsx` |
| loadFactors é declarado adiante; recarrega apenas quando propFactorId muda | `src/components/MFAVerify.tsx` |
| * F423: antes era `.select("*").limit(5000)` sem `order` — acima de 5.000 linhas | `src/components/ImportExport/ExportSection.tsx` |
| *Validação XML NF-e:** O parser vive em \`src/utils/parseNFXML.ts\`. NÃO VERIFICADO: não existe arquivo de teste dedicado ao parser no repositório (conferido em 02/12/2026). | `src/components/admin/AuditoriaEnterpriseViewer.tsx` |
| *Rotas de Negócio:** Mapeadas em \`src/routes/wmsRoutes.tsx\` e \`featureRoutes.tsx\`. | `src/components/admin/AuditoriaEnterpriseViewer.tsx` |
| O que a tela tem permissão de gravar em alertas_config. Antes a unica validacao era | `src/components/alertas/AlertasConfigTable.tsx` |
| Papel nulo nao e so "perfil sem permissao": a leitura de user_roles pode ter | `src/components/auth/ProtectedRoute.tsx` |
| $%^&*(),.?":{}\|<>]/, { message: "Deve conter ao menos um caractere especial" }), | `src/components/auth/authSchema.ts` |
| * Campo do limite de horas do alerta de pedidos parados (1..720). */ | `src/components/automacoes/HorasLimiteInput.tsx` |
| apenas quando o usuário abre a busca (Ctrl+K, evento global ou clique), | `src/components/common/GlobalSearch.tsx` |
| de rota e o App nao pode ter logica de analytics no corpo. | `src/components/common/PageViewTracker.tsx` |
| U-117: extraidos de OnboardingTour.tsx para o componente caber no limite de | `src/components/common/onboardingTourSteps.ts` |
| Este booleano so evita botao que falha com erro de permissao; hierarquico como a policy. | `src/components/compras/FornecedoresPainel.tsx` |
| 7 dias e o mesmo prazo usado em useTriagemFotos. | `src/components/conferencia/AssinaturaConferenciaDialog.tsx` |
| Grava o CAMINHO do arquivo, nao a URL assinada: a URL expira em 7 dias e o | `src/components/conferencia/AssinaturaConferenciaDialog.tsx` |
| registro ficaria com um link morto. O caminho nao expira e pode ser assinado | `src/components/conferencia/AssinaturaConferenciaDialog.tsx` |
| Solicitar permissão para notificações push | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| Verificar permissão na montagem | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| libera espaco no orcamento de bundle do `size-limit`. | `src/components/layout/AppLayout.tsx` |
| redireciona (ver `featureRoutes`), mas o menu nao deve oferecer o caminho. | `src/components/layout/sidebar/sidebarNavData.ts` |
| Limit based on available actions | `src/components/mobile/SwipeableListItem.tsx` |
| Voltar com deteccao de historico e fallback — a regra mora em | `src/components/molecules/navigation/BackButton.tsx` |
| A onda ja existe: falhar o vinculo aqui nao deve desfazer a criacao, | `src/components/ondas/NovoOndaDialog.tsx` |
| F144: sem prazo, o registro envelhecia sem nenhum sinal na tela. */} | `src/components/trocas/RegistroCard.tsx` |
| * F144: registros em andamento fora do prazo de resolucao. */ | `src/components/trocas/TrocasKPIs.tsx` |
| Tracking de eventos, métricas de negócio e performance | `src/config/analytics.ts` |
| Backend próprio para métricas de negócio | `src/config/analytics.ts` |
| Em dev, apenas logar no console | `src/config/analytics.ts` |
| Verificar cache (apenas para GET) | `src/config/api-client.ts` |
| Validacao de ambiente no boot. Quem chama e `lib/init.ts`, que decide o resto | `src/config/index.ts` |
| canAccess e inclusao exata e e a unica regra de acesso a rota (ProtectedRoute). | `src/contexts/AuthContext.tsx` |
| ja valida suporte+permissao e trata o erro. | `src/contexts/NotificationContext.tsx` |
| * Classifica a carteira por giro acumulado, o Pareto 80/15/5 da regra de dominio | `src/features/analytics/hooks/useCurvaABC.ts` |
| Paginado e ordenado, nao `.limit(500)`: `giroTotal` abaixo e o denominador dos cortes 80/95 e | `src/features/analytics/hooks/useCurvaABC.ts` |
| Um UPDATE por classe (no maximo 3), so para os produtos cuja classe mudou em relacao ao que | `src/features/analytics/hooks/useCurvaABC.ts` |
| Paginado: `.limit(5000)` truncava em silêncio e a média saía de um subconjunto do período. | `src/features/analytics/pages/DemandForecastPage.tsx` |
| F343: os graficos e o estoque parado vinham de paginas de dados (`.limit(2000)` sem | `src/features/dashboard/hooks/useDashboard.ts` |
| ORDER BY e `.limit(50)`), entao divergiam do KPI por COUNT e "Itens Parados" saturava | `src/features/dashboard/hooks/useDashboard.ts` |
| deve ser guardada a partir do peso e da rotatividade do item (F421). | `src/features/inventory/enderecamento.ts` |
| * Valores do cálculo atual, usados quando ainda não existe regra. */ | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| * Regra de reposição por produto. Sem ela a edge `reorder-check` calcula ponto e | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| * O saldo vem da edge `safety-stock`. A coluna de regra é a única escrita da tela: o | `src/features/inventory/components/seguranca/TabelaSeguranca.tsx` |
| A regra altera ponto e quantidade sugerida que a edge `safety-stock` devolve. | `src/features/inventory/hooks/useRegrasPontoPedido.ts` |
| minimo, lead time, quantidade sugerida e fornecedor preferencial. A edge | `src/features/inventory/services/regraPontoPedidoService.ts` |
| * Upsert pela chave natural: uma regra por produto. */ | `src/features/inventory/services/regraPontoPedidoService.ts` |
| * Mesmo minimo que a RPC `pular_item_picking` exige (length(trim(motivo)) >= 3). */ | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| * Cancelar a tarefa (motivo opcional) ou pular o item (motivo obrigatorio). A validacao final e a | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| * Selo da amostragem a partir dos contadores da triagem. Antes a regra vivia dentro do | `src/features/quality/components/amostragemUtils.ts` |
| Ac=0/Re=1, 1 defeito caia em "limite" em vez de "rejeitado" — o numero de rejeite e o | `src/features/quality/components/amostragemUtils.ts` |
| * RB-100: soma dos grupos de reprovacao (somente leitura aqui). */ | `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx` |
| * RB-100: abre a repescagem das pecas reprovadas (no maximo 4 por cadeia). */ | `src/features/quality/components/triagem-page/RepescarTriagemButton.tsx` |
| U-017: a etapa de validacao vive em `?etapa=`. Antes `itemScanned`/`locationScanned` eram | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| Prova de que o produto e a posicao foram lidos de verdade, nao apenas sinalizados. | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| some para quem nao pode registrar sao as portas de escrita: os dois dialogos do header e | `src/features/receiving/pages/RecebimentoPage.tsx` |
| Notifications request permission should ideally be triggered by a user action | `src/hooks/useAppLayoutState.ts` |
| Sem isto, uma falha de auditoria (RLS, permissao, rede) some em silencio | `src/hooks/useAuditLog.ts` |
| * Unica regra de Voltar do app. Antes a mesma logica vivia copiada em | `src/hooks/useBackNavigation.ts` |
| * Tempo maximo entre duas teclas para ainda serem do mesmo codigo (leitor envia tudo de uma vez). */ | `src/hooks/useBarcodeScanner.ts` |
| Apenas com taxa > 10% | `src/hooks/useDivergencias.ts` |
| executa o efeito apenas uma vez na montagem (semântica do hook) | `src/hooks/useEffectOnce.ts` |
| Devolve os lotes na ordem de consumo e qual deve sair primeiro. | `src/hooks/useFEFO.ts` |
| observa novamente apenas quando as opções escalares mudam (options é objeto novo a cada render) | `src/hooks/useInView.ts` |
| observa novamente apenas quando as opções escalares mudam (options é objeto novo a cada render) | `src/hooks/useIntersectionObserver.ts` |
| * Padrao `true`: quem ja concedeu a permissao do navegador continua recebendo, e so | `src/hooks/useNotificacaoPushAtiva.ts` |
| * Agora ela e apenas tradutor: le a lista do NotificationContext (fonte unica do poll e | `src/hooks/useNotificacoes.ts` |
| apenas sai da lista, como antes. Aviso local: o contexto e a fonte da lista. | `src/hooks/useNotificacoes.ts` |
| Notificacoes regulares nao sao apagadas, apenas saem da lista. | `src/hooks/useNotificacoes.ts` |
| permissao de push mudam, tocar no botao de som derrubava e recriava os canais. A | `src/hooks/useNotificationRealtime.ts` |
| Paginado, nao `.limit(500)`: `profiles` define a lista de operadores (e os `ids` das tres | `src/hooks/useProdutividade.ts` |
| em vez de `.limit(500)`: aqui o resultado e CONTAGEM e media por operador, e um corte | `src/hooks/useProdutividade.ts` |
| reinscreve apenas quando a tabela muda; queryKey é usado só na invalidação | `src/hooks/useRealtime.ts` |
| Transicao invalida nao pode virar UPDATE silencioso: a maquina de estados e a mesma | `src/hooks/useTarefas.ts` |
| Limita a execução a no máximo uma vez por intervalo | `src/hooks/useThrottle.ts` |
| `"useBlocker must be used within a data router"` NA RENDERIZAÇÃO — e `LeaveGuard` é montado | `src/hooks/useUnsavedChanges.ts` |
| — cada um chamando seus hooks sem condição — não viola a regra dos hooks. | `src/hooks/useUnsavedChanges.ts` |
| do `.size-limit.json` sem que o usuario pt-BR jamais usasse dois deles. | `src/i18n/index.ts` |
| * O F375 achou a tela /configuracoes salvando apenas em localStorage com um | `src/lib/configuracoesOperador.ts` |
| médio de prazo em dias, limitado a 0-100. Sem entregas não existe score. | `src/lib/fornecedorScore.ts` |
| 5. Request notification permission | `src/lib/init.ts` |
| Regra de ouro do useOfflineCache: insert/update direto na tabela. | `src/lib/offlineQueue.ts` |
| * Reenvia a fila. Devolve quantas ficaram pendentes (falha de rede ou de negocio). */ | `src/lib/offlineQueue.ts` |
| Request notification permission | `src/lib/register-sw.ts` |
| Nunca enviar email — apenas identificador opaco. | `src/lib/sentry.ts` |
| * F144: prazo de resolucao de trocas e devolucoes. | `src/lib/slaTrocas.ts` |
| * O registro nascia com `data_abertura` e nenhum prazo: ficava em `aberto` para sempre sem | `src/lib/slaTrocas.ts` |
| * true quando passou do prazo e o registro continua em andamento. */ | `src/lib/slaTrocas.ts` |
| * Ordenacao de consumo de lotes (regra de dominio "Consumo de lote FIFO, FEFO e LIFO"). | `src/lib/sugestaoLote.ts` |
| * Ordena os lotes na ordem em que devem ser consumidos. Somente leitura: devolve um | `src/lib/sugestaoLote.ts` |
| * Um `.limit(500)` solto numa consulta sem `.order()` devolve um subconjunto arbitrario, que pode | `src/lib/supabasePaginacao.ts` |
| ── Shared validation messages (PT-BR) ── | `src/lib/validations.ts` |
| // F363: a validacao de CPF/CNPJ vivia em QUATRO copias, e a unica que rodava | `src/lib/validators.ts` |
| justamente a que nenhum teste cobria. A regra do digito verificador passa a | `src/lib/validators.ts` |
| Tolerancia proporcional ao tamanho: ~1 erro a cada 3 caracteres, no maximo 4. | `src/lib/navigation/sugerirRota.ts` |
| $%^&*(),.?":{}\|<>]/, "Senha deve ter pelo menos um caractere especial"), | `src/lib/schemas/authFormSchemas.ts` |
| $/, "Telefone aceita apenas números, espaços, ( ) + -"), | `src/lib/validations/cadastros.ts` |
| [0-9A-Fa-f]{6}$/, "Cor deve estar no formato #RRGGBB"), | `src/lib/validations/cadastros.ts` |
| A regra de alerta é da edge function `stock-alert` (e da configuração em | `src/pages/Automacoes.tsx` |
| Push so depois de gesto do usuario: o hook pede permissao na montagem | `src/pages/Gamificacao.tsx` |
| V056: a tela era somente leitura. Bloquear e quarentenar usam o enum | `src/pages/Lotes.tsx` |
| (wmsRoutes.tsx:119-146): quem nao pode conferir vai para a lista, nao para "Acesso Negado". | `src/pages/Scanner.tsx` |
| ").limit(500); | `src/pages/admin/UsersPage.tsx` |
| permissao para ler `auth.sessions`. | `src/pages/admin/UsersPage.tsx` |
| perdeu a permissao; o update ainda e validado pela RLS. | `src/pages/notifications/NotificationsPage.tsx` |
| Validação real do local: o destino precisa conferir com o sugerido | `src/pages/putaway/PutawayPage.tsx` |
| as entradas abaixo. O registry recusa permissao nao concedida e versao | `src/plugins/host/catalogo.ts` |
| * Deliberadamente nao lanca: uma integracao de plugin quebrada nao pode | `src/plugins/host/eventos.ts` |
| derrubar o fluxo de negocio que emitiu o evento. O registry ja isola cada | `src/plugins/host/eventos.ts` |
| papeis que o usuario atual alcanca. Item de plugin passa pela mesma regra de | `src/plugins/host/permissaoDeRota.ts` |
| * Status de negocio do lote. `esgotado` e derivado de `quantidade_atual = 0` | `src/services/batchService.ts` |
| * Atribui até `limite` tarefas pendentes sem operador ao operador de menor carga | `src/services/distribuicaoTarefasService.ts` |
| (a edge escolhe; as `limite` tarefas vão para o MESMO operador). | `src/services/distribuicaoTarefasService.ts` |
| * Validacao leve no cliente; o tipo `inet` do banco e a validacao final. */ | `src/services/ipWhitelistService.ts` |
| * Id do pedido quando o alerta foi gerado pela regra de pedido parado; senão `null`. */ | `src/services/pedidosParadosService.ts` |
| * Gera props de acessibilidade para botões com apenas ícone | `src/utils/accessibility.ts` |
| * Extrai apenas os produtos do XML para importação rápida | `src/utils/parseNFXML.ts` |
| unica parte da funcao com regra de negocio e ficava inline. A funcao escolhe | `supabase/functions/_shared/abc.ts` |
| Sem linha em alertas_config a regra continua valendo (comportamento historico); a | `supabase/functions/_shared/alertas.ts` |
| ter `estoque_minimo` configurado. Antes nao gerava alerta nenhum: a regra exigia | `supabase/functions/_shared/alertas.ts` |
| `minimo > 0`, e `out_of_stock` ficava so como metrica da resposta da funcao. | `supabase/functions/_shared/alertas.ts` |
| * Autoriza por papel. Devolve `Response` quando deve recusar e `Autorizacao` | `supabase/functions/_shared/auth.ts` |
| Consolida CORS, validação Zod, client e erros — contratos inalterados. | `supabase/functions/_shared/bulk.ts` |
| * Executa `tasks` com no máximo `limit` promessas em voo simultaneamente. */ | `supabase/functions/_shared/bulk.ts` |
| qualquer conta da Vercel, entao nao pode continuar na lista de origens confiaveis. | `supabase/functions/_shared/cors_test.ts` |
| * Erro de negócio esperado dentro do `try` deve ser lançado como `ErroPublico`. | `supabase/functions/_shared/envelope.ts` |
| o front mostra "sem permissão", não manda o usuário logar de novo. */ | `supabase/functions/_shared/envelope.ts` |
| * Erro de negócio deliberado: a mensagem é segura para o cliente. */ | `supabase/functions/_shared/envelope.ts` |
| `ErroPublico` escapa dessa regra e responde com o próprio status. | `supabase/functions/_shared/envelope.ts` |
| NOT_IMPLEMENTED tem de ser distinguivel de "sem sessao" e de "sem permissao": sao tres decisoes | `supabase/functions/_shared/envelope_test.ts` |
| * Cliente HTTP compartilhado para integrações ERP (SAP Business One Service Layer | `supabase/functions/_shared/erp.ts` |
| ---------- SAP Business One (Service Layer) ---------- | `supabase/functions/_shared/erp.ts` |
| Testes do ExternalBridgeSchema: cleanup_telemetry nao pode aceitar prazo que apaga tudo. | `supabase/functions/_shared/external-bridge-schema_test.ts` |
| travava a function ate o limite da plataforma (150s) e o cliente ficava sem | `supabase/functions/_shared/fetch-resiliente.ts` |
| * Tempo maximo em ms. Padrao 10_000. */ | `supabase/functions/_shared/fetch-resiliente.ts` |
| sem gaps — o chamador deve reamostrar/zero-fill antes) e devolvem | `supabase/functions/_shared/forecast.ts` |
| O último valor observado é 29 → previsão de 5 passos deve superar 30 | `supabase/functions/_shared/forecast_test.ts` |
| * Regra de status: 400 é requisição malformada (JSON ilegível, método errado, | `supabase/functions/_shared/http.ts` |
| * Limite padrão de upload das funções multipart (10 MB). */ | `supabase/functions/_shared/http.ts` |
| * Tamanho máximo por arquivo; 0 desliga a checagem. */ | `supabase/functions/_shared/http.ts` |
| cria nada, apenas devolve o primeiro. | `supabase/functions/_shared/idempotencia.ts` |
| * Limite conservador: a chave vai para o indice do numero do documento. */ | `supabase/functions/_shared/idempotencia.ts` |
| Testes de resumir(): o log de integracao nao pode carregar PII do consumidor final. | `supabase/functions/_shared/integration-log_test.ts` |
| F339: excecao nao tratada num handler envolto por withLogging deve sair como | `supabase/functions/_shared/logger_test.ts` |
| `.limit(20000)`: o resultado vinha truncado sem erro. A consulta recebe o intervalo | `supabase/functions/_shared/paginar.ts` |
| `[de, ate]` e deve ter `.order(...)` estável para as páginas não se sobreporem. | `supabase/functions/_shared/paginar.ts` |
| * Regra pura do alerta de pedidos parados (`alert-pending-orders`). | `supabase/functions/_shared/pedidosParados.ts` |
| * Valor de `dados_contexto.fonte` que identifica alerta gerado por esta regra. */ | `supabase/functions/_shared/pedidosParados.ts` |
| "entregue". Dado de negocio inventado e pior do que dado ausente: o operador fecha o romaneio | `supabase/functions/_shared/rastreio.ts` |
| * Regra desta camada: ou o evento veio da transportadora, ou NAO EXISTE evento. Nunca simular. | `supabase/functions/_shared/rastreio.ts` |
| * Shared rate-limit middleware for Edge Functions. | `supabase/functions/_shared/rate-limit.ts` |
| are ephemeral and can be replicated, this is a soft limit — good | `supabase/functions/_shared/rate-limit.ts` |
| * A tela gravava tipos de negocio ("estoque", "triagem") e mandava `reportType` para | `supabase/functions/_shared/relatorios.ts` |
| * Shared Zod schemas for Edge Function input validation | `supabase/functions/_shared/schemas.ts` |
| Whitelist rigorosa: apenas tabelas operacionais podem ser alvo dos | `supabase/functions/_shared/schemas.ts` |
| pelo cliente, e o `limit` da consulta vinha sem teto. Agora e uniao | `supabase/functions/_shared/schemas.ts` |
| Teto fechado: antes o cliente mandava `limit` livre sobre `select("*")`. | `supabase/functions/_shared/schemas.ts` |
| Legado: aceito para `permission` sem recurso ("view" + "estoque"). | `supabase/functions/_shared/schemas.ts` |
| * Formato legado de validação (objeto `{success,data}` / `{success:false,...}`). | `supabase/functions/_shared/schemas.ts` |
| devolve a `Response` 422 no envelope único. Mantido apenas para compatibilidade | `supabase/functions/_shared/schemas.ts` |
| Testes de readUpstream: falha de terceiro nao pode virar sucesso. | `supabase/functions/_shared/upstream_test.ts` |
| * Shared validation utilities for Edge Functions | `supabase/functions/_shared/validation.ts` |
| com `x-request-id` e CORS. Este módulo fica apenas como compatibilidade. | `supabase/functions/_shared/validation.ts` |
| Tipo mínimo para não depender do lib.dom na compilação das funções. | `supabase/functions/_shared/webauthn.ts` |
| * REGRA DESTA CAMADA: o caminho sem segredo configurado RECUSA. `exigirSegredo` lança, e o | `supabase/functions/_shared/webhooks.ts` |
| secrets set X=""` não deve virar "autenticação desligada". | `supabase/functions/_shared/webhooks.ts` |
| que impede replay — reenviar a requisição antiga mantém o timestamp antigo, que expira. */ | `supabase/functions/_shared/webhooks.ts` |
| - header ausente = versao mais ANTIGA ativa, nunca a mais nova (cliente velho nao pode | `supabase/functions/_shared/contracts/registry.ts` |
| validacao de corpo: 422 e "o corpo nao casa com o schema", 400 aqui e "nao existe o contrato | `supabase/functions/_shared/contracts/registry.ts` |
| a declaracao violar a politica do ADR 0003. Cada regra abaixo existe porque sua ausencia e um | `supabase/functions/_shared/contracts/registry.ts` |
| depreciacao so quando a versao esta depreciada, para o emissor descobrir o prazo sem ler doc. | `supabase/functions/_shared/contracts/registry.ts` |
| definido dentro de um `_test.ts` nao pode cair na varredura de politica. | `supabase/functions/_shared/contracts/registry.ts` |
| nao tem prazo e o emissor antigo quebra sem aviso (ou ja quebrou); | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| 2. o default de um contrato nao pode ser a versao mais nova enquanto houver versao ativa mais | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| 3. a canonica nao pode estar depreciada e toda versao nao canonica tem de ter `upcast`. | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| Regra 2, na forma correta: o default e a mais antiga ATIVA. Contrato de versao unica tem | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| regra pega o caso, inclusive se alguem trocar o calculo do default amanha. | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| Sem depreciacao, nenhum dos tres headers de prazo aparece. | `supabase/functions/_shared/contracts/registry_test.ts` |
| Injetar header nao pode mexer no corpo nem no status. | `supabase/functions/_shared/contracts/registry_test.ts` |
| 400 e proposital e diferente do 422 de validacao de corpo: o corpo nem foi lido. | `supabase/functions/_shared/contracts/registry_test.ts` |
| Stripe reenviaria por dias um evento que a gente so quer ignorar. A validacao de formato fica | `supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts` |
| x/fn?limite=5"), Filtro); | `supabase/functions/_shared/testing/consulta_test.ts` |
| x/fn?limite=0&status=xyz"), Filtro); | `supabase/functions/_shared/testing/consulta_test.ts` |
| * O adaptador deve converter o retorno legado no envelope 422 do E-013, sem | `supabase/functions/_shared/testing/validate_compat_test.ts` |
| no gateway de IA. O escopo e por USUARIO, nao so por IP: o limitador de _shared/rate-limit.ts | `supabase/functions/ai-assistant/index.ts` |
| Sem timeout, uma resposta que nunca chega prende a instancia da funcao ate o limite da | `supabase/functions/ai-assistant/index.ts` |
| O insert antigo era fire-and-forget; aqui o erro e apenas logado, sem | `supabase/functions/ai-classification/index.ts` |
| (ver supabase/migrations/20261210090000). Best-effort: log nao pode quebrar o cron. | `supabase/functions/alert-expiration/index.ts` |
| `tipo_alerta` não tem `pedido_parado`); a regra é identificada por | `supabase/functions/alert-pending-orders/index.ts` |
| Mínimo de lotes para gerar alerta | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| Vivem aqui, e não numa função própria, porque o projeto está no limite de funções do plano. | `supabase/functions/backup-database/index.ts` |
| ").limit(50000); | `supabase/functions/backup-database/index.ts` |
| * Ate 12/12/2026 esta rota montava um "codigo de barras" com banco fixo (237), fator de vencimento | `supabase/functions/boleto-generate/index.ts` |
| * Regra: emissao de boleto exige convenio bancario (API do banco ou gateway). Sem isso, a rota diz | `supabase/functions/boleto-generate/index.ts` |
| Prazo por tabela fixa: `Math.random()` fazia a mesma cotacao mudar de prazo a cada | `supabase/functions/carrier-quote-jadlog/index.ts` |
| chamada. Sem API da Jadlog nao ha prazo real -- a resposta declara `mode: "simulated"`. | `supabase/functions/carrier-quote-jadlog/index.ts` |
| isso o `.limit(2)`/recusa de ambiguidade abaixo continuam necessarios mesmo com RLS na escrita. | `supabase/functions/carrier-track/index.ts` |
| UNIQUE, entao no maximo 1 linha casa. | `supabase/functions/carrier-webhooks/index.ts` |
| por aqui) ou erro de rede nao pode fazer a transportadora reenviar o evento inteiro. | `supabase/functions/carrier-webhooks/index.ts` |
| * Resolve o nome da transportadora do corpo bruto do webhook, antes de qualquer validacao de | `supabase/functions/carrier-webhooks/resolver-carrier.ts` |
| seguros para nome de env var — uma transportadora com nome "estranho" no corpo nao deve | `supabase/functions/carrier-webhooks/resolver-carrier.ts` |
| Produto que ganhou regra entra na conta mesmo sem `ponto_pedido` no cadastro. | `supabase/functions/check-reorder/index.ts` |
| Prazo separado do parametro `days` (que e para alertas/notificacoes) porque | `supabase/functions/cleanup-old-data/index.ts` |
| (insercao apenas para admin/supervisor) e o tenant vem do proprio usuario. | `supabase/functions/create-lot/index.ts` |
| interna (sem sessao) cai no balde por IP, que e o que o header do rate-limit | `supabase/functions/create-payment-intent/index.ts` |
| descreve como "soft limit". | `supabase/functions/create-payment-intent/index.ts` |
| 1. Produtos abaixo do estoque mínimo (mesma regra de `alert-stock-low`). | `supabase/functions/cron-weekly/index.ts` |
| - divergência acima do limite de `inventario_config.threshold_divergencia` | `supabase/functions/cycle-count/index.ts` |
| A RPC exige admin; a recusa dela e erro de negocio, nao falha interna. | `supabase/functions/dashboard-stats/index.ts` |
| * Resposta: { publicadas, limite, livre, noTeto } | `supabase/functions/function-slots/index.ts` |
| , produtos(sku, nome)").limit(5000), | `supabase/functions/generate-pdf-report/index.ts` |
| , receiving_items(*)").limit(2000), | `supabase/functions/generate-pdf-report/index.ts` |
| best-effort: log nao pode quebrar a integracao */ } | `supabase/functions/integration-amazon/index.ts` |
| best-effort: log nao pode quebrar a integracao */ } | `supabase/functions/integration-ifood/index.ts` |
| best-effort: log nao pode quebrar a integracao */ } | `supabase/functions/integration-mercado-livre/index.ts` |
| best-effort: log nao pode quebrar a integracao */ } | `supabase/functions/integration-rappi/index.ts` |
| Sem `data` e sem o corpo cru: o payload do ERP carrega dado de parceiro de negócio. | `supabase/functions/integration-sap/index.ts` |
| best-effort: log nao pode quebrar a integracao */ } | `supabase/functions/integration-sap/index.ts` |
| best-effort: log nao pode quebrar a integracao */ } | `supabase/functions/integration-totvs/index.ts` |
| "modo":"incremental"\|"completo","limite":5000} | `supabase/functions/mestres-sync/index.ts` |
| * Cancelamento de NF-e exige transmissao a SEFAZ com certificado A1 — nada disso existe aqui, e antes a rota apenas ecoava o payload com `success: true`. | `supabase/functions/nfe-cancel/index.ts` |
| `validation.data` é tipado pelo genérico de `validateInput`, que não infere o | `supabase/functions/nfe-import/index.ts` |
| service_role (ignora RLS), então sessão de operador não pode redistribuir as | `supabase/functions/picking-assign/index.ts` |
| numa função própria porque o projeto está no limite de funções do plano. `operadores` = | `supabase/functions/picking-assign/index.ts` |
| Corpo: {"modo":"incremental"\|"completo","limite":5000} | `supabase/functions/produtos-sync/index.ts` |
| `modo=completo` recomeca do inicio: se parou no limite, o cursor guardado | `supabase/functions/produtos-sync/index.ts` |
| F181: desestruturar de `__raw` ignorava o resultado da validacao (corpo nao-objeto virava | `supabase/functions/queue-retry/index.ts` |
| Com tipo_evento correto este bloco so dispara em erros reais (permissao, conexao). | `supabase/functions/receiving-putaway/index.ts` |
| Mesmos defaults de safety-stock: lead time ausente nao pode virar zero e o estoque | `supabase/functions/reorder-check/index.ts` |
| ganharam regra (a regra pode definir o ponto de um produto que nao tem o campo). | `supabase/functions/reorder-check/index.ts` |
| (ver supabase/migrations/20261210090000). Best-effort: log nao pode quebrar o cron. | `supabase/functions/reorder-check/index.ts` |
| docs/pendencias/EST01-stock-alert-backbone.md — nao agendar, nao virar segunda regra. | `supabase/functions/reorder-suggestions/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-custom/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-daily/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-export-excel/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-export-pdf/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-inventory/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-inventory-accuracy/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-monthly/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-picking-performance/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-receiving/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-shipping/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-supplier-performance/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-turnover/index.ts` |
| esta funcao so o expoe com nome proprio. Nenhuma regra duplicada. | `supabase/functions/report-weekly/index.ts` |
| * Produtos cujo estoque está abaixo do mínimo (ou do percentual informado dele). */ | `supabase/functions/reports/index.ts` |
| limite) / 100) | `supabase/functions/reports/index.ts` |
| * Regra do WMS: estoque de seguranca = giro mensal x fator de cobertura; | `supabase/functions/safety-stock/index.ts` |
| A regra de reposicao por produto e a decisao do comprador e prevalece sobre o | `supabase/functions/safety-stock/index.ts` |
| Sem timeout, uma resposta que nunca chega prende a instancia da funcao ate o limite da | `supabase/functions/scanner-ocr/index.ts` |
| e-mail sem limite pelo gateway do Resend. | `supabase/functions/send-email-alert/index.ts` |
| F665: webhook de entrada nao pode depender de sessao de usuario -- quem chama e o provedor. | `supabase/functions/shipping-track-webhook/index.ts` |
| `.limit(500)` e teto de seguranca: sem ele a funcao carregava o catalogo inteiro | `supabase/functions/stock-alert/index.ts` |
| Apenas alertas sem duplicata ativa do mesmo produto+tipo. `tenant_id` nulo fica de | `supabase/functions/stock-alert/index.ts` |
| (ver supabase/migrations/20261210090000). Best-effort: log nao pode quebrar o cron. | `supabase/functions/stock-alert/index.ts` |
| F665: webhook de entrada nao pode depender de sessao de usuario -- quem chama e a Stripe. | `supabase/functions/stripe-webhook/index.ts` |
| Stripe por rede — não precisa (e não deve) de `STRIPE_SECRET_KEY` aqui. `createFetchHttpClient` | `supabase/functions/stripe-webhook/verificar-assinatura.ts` |
| F665: webhook de entrada nao pode depender de sessao de usuario -- quem chama e o provedor. | `supabase/functions/webhook-receiver/index.ts` |
| INTO v_prev FROM public.db_health_snapshots ORDER BY created_at DESC LIMIT 1; | `supabase/migrations/00000000000000_baseline_public.sql` |
| 927 (mesma etapa), bloco de ativacao. Nao havia divergencia de regra entre as | `supabase/migrations/20261216130000_WMS242_romaneio_ativacao_lote_unico.sql` |
| INTO v_prev FROM public.db_health_snapshots ORDER BY created_at DESC LIMIT 1; | `supabase/migrations/_history/20260726161300_32dcb402-05e3-478d-b5e1-e89efa0baba5.sql` |
| ookjbflsnoefnsixrspc.supabase.co/rest/v1/mv_alertas_severidade?select=*&limit=2 | `supabase/migrations/_history/20261124130000_SEC_mv_revoke_anon.sql` |
| &limit=1 -> HTTP 404 PGRST205 | `supabase/migrations/_history/20261130090000_FLAGS_feature_flags.sql` |
| .sql` devolve apenas | `supabase/migrations/_history/20261202120000_SEC_pagamentos_anon_e_tenant.sql` |
| .sql devolve apenas 20260522135907:138-139 e esse arquivo. | `supabase/migrations/_history/20261202132000_SEC_livro_razao_append_only.sql` |
| CHECK\|ADD CHECK' em supabase/migrations/*.sql devolve apenas | `supabase/migrations/_history/20261202134000_WMS_integridade_saldo_nao_negativo.sql` |
| INTO v_prev FROM public.db_health_snapshots ORDER BY created_at DESC LIMIT 1; | `supabase/migrations/_history/20261210190000_FIX_check_db_alert_thresholds_tenant_cron_e_watchdog_26h.sql` |
