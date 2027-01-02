# 07 · REGRAS DE NEGÓCIO

> Gerado automaticamente por AI Context Sync v1.3.2 · commit `9926ae5ad6` · branch `main` · 2027-01-02 12:32 UTC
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
| `purchase_orders` | Staff delete purchase_orders | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `receiving_items` | Staff delete receiving_items | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `receivings` | Staff delete receivings | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `stock_movements` | Staff delete stock_movements | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `inventory_lots` | Staff insert inventory_lots | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `locations` | Staff insert locations | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `lot_movements` | Staff insert lot_movements | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `purchase_orders` | Staff insert purchase_orders | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `receiving_items` | Staff insert receiving_items | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `receivings` | Staff insert receivings | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `stock_movements` | Staff insert stock_movements | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `inventory_lots` | Staff update inventory_lots | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `locations` | Staff update locations | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `lot_movements` | Staff update lot_movements | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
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
| `arquivo.products` | Authenticated read products | SELECT | authenticated | permissive | `true` |  |
| `arquivo.products` | Staff delete products | DELETE | authenticated | permissive | `public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role)` |  |
| `arquivo.products` | Staff insert products | INSERT | authenticated | permissive |  | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `arquivo.products` | Staff update products | UPDATE | authenticated | permissive | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` | `(public.has_role(( SELECT auth.uid() AS uid), 'admin'::public.app_role) OR public.has_role(( SELECT auth.uid() AS uid), 'supervisor'::public.app_role))` |
| `arquivo.products` | tenant_isolation | ALL | authenticated | restrictive | `(tenant_id = public.effective_tenant_id())` | `(tenant_id = public.effective_tenant_id())` |
| `integration_logs` | integration_logs_read_admin | SELECT | authenticated | permissive | `public.has_role(auth.uid(), 'admin')` |  |
| `cadastros_contatos` | tenant_isolation | ALL | authenticated | restrictive | `tenant_id = public.effective_tenant_id()` | `tenant_id = public.effective_tenant_id()` |
| `cadastros_parceiros` | tenant_isolation | ALL | authenticated | restrictive | `tenant_id = public.effective_tenant_id()` | `tenant_id = public.effective_tenant_id()` |
| `eventos_triagem` | Operators can view own triage | SELECT | authenticated | permissive | `operador_id = (SELECT auth.uid())` |  |
| `evento_destinos` | evento_destinos_service_role | ALL | service_role | permissive | `true` | `true` |
| `outbox` | outbox_service_role | ALL | service_role | permissive | `true` | `true` |
| `outbox_entregas` | outbox_entregas_service_role | ALL | service_role | permissive | `true` | `true` |
| `evento_inbox` | evento_inbox_service_role | ALL | service_role | permissive | `true` | `true` |
| `evento_publicacao_falha` | evento_publicacao_falha_service_role | ALL | service_role | permissive | `true` | `true` |
| `shipments` | shipments_select_tenant | SELECT | authenticated | permissive | `tenant_id = effective_tenant_id() AND ( has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role) )` |  |
| `user_roles` | user_roles_insert_admin_do_tenant | INSERT | authenticated | permissive |  | `public.has_role(auth.uid(), 'admin'::public.app_role) AND ( tenant_id = public.effective_tenant_id() OR ( tenant_id IS NULL AND EXISTS ( SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'admin'::public.app_role AND ur.tenant_id IS NULL ) ) )` |
| `user_roles` | user_roles_update_admin_do_tenant | UPDATE | authenticated | permissive | `public.has_role(auth.uid(), 'admin'::public.app_role) AND tenant_id = public.effective_tenant_id()` | `public.has_role(auth.uid(), 'admin'::public.app_role) AND tenant_id = public.effective_tenant_id()` |
| `user_roles` | user_roles_delete_admin_do_tenant | DELETE | authenticated | permissive | `public.has_role(auth.uid(), 'admin'::public.app_role) AND tenant_id = public.effective_tenant_id()` |  |
| `integration_logs` | integration_logs_escrita_do_tenant | INSERT | authenticated | permissive |  | `tenant_id = public.effective_tenant_id()` |
| `integration_logs` | integration_logs_update_do_tenant | UPDATE | authenticated | permissive | `tenant_id = public.effective_tenant_id()` | `tenant_id = public.effective_tenant_id()` |
| `integration_logs` | integration_logs_delete_do_tenant | DELETE | authenticated | permissive | `tenant_id = public.effective_tenant_id()` |  |
| `audit_log` | audit_log_tenant_restritivo | ALL | authenticated | restrictive | `tenant_id = public.effective_tenant_id()` | `tenant_id = public.effective_tenant_id()` |
| `locations` | filial_isolation | ALL | authenticated | restrictive | `(warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role((SELECT auth.uid()), 'admin'::app_role)` | `(warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role((SELECT auth.uid()), 'admin'::app_role)` |
| `push_subscriptions` | tenant_isolation | ALL | authenticated | restrictive | `tenant_id = public.effective_tenant_id()` | `tenant_id = public.effective_tenant_id()` |
| `pedidos_esperados` | pedidos_esperados_leitura | SELECT | authenticated | permissive | `true` |  |
| `pedidos_esperados` | tenant_isolation | ALL | public | restrictive | `tenant_id = public.effective_tenant_id()` | `tenant_id = public.effective_tenant_id()` |
| `volumes` | volumes_select | SELECT | authenticated | permissive | `tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()` |  |
| `volumes` | volumes_write | ALL | authenticated | permissive | `tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()` | `tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()` |
| `volume_movimentos` | volume_movimentos_select | SELECT | authenticated | permissive | `tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()` |  |
| `volume_movimentos` | volume_movimentos_insert | INSERT | authenticated | permissive |  | `tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()` |
| `setores_tempos` | setores_tempos_select | SELECT | authenticated | permissive | `tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()` |  |
| `setores_tempos_historico` | setores_tempos_hist_select | SELECT | authenticated | permissive | `tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()` |  |
| `indicadores_360_chaves` | tenant_isolation | ALL | authenticated | restrictive | `tenant_id is null or tenant_id = public.effective_tenant_id()` | `tenant_id is null or tenant_id = public.effective_tenant_id()` |
| `presentes_catalogo` | presentes_catalogo_tenant_select | SELECT | authenticated | permissive | `tenant_id = effective_tenant_id()` |  |
| `presentes_catalogo` | presentes_catalogo_gestao_insert | INSERT | authenticated | permissive |  | `tenant_id = effective_tenant_id() and (has_role(auth.uid(), 'admin'::app_role) or has_role(auth.uid(), 'supervisor'::app_role))` |
| `presentes_catalogo` | presentes_catalogo_gestao_update | UPDATE | authenticated | permissive | `tenant_id = effective_tenant_id() and (has_role(auth.uid(), 'admin'::app_role) or has_role(auth.uid(), 'supervisor'::app_role))` | `tenant_id = effective_tenant_id() and (has_role(auth.uid(), 'admin'::app_role) or has_role(auth.uid(), 'supervisor'::app_role))` |
| `pedido_presentes` | pedido_presentes_tenant_select | SELECT | authenticated | permissive | `tenant_id = effective_tenant_id() and ( has_role(auth.uid(), 'admin'::app_role) or has_role(auth.uid(), 'supervisor'::app_role) or has_role(auth.uid(), 'operador'::app_role) )` |  |
| `presentes_catalogo` | tenant_isolation | SELECT | authenticated | restrictive | `tenant_id = effective_tenant_id()` |  |
| `presentes_catalogo` | tenant_isolation_insert | INSERT | authenticated | restrictive |  | `tenant_id = effective_tenant_id()` |
| `presentes_catalogo` | tenant_isolation_update | UPDATE | authenticated | restrictive | `tenant_id = effective_tenant_id()` | `tenant_id = effective_tenant_id()` |
| `pedido_presentes` | tenant_isolation | SELECT | authenticated | restrictive | `tenant_id = effective_tenant_id()` |  |
| `pedido_presentes` | tenant_isolation_insert | INSERT | authenticated | restrictive |  | `tenant_id = effective_tenant_id()` |
| `pedido_presentes` | tenant_isolation_update | UPDATE | authenticated | restrictive | `tenant_id = effective_tenant_id()` | `tenant_id = effective_tenant_id()` |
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
| `push_subscriptions` | push_subscriptions_select_proprias | SELECT | authenticated | permissive | `user_id = auth.uid() OR public.is_tenant_admin(tenant_id, auth.uid())` |  |
| `push_subscriptions` | push_subscriptions_insert_proprias | INSERT | authenticated | permissive |  | `user_id = auth.uid()` |
| `push_subscriptions` | push_subscriptions_update_proprias | UPDATE | authenticated | permissive | `user_id = auth.uid()` | `user_id = auth.uid()` |
| `push_subscriptions` | push_subscriptions_delete_proprias | DELETE | authenticated | permissive | `user_id = auth.uid()` |  |
| `pagamentos` | tenant_isolation | ALL | authenticated | restrictive | `tenant_id = public.effective_tenant_id()` | `tenant_id = public.effective_tenant_id()` |
| `tenant_members` | tenant_isolation | ALL | authenticated | restrictive | `tenant_id = public.effective_tenant_id()` | `tenant_id = public.effective_tenant_id()` |
| `contratos_produzidos` | contratos_produzidos_service_role | ALL | service_role | permissive | `true` | `true` |
| `evento_inbox_erros` | evento_inbox_erros_service_role | ALL | service_role | permissive | `true` | `true` |
| `historico_reposicao` | tenant_isolation | ALL | authenticated, service_role | restrictive | `tenant_id IS NULL OR tenant_id = public.effective_tenant_id()` | `tenant_id IS NULL OR tenant_id = public.effective_tenant_id()` |
| `historico_reposicao` | historico_reposicao_leitura_tenant | SELECT | authenticated | permissive | `tenant_id = public.effective_tenant_id() AND ( public.has_role(auth.uid(), 'admin'::public.app_role) OR public.has_role(auth.uid(), 'supervisor'::public.app_role) )` |  |
| `conquistas_definicoes` | conquistas_definicoes_leitura_autenticada | SELECT | authenticated | permissive | `ativo` |  |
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
| … +197 linhas — lista completa em `context.json` | | | | | | |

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
| `eventos_triagem` | `(tabela)` | constraint ck_eventos_triagem_resultado CHECK ( resultado IS NULL OR resultado IN ( 'aprovado', 'reprovado', 'aprovado_parcial', 'ressalva', 'rejeitado', 'condicional', 'parcial' ) ) NOT VALID |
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
| … +833 linhas — lista completa em `context.json` | | |

## D. Automações no banco (triggers e funções — regras que rodam sozinhas)

| Trigger | Quando | Tabela | Executa | Condição |
|---|---|---|---|---|
| trg_armazens_updated_at | BEFORE UPDATE | `armazens` | `update_updated_at_column` |  |
| trg_categorias_updated_at | BEFORE UPDATE | `categorias` | `update_updated_at_column` |  |
| trg_clientes_updated_at | BEFORE UPDATE | `clientes` | `update_updated_at_column` |  |
| trg_serial_numbers_updated_at | BEFORE UPDATE | `serial_numbers` | `update_updated_at_column` |  |
| trg_estoque_posicao_fill_tenant | BEFORE INSERT | `estoque_posicao` | `tg_estoque_posicao_fill_tenant` |  |
| trg_rastreamento_fill_tenant | BEFORE INSERT | `rastreamento_historico` | `tg_rastreamento_fill_tenant` |  |
| a2_publica_ocorrencia_aberta | AFTER UPDATE OF STATUS | `lotes` | `a2_publica_ocorrencia_aberta` |  |
| ocorrencia_aberta_da_ocorrencia | AFTER INSERT | `ocorrencias_perda` | `tg_ocorrencia_aberta_da_ocorrencia` |  |
| a3_publica_recebimento_conferido | AFTER UPDATE OF STATUS | `lotes` | `a3_publica_recebimento_conferido` | `new.status in ('conferido', 'cancelado') and old.status is distinct from new.status and new.supply_pedido_compra_id is not null` |
| trg_reorder_gravar_historico | AFTER INSERT OR UPDATE | `reorder_suggestions` | `reorder_gravar_historico` |  |
| trg_integration_configuracao_trocou_destino | AFTER UPDATE | `integration_configuracoes` | `integration_configuracao_trocou_destino` | `old.base_url is distinct from new.base_url or old.provedor is distinct from new.provedor or old.tenant_id is distinct from new.tenant_id or old.id is distinct from new.id` |
| trg_lotes_nota_pela_funcao | BEFORE UPDATE OF NF_ENTRADA | `lotes` | `lotes_nota_pela_funcao` | `old.recebido_em is not null and old.nf_entrada is distinct from new.nf_entrada` |
| guarda_reconferencia_do_lote | BEFORE UPDATE OF QUANTIDADE_LANCADA | `lotes` | `guarda_reconferencia_do_lote` | `old.quantidade_lancada is not null and new.quantidade_lancada is distinct from old.quantidade_lancada` |
| hora_da_contagem | BEFORE INSERT OR UPDATE | `inventario_contagens` | `hora_da_contagem` |  |
| triagem_avisa_reprovacao | AFTER UPDATE OF DATA_FIM | `eventos_triagem` | `tg_triagem_avisa_reprovacao` | `old.data_fim is null and new.data_fim is not null` |
| volume_movimentos_exige_bipe | BEFORE INSERT | `volume_movimentos` | `volume_movimento_exige_bipe` |  |
| setores_tempos_hist | BEFORE UPDATE | `setores_tempos` | `setores_tempos_guarda_historico` |  |
| ocorrencias_perda_alcada | BEFORE INSERT OR UPDATE OF VALOR_PREJUIZO | `ocorrencias_perda` | `ocorrencias_perda_calcula_alcada` |  |
| update_presentes_catalogo_updated_at | BEFORE UPDATE | `presentes_catalogo` | `update_updated_at_column` |  |
| update_pedido_presentes_updated_at | BEFORE UPDATE | `pedido_presentes` | `update_updated_at_column` |  |
| trigger_saved_filters_updated_at | BEFORE UPDATE | `saved_filters` | `update_saved_filters_updated_at` |  |
| trigger_single_default_filter | BEFORE INSERT OR UPDATE OF IS_DEFAULT | `saved_filters` | `ensure_single_default_filter` | `NEW.is_default = true` |
| push_subscriptions_updated_at | BEFORE UPDATE | `push_subscriptions` | `update_updated_at_column` |  |
| trg_reorder_registrar_decisao | BEFORE INSERT OR UPDATE | `reorder_suggestions` | `reorder_registrar_decisao` |  |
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
| trg_valida_lotes_romaneio_ativacao | BEFORE INSERT OR UPDATE OF STATUS | `romaneios` | `valida_lotes_romaneio_ativacao` |  |
| tarefas_antes_de_gravar | BEFORE INSERT OR UPDATE | `tarefas` | `tarefas_antes_de_gravar` |  |
| tarefas_registrar_evento | AFTER INSERT OR UPDATE | `tarefas` | `tarefas_registrar_evento` |  |
| tarefas_conferir_checklist | BEFORE UPDATE | `tarefas` | `tarefas_conferir_checklist` |  |
| tarefas_conferir_fechamento | BEFORE INSERT OR UPDATE | `tarefas` | `tarefas_conferir_fechamento` |  |
| tarefas_conferir_coluna | BEFORE INSERT OR UPDATE | `tarefas` | `tarefas_conferir_coluna` |  |
| tarefas_robos_disparar | AFTER INSERT OR UPDATE | `tarefas` | `tarefas_robos_disparar` |  |
| trg_evento_inbox_processar | AFTER INSERT | `evento_inbox` | `evento_inbox_ao_receber` |  |

Erros lançados por funções SQL (`RAISE EXCEPTION` = regra de negócio no banco):

| Função | Mensagem | Origem |
|---|---|---|
| `fn_romaneio_item_lote_exclusivo` | lote % ja esta em outro romaneio ativo (%). Remova do romaneio anterior antes de adicionar aqui. | `supabase/migrations/00000000000000_baseline_public.sql` |
| `processar_evento_recebido` | processar_evento_recebido é só do service_role | `supabase/migrations/20261230100000_INTEG_promo_eventos_0207.sql` |
| `reprocessar_evento_recebido` | reprocessar_evento_recebido é só do service_role | `supabase/migrations/20261230100000_INTEG_promo_eventos_0207.sql` |
| `concluir_tarefa_armazenagem` | Não autenticado | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `concluir_tarefa_armazenagem` | Usuário sem papel não pode movimentar estoque | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `concluir_tarefa_armazenagem` | Tarefa de armazenagem não encontrada ou já finalizada | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `concluir_tarefa_armazenagem` | Tarefa atribuída a outro operador | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `concluir_tarefa_armazenagem` | Quantidade inválida: informe um número inteiro de peças | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `concluir_tarefa_armazenagem` | Quantidade armazenada (%) excede a solicitada (%) | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `concluir_tarefa_armazenagem` | Tarefa sem posição de destino | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `concluir_tarefa_armazenagem` | Tarefa sem produto | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `concluir_tarefa_armazenagem` | Estoque insuficiente na origem (disponível %, solicitado %) | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `push_subscriptions_definir_unidade` | pessoa sem unidade nao recebe aviso no navegador | `supabase/migrations/20270105150000_LOTE6_aviso_no_navegador.sql` |
| `comparar_nota` | A nota % já tem o lote % | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `comparar_nota` | Só supervisor ou administrador responde se é a mesma mercadoria | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `comparar_nota` | A mercadoria da nota % já entrou pelo lote %. Não registre de novo | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `comparar_nota` | A nota importada traz % peças e você informou %. Não é a mesma mercadoria, ou a quantidade está errada | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `fechar_compra_pela_nota` | Os lotes % e % já foram contados, e a mercadoria é uma só. Acerte o saldo de um deles antes | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `fechar_compra_pela_nota` | O lote % tem % peças e esta compra pede %: a nota atende mais de uma compra. Chame o administrador | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `fechar_compra_pela_nota` | Chegaram % de %. Diga se o resto ainda vem | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Seu perfil não registra chegada de material | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Informe quantas peças a nota traz | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Lote não encontrado | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Este lote é de outra filial | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | A chegada do lote % já foi registrada | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Só supervisor ou administrador declara que o material não vem | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Para declarar que o material não vem, escreva o motivo | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Informe quantos volumes chegaram | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Material sem nota só pode ser recebido por supervisor ou administrador | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Escreva o motivo de receber sem nota ou a avaria dos volumes | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Há nota importada deste produto: lote % | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Há mais de uma nota importada deste produto (%). Digite o número da que chegou | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `registrar_chegada_lote` | Chegaram % de %. Diga se o resto ainda vem | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `informar_nota_lote` | Só supervisor ou administrador informa a nota | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `informar_nota_lote` | Informe o número da nota | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `informar_nota_lote` | Lote não encontrado | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `informar_nota_lote` | Este lote é de outra filial | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `informar_nota_lote` | O lote % não está esperando a nota | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `lotes_nota_pela_funcao` | A nota do lote % só muda pelo botão "Informar nota" | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `reabrir_nota_importada` | Só administrador reabre a nota importada | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `reabrir_nota_importada` | Escreva o motivo | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `reabrir_nota_importada` | Lote não encontrado | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `reabrir_nota_importada` | Nenhuma peça do lote % foi recebida pela compra | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `reabrir_nota_importada` | O lote % já está em conferência | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `cancelar_tarefa_armazenagem` | Só supervisor ou administrador cancela tarefa de armazenagem | `supabase/migrations/20270105210000_ARMAZENAGEM_cancelar_com_motivo.sql` |
| `cancelar_tarefa_armazenagem` | Escreva o motivo do cancelamento | `supabase/migrations/20270105210000_ARMAZENAGEM_cancelar_com_motivo.sql` |
| `cancelar_tarefa_armazenagem` | Tarefa de armazenagem não encontrada | `supabase/migrations/20270105210000_ARMAZENAGEM_cancelar_com_motivo.sql` |
| `cancelar_tarefa_armazenagem` | Esta tarefa é de outra filial | `supabase/migrations/20270105210000_ARMAZENAGEM_cancelar_com_motivo.sql` |
| `cancelar_tarefa_armazenagem` | Esta tarefa já foi finalizada | `supabase/migrations/20270105210000_ARMAZENAGEM_cancelar_com_motivo.sql` |
| `guarda_reconferencia_do_lote` | O lote % já teve ajuste de estoque. Corrija com outro ajuste, sem conferir de novo | `supabase/migrations/20270105215000_AJUSTES_aprovar_muda_o_saldo.sql` |
| `iniciar_ciclo_inventario` | Ciclo não encontrado, ou a sua conta não pode iniciá-lo | `supabase/migrations/20270105220000_INVENTARIO_ciclo_gera_contagens.sql` |
| `iniciar_ciclo_inventario` | Ciclo % não pode ser iniciado | `supabase/migrations/20270105220000_INVENTARIO_ciclo_gera_contagens.sql` |
| `iniciar_ciclo_inventario` | Nada para contar neste ciclo: confira a zona (%) e o porta-palete (%) | `supabase/migrations/20270105220000_INVENTARIO_ciclo_gera_contagens.sql` |
| `publicar_ocorrencia_aberta_da_ocorrencia` | sem permissao para publicar esta ocorrencia | `supabase/migrations/20270105270000_OCORRENCIA_com_o_lote_e_compras_sem_lote.sql` |
| `volume_movimento_exige_bipe` | movimento de volume sem bipe | `supabase/migrations/20270106000000_E400_volume_etiqueta_bipe_e_tempos.sql` |
| `volume_movimento_exige_bipe` | volume inexistente | `supabase/migrations/20270106000000_E400_volume_etiqueta_bipe_e_tempos.sql` |
| `volume_movimento_exige_bipe` | codigo bipado (%) nao e do volume % | `supabase/migrations/20270106000000_E400_volume_etiqueta_bipe_e_tempos.sql` |
| `indicadores_360_chaves_listar` | so_admin_lista_chaves_indicadores_360 | `supabase/migrations/20270112010000_E315_listar_chaves_indicadores_360.sql` |
| `devolucao_exige_papel` | Nao autenticado | `supabase/migrations/20270120000000_FIX_devolucao_exige_papel.sql` |
| `devolucao_exige_papel` | Sem permissao para % em devolucao (registrar exige operador, supervisor ou admin; mover exige supervisor ou admin) | `supabase/migrations/20270120000000_FIX_devolucao_exige_papel.sql` |
| `escolher_presente_do_pedido` | E665: valor do pedido invalido (%) | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `escolher_presente_do_pedido` | E665: pedido % nao encontrado | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `reservar_presente_do_pedido` | E665: e preciso estar logado | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `reservar_presente_do_pedido` | E665: valor informado fora da faixa aceita (%) | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `reservar_presente_do_pedido` | E665: pedido % nao encontrado | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `reservar_presente_do_pedido` | E665: valor do pedido nao informado | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `reservar_presente_do_pedido` | E665: nenhum presente disponivel para este valor (%) | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `separar_presente` | E665: so quem movimenta estoque separa presente | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `separar_presente` | E665: reserva % nao encontrada | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `separar_presente` | E665: reserva % esta em % e nao pode ser separada | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `separar_presente` | E665: lote % nao e deste produto | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `separar_presente` | E665: posicao % nao e deste tenant | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `confirmar_saida_presente` | E665: so quem movimenta estoque confirma a saida do presente | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `confirmar_saida_presente` | E665: a saida do presente exige foto | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `confirmar_saida_presente` | E665: reserva % nao encontrada | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `confirmar_saida_presente` | E665: reserva % esta em % e nao pode ter saida | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `confirmar_saida_presente` | E665: sem saldo do presente % no estoque | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `confirmar_saida_presente` | E665: saldo insuficiente do presente % no endereco % | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `cancelar_reserva_de_presente` | E665: so quem movimenta estoque cancela a reserva | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `cancelar_reserva_de_presente` | E665: reserva % nao encontrada | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `cancelar_reserva_de_presente` | E665: reserva % ja saiu e nao pode ser cancelada | `supabase/migrations/20270122000000_E665_presente_do_comprador.sql` |
| `exigir_ramo_do_tratador` | ramo_sem_resultado: % nao devolveu objeto; o evento NAO foi processado | `supabase/migrations/20270125000000_FIX_tratador_nulo_nao_apaga_ramo.sql` |
| `atualizar_previsao_chegada` | Usuário autenticado obrigatório | `supabase/migrations/20270130000000_E711_compra_emitida_atualiza_previsao.sql` |
| `atualizar_previsao_chegada` | Informe a nova previsão de chegada | `supabase/migrations/20270130000000_E711_compra_emitida_atualiza_previsao.sql` |
| `atualizar_previsao_chegada` | Diga por que a previsão mudou | `supabase/migrations/20270130000000_E711_compra_emitida_atualiza_previsao.sql` |
| `atualizar_previsao_chegada` | Lote % não encontrado | `supabase/migrations/20270130000000_E711_compra_emitida_atualiza_previsao.sql` |
| `atualizar_previsao_chegada` | Lote de outra unidade | `supabase/migrations/20270130000000_E711_compra_emitida_atualiza_previsao.sql` |
| `atualizar_previsao_chegada` | Lote % já chegou: a previsão não muda mais | `supabase/migrations/20270130000000_E711_compra_emitida_atualiza_previsao.sql` |
| `atualizar_previsao_chegada` | Usuário sem papel não muda previsão de chegada | `supabase/migrations/20270130000000_E711_compra_emitida_atualiza_previsao.sql` |
| `integration_credencial_salvar` | chave_de_cifra_ausente: defina app.integration_secret_key (>= 32 chars) | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261223100000_F081_credenciais_integracao.sql` |
| `integration_credencial_salvar` | segredo_vazio | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261223100000_F081_credenciais_integracao.sql` |
| `integration_credencial_salvar` | configuracao_nao_encontrada | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261223100000_F081_credenciais_integracao.sql` |
| `integration_credencial_ler` | sem_permissao | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261223100000_F081_credenciais_integracao.sql` |
| `integration_credencial_ler` | chave_de_cifra_ausente: defina app.integration_secret_key (>= 32 chars) | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261223100000_F081_credenciais_integracao.sql` |
| `concluir_conferencia_lote` | nao autorizado a conferir recebimento | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `concluir_conferencia_lote` | lote % nao existe | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `concluir_conferencia_lote` | lote pertence a outro tenant | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `concluir_conferencia_lote` | lote % esta em % e nao aceita conferencia | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `concluir_conferencia_lote` | quantidade conferida invalida: % | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `concluir_conferencia_lote` | lote %: sem posicao de estoque para receber a conferencia. Escaneie a etiqueta da posicao. | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `concluir_conferencia_lote` | lote %: nao e possivel baixar % un, so ha % un no estoque deste lote | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `import_nfe` | nao autorizado a importar NF-e | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120001_F291_import_nfe_lote_previsto.sql` |
| `import_nfe` | chave de acesso obrigatoria | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120001_F291_import_nfe_lote_previsto.sql` |
| `import_nfe` | NF-e sem itens | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120001_F291_import_nfe_lote_previsto.sql` |
| `import_nfe` | produtos sem cadastro: % | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120001_F291_import_nfe_lote_previsto.sql` |
| `import_nfe` | quantidade invalida no item % | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120001_F291_import_nfe_lote_previsto.sql` |
| `import_nfe` | NF-e %: o item "%" tem quantidade fracionada (%) e o controle de lote deste sistema aceita apenas unidade inteira. Ajuste a quantidade na nota ou cadastre o produto em unidade inteira. | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120001_F291_import_nfe_lote_previsto.sql` |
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
| `inspecionar_recebimento` | Nao autenticado | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `inspecionar_recebimento` | Permissao negada: apenas admin ou supervisor inspeciona recebimento | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `inspecionar_recebimento` | Lote nao encontrado | `supabase/migrations/_history/20261205150000_F670_rpcs_picking_onda_devolucao.sql` |
| `aplicar_ajuste_estoque` | Ajuste %: produto % nao tem saldo na posicao % | `supabase/migrations/_history/20261205173000_F016_ajuste_estoque_por_posicao.sql` |
| `aplicar_ajuste_estoque` | Ajuste %: informe lote_id ou posicao_id para alterar o estoque | `supabase/migrations/_history/20261205173000_F016_ajuste_estoque_por_posicao.sql` |
| `iniciar_onda_separacao` | Nao autenticado | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `iniciar_onda_separacao` | Permissao negada: apenas admin ou supervisor inicia onda | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `iniciar_onda_separacao` | Onda nao encontrada | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `iniciar_onda_separacao` | Onda ja esta % | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Não autenticado | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Tarefa não encontrada ou não está em andamento para este operador | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Quantidade inválida | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Quantidade coletada (%) excede a solicitada (%) | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Estoque não encontrado na posição de origem | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `concluir_tarefa_picking` | Estoque insuficiente na posição (disponível %, solicitado %) | `supabase/migrations/_history/20261206120000_F351_ondas_vinculo_e_fechamento.sql` |
| `ajustar_saldo_posicao` | Sem saldo do produto % na posicao % | `supabase/migrations/_history/20261206140000_F029_bater_troca_devolucao_no_estoque.sql` |
| `ajustar_saldo_posicao` | Saldo insuficiente do produto % na posicao % (tem %, precisa %) | `supabase/migrations/_history/20261206140000_F029_bater_troca_devolucao_no_estoque.sql` |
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
| `check_db_alert_thresholds` | Acesso restrito a administradores | `supabase/migrations/_history/20261210190000_FIX_check_db_alert_thresholds_tenant_cron_e_watchdog_26h.sql` |
| `valida_lote_unico_romaneio_ativo` | Lote ja esta em outro romaneio ativo (lote_id %) | `supabase/migrations/_history/20261214001000_WMS242_lote_unico_romaneio_ativo.sql` |
| `valida_lotes_romaneio_ativacao` | Lote % ja esta em outro romaneio ativo; nao e possivel ativar este romaneio | `supabase/migrations/_history/20261214001000_WMS242_lote_unico_romaneio_ativo.sql` |
| `acesso_pode` | acesso_pode_sem_entidade_ou_acao | `supabase/promo-tarefas/promo_acessos_modelo.sql` |
| `acesso_pode` | acesso_pode_escopo_invalido: % | `supabase/promo-tarefas/promo_acessos_modelo.sql` |
| `acesso_auditar` | auditoria_sem_entidade_ou_acao | `supabase/promo-tarefas/promo_acessos_modelo.sql` |
| `eventos_publicar` | chave_negocio_obrigatoria: % | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_publicar` | versao_invalida: % v% | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_reenviar_janela` | janela_invalida | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_republicar_sem_destino` | limite_invalido | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_destino_salvar` | nome_obrigatorio | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_destino_salvar` | url_invalida: % (https ou localhost/127.0.0.1) | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_destino_salvar` | tipos_obrigatorios | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_destino_salvar` | tipo_invalido: % | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_destino_salvar` | segredo_env_invalido: % | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_destino_salvar` | max_tentativas_invalido: % | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_destino_ativar` | parametro_invalido | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_destino_ativar` | destino_inexistente: % | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_rota_testar` | origem_obrigatoria | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `eventos_rota_testar` | destino_inexistente: % | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `tarefas_prazo_horas_uteis` | prazo_horas_uteis_longe_demais: % horas | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_horas_uteis_entre` | horas_uteis_entre_longe_demais: % a % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_proximo_dia_util` | sem_dia_util_em_10_anos: % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_ultimo_dia_util_ate` | sem_dia_util_em_10_anos: % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_andar_dias_uteis` | dias_uteis_fora_da_faixa: % (sentido %) | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_andar_dias_uteis` | sem_dia_util_em_30_anos: % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_dias_uteis_entre` | dias_uteis_entre_longe_demais: % a % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_somar_horas_uteis` | horas_uteis_fora_da_faixa: % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_somar_horas_uteis` | janela_invalida: % a % (%) | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_somar_horas_uteis` | horas_uteis_longe_demais: % horas | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_ajustar_para_janela` | janela_invalida: % a % (%) | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_antes_de_gravar` | tarefa % só conclui pelo evento % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_antes_de_gravar` | prazo da tarefa % so muda por quem criou ou pelo chefe do responsavel | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_conferir_checklist` | tarefa % tem item obrigatório pendente no checklist | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_conferir_fechamento` | tarefa % só cancela com motivo | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_conferir_fechamento` | motivo "%" não está na lista do quadro | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_conferir_fechamento` | tarefa % só conclui com o resultado escrito | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_conferir_coluna` | coluna % nao pertence ao quadro % ou tem status diferente de % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_conferir_coluna` | coluna % (%) cheia: % de % cartoes | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_conferir_coluna` | responsavel % ja tem % de % cartoes em andamento no quadro % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_varrer_atrasos` | varrer_atrasos_sem_data | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_aplicar_colaborador` | colaborador_sem_id | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_aplicar_ferias` | ferias_sem_id_ou_colaborador | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_aplicar_ferias` | ferias_sem_periodo | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_aplicar_acesso` | acesso_sem_colaborador_sistema_ou_perfil | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_aplicar_carteira` | carteira_sem_empresa | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_avaliar_folha` | operador de condição desconhecido: % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_processar_evento` | evento sem evento_id ou tipo | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_processar_evento` | calendario_feriado_sem_data | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_processar_evento` | calendario_feriado_alterado_sem_id | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_processar_evento` | tarefa_solicitada_incompleta | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_cronometro` | sem permissão na tarefa % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_cronometro` | tarefa % está fechada | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_cronometro` | minutos fora de 1..1440 | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_cronometro` | ação % desconhecida | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_robo_antes_de_gravar` | coluna % não é do quadro % do robô | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_robo_acao` | coluna % não existe ou está desligada | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_robo_acao` | modelo de aviso % não aprovado | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_robo_acao` | kit de eventos ausente: aviso não sai | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_robo_acao` | kit de eventos ausente: pedido a % não sai | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_robo_acao` | ação de robô desconhecida: % | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `tarefas_regras_semear` | sistema_sem_regra_na_semente: % | `supabase/promo-tarefas/promo_tarefas_regras_semente.sql` |
| `tarefas_regras_ligar` | chaves_obrigatorias | `supabase/promo-tarefas/promo_tarefas_regras_semente.sql` |
| … +47 linhas — lista completa em `context.json` | | |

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
| `tarefas` | `status` | `backlog`, `cancelled`, `doing`, `done`, `todo`, `waiting` | `todo` |
| `tarefas` | `status_mudou_em` | **livre (sem enum/CHECK)** | `now` |
| `trocas_devolucoes` | `status` | `aberto`, `em_analise`, `aprovado`, `recusado`, `em_transito`, `recebido`, `finalizado` | `aberto` |
| `webhook_events` | `status` | **livre (sem enum/CHECK)** |  |
| `arquivo.products` | `quality_status` | **livre (sem enum/CHECK)** | `pending` |
| `outbox_entregas` | `status` | `entregue`, `enviando`, `erro`, `morto`, `pendente` | `pendente` |
| `historico_reposicao` | `status_anterior` | **livre (sem enum/CHECK)** |  |
| `historico_reposicao` | `status_novo` | **livre (sem enum/CHECK)** |  |
| `volumes` | `status` | `consumido`, `disponivel`, `em_transito`, `entregue`, `perdido` | `disponivel` |
| `inventory_counts` | `status` | `cancelled`, `completed`, `in_progress`, `pending` | `pending` |
| `inventory_count_items` | `status` | `counted`, `pending`, `recounted`, `verified` | `pending` |
| `stock_reservations` | `status` | `active`, `confirmed`, `expired`, `released` | `active` |
| `import_logs` | `status` | `completed`, `failed`, `pending`, `processing` | `completed` |
| `recebimentos` | `status` | `aguardando`, `em_transito`, `recebido`, `em_conferencia`, `conferido`, `divergencia`, `cancelado`, `quarentena` | `aguardando` |
| `triagens` | `status` | **livre (sem enum/CHECK)** | `aguardando` |
| `products` | `quality_status` | **livre (sem enum/CHECK)** | `pending` |
| `mv_alertas_severidade` | `status` | `ativo`, `reconhecido`, `resolvido`, `ignorado` |  |

### E.2 Mapas de transição declarados no código

- **loteTransitions** (`src/lib/state-machines.ts`):
  ```ts
  // Quarentena e alcancavel de qualquer status ativo: bloqueio manual na tela de Lotes // e bloqueio automatico de vencidos em Automacoes. A liberacao devolve o lote ja // conferido (fluxo real de Lotes.tsx), ou recebido/cancelado. aguardando: ["em_transito", "cancelado", "quarentena"], em_transito: ["recebido", "cancelado", "quarentena"], recebido: ["em_conferencia", "quarentena"], em_conferencia: ["conferido", "divergencia", "quarentena"], conferido: ["quarentena"], divergencia: ["em_conferencia", "conferido", "cancelado", "quarentena"], cancelado: [], quarentena: ["conferido", "recebido", "cancelado"],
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
| `type` | `CallExpression` | compara | `eslint-rules/update-delete-exige-select.js` |
| `type` | `EAN13` | compara, escreve | `src/services/barcodeService.ts` |
| `type` | `IN` | escreve | `src/hooks/useStock.ts` |
| `type` | `Identifier` | compara | `eslint-rules/update-delete-exige-select.js` |
| `type` | `Literal` | compara | `eslint-rules/update-delete-exige-select.js` |
| `type` | `MemberExpression` | compara | `eslint-rules/update-delete-exige-select.js` |
| `type` | `SKIP_WAITING` | escreve | `src/components/pwa/UpdatePrompt.tsx` |
| `type` | `Tipo` | escreve | `supabase/functions/_shared/relatorios.ts` |
| `type` | `alerta` | compara, escreve | `src/components/notifications/NotificationItem.tsx`<br>`src/hooks/useNotificationOperations.ts` |
| `type` | `approve` | compara, escreve | `src/components/security/PasswordResetApproval.tsx` |
| `type` | `asset` | escreve | `vite.config.ts` |
| `type` | `authentication` | escreve, filtra | `supabase/functions/webauthn-auth-options/index.ts`<br>`supabase/functions/webauthn-auth-verify/index.ts` |
| `type` | `base64` | escreve | `supabase/functions/_shared/ai-provider.ts`<br>`supabase/functions/_shared/ai-provider_test.ts` |
| `type` | `both` | compara | `src/components/feedback/Celebration.tsx` |
| `type` | `broadcast` | escreve | `src/hooks/useChannel.ts`<br>`supabase/functions/broadcast-event/index.ts` |
| `type` | `card` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `chunk` | compara | `vite.config.ts` |
| `type` | `confetti` | compara | `src/components/feedback/Celebration.tsx` |
| `type` | `counter` | escreve | `supabase/functions/_shared/contracts/telemetria.ts`<br>`supabase/functions/_shared/prometheus_test.ts`<br>`supabase/functions/metrics/index.ts` |
| `type` | `create` | compara | `src/components/versioning/VersionHistory.tsx` |
| `type` | `critical` | compara | `src/components/notification/notificationHelpers.ts` |
| `type` | `dashboard` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `divergencia` | compara, escreve | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts` |
| `type` | `entrada` | escreve | `supabase/functions/_shared/testing/movimentacao_papel_test.ts` |
| `type` | `error` | escreve | `supabase/functions/_shared/ai-provider_test.ts` |
| `type` | `estoque` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `estoque_baixo` | compara | `src/components/notifications/NotificationItem.tsx` |
| `type` | `expedicao` | compara | `src/components/dashboard/DashboardActivityFeed.tsx` |
| `type` | `expiration` | escreve | `supabase/functions/alert-stock-low/alerta-repetido_test.ts` |
| `type` | `fireworks` | compara | `src/components/feedback/Celebration.tsx` |
| `type` | `first-input` | escreve | `src/lib/web-vitals.ts` |
| `type` | `form` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `gauge` | escreve | `supabase/functions/_shared/prometheus_test.ts`<br>`supabase/functions/metrics/index.ts`<br>`supabase/functions/metrics/webhooks.ts` |
| `type` | `hub` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `image` | escreve | `supabase/functions/_shared/ai-provider.ts`<br>`supabase/functions/_shared/ai-provider_test.ts` |
| `type` | `image_url` | compara, escreve | `supabase/functions/_shared/ai-provider.ts`<br>`supabase/functions/_shared/ai-provider_test.ts`<br>`supabase/functions/scanner-ocr/index.ts` |
| `type` | `in` | escreve | `supabase/functions/_shared/relatorios_test.ts` |
| `type` | `info` | escreve | `src/components/notification/notificationHelpers.ts`<br>`src/contexts/AppContext.tsx` |
| `type` | `insert` | compara, escreve | `src/hooks/useOfflineCache.ts`<br>`src/lib/filaOfflineIdb.ts`<br>`src/lib/offlineQueue.ts`<br>`src/lib/serviceWorker.ts`<br>`src/services/movimentacaoService.ts` |
| `type` | `invalid_request_error` | escreve | `supabase/functions/_shared/ai-provider_test.ts` |
| `type` | `largest-contentful-paint` | escreve | `src/lib/web-vitals.ts` |
| `type` | `layout-shift` | escreve | `src/lib/web-vitals.ts` |
| `type` | `list` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `location_label` | compara | `supabase/functions/label-print/index.ts` |
| `type` | `locations` | compara | `refs/edges-arquivadas/batch-import/index.ts` |
| `type` | `lote` | compara, escreve | `src/components/common/GlobalSearchDialog.tsx` |
| `type` | `movimentacao` | compara | `src/features/dashboard/components/IndexAtividade.tsx` |
| `type` | `new_device` | escreve | `src/hooks/usePushNotifications.ts` |
| `type` | `offline` | escreve | `src/config/error-handler.ts` |
| `type` | `out` | filtra | `supabase/functions/reports/index.ts` |
| `type` | `pattern` | escreve | `src/hooks/use-export.ts`<br>`src/hooks/useExportData.ts`<br>`src/utils/exportExcel.ts` |
| `type` | `pedido` | compara, escreve | `src/components/common/GlobalSearchDialog.tsx`<br>`src/components/dashboard/DashboardActivityFeed.tsx` |
| `type` | `posicao` | compara, escreve | `src/components/common/GlobalSearchDialog.tsx`<br>`supabase/functions/print-label/index.ts` |
| `type` | `problem` | escreve | `eslint-rules/update-delete-exige-select.js` |
| `type` | `product_label` | compara | `supabase/functions/label-print/index.ts` |
| `type` | `products` | compara, escreve | `refs/edges-arquivadas/batch-import/index.ts`<br>`supabase/functions/simulation-test/index.ts` |
| `type` | `produto` | compara, escreve | `src/components/common/GlobalSearchDialog.tsx`<br>`src/components/dashboard/DashboardActivityFeed.tsx` |
| `type` | `public-key` | escreve | `supabase/functions/_shared/schemas_webauthn_test.ts`<br>`supabase/functions/_shared/webauthn_test.ts` |
| `type` | `recebimento` | compara, escreve | `src/components/notifications/NotificationItem.tsx`<br>`src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts` |
| `type` | `recebimento_chegou` | compara | `src/components/notifications/NotificationItem.tsx` |
| `type` | `recebimento_conferido` | compara | `src/components/notifications/NotificationItem.tsx` |
| `type` | `recebimento_divergencia` | compara | `src/components/notifications/NotificationItem.tsx` |
| `type` | `receiving` | compara | `refs/edges-arquivadas/batch-import/index.ts` |
| `type` | `registration` | escreve, filtra | `supabase/functions/webauthn-register-options/index.ts`<br>`supabase/functions/webauthn-register-verify/index.ts` |
| `type` | `reject` | compara, escreve | `src/components/security/PasswordResetApproval.tsx` |
| `type` | `restore` | compara | `src/components/versioning/VersionHistory.tsx` |
| `type` | `rpc` | compara | `src/hooks/useOfflineCache.ts` |
| `type` | `screen` | escreve | `src/hooks/useWakeLock.ts` |
| `type` | `security` | compara, escreve | `src/hooks/usePushNotifications.ts` |
| `type` | `select` | escreve | `src/lib/wmsSchemas.ts` |
| `type` | `server` | escreve | `src/lib/edge/invoke.ts` |
| `type` | `shipping_label` | compara | `supabase/functions/label-print/index.ts` |
| `type` | `spring` | escreve | `src/components/common/EmptyState.tsx`<br>`src/components/common/ErrorBoundary.tsx`<br>`src/components/common/PresenceAvatars.tsx`<br>`src/components/gamificacao/DesafiosDiarios.tsx`<br>`src/components/layout/MobileMenuDrawer.tsx`<br>… +7 |
| `type` | `stock_adjustment` | compara | `refs/edges-arquivadas/batch-import/index.ts` |
| `type` | `stock_low` | escreve, filtra | `supabase/functions/alert-stock-low/alerta-repetido_test.ts`<br>`supabase/functions/alert-stock-low/index.ts`<br>`supabase/functions/stock-movement/index.ts` |
| `type` | `storage` | escreve | `src/types/wms.ts` |
| `type` | `string` | compara | `supabase/functions/stock-movement/index.ts` |
| `type` | `table` | compara | `src/components/common/RouteLoadingFallback.tsx` |
| `type` | `tarefa` | compara, escreve | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts` |
| `type` | `template` | escreve | `supabase/functions/_shared/canais.ts` |
| `type` | `text` | compara, escreve | `src/lib/wmsSchemas.ts`<br>`supabase/functions/_shared/ai-provider.ts`<br>`supabase/functions/_shared/ai-provider_test.ts`<br>`supabase/functions/_shared/canais.ts`<br>`supabase/functions/scanner-ocr/index.ts` |
| `type` | `thermal` | escreve | `src/hooks/usePrinter.ts` |
| `type` | `triagem` | compara, escreve | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts` |
| `type` | `triagem_pendente` | compara, escreve | `src/components/notifications/NotificationItem.tsx`<br>`src/hooks/useNotificationOperations.ts` |
| `type` | `unhandledrejection` | escreve | `src/config/error-handler.ts` |
| `type` | `update` | compara | `src/components/versioning/VersionHistory.tsx` |
| `type` | `warning` | escreve | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `type` | `window` | escreve | `src/lib/serviceWorker.ts` |
| `status` | `413` | compara | `supabase/functions/_shared/testing/contrato_codigo_status_test.ts` |
| `status` | `422` | compara | `supabase/functions/_shared/testing/contrato_codigo_status_test.ts` |
| `status` | `SUBSCRIBED` | compara | `src/components/common/PresenceAvatars.tsx`<br>`src/features/analytics/pages/RealtimeDashboardPage.tsx`<br>`src/features/quality/pages/DashboardTriador.tsx`<br>`src/hooks/usePresence.ts`<br>`src/hooks/useRealtime.ts` |
| `status` | `aberto` | compara, escreve, filtra | `src/components/governanca/OcorrenciasTab.tsx`<br>`src/features/inventory/components/AlertaPerdaLogistica.tsx`<br>`src/features/quality/pages/FormularioTriagem.tsx`<br>`src/hooks/useGovernanca.ts`<br>`src/hooks/useTrocasDevolucoes.ts` |
| `status` | `active` | escreve | `supabase/functions/alert-stock-low/alerta-repetido_test.ts`<br>`supabase/functions/alert-stock-low/index.ts`<br>`supabase/functions/lot-tracking/index.ts`<br>`supabase/functions/stock-movement/index.ts` |
| `status` | `agendado` | compara, escreve, filtra | `src/components/inventario/CicloCard.tsx`<br>`src/components/inventario/InventarioDashboardTab.tsx`<br>`src/features/inventory/pages/InventarioCiclico.tsx`<br>`src/hooks/useInventarioCiclico/index.ts`<br>`src/pages/InventarioCicloDetalhe.tsx` |
| `status` | `aguardando` | compara, escreve, filtra | `src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/dashboard/pages/DashboardPage.tsx`<br>`src/features/receiving/components/NovoRecebimentoDialog.tsx`<br>`src/features/receiving/pages/RecebimentoPage.tsx`<br>`src/features/receiving/utils/chegada.ts`<br>… +4 |
| `status` | `aguardando_transporte` | compara, escreve | `supabase/functions/packing-confirm/index.ts`<br>`supabase/functions/packing-start/index.ts` |
| `status` | `alert` | compara, escreve | `src/features/shipping/components/ExpedicaoTimeline.tsx` |
| `status` | `approved` | compara, escreve | `src/pages/admin/AutomacoesPage.tsx`<br>`supabase/functions/quality-inspection/index.ts` |
| `status` | `aprovada` | compara | `src/pages/AprovacaoMovimentacoes.tsx` |
| `status` | `aprovado` | compara, escreve | `src/components/charts/TriagemCharts.tsx`<br>`src/components/security/PasswordResetApproval.tsx`<br>`src/features/quality/components/AmostragemProgresso.tsx`<br>`src/hooks/useAdjustments.ts`<br>`src/hooks/usePasswordResetRequests.ts`<br>… +4 |
| `status` | `armazenado` | escreve | `src/types/estoque.ts` |
| `status` | `ativa` | compara, escreve | `supabase/functions/_shared/contracts/registry.ts`<br>`supabase/functions/_shared/contracts/registry_policy_test.ts`<br>`supabase/functions/_shared/contracts/registry_test.ts`<br>`supabase/functions/_shared/contracts/telemetria_test.ts`<br>`supabase/functions/_shared/contracts/webhooks/carrier-webhooks.v1.ts`<br>… +7 |
| `status` | `ativo` | compara, escreve, filtra | `src/components/alertas/AlertasHistoricoTable.tsx`<br>`src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/analytics/pages/RealtimeDashboardPage.tsx`<br>`src/hooks/useNotificationOperations.ts`<br>`src/pages/admin/UsersPage.tsx`<br>… +11 |
| `status` | `atribuida` | compara, escreve | `src/components/tarefas/TarefaCard.tsx`<br>`supabase/functions/_shared/distribuicaoTarefas.ts` |
| `status` | `available` | compara, escreve | `src/components/wms/LocationPicker.tsx`<br>`src/hooks/useSerialTracking.ts`<br>`src/types/wms.ts` |
| `status` | `bloqueado` | compara, escreve, filtra | `src/components/inventario/NovoCicloDialog.tsx`<br>`src/features/inventory/components/EstoqueMapaTab.tsx`<br>`src/features/inventory/components/PosicaoDetalhesDialog.tsx`<br>`src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx`<br>`src/features/inventory/hooks/useEstoque.ts`<br>… +6 |
| `status` | `busy` | escreve | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `cancelada` | compara, escreve | `src/features/picking/services/pickingService.ts`<br>`src/pages/AprovacaoMovimentacoes.tsx`<br>`src/pages/putaway/PutawayPage.tsx`<br>`supabase/functions/inventory-release/index.ts`<br>`supabase/functions/wave-merge/index.ts`<br>… +1 |
| `status` | `cancelado` | compara, escreve, filtra | `src/features/receiving/utils/chegada.ts`<br>`src/features/shipping/services/shippingService.ts`<br>`src/hooks/useInventarioCiclico/index.ts`<br>`src/lib/statusColors.ts`<br>`src/pages/admin/cobrancas/CobrancasTabela.tsx`<br>… +8 |
| `status` | `cancelled` | compara | `supabase/functions/nfe-validate/index.ts`<br>`supabase/functions/receive-purchase-order/index.ts` |
| `status` | `complete` | compara, escreve | `src/components/security/SecurityOverview.tsx` |
| `status` | `completed` | compara, escreve | `src/components/data/Timeline.tsx`<br>`supabase/functions/_shared/escopo-tenant_test.ts`<br>`supabase/functions/process-queue/index.ts`<br>`supabase/functions/queue-process/index.ts`<br>`supabase/functions/receiving-putaway/index.ts` |
| `status` | `concluida` | compara, escreve, filtra | `src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/features/picking/hooks/usePicking.ts`<br>`src/features/picking/services/pickingService.ts`<br>`src/hooks/useGestaoTarefasPage.ts`<br>`src/hooks/useProdutividade.ts`<br>… +7 |
| `status` | `concluido` | compara, escreve | `src/components/inventario/CicloCard.tsx`<br>`src/components/inventario/InventarioDashboardTab.tsx`<br>`src/features/inventory/pages/InventarioCiclico.tsx`<br>`src/hooks/useInventarioCiclico/index.ts`<br>`src/pages/InventarioCicloDetalhe.tsx`<br>… +1 |
| `status` | `conferido` | compara, escreve, filtra | `src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/dashboard/hooks/useDashboard.ts`<br>`src/features/receiving/pages/RecebimentoPage.tsx`<br>`src/features/receiving/utils/chegada.ts`<br>`src/lib/contagemDoLote.ts`<br>… +5 |
| `status` | `confirmado` | compara, escreve | `src/features/shipping/services/shippingService.ts`<br>`src/hooks/useGovernanca.ts`<br>`src/pages/Romaneios.tsx` |
| `status` | `created` | escreve | `src/components/wms/ShipmentTracker.tsx`<br>`supabase/functions/create-shipment/index.ts` |
| `status` | `critical` | compara | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `status` | `current` | compara, escreve | `src/components/data/Timeline.tsx`<br>`src/features/shipping/components/ExpedicaoTimeline.tsx` |
| `status` | `danger` | compara, escreve | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/lib/statusColors.ts` |
| `status` | `degraded` | compara | `src/components/dashboard/SystemHealthHUD.tsx` |
| `status` | `delivered` | compara | `src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `depreciada` | compara, escreve | `supabase/functions/_shared/contracts/registry.ts`<br>`supabase/functions/_shared/contracts/registry_policy_test.ts`<br>`supabase/functions/_shared/contracts/registry_test.ts`<br>`supabase/functions/_shared/contracts/telemetria.ts`<br>`supabase/functions/_shared/contracts/telemetria_test.ts`<br>… +3 |
| `status` | `desconhecido` | escreve | `src/hooks/useScanner.ts` |
| `status` | `dismissed` | escreve | `src/pages/admin/AutomacoesPage.tsx` |
| `status` | `dispatched` | escreve | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `disponivel` | escreve | `src/features/wms/services/volumesService.ts` |
| `status` | `divergencia` | compara, escreve, filtra | `src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/features/dashboard/pages/DashboardPage.tsx`<br>`src/features/receiving/pages/RecebimentoPage.tsx`<br>`src/features/receiving/utils/chegada.ts`<br>… +12 |
| `status` | `draft` | escreve | `supabase/functions/create-purchase-order/index.ts` |
| `status` | `em_analise` | compara | `src/hooks/useTrocasDevolucoes.ts`<br>`src/pages/AprovacaoMovimentacoes.tsx` |
| `status` | `em_andamento` | compara, escreve, filtra | `src/components/inventario/CicloCard.tsx`<br>`src/components/inventario/InventarioDashboardTab.tsx`<br>`src/components/tarefas/TarefaCard.tsx`<br>`src/features/inventory/pages/InventarioCiclico.tsx`<br>`src/features/picking/hooks/usePicking.ts`<br>… +12 |
| `status` | `em_conferencia` | compara | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `status` | `em_recuperacao` | escreve | `src/features/quality/services/consertoService.ts` |
| `status` | `em_separacao` | compara, escreve, filtra | `src/pages/orders/OrderDetailPage.tsx`<br>`src/pages/orders/OrdersPage.tsx`<br>`supabase/functions/packing-cancel/index.ts`<br>`supabase/functions/picking-confirm/index.ts`<br>`supabase/functions/process-sales-order/index.ts` |
| `status` | `em_transito` | compara, escreve, filtra | `src/components/romaneios/RomaneioDetalhesDialog.tsx`<br>`src/features/dashboard/pages/DashboardPage.tsx`<br>`src/features/receiving/utils/chegada.ts`<br>`src/features/shipping/services/shippingService.ts`<br>`src/features/wms/services/volumesService.ts`<br>… +6 |
| `status` | `embalagem` | compara, escreve | `supabase/functions/packing-cancel/index.ts`<br>`supabase/functions/packing-confirm/index.ts`<br>`supabase/functions/packing-start/index.ts`<br>`supabase/functions/picking-confirm/index.ts` |
| `status` | `encerrado` | compara, escreve | `src/components/governanca/OcorrenciasTab.tsx`<br>`src/hooks/useGovernanca.ts` |
| `status` | `entrega` | compara | `src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `entregue` | compara | `src/features/shipping/components/VolumeChecklist.tsx`<br>`src/features/shipping/services/shippingService.ts`<br>`src/pages/IntegracaoTransportadoras.tsx`<br>`supabase/functions/shipping-pod/index.ts` |
| `status` | `entrgue` | escreve | `supabase/functions/_shared/schemas_carrier_strict_test.ts` |
| `status` | `enviado` | compara, escreve, filtra | `src/pages/customers/components/HistoricoDePresentes.tsx`<br>`src/pages/orders/components/PresenteDoPedidoCard.tsx`<br>`src/pages/warehouses/WarehouseDetailPage.tsx`<br>`supabase/functions/create-shipment/index.ts`<br>`supabase/functions/packing-start/index.ts`<br>… +1 |
| `status` | `erro` | compara, escreve | `src/pages/admin/WebhookEventsPage.tsx`<br>`supabase/functions/_shared/webhooks.ts`<br>`supabase/functions/_shared/webhooks_test.ts`<br>`supabase/functions/metrics/webhooks_test.ts`<br>`supabase/functions/webhook-handler/index.ts`<br>… +1 |
| `status` | `error` | compara, escreve | `src/components/display/OptimizedImage.tsx`<br>`supabase/functions/notification-push/index.ts`<br>`supabase/functions/notification-whatsapp/index.ts`<br>`supabase/functions/push-notification/index.ts`<br>`supabase/functions/send-push/index.ts`<br>… +1 |
| `status` | `expirado` | compara | `src/components/security/PasswordResetApproval.tsx`<br>`src/pages/admin/cobrancas/CobrancasTabela.tsx` |
| `status` | `fail` | compara | `supabase/functions/health-check/index.ts` |
| `status` | `failed` | escreve, filtra | `supabase/functions/agv-dispatch/index.ts`<br>`supabase/functions/queue-process/index.ts`<br>`supabase/functions/queue-retry/index.ts` |
| `status` | `falhou` | compara | `src/pages/admin/cobrancas/CobrancasTabela.tsx` |
| `status` | `finalizado` | compara | `src/hooks/useTrocasDevolucoes.ts` |
| `status` | `healthy` | escreve | `supabase/functions/health-check/index.ts`<br>`supabase/functions/health/index.ts` |
| `status` | `idle` | filtra | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `ignorado` | compara, escreve | `supabase/functions/_shared/webhooks_test.ts`<br>`supabase/functions/webhook-replay/reprocessar.ts` |
| `status` | `imported` | escreve | `src/types/integrations.ts`<br>`supabase/functions/nfe-import/index.ts` |
| `status` | `importing` | compara | `src/components/DataImporter.tsx`<br>`src/hooks/useImportData.ts` |
| `status` | `in_transit` | compara, escreve | `src/pages/IntegracaoTransportadoras.tsx`<br>`supabase/functions/_shared/rastreio_test.ts` |
| `status` | `incomplete` | escreve | `src/components/security/SecurityOverview.tsx` |
| `status` | `info` | compara | `src/lib/statusColors.ts` |
| `status` | `investigacao` | compara, escreve | `src/components/governanca/OcorrenciasTab.tsx`<br>`src/hooks/useGovernanca.ts` |
| `status` | `ja_entrou` | compara | `src/features/receiving/hooks/useRegistrarChegada.ts` |
| `status` | `label_generated` | escreve | `supabase/functions/carrier-label/index.ts`<br>`supabase/functions/shipping-label/index.ts` |
| `status` | `limite` | compara | `src/features/quality/components/AmostragemProgresso.tsx` |
| `status` | `livre` | compara, escreve, filtra | `src/components/armazenamento/WarehouseVisualMap.tsx`<br>`src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/analytics/pages/RealtimeDashboardPage.tsx`<br>`src/features/inventory/components/BoxForm.tsx`<br>`src/features/inventory/components/EstoqueMapaTab.tsx`<br>… +15 |
| `status` | `loaded` | compara | `src/components/display/OptimizedImage.tsx` |
| `status` | `loading` | compara | `src/components/display/OptimizedImage.tsx` |
| `status` | `manifested` | escreve | `supabase/functions/shipping-manifest/index.ts` |
| `status` | `manutencao` | compara | `src/pages/OcupacaoVisual.tsx` |
| `status` | `morto` | compara | `supabase/functions/_shared/promo-tarefas/eventos.ts` |
| `status` | `ocupado` | compara, escreve, filtra | `src/components/charts/EstoqueCharts.tsx`<br>`src/components/ocupacao/RackView.tsx`<br>`src/features/analytics/hooks/useOperationalLive.ts`<br>`src/features/dashboard/hooks/useDashboard.ts`<br>`src/features/inventory/components/EstoqueMapaTab.tsx`<br>… +16 |
| `status` | `ok` | compara, escreve | `src/components/telemetry/PerformanceHUD.tsx`<br>`src/features/analytics/hooks/useKPIAlerts.ts`<br>`src/lib/statusColors.ts` |
| `status` | `open` | escreve, filtra | `supabase/functions/alert-stock-low/alerta-repetido_test.ts`<br>`supabase/functions/alert-stock-low/index.ts` |
| `status` | `optimal` | compara | `src/components/dashboard/SystemHealthHUD.tsx` |
| `status` | `otimizada` | escreve | `supabase/functions/_shared/ondaRota.ts`<br>`supabase/functions/wave-optimize/index.ts` |
| `status` | `out_for_delivery` | compara, escreve | `src/pages/IntegracaoTransportadoras.tsx`<br>`supabase/functions/_shared/rastreio_test.ts` |
| `status` | `pago` | compara | `src/pages/admin/cobrancas/CobrancasTabela.tsx` |
| `status` | `parcial` | compara | `src/features/shipping/services/shippingService.ts`<br>`supabase/functions/shipping-pod/index.ts` |
| `status` | `parsing` | compara | `src/components/DataImporter.tsx`<br>`src/hooks/useImportData.ts` |
| `status` | `pass` | escreve | `supabase/functions/health-check/index.ts` |
| `status` | `pendente` | compara, escreve, filtra | `refs/edges-arquivadas/batch-import/index.ts`<br>`src/components/governanca/CustodiaTab.tsx`<br>`src/components/ondas/NovoOndaDialog.tsx`<br>`src/components/security/PasswordResetApproval.tsx`<br>`src/components/tarefas/TarefaCard.tsx`<br>… +39 |
| `status` | `pending` | compara, escreve, filtra | `src/features/shipping/components/ExpedicaoTimeline.tsx`<br>`src/pages/admin/AutomacoesPage.tsx`<br>`src/types/reports.ts`<br>`src/types/wms.ts`<br>`supabase/functions/process-queue/index.ts`<br>… +7 |
| `status` | `planned` | escreve | `src/types/wms.ts` |
| `status` | `postado` | compara | `src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `posted` | compara, escreve | `src/pages/IntegracaoTransportadoras.tsx`<br>`supabase/functions/_shared/rastreio_test.ts` |
| `status` | `processado` | compara, escreve, filtra | `supabase/functions/_shared/webhooks_test.ts`<br>`supabase/functions/metrics/webhooks_test.ts`<br>`supabase/functions/scheduler-cleanup/index.ts`<br>`supabase/functions/webhook-handler/index.ts`<br>`supabase/functions/webhook-replay/reprocessar.ts` |
| `status` | `processing` | escreve | `supabase/functions/process-queue/index.ts`<br>`supabase/functions/queue-process/index.ts` |
| `status` | `quarentena` | compara, escreve, filtra | `src/pages/Automacoes.tsx`<br>`src/pages/Lotes.tsx`<br>`supabase/functions/_shared/pick-list_test.ts` |
| `status` | `queued` | escreve | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `rascunho` | compara, escreve, filtra | `src/components/romaneios/RomaneioDetalhesDialog.tsx`<br>`src/features/shipping/services/shippingService.ts`<br>`src/pages/Romaneios.tsx`<br>`supabase/functions/packing-split/index.ts` |
| `status` | `recebido` | compara, escreve, filtra | `src/features/analytics/pages/RealtimeDashboardPage.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/features/dashboard/hooks/useDashboard.ts`<br>`src/features/receiving/hooks/useRegistrarChegada.ts`<br>`src/features/receiving/pages/ConferenciaRecebimento.tsx`<br>… +7 |
| `status` | `received` | compara, escreve, filtra | `src/hooks/usePrazoReal.ts`<br>`supabase/functions/receive-purchase-order/index.ts`<br>`supabase/functions/receiving-confirm/fecha-compra_test.ts`<br>`supabase/functions/receiving-confirm/index.ts`<br>`supabase/functions/receiving-putaway/index.ts` |
| `status` | `reconhecido` | compara, escreve | `src/components/alertas/AlertasHistoricoTable.tsx`<br>`src/hooks/useNotificacoes.ts`<br>`src/hooks/useNotificationOperations.ts`<br>`src/pages/AlertasInteligentes.tsx` |
| `status` | `recuperado` | compara | `src/features/quality/services/consertoService.ts` |
| `status` | `recusado` | compara | `src/components/trocas/WorkflowProgress.tsx`<br>`supabase/functions/shipping-pod/index.ts` |
| `status` | `rejected` | escreve | `supabase/functions/receiving-reject/index.ts` |
| `status` | `rejeitada` | compara | `src/pages/AprovacaoMovimentacoes.tsx` |
| `status` | `rejeitado` | compara, escreve | `src/components/security/PasswordResetApproval.tsx`<br>`src/features/quality/components/AmostragemProgresso.tsx`<br>`src/hooks/usePasswordResetRequests.ts`<br>`src/pages/AjustesEstoque.tsx`<br>`src/pages/admin/AuditoriaCriticaPage.tsx` |
| `status` | `reprovado` | compara, escreve | `src/features/quality/services/triagemIndicadores.ts`<br>`src/lib/statusColors.ts` |
| `status` | `reservado` | compara | `src/features/inventory/components/EstoqueMapaTab.tsx`<br>`src/features/inventory/components/MapaCalorOcupacao.tsx`<br>`src/features/inventory/components/PosicaoDetalhesDialog.tsx`<br>`src/features/inventory/components/posicao-detalhes/PosicaoActions.tsx`<br>`src/features/inventory/hooks/useEstoque.ts`<br>… +5 |
| `status` | `resolved` | escreve | `supabase/functions/alert-stock-low/alerta-repetido_test.ts` |
| `status` | `resolvido` | compara, escreve, filtra | `src/hooks/useNotificacoes.ts`<br>`src/pages/AlertasInteligentes.tsx`<br>`supabase/functions/cleanup-old-data/index.ts` |
| `status` | `running` | escreve | `supabase/functions/agv-dispatch/index.ts` |
| `status` | `sem_rastreio` | escreve | `src/pages/IntegracaoTransportadoras.tsx` |
| `status` | `sent` | escreve, filtra | `supabase/functions/receive-purchase-order/index.ts`<br>`supabase/functions/receive-purchase-order/itens-por-sku_test.ts`<br>`supabase/functions/receiving-confirm/index.ts` |
| `status` | `separado` | compara | `src/pages/orders/components/PresenteDoPedidoCard.tsx` |
| `status` | `status_que_nao_existe` | escreve | `supabase/functions/_shared/contracts/webhooks/contratos_test.ts` |
| `status` | `string` | compara | `src/pages/AlertasInteligentes.tsx`<br>`src/pages/GestaoTarefas.tsx`<br>`src/pages/Lotes.tsx`<br>`src/pages/Romaneios.tsx`<br>`supabase/functions/_shared/webhooks.ts`<br>… +1 |
| `status` | `sucata` | compara | `src/features/quality/services/consertoService.ts` |
| `status` | `success` | compara, escreve, filtra | `src/features/dashboard/components/IndexAtividade.tsx`<br>`src/features/dashboard/hooks/useAtividadeRecente.ts`<br>`src/features/shipping/components/ExpedicaoTimeline.tsx`<br>`src/lib/statusColors.ts`<br>`src/types/dashboard.ts`<br>… +5 |
| `status` | `todo` | escreve | `supabase/functions/_shared/sla-tarefas_test.ts` |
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
| `situacao` | `buscando` | compara | `src/components/common/CampoCep.tsx` |
| `situacao` | `naoEncontrado` | compara | `src/components/common/CampoCep.tsx` |
| `state` | `CLOSED` | compara, escreve | `src/lib/circuit-breaker.ts`<br>`src/pages/admin/CircuitBreakersPage.tsx` |
| `state` | `HALF_OPEN` | compara, escreve | `src/lib/circuit-breaker.ts` |
| `state` | `OPEN` | compara | `src/lib/circuit-breaker.ts`<br>`src/pages/admin/CircuitBreakersPage.tsx` |
| `state` | `SP` | escreve | `supabase/functions/shipping-label/index.ts` |
| `state` | `blocked` | compara | `src/components/common/LeaveGuard.tsx`<br>`src/hooks/useNavigationGuard.ts` |
| `state` | `installed` | compara | `src/components/pwa/UpdatePrompt.tsx`<br>`src/lib/register-sw.ts` |
| `state` | `suspended` | compara | `src/features/analytics/hooks/useKPIAlerts.ts` |
| `tipo` | `ajuste_estoque` | escreve | `src/hooks/useMovimentacoes.ts` |
| `tipo` | `alerta` | compara | `src/hooks/useNotificacoes.ts`<br>`src/pages/notifications/NotificationsPage.tsx` |
| `tipo` | `alerta_estoque_baixo` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `alerta_fornecedor` | escreve | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `tipo` | `aprovacao_movimentacao` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `armazenagem` | filtra | `src/hooks/usePutaway.ts`<br>`src/pages/Armazenamento.tsx` |
| `tipo` | `armazenamento` | compara | `src/pages/Rastreabilidade.tsx`<br>`src/services/movimentacaoService.ts` |
| `tipo` | `auto_block_vencido` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `avaria` | compara, escreve | `src/components/governanca/QuantidadeDaOcorrencia.tsx`<br>`src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `box` | compara, escreve | `src/features/inventory/components/BoxForm.tsx`<br>`src/features/inventory/components/MapaCalorOcupacao.tsx`<br>`src/features/inventory/pages/EstoquePage.tsx` |
| `tipo` | `card` | escreve | `src/types/kpis.ts` |
| `tipo` | `cep` | compara, escreve | `supabase/functions/_shared/documentos.ts`<br>`supabase/functions/validate-data/index.ts` |
| `tipo` | `cnpj` | compara, escreve | `supabase/functions/_shared/documentos.ts`<br>`supabase/functions/validate-data/index.ts` |
| `tipo` | `completo` | escreve | `src/components/inventario/NovoCicloDialog.tsx` |
| `tipo` | `componente_faltando` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `conquista` | escreve | `src/types/gamificacao.ts` |
| `tipo` | `cor_diferente` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `cpf` | compara, escreve | `supabase/functions/_shared/documentos.ts`<br>`supabase/functions/validate-data/index.ts` |
| `tipo` | `critico` | escreve | `src/types/dashboard.ts` |
| `tipo` | `defeito` | compara, escreve | `src/features/quality/components/FotosLoteObrigatorias.tsx` |
| `tipo` | `desconhecido` | compara, escreve | `src/hooks/useScanner.ts`<br>`src/pages/Scanner.tsx` |
| `tipo` | `desconhecimento` | compara | `supabase/functions/nfe-manifest/index.ts` |
| `tipo` | `detalhe` | compara, escreve | `src/features/quality/components/FotosLoteObrigatorias.tsx` |
| `tipo` | `devolucao` | compara | `src/hooks/useTrocasDevolucoes.ts`<br>`src/pages/Relatorios.tsx`<br>`src/pages/TrocasDevolucoes.tsx` |
| `tipo` | `diario` | escreve | `src/types/gamificacao.ts` |
| `tipo` | `divergencia_fornecedor` | escreve | `supabase/functions/_shared/email-alert_test.ts`<br>`supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `tipo` | `divergencia_inventario` | escreve, filtra | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `tipo` | `ean` | escreve | `supabase/functions/validate-data/index.ts` |
| `tipo` | `email` | compara | `supabase/functions/validate-data/index.ts` |
| `tipo` | `embalagem` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `entrada` | compara, escreve, filtra | `src/components/governanca/CheckpointsTab.tsx`<br>`src/hooks/useGovernanca.ts`<br>`src/types/armazenamento.ts`<br>`supabase/functions/stock-movement/index.ts` |
| `tipo` | `entrega` | compara | `src/pages/Rastreabilidade.tsx`<br>`src/pages/Relatorios.tsx` |
| `tipo` | `error` | compara | `src/plugins/host/PluginContextProvider.tsx` |
| `tipo` | `estoque` | escreve | `src/pages/RelatoriosAgendados.tsx`<br>`supabase/functions/_shared/escopo-tenant_test.ts` |
| `tipo` | `estoque_maximo` | escreve | `supabase/functions/_shared/alertas.ts`<br>`supabase/functions/_shared/alertas_test.ts` |
| `tipo` | `estoque_minimo` | compara, escreve, filtra | `supabase/functions/_shared/alertas.ts`<br>`supabase/functions/_shared/alertas_test.ts`<br>`supabase/functions/stock-alert/index.ts` |
| `tipo` | `etiqueta` | compara, escreve | `src/features/quality/components/FotosLoteObrigatorias.tsx`<br>`src/hooks/useTriagemFotos.ts` |
| `tipo` | `extravio` | escreve | `src/features/quality/pages/FormularioTriagem.tsx` |
| `tipo` | `falta` | compara, escreve | `src/components/divergencias/DivergenciasDetalhes.tsx`<br>`src/hooks/useDivergencias.ts` |
| `tipo` | `funcionalidade` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `gargalo_triagem` | escreve, filtra | `supabase/functions/alert-quality/index.ts` |
| `tipo` | `geral` | compara, escreve | `src/features/quality/components/FotosLoteObrigatorias.tsx`<br>`src/features/quality/types/index.ts`<br>`src/hooks/useTriagemFotos.ts` |
| `tipo` | `inicio` | escreve | `src/types/triagem.ts` |
| `tipo` | `linha` | escreve | `src/types/relatorios.ts` |
| `tipo` | `lote` | compara, escreve | `src/hooks/useScanner.ts`<br>`src/pages/AjustesEstoque.tsx`<br>`src/pages/Scanner.tsx` |
| `tipo` | `lote_vencido` | escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `maior_melhor` | compara, escreve | `src/components/kpis-page/KPIMetasTable.tsx`<br>`src/features/analytics/hooks/useKPIsOperacionais/index.ts`<br>`src/features/analytics/pages/KPIsPage.tsx` |
| `tipo` | `mancha` | escreve | `src/features/quality/components/DefeitoHistorico.tsx` |
| `tipo` | `monitor_cron` | escreve | `supabase/functions/alert-monitor/index.ts` |
| `tipo` | `nao_realizada` | compara | `supabase/functions/nfe-manifest/index.ts` |
| `tipo` | `normal` | escreve | `src/features/quality/components/amostragemUtils.ts` |
| `tipo` | `outro` | escreve | `supabase/functions/_shared/email-alert_test.ts` |
| `tipo` | `pdf` | escreve | `src/pages/Relatorios.tsx` |
| `tipo` | `pedido` | escreve | `supabase/functions/scan-barcode/index.ts` |
| `tipo` | `pedidos_parados` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `perda` | escreve | `src/components/governanca/OcorrenciasTab.tsx` |
| `tipo` | `picking` | escreve | `src/features/analytics/hooks/useOperationalLive.ts` |
| `tipo` | `ponto_pedido` | escreve | `supabase/functions/_shared/alertas.ts`<br>`supabase/functions/_shared/alertas_test.ts` |
| `tipo` | `porta-palete` | escreve | `src/types/estoque.ts` |
| `tipo` | `porta_palete` | compara, escreve | `src/features/inventory/components/PortaPaleteForm.tsx`<br>`src/features/inventory/pages/EstoquePage.tsx`<br>`src/pages/EndereçamentoAutomatico.tsx`<br>`src/pages/Posicoes.tsx` |
| `tipo` | `posicao` | compara, escreve | `src/components/inventario/NovoCicloDialog.tsx`<br>`src/hooks/useScanner.ts`<br>`src/pages/Scanner.tsx`<br>`supabase/functions/scan-barcode/index.ts` |
| `tipo` | `prateleira` | compara | `src/pages/EndereçamentoAutomatico.tsx` |
| `tipo` | `produto` | escreve | `supabase/functions/scan-barcode/index.ts` |
| `tipo` | `qualidade` | escreve | `supabase/functions/gerar-desafios-diarios/index.ts` |
| `tipo` | `recebimento` | compara, escreve | `src/hooks/useScanner.ts`<br>`src/pages/Scanner.tsx`<br>`src/types/dashboard.ts` |
| `tipo` | `recebimento_nf` | compara, escreve | `src/hooks/useMovimentacoes.ts`<br>`src/pages/Rastreabilidade.tsx`<br>`src/pages/Relatorios.tsx` |
| `tipo` | `relatorio_agendado` | escreve | `supabase/functions/_shared/email-alert_test.ts`<br>`supabase/functions/relatorios-agendados-enviar/index.ts` |
| `tipo` | `resumo_diario` | compara, escreve | `src/pages/Automacoes.tsx` |
| `tipo` | `saida` | compara, filtra | `src/hooks/useGovernanca.ts`<br>`supabase/functions/stock-movement/index.ts` |
| `tipo` | `saida_transporte` | compara, escreve | `src/hooks/useMovimentacoes.ts`<br>`src/pages/Rastreabilidade.tsx`<br>`src/pages/Relatorios.tsx` |
| `tipo` | `separacao` | escreve, filtra | `src/components/ondas/NovoOndaDialog.tsx`<br>`src/features/picking/services/pickingService.ts`<br>`src/hooks/useGestaoTarefasPage.ts`<br>`src/pages/Ondas.tsx`<br>`supabase/functions/generate-pick-list/index.ts`<br>… +6 |
| `tipo` | `serial` | escreve | `supabase/functions/scan-barcode/index.ts` |
| `tipo` | `sistema` | escreve, filtra | `supabase/functions/_shared/pedidosParados.ts`<br>`supabase/functions/_shared/sla-tarefas.ts`<br>`supabase/functions/alert-monitor/index.ts`<br>`supabase/functions/alert-pending-orders/index.ts`<br>`supabase/functions/alert-sla-breach/index.ts`<br>… +1 |
| `tipo` | `sobra` | compara | `src/hooks/useDivergencias.ts` |
| … +38 linhas — lista completa em `context.json` | | | |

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
| StatusRecebimento | aguardando \| em_transito \| recebido \| em_conferencia \| conferido \| divergencia \| cancelado \| quarentena | `src/components/conferencia/types.ts` |
| TipoEmbalagem | original \| plastica \| generica | `src/components/conferencia/types.ts` |
| FonteData | lotes \| entregas | `src/components/etiquetas/types.ts` |
| TamanhoEtiqueta | 10x15 \| 10x7 \| 8x5 | `src/components/etiquetas/types.ts` |
| Trend | up \| down \| stable | `src/components/kpis/KPITrendIndicator.tsx` |
| FeatureDeAmbiente | gamification \| offlineMode | `src/components/layout/sidebar/sidebarNavData.ts` |
| ViewMode | rack \| grid \| heatmap | `src/components/ocupacao/types.ts` |
| SortMode | codigo \| status \| ocupacao | `src/components/ocupacao/types.ts` |
| UIStatus | pendente \| em_analise \| autorizado \| enviado \| recebido \| concluido \| recusado | `src/components/trocas/StatusBadge.tsx` |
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
| FilaTriagem | programada \| urgente \| diaria \| evento | `src/features/quality/components/IniciarTriagemDialog.tsx` |
| MetodoAmostragem | raiz_quadrada \| aql_normal \| aql_rigoroso \| aql_reduzido | `src/features/quality/components/amostragemUtils.ts` |
| StatusAmostragem | em_andamento \| rejeitado \| aprovado \| limite | `src/features/quality/components/amostragemUtils.ts` |
| StatusTriagem | em_andamento \| aprovado \| ressalva \| reprovado | `src/features/quality/components/formulario/constants.ts` |
| STATUS_LOTE_APTO_TRIAGEM | "recebido", "em_conferencia", "conferido", "divergencia", | `src/features/quality/hooks/useLotesParaTriagem.ts` |
| STATUS_CONSERTO | "em_recuperacao", "recuperado", "sucata" | `src/features/quality/services/consertoService.ts` |
| ResultadoConclusao | aprovado \| aprovado_parcial \| reprovado | `src/features/quality/services/triagemConclusao.ts` |
| MOTIVOS_REPROVACAO | "risco", "mancha", "amassado", "quebrado", "faltando_pecas", "cor_diferente", "tamanho_incorreto", "rachadura", "rasgado_perfurado", "modelo_diferente", "ziper", "embalagem", "outro", | `src/features/quality/services/triagemConclusao.ts` |
| DESTINOS_REPROVACAO | "troca", "conserto" | `src/features/quality/services/triagemConclusao.ts` |
| FILAS_TRIAGEM | "urgente", "evento", "diaria", "programada" | `src/features/quality/services/triagemConclusao.ts` |
| StatusTriagem | em_andamento \| aprovado \| reprovado \| ressalva \| pendente | `src/features/quality/types/index.ts` |
| ResultadoTriagem | aprovado \| reprovado \| ressalva | `src/features/quality/types/index.ts` |
| StatusRecebimento | aguardando \| em_transito \| recebido \| em_conferencia \| conferido \| divergencia \| cancelado \| quarentena | `src/features/receiving/types/index.ts` |
| TipoEmbalagem | original \| pallet \| caixa \| unidade | `src/features/receiving/types/index.ts` |
| GRUPOS_PREVISTOS | "atrasadas", "hoje", "estaSemana", "depois", "semPrevisao", | `src/features/receiving/utils/chegadasPrevistas.ts` |
| StatusRomaneio | rascunho \| confirmado \| em_transito \| entregue \| parcial \| cancelado | `src/features/shipping/types/index.ts` |
| StatusEntrega | pendente \| em_rota \| entregue \| recusado \| parcial \| reagendado | `src/features/shipping/types/index.ts` |
| ExportFormat | pdf \| excel \| csv \| json \| print | `src/hooks/use-export.ts` |
| ModifierKey | ctrl \| alt \| shift \| meta | `src/hooks/use-keyboard-shortcuts.ts` |
| AcaoLoteId | separar \| etiquetar | `src/hooks/useAcoesLote.ts` |
| BACKUPS_QUERY_KEY | "backups" | `src/hooks/useBackups.ts` |
| BulkActionType | delete \| update \| duplicate \| export \| restore \| archive | `src/hooks/useBulkActions.ts` |
| BadgeRarity | comum \| raro \| epico \| lendario | `src/hooks/useConquistas.ts` |
| BadgeCategory | produtividade \| qualidade \| consistencia \| especial \| sazonal | `src/hooks/useConquistas.ts` |
| SituacaoCep | ocioso \| buscando \| naoEncontrado | `src/hooks/useEnderecoPorCep.ts` |
| ExportFormat | csv \| xlsx \| pdf | `src/hooks/useExportData.ts` |
| EtapaFluxo | entrada \| triagem \| armazenagem \| separacao \| expedicao \| entrega | `src/hooks/useFluxoHoje.ts` |
| ImportStatus | idle \| parsing \| validating \| importing \| complete \| error | `src/hooks/useImportData.ts` |
| StatusEntrega | pendente \| enviando \| erro \| entregue \| morto | `src/hooks/useMalhaEventos.ts` |
| CategoriaAtalho | navegacao \| acoes \| ajuda \| gestos | `src/hooks/useNavigationShortcuts.ts` |
| PeriodoRanking | semanal \| mensal \| geral | `src/hooks/useRanking.ts` |
| SortDirection | asc \| desc | `src/hooks/useTable.ts` |
| TipoRegistro | troca \| devolucao | `src/hooks/useTrocasDevolucoes.ts` |
| StatusRegistro | aberto \| em_analise \| aprovado \| recusado \| em_transito \| recebido \| finalizado | `src/hooks/useTrocasDevolucoes.ts` |
| MotivoTD | defeito \| cor_errada \| tamanho_errado \| quantidade_errada \| produto_errado \| avaria_transporte \| desistencia \| outro | `src/hooks/useTrocasDevolucoes.ts` |
| Priority | baixa \| media \| alta \| urgente | `src/hooks/useWaveManagement.ts` |
| StatusCiclo | agendado \| em_andamento \| concluido \| cancelado | `src/hooks/useInventarioCiclico/types.ts` |
| TipoCiclo | completo \| amostragem \| curva_a \| curva_b \| curva_c \| posicao \| zona | `src/hooks/useInventarioCiclico/types.ts` |
| StatusContagem | pendente \| em_andamento \| concluido \| divergencia | `src/hooks/useInventarioCiclico/types.ts` |
| ACOES_AUDITORIA | "create", "update", "delete", "login", "logout", "approve", "reject", "adjust", "adjust_estorno", "export", "bulk_create", "role_grant", "role_revoke", "error", | `src/lib/auditoriaFiltros.ts` |
| ENTIDADES_AUDITORIA | "produtos", "estoque", "ajustes_estoque", "aprovacao_movimentacao", "orders", "receiving", "shipment", "comprovante_entrega", "nfe_document", "gamificacao_transacoes", "user_roles", "session", "system", | `src/lib/auditoriaFiltros.ts` |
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
| StatusPresente | reservado \| separado \| enviado \| cancelado | `src/services/presenteService.ts` |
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
| UsuarioRole | admin \| supervisor \| operador \| visualizador | `src/types/usuario.ts` |
| AppRoleValue | operador \| supervisor \| admin | `src/utils/role.ts` |
| AgvProtocol | vda5050 \| rest \| mqtt \| custom | `supabase/functions/_shared/agv.ts` |
| Papel | operador \| supervisor \| admin | `supabase/functions/_shared/auth.ts` |
| Provedor | sap \| totvs \| amazon \| mercado-livre \| ifood \| rappi | `supabase/functions/_shared/credencial-config.ts` |
| FormatoEan | EAN-8 \| UPC-A \| EAN-13 \| GTIN-14 | `supabase/functions/_shared/ean.ts` |
| TIPOS_COM_EXECUTOR | "send_email", "generate_report", "sync_inventory", | `supabase/functions/_shared/fila.ts` |
| ForecastModel | naive \| sma \| ses \| holt \| holt_winters_additive | `supabase/functions/_shared/forecast.ts` |
| LogLevel | debug \| info \| warn \| error | `supabase/functions/_shared/logger.ts` |
| Canal | push \| sms \| whatsapp | `supabase/functions/_shared/notificacoes.ts` |
| MetricType | counter \| gauge \| histogram \| summary | `supabase/functions/_shared/prometheus.ts` |
| ModoRastreio | real \| indisponivel | `supabase/functions/_shared/rastreio.ts` |
| DocumentoEstoqueSap | InventoryGenEntries \| InventoryGenExits | `supabase/functions/_shared/sap-estoque.ts` |
| STATUS_RASTREIO_CARRIER | "postado", "coletado", "em_transito", "saiu_para_entrega", "tentativa_entrega", "entregue", "devolvido", "extraviado", "cancelado", | `supabase/functions/_shared/schemas.ts` |
| STATUS_RASTREIO_SHIPPING_V2 | ...STATUS_RASTREIO_CARRIER, "desconhecido", | `supabase/functions/_shared/schemas.ts` |
| STATUS_ABERTOS | "backlog", "todo", "doing", "waiting" | `supabase/functions/_shared/sla-tarefas.ts` |
| MotivoRecusa | ausente \| timestamp_ausente \| timestamp_invalido \| expirada \| invalida | `supabase/functions/_shared/webhooks.ts` |
| STATUS_EVENTO | "recebido", "processado", "erro", "ignorado" | `supabase/functions/_shared/webhooks.ts` |
| StatusVersao | ativa \| depreciada | `supabase/functions/_shared/contracts/registry.ts` |
| OrigemVersao | header \| header-ou-path | `supabase/functions/_shared/contracts/registry.ts` |
| EVENTOS_TRATADOS | "checkout.session.completed", "checkout.session.expired", "payment_intent.succeeded", "payment_intent.payment_failed", "payment_intent.canceled", "charge.refunded", "invoice.paid", "invoice.payment_failed", "customer.subscription.created", "customer.subscription.updated", "customer.subscription.dele … | `supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts` |
| MotivoAssinatura | sem_segredo \| sem_assinatura \| carimbo_invalido \| fora_da_janela \| assinatura_invalida | `supabase/functions/_shared/promo-tarefas/assinatura.ts` |
| Dialeto | kit \| corpo | `supabase/functions/_shared/promo-tarefas/assinatura.ts` |
| ModoAssinatura | estrito \| transicao | `supabase/functions/_shared/promo-tarefas/assinatura.ts` |
| TIPOS_COM_CICLO | 'os.fechada', 'triagem.ok', 'gravacao.concluida' | `supabase/functions/_shared/promo-tarefas/chaveNegocio.ts` |
| KEYWORDS_SUPORTADAS | '$schema', '$id', 'title', 'description', 'type', 'required', 'properties', 'additionalProperties', 'items', 'minItems', 'enum', 'minLength', 'minimum', 'format', | `supabase/functions/_shared/promo-tarefas/contrato.ts` |
| FORMATOS_SUPORTADOS | 'uuid', 'date-time', 'date' | `supabase/functions/_shared/promo-tarefas/contrato.ts` |
| ModoEnvelope | v1 \| v2 \| transicao | `supabase/functions/_shared/promo-tarefas/envelope.ts` |
| ModoContrato | off \| avisar \| exigir | `supabase/functions/_shared/promo-tarefas/eventos.ts` |
| MOTIVOS_DE_CAMPO | 'obrigatorio', // ausente ou null 'tipo_invalido', // veio número onde se espera texto, lista onde se espera objeto... 'vazio', // texto vazio, lista vazia 'formato_invalido', // não é uuid, data, `dominio.fato`... 'valor_invalido', // fora da lista de valores aceitos 'nao_previsto', // campo que o … | `supabase/functions/_shared/promo-tarefas/validacao.ts` |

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
- **produtoSchema** (`src/components/produtos/produtoSchema.ts`, z.object, encadeia refine):
  ```ts
  { sku: z.string().min(1, "SKU é obrigatório").max(50), nome: z.string().min(1, "Nome é obrigatório").max(200), descricao: z.string().max(500).optional().nullable(), unidade: z.string().default("UN"), estoque_minimo: quantidadeInteira("Estoque minimo").default(0), estoque_maximo: quantidadeInteira("Estoque maximo").default(0), ponto_pedido: quantidadeInteira("Ponto de pedido").default(0), peso_unitario: z.number().min(0).default(0), fornecedor_principal: z.string().max(200).optional().nullable(), barcode: z.string().max(50).optional().nullable(), }
  ```
  - Regras cruzadas (refine): “Estoque maximo nao pode ser menor que o minimo”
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
- **AjusteInsertSchema** (`src/hooks/useAdjustments.ts`, z.object, encadeia refine):
  ```ts
  { produto_id: z.string().uuid("Selecione um produto"), lote_id: z.string().uuid().nullable(), posicao_id: z.string().uuid().nullable(), quantidade_anterior: z.number().int().min(0), quantidade_nova: z.number().int().min(0, "A quantidade nova não pode ser negativa"), motivo: z.string().min(1, "Informe o motivo"), observacoes: z.string().optional(), }
  ```
  - Regras cruzadas (refine): “Escolha o lote ou a posição que será ajustada” · “A quantidade nova é igual à atual — não há ajuste a fazer”
- **movimentacaoSchema** (`src/lib/validations.ts`, z.object):
  ```ts
  { tipo: z.enum(["armazenamento", "separacao", "saida_transporte", "devolucao", "ajuste_estoque"], { error: "Selecione o tipo de movimentação", }), localizacao: z.string().trim().max(50, msg.max(50)).optional(), quantidade: z.number({ error: msg.required }).int().min(1, msg.positive), descricao: z.string().trim().min(3, msg.min(3)).max(500, msg.max(500)), }
  ```
- **produtoSchema** (`src/lib/validations.ts`, z.object, encadeia refine):
  ```ts
  { sku: z .string() .trim() .min(1, msg.required) .max(50, msg.max(50)) .regex(/^[A-Za-z0-9\-_.]+$/, msg.invalidSku), nome: z.string().trim().min(2, msg.min(2)).max(200, msg.max(200)), descricao: z.string().trim().max(500, msg.max(500)).optional().or(z.literal("")), unidade: z.string().min(1, msg.required), estoque_minimo: z.number().int().min(0, msg.nonNegative), estoque_maximo: z.number().int().min(0, msg.nonNegative), ponto_pedido: z.number().int().min(0, msg.nonNegative), peso_unitario: z.number().min(0, msg.nonNegative).optional().or(z.literal(0)), fornecedor_principal: z.string().trim().max(200, msg.max(200)).optional().or(z.literal("")), }
  ```
- **dataPrevistaEntregaSchema** (`src/lib/validations.ts`, z.string, encadeia refine):
  ```ts
  
  ```
  - Regras cruzadas (refine): “Data inválida” · “A data prevista não pode ser no passado”
- **romaneioSchema** (`src/lib/validations.ts`, z.object):
  ```ts
  { motorista: z.string().trim().min(2, msg.min(2)).max(100, msg.max(100)), placa_veiculo: z .string() .trim() .min(7, "Placa deve ter pelo menos 7 caracteres") .max(10, msg.max(10)) .regex(/^[A-Za-z0-9-]+$/, msg.invalidPlaca), tipo_veiculo: z.string().trim().max(50, msg.max(50)).optional().or(z.literal("")), data_prevista_entrega: dataPrevistaEntregaSchema, rota: z.string().trim().max(200, msg.max(200)).optional().or(z.literal("")), }
  ```
- **romaneioItemSchema** (`src/lib/validations.ts`, z.object):
  ```ts
  { cliente: z.string().trim().min(2, msg.min(2)).max(200, msg.max(200)), endereco_entrega: z.string().trim().min(5, msg.min(5)).max(300, msg.max(300)), quantidade: z.coerce.number().int().min(1, msg.positive), peso_kg: z.coerce.number().min(0, msg.nonNegative).optional(), }
  ```
- **movimentacaoSchema** (`src/lib/wmsSchemas.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid(), tipo: z.enum(["entrada", "saida", "transferencia", "ajuste"]), quantidade: z.coerce.number().int().positive(), origem: z.string().optional(), destino: z.string().optional(), documento: z.string().optional(), observacoes: z.string().optional(), }
  ```
- **inventarioSchema** (`src/lib/wmsSchemas.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid(), quantidade_sistema: z.coerce.number().int().min(0), quantidade_fisica: z.coerce.number().int().min(0), diferenca: z.coerce.number().int(), justificativa: z.string().optional(), status: z.enum(["pendente", "aprovado", "rejeitado"]).default("pendente"), }
  ```
- **ajustePlanilhaSchema** (`src/lib/importacao/ajustesPorPlanilha.ts`, z.object):
  ```ts
  { sku: textoDaPlanilha, posicao: textoDaPlanilha, lote: textoDaPlanilha.optional().or(z.literal("")), quantidade: inteiroDaPlanilha, motivo: z.preprocess((v) => { const texto = String(v ?? "") .trim() .toLowerCase() .normalize("NFD") .replace(/[\u0300-\u036f]/g, ""); return texto || "correcao"; }, z.enum(MOTIVOS)), observacoes: z.preprocess((v) => String(v ?? "").trim(), z.string().max(500)), }
  ```
- **pedidoItemFormSchema** (`src/lib/schemas/pedidoFormSchema.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid("Selecione o produto"), quantidade: z .number() .int("Quantidade deve ser um número inteiro") .positive("Quantidade deve ser maior que zero"), }
  ```
- **pedidoFormSchema** (`src/lib/schemas/pedidoFormSchema.ts`, z.object):
  ```ts
  { codigo: z.string().trim().min(1, "Informe o código do pedido").max(40, "Código muito longo"), cliente_nome: z .string() .trim() .min(1, "Informe o cliente") .max(120, "Nome do cliente muito longo"), prioridade: z.number().int().min(1).max(3), data_prometida: z.string().trim().optional().default(""), observacoes: z.string().trim().max(500, "Máximo de 500 caracteres").optional().default(""), warehouse_id: z.string().uuid().optional().or(z.literal("")), itens: z.array(pedidoItemFormSchema).min(1, "Adicione pelo menos um item"), }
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
- **dataPrevistaEntregaSchema** (`src/lib/validations/index.ts`, z.string, encadeia refine):
  ```ts
  
  ```
  - Regras cruzadas (refine): “Data inválida” · “A data prevista não pode ser no passado”
- **romaneioSchema** (`src/lib/validations/index.ts`, z.object):
  ```ts
  { codigo: z.string().min(1, "Código obrigatório").max(50), motorista: z.string().max(200).optional().nullable(), placa_veiculo: z.string().max(20).optional().nullable(), tipo_veiculo: z.string().max(50).optional().nullable(), rota: z.string().max(200).optional().nullable(), data_prevista_entrega: dataPrevistaEntregaSchema.optional().nullable(), observacoes: z.string().max(1000).optional().nullable(), }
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
  { resultado: z.enum(["aprovado", "reprovado", "ressalva"]).optional().nullable(), observacoes: z.string().optional().nullable(), data_fim: z.string().optional().nullable(), data_inicio: z.string().optional(), lote_id: z.string().optional().nullable(), operador_id: z.string().optional().nullable(), produto_id: z.string().optional().nullable(), fotos: z.array(z.string()).optional().nullable(), fila: z.enum(["programada", "urgente", "diaria", "evento"]).optional(), }
  ```
- **TriagemInsertSchema** (`src/services/qualityService.ts`, z.object):
  ```ts
  { lote_id: z.string().uuid("Triagem exige o lote de origem"), operador_id: z.string().uuid().optional().nullable(), produto_id: z.string().uuid().optional().nullable(), quantidade_recebida: z.number().int().nonnegative().optional().nullable(), fila: z.enum(["programada", "urgente", "diaria", "evento"]).optional(), }
  ```
- **alvos** (`src/services/qualityService.ts`, z.array):
  ```ts
  z.string().uuid()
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
- **WebhookEventoV1Schema** (`supabase/functions/_shared/contracts/webhooks/webhook-handler.v1.ts`, z.object):
  ```ts
  { event: z.string().min(1).max(200), data: z.record(z.unknown()).optional().default({}), event_id: z.string().min(1).max(200).optional(), }
  ```
- **Uuid** (`supabase/functions/_shared/promo-tarefas/api.ts`, z.string):
  ```ts
  
  ```
- **PedidoListarSchema** (`supabase/functions/_shared/promo-tarefas/api.ts`, z.object):
  ```ts
  { acao: z.literal('listar'), responsavel_id: Uuid, desde_seq: z.unknown().transform((v) => (typeof v === 'number' && v >= 0 ? v : 0)), }
  ```
- **PedidoAtualizarSchema** (`supabase/functions/_shared/promo-tarefas/api.ts`, z.object):
  ```ts
  { acao: z.literal('atualizar'), tarefa_id: Uuid, autor_id: Uuid, versao: z.number().int(), patch: z.record(z.unknown()), }
  ```
- **PedidoApiSchema** (`supabase/functions/_shared/promo-tarefas/api.ts`, z.discriminatedUnion):
  ```ts
  'acao', [PedidoListarSchema, PedidoAtualizarSchema]
  ```
- **EnvelopeSchema** (`supabase/functions/_shared/promo-tarefas/eventos.ts`, z.object):
  ```ts
  { evento_id: z.string().min(1).regex(UUID), tipo: z.string().min(1).regex(TIPO), dados: z.unknown() .transform((v) => v ?? {}) .pipe(z.record(z.unknown())), ids: z.unknown() .transform((v) => v ?? {}) .pipe( z.record(z.string()).superRefine((ids, ctx) => { for (const chave of Object.keys(ids)) { if (!NOME_ID.test(chave)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: chave, path: [chave] }); } }), ), ocorrido_em: z.unknown() .transform((v) => v ?? null) .pipe(z.string().refine((s) => !Number.isNaN(Date.parse(s))).nullable()), versao: z.unknown().transform((v) => (typeof v === 'number' ? v : 1)), origem: z.unknown().transform((v) => (typeof v === 'string' ? v : null)), correlacao_id: z.unknown().transform((v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)), }
  ```
- **CampoInvalidoSchema** (`supabase/functions/_shared/promo-tarefas/validacao.ts`, z.object):
  ```ts
  { campo: z.string().min(1), motivo: z.enum(MOTIVOS_DE_CAMPO), mensagem: z.string().min(1), }
  ```
- **ErroDeValidacaoSchema** (`supabase/functions/_shared/promo-tarefas/validacao.ts`, z.object, encadeia refine):
  ```ts
  { erro: z.string().regex(/^[a-z][a-z0-9_]*$/), codigo: z.string().regex(/^[a-z][a-z0-9_]*$/), mensagem: z.string().min(1), campos: z.array(CampoInvalidoSchema), }
  ```
  - Regras cruzadas (refine): “erro_e_codigo_diferentes”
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
- **PainelSchema** (`supabase/functions/eventos-painel/index.ts`, z.discriminatedUnion):
  ```ts
  "action", [ z.object({ action: z.literal("resumo") }), z.object({ action: z.literal("saidas"), status: z.enum(["pendente", "enviando", "erro", "entregue", "morto"]).optional(), destino: z.string().min(1).max(120).optional(), tipo: z.string().min(1).max(120).optional(), limite: z.number().int().min(1).max(LIMITE_MAXIMO).optional(), }), z.object({ action: z.literal("entradas"), tipo: z.string().min(1).max(120).optional(), pendentes: z.boolean().optional(), limite: z.number().int().min(1).max(LIMITE_MAXIMO).optional(), }), z.object({ action: z.literal("reenfileirar"), evento_id: z.string().uuid(), destino: z.string().min(1).max(120).optional(), }), z.object({ action: z.literal("reprocessar_entrada"), evento_id: z.string().uuid() }), z.object({ action: z.literal("reenviar_janela"), destino: z. …
  ```
- **ExportSchema** (`supabase/functions/export-data/index.ts`, z.object):
  ```ts
  { table: z.string().min(1).max(100), columns: z.string().max(500).regex(COLUNAS_PERMITIDAS, "colunas invalidas").default("*"), filters: z.record(z.unknown()).default({}), format: z.enum(["json", "csv"]).default("json"), limit: z.number().int().min(1).max(10000).default(10000), }
  ```
- **ImportSchema** (`supabase/functions/import-data/index.ts`, z.object):
  ```ts
  { table: z.string().min(1).max(100), data: z.array(z.record(z.unknown())).min(1).max(10000), mode: z.enum(["insert", "upsert"]).default("insert"), unique_key: z.string().max(100).optional(), }
  ```
- **CorpoSchema** (`supabase/functions/integration-credenciais/index.ts`, z.object):
  ```ts
  { action: z.enum(["listar", "salvar", "remover", "testar"]), provedor: z.enum(PROVEDORES).optional(), configuracao_id: z.string().uuid().optional(), rotulo: z.string().trim().max(120).optional(), base_url: z.string().trim().max(500).optional(), marketplace_id: z.string().trim().max(120).optional(), ativo: z.boolean().optional(), // `null` limpa o segredo; ausente mantem o que ja esta gravado. credencial: z.string().max(4000).nullable().optional(), }
  ```
- **Linha** (`supabase/functions/inventory-batch-adjust/index.ts`, z.object):
  ```ts
  { productId: z.string().uuid().optional(), sku: z.string().max(100).optional(), loteId: z.string().uuid().optional(), locationId: z.string().uuid().optional(), quantity: z.number().finite(), reason: z.string().max(500).optional(), }
  ```
- **Schema** (`supabase/functions/inventory-batch-adjust/index.ts`, z.object):
  ```ts
  { adjustments: z.array(Linha).min(1).max(500), reference: z.string().max(200).optional(), }
  ```
- **Schema** (`supabase/functions/inventory-count/index.ts`, z.object):
  ```ts
  { cycleId: z.string().uuid().optional(), locationId: z.string().uuid().optional(), items: z .array(z.object({ productId: z.string().uuid().optional(), sku: z.string().max(100).optional(), posicaoId: z.string().uuid().optional(), counted: z.number().nonnegative().max(1e9), })) .min(1) .max(5_000), }
  ```
- **Schema** (`supabase/functions/inventory-reconcile/index.ts`, z.object):
  ```ts
  { cycleId: z.string().uuid().optional(), autoApprove: z.boolean().optional(), threshold: z.number().nonnegative().max(1e6).optional(), }
  ```
- **Schema** (`supabase/functions/inventory-release/index.ts`, z.object, encadeia refine):
  ```ts
  { reservationId: z.string().uuid().optional(), orderId: z.string().uuid().optional(), productId: z.string().uuid().optional(), quantity: z.number().positive().max(1e9).optional(), }
  ```
  - Regras cruzadas (refine): “Informe reservationId ou orderId”
- **Schema** (`supabase/functions/inventory-snapshot/index.ts`, z.object):
  ```ts
  { scope: z.enum(["all", "location", "product", "category"]).optional(), locationId: z.string().uuid().optional(), productId: z.string().uuid().optional(), category: z.string().max(100).optional(), }
  ```
- **Schema** (`supabase/functions/inventory-sync/index.ts`, z.object):
  ```ts
  { aplicar: z.boolean().optional(), limite: z.number().int().min(1).max(10_000).optional(), }
  ```
- **Schema** (`supabase/functions/inventory-valuation/index.ts`, z.object):
  ```ts
  { method: z.enum(["FIFO", "LIFO", "AVG", "STANDARD"]).optional(), locationId: z.string().uuid().optional(), category: z.string().max(100).optional(), asOf: z.string().max(40).optional(), custos: z.record(z.number().nonnegative()).optional(), }
  ```
- **Schema** (`supabase/functions/kpi-calculator/index.ts`, z.object):
  ```ts
  { data_inicio: z.string().max(40).optional(), data_fim: z.string().max(40).optional(), granularidade: z.enum(["dia", "total"]).optional(), }
  ```
- **Schema** (`supabase/functions/location-utilization/index.ts`, z.object):
  ```ts
  { zona: z.string().max(60).optional(), somente_ociosas: z.boolean().optional(), dias_ociosa: z.number().int().min(1).max(3650).optional(), limite: z.number().int().min(1).max(2000).optional(), }
  ```
- **Schema** (`supabase/functions/nfe-correct/index.ts`, z.object, encadeia refine):
  ```ts
  { nfeId: z.string().uuid().optional(), chave: z.string().min(20).max(60).optional(), correcao: z.string().min(15, "A correcao precisa de pelo menos 15 caracteres.").max(1000), }
  ```
  - Regras cruzadas (refine): “Informe nfeId ou chave de acesso.”
- **Schema** (`supabase/functions/nfe-manifest/index.ts`, z.object, encadeia refine):
  ```ts
  { nfeId: z.string().uuid().optional(), chave: z.string().min(20).max(60).optional(), tipo: z.enum(["ciencia", "confirmacao", "desconhecimento", "nao_realizada"]), justificativa: z.string().max(500).optional(), }
  ```
  - Regras cruzadas (refine): “Informe nfeId ou chave de acesso.” · “Desconhecimento e nao_realizada exigem justificativa de 15 a 500 caracteres.”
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
- **Schema** (`supabase/functions/packing-cancel/index.ts`, z.object):
  ```ts
  { order_id: z.string().uuid("Pedido inválido"), motivo: z.string().min(3).max(500).optional(), }
  ```
- **Schema** (`supabase/functions/packing-confirm/index.ts`, z.object):
  ```ts
  { order_id: z.string().uuid("Pedido inválido"), peso_kg: z.number().nonnegative().optional(), volumes: z.number().int().positive().optional(), observacoes: z.string().max(500).optional(), }
  ```
- **RepackSchema** (`supabase/functions/packing-repack/index.ts`, z.object):
  ```ts
  { romaneio_id: z.string().uuid(), total_volumes: z.number().int().min(0).max(100000).optional(), }
  ```
- **SplitSchema** (`supabase/functions/packing-split/index.ts`, z.object, encadeia refine):
  ```ts
  { romaneio_id: z.string().uuid(), codigo_novo: z.string().trim().min(1).max(60), item_ids: z.array(z.string().uuid()).min(1).max(500).optional(), }
  ```
  - Regras cruzadas (refine): “informe item_ids”
- **BatchSchema** (`supabase/functions/picking-batch/index.ts`, z.object, encadeia refine):
  ```ts
  { codigo: z.string().trim().min(1).max(60), tarefa_ids: z.array(z.string().uuid()).min(1).max(200).optional(), quantidade: z.number().int().min(1).max(200).optional(), zona_alvo: z.string().max(100).optional(), prioridade: z.enum(["baixa", "media", "alta", "urgente"]).optional(), responsavel_id: z.string().uuid().optional(), }
  ```
  - Regras cruzadas (refine): “informe tarefa_ids ou quantidade”
- **SplitSchema** (`supabase/functions/picking-split/index.ts`, z.object):
  ```ts
  { tarefa_id: z.string().uuid(), quantidade_dividida: z.number().int().min(1), operador_id: z.string().uuid().optional(), prioridade: z.enum(["baixa", "media", "alta", "urgente"]).optional(), }
  ```
- **PrintLabelSchema** (`supabase/functions/print-label/index.ts`, z.discriminatedUnion):
  ```ts
  "type", [ z.object({ type: z.literal("produto"), produto_id: z.string().uuid(), quantidade: z.coerce.number().int().min(1).max(500).default(1), template: z.string().max(50).default("default"), }), z.object({ type: z.literal("posicao"), posicao_id: z.string().uuid(), }), ]
  ```
- **Schema** (`supabase/functions/process-queue/index.ts`, z.object):
  ```ts
  { limite: z.number().int().min(1).max(50).optional(), job_type: z.string().max(80).optional(), }
  ```
- **Schema** (`supabase/functions/process-sales-order/index.ts`, z.object):
  ```ts
  { order_id: z.string().uuid().optional(), pedido_id: z.string().uuid().optional(), }
  ```
- **PushSubscribeSchema** (`supabase/functions/push-subscribe/index.ts`, z.object):
  ```ts
  { acao: z.enum(["registrar", "remover"]).default("registrar"), endpoint: z.string().url().max(2000), keys: z .object({ p256dh: z.string().min(20).max(500), auth: z.string().min(10).max(200), }) .optional(), }
  ```
- **InspecaoSchema** (`supabase/functions/quality-inspection/index.ts`, z.object):
  ```ts
  { product_id: z.string().uuid(), inspection_type: z.enum(["incoming", "in_process", "final", "periodic", "return"]), status: z.enum(["approved", "rejected"]), results: z.array(z.object({ item: z.string().max(120), ok: z.boolean(), observacao: z.string().max(500).optional() })).optional(), metadata: z.record(z.unknown()).optional(), inspector_id: z.string().uuid().optional(), }
  ```
- **Schema** (`supabase/functions/queue-add/index.ts`, z.object):
  ```ts
  { queue_name: z.string().min(1).max(80).default("default"), job_type: z.string().min(1).max(80), payload: z.record(z.unknown()).optional(), priority: z.number().int().min(0).max(100).optional(), scheduled_at: z.string().max(40).optional(), max_attempts: z.number().int().min(1).max(10).optional(), }
  ```
- **Schema** (`supabase/functions/queue-job/index.ts`, z.object):
  ```ts
  { job_id: z.string().uuid().optional(), status: z.enum(["pending", "processing", "completed", "failed", "cancelled"]).optional(), queue_name: z.string().max(80).optional(), job_type: z.string().max(80).optional(), limit: z.number().int().min(1).max(200).optional(), }
  ```
- **Schema** (`supabase/functions/rate-limit/index.ts`, z.object):
  ```ts
  { preset: z.enum(Object.keys(RateLimitPresets) as [string, ...string[]]).optional(), key: z.string().min(1).max(120).optional(), scope: z.string().max(120).optional(), max: z.number().int().min(1).max(100_000).optional(), window_ms: z.number().int().min(1000).max(86_400_000).optional(), }
  ```
- **Schema** (`supabase/functions/rate-limiter/index.ts`, z.object):
  ```ts
  { preset: z.enum(Object.keys(RateLimitPresets) as [string, ...string[]]).optional(), key: z.string().min(1).max(120).optional(), scope: z.string().max(120).optional(), max: z.number().int().min(1).max(100_000).optional(), window_ms: z.number().int().min(1000).max(86_400_000).optional(), }
  ```
- **Schema** (`supabase/functions/receive-purchase-order/index.ts`, z.object):
  ```ts
  { purchase_order_id: z.string().uuid(), recebido_por: z.string().uuid().optional(), observacoes: z.string().max(500).optional(), }
  ```
- **CancelSchema** (`supabase/functions/receiving-cancel/index.ts`, z.object):
  ```ts
  { receiving_id: z.string().uuid(), motivo: z.string().max(500).optional(), }
  ```
- **ConfirmReceivingSchema** (`supabase/functions/receiving-confirm/index.ts`, z.object):
  ```ts
  { receiving_id: z.string().uuid(), items: z .array( z.object({ item_id: z.string().uuid(), received_quantity: z.number().nonnegative(), lot_number: z.string().max(80).optional(), expiration_date: z.string().max(40).optional(), quality_status: z.enum(["approved", "rejected", "pending_inspection"]).optional(), notes: z.string().max(2000).optional(), }), ) .min(1), }
  ```
- **RejectSchema** (`supabase/functions/receiving-reject/index.ts`, z.object):
  ```ts
  { receiving_id: z.string().uuid(), item_id: z.string().uuid().optional(), motivo: z.string().max(500).optional(), }
  ```
- **SerialSchema** (`supabase/functions/register-serial/index.ts`, z.object):
  ```ts
  { numero_serial: z.string().trim().min(1).max(120), produto_id: z.string().uuid().optional(), lote_id: z.string().uuid().optional(), posicao_id: z.string().uuid().optional(), status: z.enum(["disponivel", "reservado", "vendido", "bloqueado", "descartado"]).optional(), lote: z.array(z.object({ numero_serial: z.string().trim().min(1).max(120) })).max(200).optional(), }
  ```
- **Schema** (`supabase/functions/release-stock/index.ts`, z.object):
  ```ts
  { pedido_id: z.string().uuid().optional(), posicao_id: z.string().uuid().optional(), produto_id: z.string().uuid().optional(), }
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
  { report: z.enum([ "inventory_summary", "stock_movement_history", "low_stock_report", "receiving_performance", "shipping_performance", "location_utilization", "product_abc_analysis", "expiry_report", "inventory_valuation", "kpi_dashboard", "picking_performance", "supplier_performance", "inventory_accuracy", ]), params: ParametrosSchema.optional(), /** So vale em chamada interna; para quem tem sessao a empresa vem do token. */ tenant_id: z.string().uuid().optional(), }
  ```
- **Schema** (`supabase/functions/reserve-stock/index.ts`, z.object):
  ```ts
  { produto_id: z.string().uuid(), quantidade: z.number().positive(), pedido_id: z.string().uuid().optional(), posicao_id: z.string().uuid().optional(), }
  ```
- **SafetyStockSchema** (`supabase/functions/safety-stock/index.ts`, z.object):
  ```ts
  { fator_seguranca: z.coerce.number().min(1).max(3).default(1.5), lead_time_dias: z.coerce.number().int().min(0).max(365).default(15), somente_abaixo: z.coerce.boolean().default(false), }
  ```
- **ScanSchema** (`supabase/functions/scan-barcode/index.ts`, z.object):
  ```ts
  { codigo: z.string().min(1).max(120), tipos: z.array(z.enum(["serial", "produto", "posicao", "pedido"])).optional(), }
  ```
- **Schema** (`supabase/functions/schedule-task/index.ts`, z.object):
  ```ts
  { job_type: z.string().min(1).max(80), queue_name: z.string().min(1).max(80).optional(), payload: z.record(z.unknown()).optional(), priority: z.number().int().min(0).max(100).optional(), scheduled_at: z.string().datetime().optional(), max_attempts: z.number().int().min(1).max(20).optional(), idempotency_key: z.string().min(1).max(160).optional(), }
  ```
- **FiltroSchema** (`supabase/functions/search-locations/index.ts`, z.object):
  ```ts
  { termo: z.string().min(TERMO_MIN).max(120), warehouse_id: z.string().uuid().optional(), status: z.string().max(30).optional(), incluir_posicoes: z.boolean().optional(), limite: z.number().int().min(1).max(100).optional(), }
  ```
- **BuscaSchema** (`supabase/functions/search-orders/index.ts`, z.object):
  ```ts
  { termo: z.union([z.string(), z.number()]).optional(), q: z.union([z.string(), z.number()]).optional(), limite: z.union([z.number(), z.string()]).optional(), status: z.string().max(40).optional(), }
  ```
- **BuscaSchema** (`supabase/functions/search-products/index.ts`, z.object):
  ```ts
  { termo: z.union([z.string(), z.number()]).optional(), q: z.union([z.string(), z.number()]).optional(), limite: z.union([z.number(), z.string()]).optional(), incluir_inativos: z.boolean().optional(), }
  ```
- **SendEmailSchema** (`supabase/functions/send-email/index.ts`, z.object):
  ```ts
  { to: z.union([z.string().email(), z.array(z.string().email()).min(1)]), subject: z.string().min(1).max(500), body: z.string().max(50000).optional(), template: z.string().max(100).optional(), }
  ```
- **Schema** (`supabase/functions/shipping-cancel/index.ts`, z.object, encadeia refine):
  ```ts
  { shipment_id: z.string().uuid().optional(), tracking_code: z.string().min(3).max(80).optional(), tracking_number: z.string().min(3).max(80).optional(), reason: z.string().min(1).max(500).optional(), motivo: z.string().min(1).max(500).optional(), }
  ```
  - Regras cruzadas (refine): “Informe shipment_id, tracking_code ou tracking_number.”
- **Schema** (`supabase/functions/shipping-pod/index.ts`, z.object):
  ```ts
  { romaneio_id: z.string().uuid(), romaneio_item_id: z.string().uuid().optional(), status: z.enum(["entregue", "recusado", "parcial"]).optional(), recebedor_nome: z.string().min(1).max(160).optional(), recebedor_documento: z.string().max(40).optional(), assinatura_url: z.string().url().max(2048).optional(), foto_entrega_url: z.string().url().max(2048).optional(), latitude: z.number().min(-90).max(90).optional(), longitude: z.number().min(-180).max(180).optional(), observacoes: z.string().max(1000).optional(), motivo_recusa: z.string().max(500).optional(), }
  ```
- **Schema** (`supabase/functions/sync-external-api/index.ts`, z.object):
  ```ts
  { override_url: z.string().url().optional(), override_body: z.record(z.unknown()).optional(), force: z.boolean().optional(), }
  ```
- **Schema** (`supabase/functions/sync-inventory/index.ts`, z.object):
  ```ts
  { aplicar: z.boolean().optional(), limite: z.number().int().min(1).max(10_000).optional(), }
  ```
- **Schema** (`supabase/functions/track-shipment/index.ts`, z.object):
  ```ts
  { tracking_number: z.string().min(1).max(80).optional(), tracking_code: z.string().min(1).max(80).optional(), codigo: z.string().min(1).max(80).optional(), carrier: z.string().max(40).optional(), transportadora: z.string().max(40).optional(), }
  ```
- **CampoEnum** (`supabase/functions/validate-data/index.ts`, z.enum):
  ```ts
  ["cpf", "cnpj", "cep", "telefone", "email", "ean"]
  ```
- **ValidaSchema** (`supabase/functions/validate-data/index.ts`, z.object):
  ```ts
  { tipo: CampoEnum, valor: z.union([z.string(), z.number()]), }
  ```
- **EanSchema** (`supabase/functions/validate-ean/index.ts`, z.object):
  ```ts
  { codigo: z.union([z.string(), z.number()]).optional(), barcode: z.union([z.string(), z.number()]).optional(), ean: z.union([z.string(), z.number()]).optional(), }
  ```
- **Schema** (`supabase/functions/warehouse-metrics/index.ts`, z.object):
  ```ts
  { zona: z.string().max(60).optional(), }
  ```
- **WaveMergeSchema** (`supabase/functions/wave-merge/index.ts`, z.object):
  ```ts
  { onda_principal_id: z.string().uuid(), onda_secundaria_id: z.string().uuid(), }
  ```
- **BodySchema** (`supabase/functions/wave-optimize/index.ts`, z.object, encadeia refine):
  ```ts
  { wave_id: z.string().uuid().optional(), order_ids: z.array(z.string().uuid()).optional(), seeds: z.number().int().min(1).max(10).optional(), }
  ```
  - Regras cruzadas (refine): “Informe wave_id ou order_ids”
- **WaveSplitSchema** (`supabase/functions/wave-split/index.ts`, z.object):
  ```ts
  { onda_id: z.string().uuid(), codigo_nova: z.string().min(1).max(60), descricao: z.string().max(500).optional(), zona_alvo: z.string().max(100).optional(), }
  ```

### F.2 react-hook-form (register/rules)

_nenhum item encontrado_

### F.3 Restrições em inputs HTML (required/min/max/pattern)

| Campo | Restrições | Arquivo |
|---|---|---|
| `janela-de` | type=datetime-local | `src/components/admin/eventos/ReenviarJanelaDialog.tsx` |
| `janela-ate` | type=datetime-local | `src/components/admin/eventos/ReenviarJanelaDialog.tsx` |
| `peso-por-volume` | type=number | `src/components/armazenamento/ArmazenamentoItemCard.tsx` |
| `login-email` | type=email | `src/components/auth/LoginForm.tsx` |
| `id` | type=number, min=HORAS_MIN, max=HORAS_MAX, step=1, disabled=disabled | `src/components/automacoes/HorasLimiteInput.tsx` |
| `campo-unico` | max | `src/components/common/CampoUnicoDialog.tsx` |
| `forn-email` | type=email | `src/components/compras/FornecedorDialog.tsx` |
| `forn-prazo` | type=number, min=0 | `src/components/compras/FornecedorDialog.tsx` |
| `po-entrega` | type=date | `src/components/compras/PedidoCompraDialog.tsx` |
| `volume-count` | type=number, min=1, max=200 | `src/components/conferencia/ConferenciaForm.tsx` |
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
| `idDevolvida` | type=number, min=0, step=1 | `src/components/governanca/QuantidadeDaOcorrencia.tsx` |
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
| `lote-qtd` | type=number, min=1 | `src/features/inventory/components/NovoLoteDialog.tsx` |
| `lote-fab` | type=date | `src/features/inventory/components/NovoLoteDialog.tsx` |
| `lote-val` | type=date | `src/features/inventory/components/NovoLoteDialog.tsx` |
| `fator-seguranca` | type=number, step=0.1, min=1, max=3 | `src/features/inventory/components/seguranca/ParametrosSegurancaForm.tsx` |
| `lead-time-dias` | type=number, step=1, min=0, max=365 | `src/features/inventory/components/seguranca/ParametrosSegurancaForm.tsx` |
| `regra-ponto` | type=number, min=0 | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| `regra-minimo` | min, type=number, min=0, min | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| `regra-lead` | type=number, min=0, max=365 | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| `regra-quantidade` | type=number, min=0 | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| `quantidade-coletada` | type=number, min=1, max=activeTask.quantidade, step=1 | `src/features/picking/pages/PickingPage.tsx` |
| `triagem-quantidade` | type=number, min=0 | `src/features/quality/components/IniciarTriagemDialog.tsx` |
| `aprovados` | type=number | `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx` |
| `liberadas` | type=number | `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx` |
| `reprovados` | type=number, readOnly, min=0 | `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx` |
| `nf-file` | accept=.xml, disabled=loading | `src/features/receiving/components/ImportarNFDialog.tsx` |
| `nova-previsao` | type=date | `src/features/receiving/components/MudarPrevisaoDialog.tsx` |
| `motivo-previsao` | max | `src/features/receiving/components/MudarPrevisaoDialog.tsx` |
| `chegada-nota` | disabled=semNota | `src/features/receiving/components/RegistrarChegadaDialog.tsx` |
| `chegada-observacao` | max, required=pedeMotivo | `src/features/receiving/components/RegistrarChegadaDialog.tsx` |
| `quantidade_pedida` | type=number, min=1 | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `quantidade` | type=number, min=1 | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `previsao_chegada` | type=date | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `data_validade` | type=date | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `data_fabricacao` | type=date | `src/features/receiving/components/novo-recebimento/FormFields.tsx` |
| `qtd-atual` | type=number, min=0, step=1 | `src/pages/AjustesEstoque.tsx` |
| `nova-qtd` | type=number, min=0, step=1 | `src/pages/AjustesEstoque.tsx` |
| `chave-expira` | type=date | `src/pages/ChavesIndicadores360.tsx` |
| `enderecamento-quantidade` | type=number | `src/pages/EndereçamentoAutomatico.tsx` |
| `volumes-por-lote` | type=number, min=1, max=50 | `src/pages/Etiquetas.tsx` |
| `recuperada` | type=number, min=0 | `src/pages/SetorConserto.tsx` |
| `perda` | type=number, min=0 | `src/pages/SetorConserto.tsx` |
| `sessao-minutos` | min, type=number, min=5, max=1440 | `src/pages/admin/SettingsPage.tsx` |
| `tentativas` | type=number, min=1, max=20 | `src/pages/admin/SettingsPage.tsx` |
| `count` | type=number | `src/pages/admin/SimulationPage.tsx` |
| `ip-expira` | type=date | `src/pages/admin/acessoIp/IpNovoForm.tsx` |
| `email` | type=email | `src/pages/auth/ForgotPassword.tsx` |
| `cliente-email` | type=email | `src/pages/customers/CustomersPage.tsx` |
| `pedido-data` | type=date | `src/pages/orders/OrdersPage.tsx` |
| `nome` | disabled=!isEditing | `src/pages/profile/ProfilePage.tsx` |
| `email` | disabled | `src/pages/profile/ProfilePage.tsx` |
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
| `pedidos_esperados` | `eh_teste` | `numero like 'TESTE-%'` |

### G.2 Views (consultas derivadas)

| View | SELECT |
|---|---|
| `mv_alertas_severidade` | `SELECT date_trunc('day', created_at)::date AS dia, severidade, tipo, status, count(*) AS total FROM public.alertas_historico WHERE created_at >= now() - interval '90 days' GROUP BY 1, 2, 3, 4` |
| `mv_audit_daily` | `SELECT date_trunc('day', created_at)::date AS dia, entity_type, action, count(*) AS total, count(DISTINCT user_id) AS usuarios_distintos FROM public.audit_log WHERE created_at >= now() - interval '90 days' GROUP BY 1, 2, 3` |
| `mv_notificacoes_tipo` | `SELECT date_trunc('day', created_at)::date AS dia, tipo, count(*) AS enviadas, count(*) FILTER (WHERE lida) AS lidas, ROUND(100.0 * count(*) FILTER (WHERE lida) / NULLIF(count(*), 0), 2) AS taxa_leitura_pct FROM public.notificacoes WHERE created_at >= now() - interval '90 days' GROUP BY 1, 2` |
| `evento_fila_saude` | `select d.nome as destino, d.ativo, count(*) filter (where e.status = 'pendente') as pendentes, count(*) filter (where e.status in ('erro', 'enviando') and e.ultimo_erro is not null) as com_erro, count(*) filter (where e.status = 'morto') as mortos, (select count(*) from public.evento_publicacao_falh …` |
| `evento_fila_motivos` | `select 'sem_destino'::text as motivo, null::text as destino, count(*)::bigint as quantidade, min(f.criado_em) as mais_antiga from public.evento_publicacao_falha f where f.motivo = 'sem_destino' and f.republicado_em is null group by 1 union all select 'entrega_morta', e.destino, count(*), min(e.proxi …` |
| `evento_rota_saude` | `select d.nome as destino, d.ativo, case when not d.ativo then 'desligado' when t.status is null then 'sem_teste' when t.status = 'entregue' then 'ok' when t.status in ('pendente', 'enviando') and t.ultimo_erro is null then 'aguardando' else 'falhando' end as situacao, t.pedido_em as ultimo_teste_em, …` |
| `evento_rota_entrada` | `select i.origem, max(i.recebido_em) as ultimo_teste_recebido_em, count(*)::bigint as testes_recebidos from public.evento_inbox i where i.tipo = 'kit.rota.teste' group by i.origem` |
| `evento_inbox_sem_tratador` | `select i.tipo, i.origem, count(*)::bigint as quantidade, min(i.recebido_em) as mais_antigo, max(i.recebido_em) as mais_recente from public.evento_inbox i where i.processado_em is null and (i.motivo = 'sem_tratador' or exists (select 1 from public.evento_inbox_erros x where x.evento_id = i.evento_id …` |
| `tarefa_inbox_sem_tratador` | `select i.tipo, i.origem, count(*)::bigint as quantidade, min(i.recebido_em) as mais_antigo, max(i.recebido_em) as mais_recente from public.tarefa_inbox i where i.processado_em is null and i.resultado->>'sem_tratador' = 'true' group by i.tipo, i.origem` |
| `vw_chaves_sem_dono` | `select tabela, entidade, coluna, dono, sem_chave, total, case when total = 0 then 0::numeric else round(100.0 * sem_chave / total, 2) end as pct_sem_chave from public.chaves_sem_dono()` |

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
- **fetchSaldos(ids: string[])** — `src/components/produtos/ProductCardGrid.tsx`
  ```
  const { linhas, truncado } = await buscarPaginado<{ produto_id: string; quantidade: number }>( (de, ate) => supabase .from("estoque_posicao") .select("produto_id, quantidade") .in("produto_id", ids) .order("id") .range(de, ate) ); // Soma parcial mostraria saldo menor que o real como se fosse verdade. if (truncado) throw new Error("Saldo grande demais para somar de uma vez"); return linhas.reduce<Record<string, number>>((acc, l) => { acc[l.produto_id] = (acc[l.produto_id] ?? 0) + l.quantidade; r …
  ```
- **fetchValidades(ids: string[])** — `src/components/produtos/ProductCardGrid.tsx`
  ```
  const { linhas } = await buscarPaginado<{ produto_id: string; data_validade: string | null }>( (de, ate) => supabase .from("lotes") .select("produto_id, data_validade") .in("produto_id", ids) .gt("quantidade_atual", 0) .eq("eh_teste", false) .not("data_validade", "is", null) .order("data_validade") .order("id") .range(de, ate) ); return linhas.reduce<Record<string, string>>((acc, l) => { if (l.data_validade) acc[l.produto_id] ??= l.data_validade; return acc; }, {});
  ```
- **gerarCodigo()** — `src/components/produtos/ProdutoFormDialog.tsx`
  ```
  if (gerandoRef.current) return; gerandoRef.current = true; setGerando(true); try { form.setValue("barcode", await barcodeService.generateBarcode("EAN13"), { shouldDirty: true, shouldValidate: true, }); } catch { toast.error(t("produtos.form.erroGerarBarcode")); } finally { gerandoRef.current = false; setGerando(false); }
  ```
- **ValidadeProxima({ data }: { data?: string })** — `src/components/produtos/ValidadeProxima.tsx`
  ```
  const { t } = useTranslation(); const dias = diasParaVencer(data); if (dias === null || dias > DIAS_DE_AVISO) return null; return ( <Badge variant={dias < 0 ? "destructive" : "outline"} className="w-fit gap-1"> <CalendarClock className="h-3 w-3" aria-hidden="true" /> {dias < 0 ? t("produtos.loteVencido") : t("produtos.loteVence", { dias })} </Badge> );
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
  // Paginado e ordenado, nao `.limit(500)`: `giroTotal` abaixo e o denominador dos cortes 80/95 e // o resultado e GRAVADO em produtos.curva_abc, que o enderecamento automatico le // (src/pages/EnderecamentoAutomatico.tsx:107). Um subconjunto arbitrario deslocaria toda classe. const produtosPg = await buscarPaginado((de, ate) => supabase .from("produtos") .select("id, nome, sku, curva_abc, giro_mensal, peso_unitario") .order("id") .range(de, ate) ); // E314: lote de prova (CONF-*) nao e estoque; …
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
  // Buscar estoque atual const estoquePg = await buscarPaginado<{ quantidade: number | null }>((de, ate) => supabase .from("estoque_posicao") .select("quantidade") .eq("produto_id", produto.id) .order("id") .range(de, ate) ); const estoqueAtual = estoquePg.linhas.reduce((s, e) => s + (e.quantidade ?? 0), 0); // F197: consumo real dos últimos 60 dias manda; o giro do cadastro é o segundo critério e o // padrão de 1 un/dia só entra quando os dois não existem. Com `?? 30`, giro zero (produto // sem …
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
- **validos(valor: unknown, existentes: string[])** — `src/features/inventory/lib/filtrosEstoque.ts`
  ```
  if (existentes.length === 0) return textos(valor); const achados = textos(valor).filter((v) => existentes.includes(v)); return achados.length > 0 ? achados : existentes;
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
- **podeRegistrarChegada(lote: LoteDeChegada)** — `src/features/receiving/utils/chegada.ts`
  ```
  
  ```
- **podeReabrirNota(lote: LoteDeChegada)** — `src/features/receiving/utils/chegada.ts`
  ```
  
  ```
- **calculateReceivingProgress(initial: number, current: number)** — `src/features/receiving/utils/receivingUtils.ts`
  ```
  if (!initial || initial <= 0) return 0; return Math.min(100, (current / initial) * 100);
  ```
- **cancelarRomaneio(id: string, motivo?: string)** — `src/features/shipping/services/shippingService.ts`
  ```
  const { data: atual, error: fetchError } = await supabase .from("romaneios") .select("status") .eq("id", id) .single(); if (fetchError) { logger.error("Erro ao buscar romaneio para cancelar", fetchError, { id }); throw fetchError; } if (!atual) { throw new Error("Romaneio não encontrado"); } if (atual.status === "entregue" || atual.status === "cancelado") { throw new Error("Este romaneio não pode ser cancelado"); } const updates: TablesUpdate<"romaneios"> = { status: "cancelado" }; if (motivo) { …
  ```
- **gerarCodigoVolume(loteId: string, numeroInterno: number)** — `src/features/wms/services/volumesService.ts`
  ```
  return `VOL-${loteId.substring(0, 8).toUpperCase()}-${String(numeroInterno).padStart(3, "0")}`;
  ```
- **invalidar()** — `src/hooks/useChavesIndicadores360.ts`
  ```
  queryClient.invalidateQueries({ queryKey: CHAVES_KEY });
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
  number = aleatorioCripto): string {
  ```
- **gerarHashCodigo(codigo: string)** — `src/lib/mfaCodigosBackup.ts`
  ```
  const normalizado = normalizarCodigoBackup(codigo); const bytes = new TextEncoder().encode(normalizado); const digest = await crypto.subtle.digest("SHA-256", bytes); return Array.from(new Uint8Array(digest)) .map((b) => b.toString(16).padStart(2, "0")) .join("");
  ```
- **gerarCodigosBackup(aleatorio: ()** — `src/lib/mfaCodigosBackup.ts`
  ```
  number = aleatorioCripto
  ```
- **mascararValor(valor: unknown, profundidade = 0)** — `src/lib/sentryPrivacidade.ts`
  ```
  if (typeof valor === "string") return mascararTexto(valor); if (valor === null || typeof valor !== "object") return valor; if (profundidade >= PROFUNDIDADE_MAXIMA) return "[cortado]"; if (Array.isArray(valor)) return valor.map((item) => mascararValor(item, profundidade + 1)); const saida: Record<string, unknown> = {}; for (const [chave, item] of Object.entries(valor as Record<string, unknown>)) { saida[chave] = CHAVE_DE_SEGREDO.test(chave) ? "[oculto]" : mascararValor(item, profundidade + 1); } …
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
  if (!selectedProduto) { toast.error("Selecione um produto"); return; } setLoading(true); const produto = produtos.find((p) => p.id === selectedProduto)!; const livres = posicoes.filter((p) => p.status === "livre"); // Buscar posições que já têm este produto // Paginado: o Set abaixo diz "esta posicao JA tem este produto", e um subconjunto // arbitrario faria o enderecamento sugerir posicao que ja guarda o item. const { linhas: estoqueExistente } = await buscarPaginado<{ posicao_id: string | null …
  ```
- **recalcularScores()** — `src/pages/FornecedoresAvancado.tsx`
  ```
  setRecalculando(true); try { const resultado = await recalcularFornecedorScores(); if (resultado.fornecedores === 0) { toast.warning("Nenhum lote com fornecedor encontrado"); return; } if (resultado.falhas.length > 0) { toast.error( `${resultado.atualizados} de ${resultado.fornecedores} fornecedores atualizados. Falhas: ${resultado.falhas.join(", ")}` ); } else { toast.success(`${resultado.atualizados} fornecedores recalculados`); } queryClient.invalidateQueries({ queryKey: ["fornecedor-scores"] …
  ```
- **recalcularSelecionados()** — `src/pages/FornecedoresAvancado.tsx`
  ```
  const nomes = fornecedores.filter((f) => selecionados.has(f.id)).map((f) => f.fornecedor); if (nomes.length === 0) return; setRecalculando(true); try { const resultado = await recalcularFornecedorScores(); const naSelecao = resultado.falhas.filter((n) => nomes.includes(n)); if (naSelecao.length > 0) { toast.error(`Falha ao recalcular: ${naSelecao.join(", ")}`); } else { toast.success(`${nomes.length} fornecedor(es) recalculado(s)`); } queryClient.invalidateQueries({ queryKey: ["fornecedor-scores …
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
- **valorAtual(t: SetorTempo)** — `src/pages/TemposSetor.tsx`
  ```
  edicoes[t.setor] ?? String(t.limite_minutos);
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
  // O score e uma media sobre o historico: com `.limit(2000)` o fornecedor mais antigo ficava com // a nota calculada sobre um recorte arbitrario, que mudava a cada clique. const { linhas: lotes } = await buscarPaginado((de, ate) => supabase .from("lotes") .select( "id, fornecedor, quantidade_inicial, status, created_at, data_recebimento, previsao_chegada" ) .eq("eh_teste", false) .not("fornecedor", "is", null) .order("id") .range(de, ate) ); const { linhas: triagens } = await buscarPaginado((de, …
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
- **valorDoPedidoCentavos(itens: { quantidade: number; preco?: number | null }[])** — `src/services/presenteService.ts`
  ```
  
  ```
- **cancelar(pedidoPresenteId: string, motivo: string)** — `src/services/presenteService.ts`
  ```
  try { const { data, error } = await supabase.rpc( "cancelar_reserva_de_presente" as never, { p_pedido_presente_id: pedidoPresenteId, p_motivo: motivo, } as never ); if (error) throw error; return data as unknown as PresenteDoPedido; } catch (erro) { logger.error("presenteService.cancelar", erro, { pedidoPresenteId }); throw erro; }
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
- **dataValida(valor: string)** — `supabase/functions/_shared/desafios.ts`
  ```
  if (!FORMATO_DATA.test(valor)) return false; const [ano, mes, dia] = valor.split("-").map(Number); const d = new Date(Date.UTC(ano, mes - 1, dia)); return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
  ```
- **responsaveisDasTarefas(supabase: Cliente, tenantId: string, warehouseId?: string | null,)** — `supabase/functions/_shared/distribuicaoTarefas.ts`
  ```
  let consulta = supabase .from("tarefas") .select("operador_id") .eq("tenant_id", tenantId) .not("operador_id", "is", null); if (warehouseId) consulta = consulta.eq("warehouse_id", warehouseId); const { data, error } = await consulta; if (error) throw error; const ids = [...new Set(((data ?? []) as { operador_id: string }[]).map((l) => l.operador_id))]; const mapa: Record<string, string | null> = {}; for (const id of ids) mapa[id] = null; if (!ids.length) return mapa; const { data: perfis, error: …
  ```
- **validarCpf(bruto: unknown)** — `supabase/functions/_shared/documentos.ts`
  ```
  const d = soDigitos(bruto); if (d.length !== 11) return { valido: false, normalizado: d, motivo: "tamanho_invalido" }; if (/^(\d)\1{10}$/.test(d)) return { valido: false, normalizado: d, motivo: "digitos_repetidos" }; const dv1 = digitoModulo11(d, PESOS_CPF1); const dv2 = digitoModulo11(d, PESOS_CPF2); if (Number(d[9]) !== dv1 || Number(d[10]) !== dv2) { return { valido: false, normalizado: d, motivo: "digito_verificador_invalido" }; } return { valido: true, normalizado: d, tipo: "cpf" };
  ```
- **validarCnpj(bruto: unknown)** — `supabase/functions/_shared/documentos.ts`
  ```
  const d = soDigitos(bruto); if (d.length !== 14) return { valido: false, normalizado: d, motivo: "tamanho_invalido" }; if (/^(\d)\1{13}$/.test(d)) return { valido: false, normalizado: d, motivo: "digitos_repetidos" }; const dv1 = digitoModulo11(d, PESOS_CNPJ1); const dv2 = digitoModulo11(d, PESOS_CNPJ2); if (Number(d[12]) !== dv1 || Number(d[13]) !== dv2) { return { valido: false, normalizado: d, motivo: "digito_verificador_invalido" }; } return { valido: true, normalizado: d, tipo: "cnpj" };
  ```
- **validarCep(bruto: unknown)** — `supabase/functions/_shared/documentos.ts`
  ```
  const d = soDigitos(bruto); if (d.length !== 8) return { valido: false, normalizado: d, motivo: "tamanho_invalido" }; if (d === "00000000") return { valido: false, normalizado: d, motivo: "cep_inexistente" }; return { valido: true, normalizado: d, tipo: "cep" };
  ```
- **validarEmail(bruto: unknown)** — `supabase/functions/_shared/documentos.ts`
  ```
  valido: boolean; normalizado: string; motivo?: string
  ```
- **validarTelefone(bruto: unknown)** — `supabase/functions/_shared/documentos.ts`
  ```
  const d = soDigitos(bruto); if (d.length !== 10 && d.length !== 11) { return { valido: false, normalizado: d, motivo: "tamanho_invalido" }; } if (Number(d.slice(0, 2)) < 11 || Number(d.slice(0, 2)) > 99) { return { valido: false, normalizado: d, motivo: "ddd_invalido" }; } const nono = d.length === 11 ? d[2] : null; if (nono === "0") return { valido: false, normalizado: d, motivo: "celular_sem_nono_digito" }; return { valido: true, normalizado: d, tipo: "telefone" };
  ```
- **validarEan(bruto: unknown)** — `supabase/functions/_shared/ean.ts`
  ```
  const codigo = normalizarCodigo(bruto); const formato = formatoDoCodigo(codigo); if (!codigo) return { valido: false, codigo, formato: null, motivo: "codigo_ausente" }; if (!/^\d+$/.test(codigo)) { return { valido: false, codigo, formato, motivo: "caracteres_nao_numericos" }; } if (!formato) { return { valido: false, codigo, formato: null, motivo: "tamanho_invalido" }; } const corpo = codigo.slice(0, -1); const esperado = digitoVerificador(corpo); if (esperado === null) return { valido: false, c …
  ```
- **semValidacao(req: Request, details: ValidationDetails, mensagem = "Dados inválidos",)** — `supabase/functions/_shared/envelope.ts`
  ```
  return erro(req, 422, CODIGOS.VALIDATION_ERROR, mensagem, details);
  ```
- **podePersistir(resultado: ResultadoRastreio)** — `supabase/functions/_shared/rastreio.ts`
  ```
  return resultado.modo === "real" && resultado.eventos.length > 0 && resultado.statusAtual !== null;
  ```
- **validarAtualizacaoEstoque(data: Record<string, unknown> | null | undefined,)** — `supabase/functions/_shared/sap-estoque-validacao.ts`
  ```
  const itemCode = typeof data?.item_code === "string" ? data.item_code.trim() : ""; const warehouse = typeof data?.warehouse === "string" ? data.warehouse.trim() : ""; const quantity = data?.quantity; if (!itemCode || !warehouse || quantity === undefined || quantity === null) { return { ok: false, erro: OBRIGATORIOS }; } if (typeof quantity !== "number" || !Number.isFinite(quantity)) { return { ok: false, erro: "quantity tem que ser numerico" }; } // Zero nao movimenta estoque: o Service Layer de …
  ```
- **gerarVapid()** — `supabase/functions/_shared/webpush_test.ts`
  ```
  const par = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [ "sign", "verify", ]); const pub = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey)); const jwk = await crypto.subtle.exportKey("jwk", par.privateKey); return { chavePublica: b64u(pub), chavePrivada: jwk.d!, contato: "mailto:teste@estoki.com.br", };
  ```
- **iguaisEmTempoConstante(a: string, b: string)** — `supabase/functions/_shared/promo-tarefas/assinatura.ts`
  ```
  if (a.length !== b.length) return false; let diferenca = 0; for (let i = 0; i < a.length; i++) diferenca |= a.charCodeAt(i) ^ b.charCodeAt(i); return diferenca === 0;
  ```
- **validarContrato(tipo: string, versao: number, payload: unknown)** — `supabase/functions/_shared/promo-tarefas/contrato.ts`
  ```
  const esquema = ESQUEMAS[chaveDoContrato(tipo, versao)] as Esquema | undefined; if (!esquema) throw new Error(`contrato_nao_registrado: ${tipo} v${versao}`); const c: Coletor = { erros: [], falhas: [] }; conferir(esquema, payload, 'payload', c); return { ok: c.erros.length === 0, erros: c.erros, falhas: c.falhas };
  ```
- **valorNoCaminho(entrada: unknown, caminho: ReadonlyArray<string | number>)** — `supabase/functions/_shared/promo-tarefas/validacao.ts`
  ```
  let atual = entrada; for (const passo of caminho) { if (atual === null || typeof atual !== 'object') return undefined; atual = (atual as Record<string | number, unknown>)[passo]; } return atual;
  ```
- **expectValidationError(res: Response, campos: string[] = [],)** — `supabase/functions/_shared/testing/contract.ts`
  ```
  const json = await corpo(res); assertEquals(res.status, 422, `esperava 422, veio ${res.status}: ${JSON.stringify(json)}`); assertEquals(json.success, false); assertEquals(json.code, "VALIDATION_ERROR"); const details = (json.details ?? {}) as Record<string, unknown>; for (const c of campos) { assertExists(details[c], `campo "${c}" ausente em details: ${JSON.stringify(details)}`); } return json;
  ```
- **valorDeTipoErrado(campo: z.ZodTypeAny)** — `supabase/functions/_shared/testing/contrato_422_test.ts`
  ```
  const candidatos: unknown[] = [123456789, "texto-de-tipo-errado", true, [], { a: 1 }]; for (const candidato of candidatos) { if (!campo.safeParse(candidato).success) return candidato; } // Campo que aceita qualquer coisa (z.unknown/z.any): nao da para errar o tipo. return null;
  ```
- **validar(raw: unknown)** — `supabase/functions/_shared/testing/error_contract_test.ts`
  ```
  const v = validateInput(CarrierTrackSchema, raw); if (!v.success) return semValidacao(REQ, v.details ?? {}, "Dados invalidos"); return new Response(JSON.stringify({ ok: true }));
  ```
- **saldoDoSistema(supabase: Cliente, tenantId: string, produtoId: string, posicaoId: string, loteId: string | null,)** — `supabase/functions/adjust-inventory/index.ts`
  ```
  if (loteId) { // Sem os filtros, aprovar o ajuste alteraria o lote de outro produto ou de outro tenant. const { data: lote, error: erroLote } = await supabase .from("lotes") .select("id") .eq("id", loteId) .eq("produto_id", produtoId) .eq("tenant_id", tenantId) .maybeSingle(); if (erroLote) throw erroLote; if (!lote) return null; } // O pedido e por endereco: comparar com o total do lote daria a diferenca errada quando ele esta em dois. const { data, error } = await supabase .from("estoque_posic …
  ```
- **gerarSenha()** — `supabase/functions/admin-convidar-usuario/index.ts`
  ```
  const bytes = new Uint8Array(24); crypto.getRandomValues(bytes); return Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("") + "Aa1!";
  ```
- **validateTelemetryPayload(payload: unknown)** — `supabase/functions/external-db-bridge/index.ts`
  ```
  valid: boolean; error?: string; data?: TelemetryPayload;
  ```
- **gerarParaTenant(supabase: SupabaseClient<any, any, any>, tenantId: string, hoje: string,)** — `supabase/functions/gerar-desafios-diarios/index.ts`
  ```
  const { data: existentes, error: checkError } = await supabase .from("desafios_diarios") .select("id") .eq("tenant_id", tenantId) .eq("data_ativo", hoje) .eq("ativo", true); if (checkError) throw checkError; if (existentes && existentes.length > 0) { console.log(`Ja existem ${existentes.length} desafios para ${hoje} no tenant ${tenantId}`); return { criados: 0, existentes: existentes.length, inseridos: [] as unknown[] }; } // Desativar desafios antigos do mesmo tenant const { error: deactivateEr …
  ```
- **urlValida(valor: string | null | undefined)** — `supabase/functions/integration-credenciais/index.ts`
  ```
  if (!valor) return true; try { const u = new URL(valor); return (u.protocol === "https:" || u.protocol === "http:") && Boolean(u.host); } catch { return false; }
  ```
- **depoisDoCursor(cursor: { atualizadoAte: string; id: string })** — `supabase/functions/mestres-sync/index.ts`
  ```
  const data = encodeURIComponent(`"${cursor.atualizadoAte}"`); const id = encodeURIComponent(cursor.id); return [ `updated_at=gte.${encodeURIComponent(cursor.atualizadoAte)}`, `or=(updated_at.gt.${data},and(updated_at.eq.${data},id.gt.${id}))`, ];
  ```
- **generatePixPayload(pixKey: string, amount: number, merchantName: string, description: string, txId: string,)** — `supabase/functions/pix-generate/index.ts`
  ```
  const formatField = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`; let payload = ""; payload += formatField("00", "01"); // Payload Format Indicator payload += formatField("26", formatField("00", "br.gov.bcb.pix") + formatField("01", pixKey)); payload += formatField("52", "0000"); // Merchant Category Code payload += formatField("53", "986"); // Transaction Currency (BRL) payload += formatField("54", amount.toFixed(2)); // Transaction Amount payload += fo …
  ```
- **depoisDoCursor(cursor: Cursor, coluna: string)** — `supabase/functions/produtos-sync/index.ts`
  ```
  if (!cursor) return []; const data = cursor.atualizadoAte; const depois = `(updated_at.gt."${data}",and(updated_at.eq."${data}",${coluna}.gt.${entreAspas(cursor.chave)}))`; return [`updated_at=gte.${encodeURIComponent(data)}`, `or=${encodeURIComponent(depois)}`];
  ```
- **arredondar(valor: number, casas: number)** — `supabase/functions/produtos-sync/index.ts`
  ```
  const fator = 10 ** casas; return Math.round(valor * fator) / fator;
  ```
- **calcularVolume(fisico: Fisico | null)** — `supabase/functions/produtos-sync/index.ts`
  ```
  if (!fisico) return null; const { length_cm, width_cm, height_cm, box_volume_cm3 } = fisico; const cm3 = length_cm && width_cm && height_cm ? length_cm * width_cm * height_cm : box_volume_cm3; if (!cm3) return null; return Math.round(arredondar(cm3, 6)) / 1_000_000;
  ```
- **depoisDoSku(sku: string)** — `supabase/functions/produtos-sync/index.ts`
  ```
  return ["sku=not.is.null", ...(sku ? [`sku=gt.${encodeURIComponent(sku)}`] : [])];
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
- **validarUm(tipo: z.infer<typeof CampoEnum>, valor: string | number)** — `supabase/functions/validate-data/index.ts`
  ```
  if (tipo === "cpf") return validarCpf(valor); if (tipo === "cnpj") return validarCnpj(valor); if (tipo === "cep") return validarCep(valor); if (tipo === "telefone") return validarTelefone(valor); if (tipo === "email") { const r = validarEmail(valor); return { valido: r.valido, normalizado: r.normalizado, ...(r.valido ? {} : { motivo: r.motivo }) }; } const ean = validarEan(String(valor)); return ean.valido ? { valido: true, normalizado: ean.codigo, tipo: "ean" } : { valido: false, normalizado: e …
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
| `// marcava o ciclo como 100% concluido na primeira contagem.` | `src/hooks/useInventarioCiclico/index.ts` |
| `* nascia 100% concluido na primeira contagem.` | `src/hooks/useInventarioCiclico/utils.ts` |
| `// So contagem de prova: `null` (sem avaliacao), para o ciclo nao entrar na media como 0%.` | `src/hooks/useInventarioCiclico/utils.ts` |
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
| `* 0.23.0: nada neste sistema usa o tipo (regra ativa, robô ou espelho). O evento fica` | `supabase/functions/_shared/promo-tarefas/banco.ts` |
| `/** 0.23.0: regra `para_cada` cuja lista não veio no evento (ex.: pedido.formalizado v1, sem itens). */` | `supabase/functions/_shared/promo-tarefas/banco.ts` |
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
| `LINHAS_NA_PREVIA` | `5` | `src/components/PreviaImportacao.tsx` |
| `TAMANHO_PAGINA_EXPORT` | `500` | `src/components/ImportExport/ExportSection.tsx` |
| `LIMITE_MAXIMO_EXPORT` | `20000` | `src/components/ImportExport/ExportSection.tsx` |
| `TODAS` | `"todas"` | `src/components/admin/AuditoriaFiltros.tsx` |
| `DURACAO_NAVEGACAO_MS` | `800` | `src/components/common/GlobalLoadingBar.tsx` |
| `DURACAO_FECHAMENTO_MS` | `220` | `src/components/common/GlobalLoadingBar.tsx` |
| `FOCAVEIS` | `"input, select, textarea, button, [tabindex]:not([tabindex='` | `src/components/common/PendenciasEtapa.tsx` |
| `LIMITE` | `50` | `src/components/common/ProdutoSearchSelect.tsx` |
| `MINIMO` | `5` | `src/components/inventario/AceitarContagemDialog.tsx` |
| `TODAS` | `"todas"` | `src/components/inventario/NovoCicloDialog.tsx` |
| `LIMITE_ANIMACAO_LAYOUT` | `40` | `src/components/kanban/KanbanColumn.tsx` |
| `JANELA_REAGENDAMENTO_MS` | `800` | `src/components/kanban/useKanbanData.ts` |
| `CHAVE_GRUPOS` | `"sidebar_groups_open"` | `src/components/layout/sidebar/SidebarAccordionGroup.tsx` |
| `ACTION_WIDTH` | `80` | `src/components/mobile/SwipeableListItem.tsx` |
| `THRESHOLD` | `40` | `src/components/mobile/SwipeableListItem.tsx` |
| `MOBILE_NAV_ROTULO` | `"line-clamp-2 text-center text-[11px] leading-tight uppercase"` | `src/components/organisms/layout/MobileNavItem.tsx` |
| `DIAS_DE_AVISO` | `30` | `src/components/produtos/ValidadeProxima.tsx` |
| `ROTULO_ERRO` | `"Codigo invalido ou ja utilizado. Tente outro."` | `src/components/security/CodigosDeRecuperacao.tsx` |
| `CHAVE_TENANT` | `"estoki.tenant-atual"` | `src/contexts/TenantContext.tsx` |
| `CHAVE_FILIAL` | `"estoki.filial-atual"` | `src/contexts/TenantContext.tsx` |
| `GIRO_PADRAO_MENSAL` | `30` | `src/features/analytics/pages/DemandForecastPage.tsx` |
| `COLUNAS_PREVISAO` | `"id, nome, sku, giro_mensal, estoque_minimo, ponto_pedido"` | `src/features/analytics/pages/DemandForecastPage.tsx` |
| `HISTORICO_MINIMO_DIAS` | `14` | `src/features/analytics/services/backtestDemanda.ts` |
| `POR_PAGINA` | `20` | `src/features/inventory/components/seguranca/TabelaSeguranca.tsx` |
| `MOTIVO_MINIMO` | `3` | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| `SEGUNDOS_POR_ITEM` | `30` | `src/features/picking/components/RotaColetaResultado.tsx` |
| `SEM_FOTO` | `"__sem_foto__"` | `src/features/quality/components/formulario/GruposReprovacaoCard.tsx` |
| `TOTAL_ETAPAS` | `5` | `src/features/quality/pages/FormularioTriagem.tsx` |
| `ITEMS_PER_PAGE` | `10` | `src/features/quality/pages/TriagemPage.tsx` |
| `MAX_GRUPOS_REPROVACAO` | `4` | `src/features/quality/services/triagemConclusao.ts` |
| `MAX_REPESCAGENS` | `4` | `src/features/quality/services/triagemConclusao.ts` |
| `ATENCAO_PADRAO` | `5` | `src/features/quality/services/triagemIndicadores.ts` |
| `VAI_CHEGAR` | `"vai_chegar"` | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `CHAVE_ULTIMO_ABERTO` | `"estoki:recebimento:ultimoAberto"` | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `TABELA_DO_KIT` | `"tarefas_kit"` | `src/features/tarefas/clienteDoKit.ts` |
| `SISTEMA_TAREFAS` | `"estoki-v2"` | `src/features/tarefas/registrar.ts` |
| `TETO_SETORES` | `50` | `src/features/wms/services/temposService.ts` |
| `TETO_VOLUMES_DO_LOTE` | `500` | `src/features/wms/services/volumesService.ts` |
| `TETO_MOVIMENTOS` | `200` | `src/features/wms/services/volumesService.ts` |
| `JANELA_LEITOR_MS` | `50` | `src/hooks/useBarcodeScanner.ts` |
| `CINCO_MIN` | `1000` | `src/hooks/useCompras.ts` |
| `DEBOUNCE_PADRAO` | `800` | `src/hooks/useDraft.ts` |
| `LIMITE_EVENTOS_HOJE` | `500` | `src/hooks/useFluxoHoje.ts` |
| `JANELA_CONTAGEM_MS` | `24` | `src/hooks/useInventoryCount.ts` |
| `CHAVE_BANCO` | `"operador"` | `src/hooks/useNotificacaoPushAtiva.ts` |
| `CINCO_MIN` | `1000` | `src/hooks/usePrazoReal.ts` |
| `CHAVE` | `"rotas_recentes"` | `src/hooks/useRecentRoutes.ts` |
| `MAXIMO` | `6` | `src/hooks/useRecentRoutes.ts` |
| `UM_DIA` | `24` | `src/hooks/useReenvioFilaOffline.ts` |
| `MAX_FAVORITES` | `6` | `src/hooks/useSidebarFavorites.ts` |
| `PULL_THRESHOLD` | `80` | `src/hooks/useTouchGestures.ts` |
| `TAMANHO_MAX_FOTO_TRIAGEM_BYTES` | `8` | `src/hooks/useTriagemFotos.ts` |
| `TICK_MS` | `1000` | `src/hooks/useTriagemTimer.ts` |
| `PAGE_SIZE` | `50` | `src/hooks/useWebhookEvents.ts` |
| `LIMITE_IMAGEM_BYTES` | `4` | `src/lib/comprimirImagem.ts` |
| `MAX_LADO_PADRAO` | `1600` | `src/lib/comprimirImagem.ts` |
| `QUALIDADE_PADRAO` | `0.82` | `src/lib/comprimirImagem.ts` |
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
| `MS_POR_DIA` | `86` | `src/lib/prazoReal.ts` |
| `DESTINO_PADRAO_POS_LOGIN` | `"/"` | `src/lib/redirectPosLogin.ts` |
| `PROFUNDIDADE_MAXIMA` | `6` | `src/lib/sentryPrivacidade.ts` |
| `TETO_EVENTOS_POR_JANELA` | `20` | `src/lib/sentryPrivacidade.ts` |
| `TETO_REPETICAO_POR_ABA` | `2` | `src/lib/sentryPrivacidade.ts` |
| `JANELA_DO_TETO_MS` | `60` | `src/lib/sentryPrivacidade.ts` |
| `MAXIMO_DE_ASSINATURAS` | `500` | `src/lib/sentryPrivacidade.ts` |
| `SLA_DIAS_RESOLUCAO` | `5` | `src/lib/slaTrocas.ts` |
| `MILISSEGUNDOS_POR_DIA` | `1000` | `src/lib/sugestaoLote.ts` |
| `PAGINA_SUPABASE` | `500` | `src/lib/supabasePaginacao.ts` |
| `MAX_PAGINAS_SUPABASE` | `40` | `src/lib/supabasePaginacao.ts` |
| `TEXTO_MAX` | `2000` | `src/lib/zappWeb.ts` |
| `HEADER_VERSAO_CONTRATO` | `"X-Estoki-Contract-Version"` | `src/lib/edge/contracts.ts` |
| `CODIGO_VERSAO_NAO_SUPORTADA` | `"UNSUPPORTED_VERSION"` | `src/lib/edge/contracts.ts` |
| `BLOCO` | `100` | `src/lib/importacao/ajustesPorPlanilha.ts` |
| `CHAVE_CONFIG` | `"app-configuracoes"` | `src/lib/navigation/navPrefs.ts` |
| `ROTA_PAI_PADRAO` | `"/dashboard"` | `src/lib/navigation/parents.ts` |
| `TETO_POSICOES_PRODUTO` | `500` | `src/pages/AjustesEstoque.tsx` |
| `CHAVE_BANCO` | `"operador"` | `src/pages/Configuracoes.tsx` |
| `PAGE_SIZE` | `50` | `src/pages/Movimentacao.tsx` |
| `MAX_TAREFAS_POR_ONDA` | `20` | `src/pages/Ondas.tsx` |
| `PAGE_SIZE` | `50` | `src/pages/Produtos.tsx` |
| `PAGE` | `300` | `src/pages/admin/AuditoriaCriticaPage.tsx` |
| `TODOS` | `"todos"` | `src/pages/admin/MalhaEventosPage.tsx` |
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
| `MOTIVO_MINIMO` | `3` | `src/services/quantidadeDaOcorrencia.ts` |
| `NOME_CHAVE_IA` | `"ANTHROPIC_API_KEY"` | `supabase/functions/_shared/ai-provider.ts` |
| `MODELO_IA` | `"claude-haiku-4-5-20251001"` | `supabase/functions/_shared/ai-provider.ts` |
| `VERSAO_ANTHROPIC` | `"2023-06-01"` | `supabase/functions/_shared/ai-provider.ts` |
| `TERMO_MIN` | `2` | `supabase/functions/_shared/busca.ts` |
| `TERMO_MAX` | `120` | `supabase/functions/_shared/busca.ts` |
| `TIMEOUT_CORREIOS_MS` | `8` | `supabase/functions/_shared/correios.ts` |
| `BREAKER_THRESHOLD` | `5` | `supabase/functions/_shared/erp.ts` |
| `BREAKER_COOLDOWN_MS` | `30` | `supabase/functions/_shared/erp.ts` |
| `SERVICE` | `"chave-service-role"` | `supabase/functions/_shared/escopo-tenant_test.ts` |
| `MEU` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/_shared/escopo-tenant_test.ts` |
| `OUTRO` | `"22222222-2222-4222-8222-222222222222"` | `supabase/functions/_shared/escopo-tenant_test.ts` |
| `USUARIO` | `"33333333-3333-4333-8333-333333333333"` | `supabase/functions/_shared/escopo-tenant_test.ts` |
| `TIMEOUT_PADRAO_MS` | `10` | `supabase/functions/_shared/fetch-resiliente.ts` |
| `TRECHO_CORPO` | `500` | `supabase/functions/_shared/fetch-resiliente.ts` |
| `TAMANHO_MAXIMO_UPLOAD` | `10` | `supabase/functions/_shared/http.ts` |
| `CABECALHO_IDEMPOTENCIA` | `"idempotency-key"` | `supabase/functions/_shared/idempotencia.ts` |
| `TAMANHO_MAXIMO_CHAVE` | `128` | `supabase/functions/_shared/idempotencia.ts` |
| `SOURCE_IFOOD` | `"ifood"` | `supabase/functions/_shared/ifood-eventos.ts` |
| `MAX_IDS` | `20` | `supabase/functions/_shared/integration-log.ts` |
| `MAX_DEPTH` | `6` | `supabase/functions/_shared/logger.ts` |
| `ENDERECO_AUSENTE` | `"SEM POSICAO"` | `supabase/functions/_shared/ondaRota.ts` |
| `MAX_ENDERECOS_NO_RESUMO` | `8` | `supabase/functions/_shared/ondaRota.ts` |
| `FONTE_PEDIDO_PARADO` | `"alert-pending-orders"` | `supabase/functions/_shared/pedidosParados.ts` |
| `HORAS_CRITICO` | `48` | `supabase/functions/_shared/pedidosParados.ts` |
| `POSICAO_INDISPONIVEL` | `"bloqueado"` | `supabase/functions/_shared/pick-list.ts` |
| `LOTE_INDISPONIVEL` | `"quarentena"` | `supabase/functions/_shared/pick-list.ts` |
| `PROM_CONTENT_TYPE` | `"text/plain; version=0.0.4; charset=utf-8"` | `supabase/functions/_shared/prometheus.ts` |
| `TAXA_CRITICA` | `30` | `supabase/functions/_shared/qualidade-triagem.ts` |
| `JANELA_PADRAO_DIAS` | `30` | `supabase/functions/_shared/qualidade-triagem.ts` |
| `TAXA_MINIMA_PADRAO` | `10` | `supabase/functions/_shared/qualidade-triagem.ts` |
| `LIMITE_CORPO_WEBHOOK_BYTES` | `256` | `supabase/functions/_shared/rate-limit.ts` |
| `DIA` | `86` | `supabase/functions/_shared/relatorios.ts` |
| `OBRIGATORIOS` | `"item_code, warehouse e quantity sao obrigatorios"` | `supabase/functions/_shared/sap-estoque-validacao.ts` |
| `SLA_PADRAO_HORAS` | `24` | `supabase/functions/_shared/sla-tarefas.ts` |
| `HORAS_PARA_CRITICO` | `72` | `supabase/functions/_shared/sla-tarefas.ts` |
| `CORPO_MAX` | `500` | `supabase/functions/_shared/upstream.ts` |
| `MSG` | `"base_url nao permitida"` | `supabase/functions/_shared/url-guard.ts` |
| `ORIGIN` | `"https://estoki.test"` | `supabase/functions/_shared/webauthn_test.ts` |
| `HEADER_ASSINATURA` | `"x-webhook-signature"` | `supabase/functions/_shared/webhooks.ts` |
| `HEADER_TIMESTAMP` | `"x-webhook-timestamp"` | `supabase/functions/_shared/webhooks.ts` |
| `TOLERANCIA_SEGUNDOS` | `300` | `supabase/functions/_shared/webhooks.ts` |
| `SEGREDO` | `"segredo-de-teste-nao-usado-em-producao"` | `supabase/functions/_shared/webhooks_test.ts` |
| `AGORA` | `1` | `supabase/functions/_shared/webhooks_test.ts` |
| `ID_1` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/_shared/webhooks_test.ts` |
| `ID_2` | `"22222222-2222-4222-8222-222222222222"` | `supabase/functions/_shared/webhooks_test.ts` |
| `HEADER_VERSAO_CONTRATO` | `"X-Estoki-Contract-Version"` | `supabase/functions/_shared/contracts/registry.ts` |
| `CODIGO_VERSAO_NAO_SUPORTADA` | `"UNSUPPORTED_VERSION"` | `supabase/functions/_shared/contracts/registry.ts` |
| `MARCA_CONTRATO` | `"estoki.contrato.v1"` | `supabase/functions/_shared/contracts/registry.ts` |
| `DIA` | `24` | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| `DIA` | `24` | `supabase/functions/_shared/contracts/registry_test.ts` |
| `ORIGEM_STRIPE` | `"stripe"` | `supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts` |
| `SOURCE_PADRAO_V1` | `"webhook-receiver"` | `supabase/functions/_shared/contracts/webhooks/webhook-receiver.v1.ts` |
| `JANELA_SEGUNDOS` | `300` | `supabase/functions/_shared/promo-tarefas/assinatura.ts` |
| `CABECALHO_ASSINATURA` | `'x-webhook-signature'` | `supabase/functions/_shared/promo-tarefas/assinatura.ts` |
| `CABECALHO_TIMESTAMP` | `'x-timestamp'` | `supabase/functions/_shared/promo-tarefas/assinatura.ts` |
| `VALOR` | `'[A-Za-z0-9_.-]+'` | `supabase/functions/_shared/promo-tarefas/chaveNegocio.ts` |
| `CABECALHO_CONTRATO` | `'x-evento-contrato'` | `supabase/functions/_shared/promo-tarefas/envelope.ts` |
| `CHAVE_PADRAO` | `'ativa'` | `supabase/functions/_shared/promo-tarefas/envelope.ts` |
| `MS_HORA` | `3` | `supabase/functions/_shared/promo-tarefas/horasUteis.ts` |
| `MS_DIA` | `86` | `supabase/functions/_shared/promo-tarefas/horasUteis.ts` |
| `MAX_HORAS_SOMA` | `20` | `supabase/functions/_shared/promo-tarefas/horasUteis.ts` |
| `MAX_DIAS` | `3700` | `supabase/functions/_shared/promo-tarefas/horasUteis.ts` |
| `STATUS_VALIDACAO` | `422` | `supabase/functions/_shared/promo-tarefas/validacao.ts` |
| `CABECALHO_DESCONTINUADO` | `'x-promo-descontinuado'` | `supabase/functions/_shared/promo-tarefas/versionamento.ts` |
| `SERVICE_ROLE_DE_MENTIRA` | `"contrato-service-role"` | `supabase/functions/_shared/testing/contrato_universal_test.ts` |
| `PEDIDO` | `"550e8400-e29b-41d4-a716-446655440000"` | `supabase/functions/_shared/testing/envio_pedido_test.ts` |
| `UNIDADE` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/_shared/testing/envio_pedido_test.ts` |
| `CHAVE` | `"chave-de-teste"` | `supabase/functions/_shared/testing/envio_pedido_test.ts` |
| `BANCO` | `"http://banco.teste.invalid"` | `supabase/functions/_shared/testing/envio_pedido_test.ts` |
| `BANCO` | `"http://banco.teste.invalid"` | `supabase/functions/_shared/testing/movimentacao_papel_test.ts` |
| `UNIDADE` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/_shared/testing/movimentacao_papel_test.ts` |
| `UNIDADE` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/_shared/testing/papel_tarefas_pedidos_test.ts` |
| `MENSAGEM_CORTE` | `"O corte B precisa ser maior que o corte A"` | `supabase/functions/abc-analysis/index.ts` |
| `LIMITE_HORAS` | `26` | `supabase/functions/alert-monitor/index.ts` |
| `LIMITE_PEDIDOS` | `500` | `supabase/functions/alert-pending-orders/index.ts` |
| `TAMANHO_LOTE` | `500` | `supabase/functions/alert-quality/index.ts` |
| `LIMITE_TAREFAS` | `2000` | `supabase/functions/alert-sla-breach/index.ts` |
| `BASE` | `"https://projeto.supabase.co"` | `supabase/functions/alert-stock-low/alerta-repetido_test.ts` |
| `SERVICE` | `"chave-service-role"` | `supabase/functions/alert-stock-low/alerta-repetido_test.ts` |
| `TENANT` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/alert-stock-low/alerta-repetido_test.ts` |
| `TAMANHO_LOTE` | `500` | `supabase/functions/alert-stock-low/index.ts` |
| `THRESHOLD_TAXA_DIVERGENCIA` | `0.15` | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `MIN_LOTES_PARA_ALERTA` | `3` | `supabase/functions/alerta-divergencia-fornecedor/index.ts` |
| `MAX_EVENTOS_POR_LOTE` | `100` | `supabase/functions/analytics/index.ts` |
| `BUCKET` | `"backups"` | `supabase/functions/backup-database/index.ts` |
| `VALIDADE_LINK_SEGUNDOS` | `60` | `supabase/functions/backup-database/index.ts` |
| `LIMITE_LISTA` | `500` | `supabase/functions/backup-database/index.ts` |
| `TAMANHO_LOTE` | `200` | `supabase/functions/cycle-count/index.ts` |
| `DIA_MS` | `24` | `supabase/functions/db-alert-monitor/versoes.ts` |
| `DIAS_LIMITE_CRITICO` | `7` | `supabase/functions/db-alert-monitor/versoes.ts` |
| `LIMITE_PADRAO` | `50` | `supabase/functions/eventos-painel/index.ts` |
| `LIMITE_MAXIMO` | `500` | `supabase/functions/eventos-painel/index.ts` |
| `BANCO` | `"http://banco.teste.invalid"` | `supabase/functions/grant-xp/index_test.ts` |
| `USUARIO` | `"550e8400-e29b-41d4-a716-446655440000"` | `supabase/functions/grant-xp/index_test.ts` |
| `LAUDO` | `"7c9e6679-7425-40de-944b-e07fc1f90ae7"` | `supabase/functions/grant-xp/index_test.ts` |
| `AMAZON_SP_API_BASE` | `"https://sellingpartnerapi-na.amazon.com"` | `supabase/functions/integration-amazon/index.ts` |
| `IFOOD_API_BASE` | `"https://merchant-api.ifood.com.br"` | `supabase/functions/integration-ifood/index.ts` |
| `ML_API_BASE` | `"https://api.mercadolibre.com"` | `supabase/functions/integration-mercado-livre/index.ts` |
| `RAPPI_API_BASE` | `"https://services.rappi.com.br"` | `supabase/functions/integration-rappi/index.ts` |
| `TAMANHO_CHUNK` | `200` | `supabase/functions/inventory-snapshot/index.ts` |
| `TAMANHO_CHUNK` | `200` | `supabase/functions/inventory-valuation/index.ts` |
| `PAGINA_ORIGEM` | `500` | `supabase/functions/mestres-sync/index.ts` |
| `ID_ZERO` | `"00000000-0000-0000-0000-000000000000"` | `supabase/functions/mestres-sync/index.ts` |
| `LOTE_DESTINO` | `200` | `supabase/functions/mestres-sync/index.ts` |
| `LIMITE_PADRAO` | `5000` | `supabase/functions/mestres-sync/index.ts` |
| `LIMITE_MAXIMO` | `20000` | `supabase/functions/mestres-sync/index.ts` |
| `EMPRESAS_POR_CONSULTA_CONTATO` | `300` | `supabase/functions/mestres-sync/index.ts` |
| `UMA_SEMANA_MS` | `7` | `supabase/functions/mestres-sync/index.ts` |
| `ORIGEM_DESCONHECIDA` | `"desconhecido"` | `supabase/functions/metrics/webhooks.ts` |
| `FALTA` | `"integrar provedor de SMS (ex.: Twilio/Zenvia)"` | `supabase/functions/notification-sms/index.ts` |
| `GIRO_PADRAO_MENSAL` | `30` | `supabase/functions/previsao-demanda/index.ts` |
| `PAGINA_ORIGEM` | `500` | `supabase/functions/produtos-sync/index.ts` |
| `PRODUTOS_POR_PAGINA` | `150` | `supabase/functions/produtos-sync/index.ts` |
| `ID_ZERO` | `"00000000-0000-0000-0000-000000000000"` | `supabase/functions/produtos-sync/index.ts` |
| `LOTE_DESTINO` | `200` | `supabase/functions/produtos-sync/index.ts` |
| `LIMITE_PADRAO` | `5000` | `supabase/functions/produtos-sync/index.ts` |
| `LIMITE_MAXIMO` | `20000` | `supabase/functions/produtos-sync/index.ts` |
| `NOME_MAXIMO` | `300` | `supabase/functions/produtos-sync/index.ts` |
| `UMA_SEMANA_MS` | `7` | `supabase/functions/produtos-sync/index.ts` |
| `FOLGA_MS` | `10` | `supabase/functions/produtos-sync/index.ts` |
| `BACKOFF_BASE_S` | `60` | `supabase/functions/queue-process/index.ts` |
| `BACKOFF_MAX_S` | `3600` | `supabase/functions/queue-process/index.ts` |
| `BASE` | `"https://projeto.supabase.co"` | `supabase/functions/receive-purchase-order/itens-por-sku_test.ts` |
| `SERVICE` | `"chave-service-role"` | `supabase/functions/receive-purchase-order/itens-por-sku_test.ts` |
| `TENANT` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/receive-purchase-order/itens-por-sku_test.ts` |
| `COMPRA` | `"22222222-2222-4222-8222-222222222222"` | `supabase/functions/receive-purchase-order/itens-por-sku_test.ts` |
| `PRODUTO` | `"33333333-3333-4333-8333-333333333333"` | `supabase/functions/receive-purchase-order/itens-por-sku_test.ts` |
| `BASE` | `"https://projeto.supabase.co"` | `supabase/functions/receiving-confirm/fecha-compra_test.ts` |
| `SERVICE` | `"chave-service-role"` | `supabase/functions/receiving-confirm/fecha-compra_test.ts` |
| `TENANT` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/receiving-confirm/fecha-compra_test.ts` |
| `COMPRA` | `"22222222-2222-4222-8222-222222222222"` | `supabase/functions/receiving-confirm/fecha-compra_test.ts` |
| `PRODUTO` | `"33333333-3333-4333-8333-333333333333"` | `supabase/functions/receiving-confirm/fecha-compra_test.ts` |
| `RECEBIMENTO` | `"44444444-4444-4444-8444-444444444444"` | `supabase/functions/receiving-confirm/fecha-compra_test.ts` |
| `ITEM` | `"55555555-5555-4555-8555-555555555555"` | `supabase/functions/receiving-confirm/fecha-compra_test.ts` |
| `BASE` | `"https://projeto.supabase.co"` | `supabase/functions/receiving-create/schema-real_test.ts` |
| `SERVICE` | `"chave-service-role"` | `supabase/functions/receiving-create/schema-real_test.ts` |
| `TENANT` | `"11111111-1111-4111-8111-111111111111"` | `supabase/functions/receiving-create/schema-real_test.ts` |
| `FORNECEDOR` | `"22222222-2222-4222-8222-222222222222"` | `supabase/functions/receiving-create/schema-real_test.ts` |
| `PRODUTO` | `"33333333-3333-4333-8333-333333333333"` | `supabase/functions/receiving-create/schema-real_test.ts` |
| `LEAD_TIME_PADRAO` | `15` | `supabase/functions/reorder-check/index.ts` |
| `FATOR_SEGURANCA` | `1.5` | `supabase/functions/reorder-check/index.ts` |
| `DIA_MS` | `86` | `supabase/functions/report-daily/index.ts` |
| `DIA_MS` | `86` | `supabase/functions/report-inventory/index.ts` |
| `DIA_MS` | `86` | `supabase/functions/report-monthly/index.ts` |
| `DIA_MS` | `86` | `supabase/functions/report-weekly/index.ts` |
| `LIMITE_BYTES` | `4` | `supabase/functions/scanner-ocr/index.ts` |
| `TAMANHO_BLOCO` | `3` | `supabase/functions/scanner-ocr/index.ts` |
| `PAGINA` | `500` | `supabase/functions/stock-alert/index.ts` |
| `MAX_PAGINAS` | `40` | `supabase/functions/stock-alert/index.ts` |
| `SEGREDO` | `"whsec_contrato_de_teste"` | `supabase/functions/stripe-webhook/contract_test.ts` |
| `HEADER_ASSINATURA_STRIPE` | `"stripe-signature"` | `supabase/functions/stripe-webhook/handler.ts` |
| `ENV_SEGREDO_STRIPE` | `"STRIPE_WEBHOOK_SECRET"` | `supabase/functions/stripe-webhook/handler.ts` |
| `TOLERANCIA_ASSINATURA_SEGUNDOS` | `300` | `supabase/functions/stripe-webhook/handler.ts` |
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
| `setTimeout(() => this.setState({ copied: false }), 2000);` | `src/components/common/ErrorBoundary.tsx` |
| `setTimeout(() => { setIsSyncing(false); setLastSync(new Date()); }, 1500);` | `src/components/common/WMSStatusBadge.tsx` |
| `const timer = setTimeout(onClose, 5000);` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `setTimeout(() => notification.close(), 5000);` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `setTimeout(() => setShowCelebration(false), 3000);` | `src/components/gamificacao/StreakSystem.tsx` |
| `timeout: 500,` | `src/components/mobile/SwipeableListItem.tsx` |
| `setTimeout(() => setCopied(false), 2000);` | `src/components/scanner/ScannerOCR.tsx` |
| `const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));` | `src/components/wms/ExpirationWarning.tsx` |
| `flushTimeout = setTimeout(() => { flushTimeout = null; flushEvents(); }, 5000); // Flush a cada 5 segundos` | `src/config/analytics.ts` |
| `baseConfig.limits.cacheExpiry = 15 * 60 * 1000; // 15 minutos em produção` | `src/config/environment.ts` |
| `cacheExpiry: 5 * 60 * 1000, // 5 minutos` | `src/config/environment.ts` |
| `const safety = setTimeout(() => { if (mounted) { setLoading((prev) => { if (prev) logger.warn("Auth safety net triggered: forcing loading=false"); return false; …` | `src/contexts/AuthContext.tsx` |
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
| `setTimeout(() => { setStatus("idle"); setResult(null); setProgress(0); }, 2000);` | `src/hooks/useImportData.ts` |
| `const JANELA_CONTAGEM_MS = 24 * 60 * 60 * 1000;` | `src/hooks/useInventoryCount.ts` |
| `(Date.now() - new Date(tarefa.created_at).getTime()) / (1000 * 60 * 60)` | `src/hooks/useNotificationOperations.ts` |
| `const UM_DIA = 24 * 60 * 60 * 1000;` | `src/hooks/useReenvioFilaOffline.ts` |
| `const { threshold = 50, timeout = 300, preventScroll = false } = options;` | `src/hooks/useTouchGestures.ts` |
| `refreshInterval: 5 * 60 * 1000, // 5 minutes` | `src/lib/featureFlags.ts` |
| `this.refreshInterval = config.refreshInterval \|\| 5 * 60 * 1000; // 5 minutes default` | `src/lib/featureFlags.ts` |
| `gcTime: 10 * 60 * 1000,` | `src/lib/queryClient.ts` |
| `staleTime: 5 * 60 * 1000,` | `src/lib/queryClient.ts` |
| `setInterval(() => registration.update(), 60 * 60 * 1000);` | `src/lib/register-sw.ts` |
| `export const JANELA_DO_TETO_MS = 60 * 60 * 1000;` | `src/lib/sentryPrivacidade.ts` |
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
| `const DIA = 24 * 60 * 60 * 1000;` | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| `const DIA = 24 * 60 * 60 * 1000;` | `supabase/functions/_shared/contracts/registry_test.ts` |
| `(24 * 60 * 60 * 1000),` | `supabase/functions/alert-expiration/index.ts` |
| `Date.now() + days_threshold * 24 * 60 * 60 * 1000,` | `supabase/functions/alert-expiration/index.ts` |
| `const limiteHoras = LIMITE_HORAS * 60 * 60 * 1000; // ms` | `supabase/functions/alert-monitor/index.ts` |
| `const limite = new Date(Date.now() - hours_threshold * 60 * 60 * 1000).toISOString();` | `supabase/functions/alert-pending-orders/index.ts` |
| `const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/backend-health/index.ts` |
| `const { action, value, ttl = 300 } = v.data;` | `supabase/functions/cache/index.ts` |
| `delivery_date: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(` | `supabase/functions/carrier-quote-correios/index.ts` |
| `delivery_date: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),` | `supabase/functions/carrier-quote-jadlog/index.ts` |
| `const corte = new Date(Date.now() - max_age_hours * 60 * 60 * 1000).toISOString();` | `supabase/functions/cleanup-sessions/index.ts` |
| `const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/db-alert-monitor/index.ts` |
| `const DIA_MS = 24 * 60 * 60 * 1000;` | `supabase/functions/db-alert-monitor/versoes.ts` |
| `const threshold = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/external-db-bridge/index.ts` |
| `data?.created_after \|\| new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()` | `supabase/functions/integration-amazon/index.ts` |
| `new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),` | `supabase/functions/invoice-generate/index.ts` |
| `expires_in: 3600,` | `supabase/functions/merge-pdfs/index.ts` |
| `const UMA_SEMANA_MS = 7 * 24 * 60 * 60 * 1000;` | `supabase/functions/mestres-sync/index.ts` |
| `return { atualizadoAte: new Date(instante - 10 * 60 * 1000).toISOString(), id: ID_ZERO };` | `supabase/functions/mestres-sync/index.ts` |
| `const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();` | `supabase/functions/metrics/index.ts` |
| `const FOLGA_MS = 10 * 60 * 1000;` | `supabase/functions/produtos-sync/index.ts` |
| `const UMA_SEMANA_MS = 7 * 24 * 60 * 60 * 1000;` | `supabase/functions/produtos-sync/index.ts` |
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
| `else now() + least(power(2, greatest(e.tentativas, 1) - 1)::int, 32) * interval '1 minute' end,` | `supabase/migrations/20261221090000_INTEG_promo_eventos.sql` |
| `or (e.status = 'enviando' and e.reservado_em < now() - interval '5 minutes')` | `supabase/migrations/20261221090000_INTEG_promo_eventos.sql` |
| `else now() + least(power(2, greatest(e.tentativas, 1) - 1)::int, 32) * interval '1 minute' end,` | `supabase/migrations/20261230100000_INTEG_promo_eventos_0207.sql` |
| `or (e.status = 'enviando' and e.reservado_em < now() - interval '5 minutes')` | `supabase/migrations/20261230100000_INTEG_promo_eventos_0207.sql` |
| `else now() + least(power(2, greatest(e.tentativas, 1) - 1)::int, 32) * interval '1 minute' end,` | `supabase/migrations/20270104110000_INTEG_promo_eventos_0230.sql` |
| `or (e.status = 'enviando' and e.reservado_em < now() - interval '5 minutes')` | `supabase/migrations/20270104110000_INTEG_promo_eventos_0230.sql` |
| `AND sm.created_at >= (now() - interval '30 days')` | `supabase/migrations/20270105180000_LOTE9_giro_mensal.sql` |
| `and (t.status not in ('done', 'cancelled') or t.updated_at > now() - interval '30 days')` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `c_abre constant interval := interval '8 hours'; -- 08:00` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `c_fecha constant interval := interval '18 hours'; -- 18:00` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `from (select d::date as dia from generate_series(v_ini::date, v_fim::date, interval '1 day') as d) g` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `from generate_series((t.prazo at time zone c_fuso)::date, v_hoje, interval '1 day') as d` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `return (v_desde + (v_resta * interval '1 hour')) at time zone c_fuso;` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `return p_agora + p_regra.prazo_horas_corridas * interval '1 hour';` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `return p_inicio + (p_horas * interval '1 hour');` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `v_espera interval[] := array[interval '30 seconds', interval '1 minute', interval '2 minutes', interval '4 minutes'];` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `v_resta := p_horas * interval '1 hour';` | `supabase/migrations/20270105190000_LOTE10_INTEG_pessoas_e_tarefas_0231.sql` |
| `and x.data_conferencia > now() - interval '30 days'))) o;` | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `- interval '10 seconds';` | `supabase/migrations/20270105225000_INVENTARIO_hora_do_servidor.sql` |
| `c_janela_contagem constant interval := interval '90 days';` | `supabase/migrations/20270108000000_E315_porta_indicadores_360_estoki.sql` |
| `AND data_fim > now() - interval '5 minutes'` | `supabase/migrations/20270110000000_FIX_tempo_triagem_policy_janela.sql` |
| `AND sm.created_at >= (now() - interval '30 days')` | `supabase/migrations/20270129000000_FIX_saida_alimenta_giro_mensal.sql` |
| `c_janela_contagem constant interval := interval '90 days';` | `supabase/migrations/20270204000000_E314_indicadores_360_sem_lote_de_prova.sql` |
| `else now() + least(power(2, greatest(e.tentativas, 1) - 1)::int, 32) * interval '1 minute' end,` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261227090000_INTEG_promo_eventos_01930.sql` |
| `or (e.status = 'enviando' and e.reservado_em < now() - interval '5 minutes')` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261227090000_INTEG_promo_eventos_01930.sql` |
| `else now() + least(power(2, greatest(e.tentativas, 1) - 1)::int, 32) * interval '1 minute' end,` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261227095000_INTEG_promo_eventos_01931.sql` |
| `or (e.status = 'enviando' and e.reservado_em < now() - interval '5 minutes')` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261227095000_INTEG_promo_eventos_01931.sql` |
| `and (t.status not in ('done', 'cancelled') or t.updated_at > now() - interval '30 days')` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261228100000_INTEG_promo_tarefas_kit.sql` |
| `c_abre constant interval := interval '8 hours'; -- 08:00` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261228100000_INTEG_promo_tarefas_kit.sql` |
| `c_fecha constant interval := interval '18 hours'; -- 18:00` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261228100000_INTEG_promo_tarefas_kit.sql` |
| `from (select d::date as dia from generate_series(v_ini::date, v_fim::date, interval '1 day') as d) g` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261228100000_INTEG_promo_tarefas_kit.sql` |
| `from generate_series((t.prazo at time zone c_fuso)::date, v_hoje, interval '1 day') as d` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261228100000_INTEG_promo_tarefas_kit.sql` |
| `return (v_desde + (v_resta * interval '1 hour')) at time zone c_fuso;` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261228100000_INTEG_promo_tarefas_kit.sql` |
| `return p_inicio + (p_horas * interval '1 hour');` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261228100000_INTEG_promo_tarefas_kit.sql` |
| `v_espera interval[] := array[interval '30 seconds', interval '1 minute', interval '2 minutes', interval '4 minutes'];` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261228100000_INTEG_promo_tarefas_kit.sql` |
| `v_resta := p_horas * interval '1 hour';` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261228100000_INTEG_promo_tarefas_kit.sql` |
| `AND sm.created_at >= (now() - interval '30 days')` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261230100000_ABC1_giro_mensal_pipeline.sql` |
| `else now() + least(power(2, greatest(e.tentativas, 1) - 1)::int, 32) * interval '1 minute' end,` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270103130000_promo_eventos_outbox_inbox.sql` |
| `or (e.status = 'enviando' and e.reservado_em < now() - interval '5 minutes')` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270103130000_promo_eventos_outbox_inbox.sql` |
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
| `else now() + least(power(2, greatest(e.tentativas, 1) - 1)::int, 32) * interval '1 minute' end,` | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `or (e.status = 'enviando' and e.reservado_em < now() - interval '5 minutes')` | `supabase/promo-tarefas/promo_eventos_modelo.sql` |
| `and (t.status not in ('done', 'cancelled') or t.updated_at > now() - interval '30 days')` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `c_abre constant interval := interval '8 hours'; -- 08:00` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `c_fecha constant interval := interval '18 hours'; -- 18:00` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `from (select d::date as dia from generate_series(v_ini::date, v_fim::date, interval '1 day') as d) g` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `from generate_series((t.prazo at time zone c_fuso)::date, v_hoje, interval '1 day') as d` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `return (v_desde + (v_resta * interval '1 hour')) at time zone c_fuso;` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `return p_agora + p_regra.prazo_horas_corridas * interval '1 hour';` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `return p_inicio + (p_horas * interval '1 hour');` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `v_espera interval[] := array[interval '30 seconds', interval '1 minute', interval '2 minutes', interval '4 minutes'];` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `v_resta := p_horas * interval '1 hour';` | `supabase/promo-tarefas/promo_tarefas_modelo.sql` |
| `AND sm.created_at >= (now() - interval '30 days')` | `supabase/rollbacks/20270129000000_FIX_saida_alimenta_giro_mensal.volta.sql` |
| `c_janela_contagem constant interval := interval '90 days';` | `supabase/rollbacks/20270204000000_E314_indicadores_360_sem_lote_de_prova.volta.sql` |

### H.3 Limites de paginação

| Limite | Arquivo |
|---|---|
| 5000 | `src/components/ImportExport/ExportSection.tsx` |
| 3 | `src/components/common/GlobalSearchDialog.tsx` |
| 1 | `src/components/dashboard/SystemHealthHUD.tsx` |
| 50 | `src/components/gamificacao/GamificacaoLoja.tsx` |
| 500 | `src/components/gamificacao/GamificacaoLoja.tsx` |
| 500 | `src/components/ocupacao/PosicaoDetalhePanel.tsx` |
| 1 | `src/components/ocupacao/SituacaoEndereco.tsx` |
| 1 | `src/components/ondas/NovoOndaDialog.tsx` |
| 20 | `src/components/security/ActiveSessions.tsx` |
| 50 | `src/components/security/SecurityAlerts.tsx` |
| 10 | `src/components/security/SecurityOverview.tsx` |
| 500 | `src/contexts/TenantContext.tsx` |
| 500 | `src/features/analytics/hooks/useCurvaABC.ts` |
| 5 | `src/features/analytics/hooks/useOperationalLive.ts` |
| 500 | `src/features/analytics/pages/DemandForecastPage.tsx` |
| 5000 | `src/features/analytics/pages/DemandForecastPage.tsx` |
| 12 | `src/features/analytics/pages/RealtimeDashboardPage.tsx` |
| 8 | `src/features/analytics/pages/RealtimeDashboardPage.tsx` |
| 10 | `src/features/dashboard/components/SystemHealthMonitor.tsx` |
| 5 | `src/features/dashboard/hooks/useAtividadeRecente.ts` |
| 1 | `src/features/dashboard/hooks/useDashboard.ts` |
| 2000 | `src/features/dashboard/hooks/useDashboard.ts` |
| 50 | `src/features/dashboard/hooks/useDashboard.ts` |
| 500 | `src/features/dashboard/hooks/useDashboard.ts` |
| 5 | `src/features/inventory/components/AlertaPerdaLogistica.tsx` |
| 500 | `src/features/inventory/components/NovoLoteDialog.tsx` |
| 5 | `src/features/inventory/hooks/usePosicaoDetalhes.ts` |
| 500 | `src/features/inventory/hooks/usePosicaoDetalhes.ts` |
| 500 | `src/features/inventory/services/regraPontoPedidoService.ts` |
| 200 | `src/features/quality/hooks/useLotesParaTriagem.ts` |
| 5 | `src/features/quality/pages/DashboardTriador.tsx` |
| 200 | `src/features/quality/services/consertoService.ts` |
| 500 | `src/features/receiving/components/ImportarNFDialog.tsx` |
| 500 | `src/features/receiving/components/NovoRecebimentoDialog.tsx` |
| 1 | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| 1 | `src/features/shipping/services/shippingService.ts` |
| 0 | `src/hooks/useEntityVersions.ts` |
| 500 | `src/hooks/useGamificacao.ts` |
| 1 | `src/hooks/useInventarioConfig.ts` |
| 20 | `src/hooks/useNotificationOperations.ts` |
| 30 | `src/hooks/useNotificationOperations.ts` |
| 5 | `src/hooks/useNotificationOperations.ts` |
| 500 | `src/hooks/useProdutividade.ts` |
| 5 | `src/hooks/useScanner.ts` |
| 30 | `src/hooks/useStreaks.ts` |
| 100 | `src/hooks/useVersions.ts` |
| 500 | `src/hooks/useWebAuthn.ts` |
| 1 | `src/hooks/useInventarioCiclico/index.ts` |
| 500 | `src/hooks/useInventarioCiclico/index.ts` |
| 500 | `src/lib/supabasePaginacao.ts` |
| 500 | `src/pages/AjustesEstoque.tsx` |
| 50 | `src/pages/AlertasInteligentes.tsx` |
| 500 | `src/pages/AlertasInteligentes.tsx` |
| 500 | `src/pages/AprovacaoMovimentacoes.tsx` |
| 1 | `src/pages/Armazenamento.tsx` |
| 5 | `src/pages/Armazenamento.tsx` |
| 100 | `src/pages/AssistenteIA.tsx` |
| 50 | `src/pages/AssistenteIA.tsx` |
| 500 | `src/pages/Automacoes.tsx` |
| 500 | `src/pages/EndereçamentoAutomatico.tsx` |
| 200 | `src/pages/Etiquetas.tsx` |
| 20 | `src/pages/IntegracaoTransportadoras.tsx` |
| 500 | `src/pages/Lotes.tsx` |
| 500 | `src/pages/RelatoriosAgendados.tsx` |
| 500 | `src/pages/admin/AdminTelemetriaPage.tsx` |
| 200 | `src/pages/admin/AuditoriaCriticaPage.tsx` |
| 300 | `src/pages/admin/AuditoriaCriticaPage.tsx` |
| 1000 | `src/pages/admin/AutomacoesPage.tsx` |
| 200 | `src/pages/admin/AutomacoesPage.tsx` |
| 50 | `src/pages/admin/AutomacoesPage.tsx` |
| 500 | `src/pages/admin/UsersPage.tsx` |
| 500 | `src/pages/categories/CategoriesPage.tsx` |
| 500 | `src/pages/customers/CustomerDetailPage.tsx` |
| 500 | `src/pages/orders/OrdersPage.tsx` |
| 500 | `src/pages/quality/QualityPage.tsx` |
| 500 | `src/pages/serials/SerialsPage.tsx` |
| 5 | `src/pages/warehouses/WarehouseDetailPage.tsx` |
| 500 | `src/pages/warehouses/WarehousesPage.tsx` |
| 2000 | `src/services/fornecedorScoreService.ts` |
| 5 | `src/services/movimentacaoService.ts` |
| 500 | `src/services/receivingService.ts` |
| 2000 | `supabase/functions/_shared/notificacoes.ts` |
| 20000 | `supabase/functions/_shared/paginar.ts` |
| 20000 | `supabase/functions/abc-analysis/index.ts` |
| 1 | `supabase/functions/agv-dispatch/index.ts` |
| 1 | `supabase/functions/alert-monitor/index.ts` |
| 5000 | `supabase/functions/alert-pending-orders/index.ts` |
| 5000 | `supabase/functions/backend-health/index.ts` |
| 50000 | `supabase/functions/backup-database/index.ts` |
| 2 | `supabase/functions/carrier-track/index.ts` |
| 500 | `supabase/functions/cron-weekly/index.ts` |
| 1 | `supabase/functions/cycle-count/index.ts` |
| 5000 | `supabase/functions/db-alert-monitor/index.ts` |
| 50 | `supabase/functions/demand-forecast/index.ts` |
| 2000 | `supabase/functions/generate-pdf-report/index.ts` |
| 5000 | `supabase/functions/generate-pdf-report/index.ts` |
| 1 | `supabase/functions/health-check/index.ts` |
| 1 | `supabase/functions/integration-credenciais/index.ts` |
| 1 | `supabase/functions/integration-ifood/index.ts` |
| 1 | `supabase/functions/inventory-count/index.ts` |
| 1 | `supabase/functions/inventory-reconcile/index.ts` |
| 20 | `supabase/functions/inventory-reconcile/index.ts` |
| 20 | `supabase/functions/inventory-snapshot/index.ts` |
| 50 | `supabase/functions/inventory-sync/index.ts` |
| 20 | `supabase/functions/inventory-valuation/index.ts` |
| 1 | `supabase/functions/kpi-calculator/index.ts` |
| 20 | `supabase/functions/kpi-calculator/index.ts` |
| 1 | `supabase/functions/location-utilization/index.ts` |
| 5000 | `supabase/functions/metrics/index.ts` |
| 1 | `supabase/functions/nfe-correct/index.ts` |
| 1 | `supabase/functions/nfe-manifest/index.ts` |
| 5000 | `supabase/functions/notifications/index.ts` |
| 20 | `supabase/functions/packing-repack/index.ts` |
| 20 | `supabase/functions/packing-split/index.ts` |
| 200 | `supabase/functions/picking-batch/index.ts` |
| 1 | `supabase/functions/picking-confirm/index.ts` |
| 20 | `supabase/functions/previsao-demanda/index.ts` |
| 50 | `supabase/functions/process-queue/index.ts` |
| 20 | `supabase/functions/process-sales-order/index.ts` |
| 1 | `supabase/functions/queue-add/index.ts` |
| 1 | `supabase/functions/rate-limit/index.ts` |
| 1 | `supabase/functions/rate-limiter/index.ts` |
| 1 | `supabase/functions/receive-purchase-order/index.ts` |
| 1 | `supabase/functions/receiving-putaway/index.ts` |
| 20 | `supabase/functions/release-stock/index.ts` |
| 1000 | `supabase/functions/reports/index.ts` |
| 5000 | `supabase/functions/reports/index.ts` |
| 50000 | `supabase/functions/reports/index.ts` |
| 20 | `supabase/functions/reserve-stock/index.ts` |
| 1 | `supabase/functions/scheduler-daily-tasks/index.ts` |
| 200 | `supabase/functions/scheduler-reports/index.ts` |
| 1 | `supabase/functions/shipping-cancel/index.ts` |
| 100 | `supabase/functions/shipping-track-webhook/index.ts` |
| 500 | `supabase/functions/stock-alert/index.ts` |
| 1000 | `supabase/functions/stock-movement/index.ts` |
| 1 | `supabase/functions/sync-external-api/index.ts` |
| 50 | `supabase/functions/sync-inventory/index.ts` |
| 1 | `supabase/functions/validate-ean/index.ts` |
| 20 | `supabase/functions/warehouse-metrics/index.ts` |
| 20 | `supabase/functions/wave-split/index.ts` |
| 1 | `supabase/functions/webauthn-register-verify/index.ts` |
| 2000 | `supabase/migrations/_history/20261206090000_F343_dashboard_agregados.sql` |
| 50 | `supabase/migrations/_history/20261206090000_F343_dashboard_agregados.sql` |

## I. Regras implícitas em mensagens de erro/validação

| Mensagem | Arquivo |
|---|---|
| [ESTOKI] Build sem as envs do Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).  | `vite.config.ts` |
| [ESTOKI] CSP ausente no vercel.json ou index.html sem meta charset. | `vite.config.ts` |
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
| CODIGOS sem chave em ${ENVELOPE} | `scripts/gen-openapi.mjs` |
| nao achei CODIGOS em ${ENVELOPE} | `scripts/gen-openapi.mjs` |
| ${msg}: esperado ${JSON.stringify(b)} obtido ${JSON.stringify(a)} | `scripts/ai-context/cenarios.mjs` |
| ${metodo} ${caminho} -> ${r.status} | `scripts/ci/actions-kpi.mjs` |
| PR sem headRefName | `scripts/ci/branch-podaveis.mjs` |
| a lista de PRs abertas não é um array | `scripts/ci/branch-podaveis.mjs` |
| a lista de PRs abertas veio cheia (${dados.length} >= limite ${limite}); pode haver PR que não veio | `scripts/ci/branch-podaveis.mjs` |
| argumento inválido: ${chave} | `scripts/ci/branch-podaveis.mjs` |
| falta --${obrigatorio} | `scripts/ci/branch-podaveis.mjs` |
| gh mock não coberto: ${method} ${path} | `scripts/ci/issue-rotativa.unit.mjs` |
| ${ARQUIVO} nao tem entrada em PENDENCIAS (nada foi lido nem aplicado) | `scripts/db-audit/aplicar-pendentes.mjs` |
| ${faltando.length} pendentes: aplique uma por vez, com o campo arquivo (nada foi aplicado):  | `scripts/db-audit/aplicar-pendentes.mjs` |
| Management API ${caminho} respondeu HTTP ${res.status}: ${limpo.slice(0, 900)} | `scripts/db-audit/aplicar-pendentes.mjs` |
| colunas ausentes no banco: aplicar criaria objeto quebrado (nada foi aplicado) | `scripts/db-audit/aplicar-pendentes.mjs` |
| continua pendente depois de aplicar: ${restou.map((p) => p.arquivo).join( | `scripts/db-audit/aplicar-pendentes.mjs` |
| dependencias ausentes para ${p.arquivo}: ${deps.join( | `scripts/db-audit/aplicar-pendentes.mjs` |
| este script so confere. Para aplicar, entre com a migration na main e use o workflow  | `scripts/db-audit/aplicar-pendentes.mjs` |
| migration sem entrada em PENDENCIAS (nunca seria lida nem aplicada): ${semEntrada.join( | `scripts/db-audit/aplicar-pendentes.mjs` |
| modo aplicar so roda da main; este disparo veio de ${process.env.GITHUB_REF \|\|  | `scripts/db-audit/aplicar-pendentes.mjs` |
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
| Não foi possível consultar os SKUs: ${erro?.message ??  | `src/components/ImportExport/ImportSection.tsx` |
| Número do lote e SKU do produto são obrigatórios | `src/components/ImportExport/ImportSection.tsx` |
| Produto SKU  | `src/components/ImportExport/ImportSection.tsx` |
| SKU e nome são obrigatórios | `src/components/ImportExport/ImportSection.tsx` |
| >             {errors.email}           </p>         )}       </div>       <div className= | `src/components/auth/LoginForm.tsx` |
| >             {errors.password}           </p>         )}       </div>       <Button         type= | `src/components/auth/LoginForm.tsx` |
|        aria-live= | `src/components/common/AsyncStates.tsx` |
|  className= | `src/components/common/GlobalSearchDialog.tsx` |
|  className= | `src/components/common/ProdutoSearchSelect.tsx` |
| Erro ao salvar filtro | `src/components/common/SavedFiltersManager.tsx` |
| Não autenticado | `src/components/common/SavedFiltersManager.tsx` |
| Erro ao sincronizar dados | `src/components/common/WMSStatusBadge.tsx` |
|  className= | `src/components/compras/PedidoCompraDialog.tsx` |
| Erro ao salvar assinatura. Tente novamente. | `src/components/conferencia/AssinaturaConferenciaDialog.tsx` |
| Erro ao conectar | `src/components/conferencia/BalancaCard.tsx` |
| Nenhuma divergência no filtro atual para exportar | `src/components/divergencias/DivergenciasDetalhes.tsx` |
| Erro ao gerar PDF | `src/components/etiquetas/GeradorEtiquetas.tsx` |
| Erro ao processar compra. | `src/components/gamificacao/GamificacaoLoja.tsx` |
| Não foi possível carregar o histórico de compras. | `src/components/gamificacao/GamificacaoLoja.tsx` |
| Pontos insuficientes! | `src/components/gamificacao/GamificacaoLoja.tsx` |
|  className= | `src/components/inventario/InventarioConfigTab.tsx` |
| Configuração inválida | `src/components/inventario/InventarioConfigTab.tsx` |
| Erro ao salvar | `src/components/inventario/InventarioConfigTab.tsx` |
| Nome é obrigatório | `src/components/inventario/NovoCicloDialog.tsx` |
|                  initial={{ scale: 0 }}                 animate={{ scale: 1 }}                 exit={{ scale: 0 }}                 className= | `src/components/kpis/AlertIndicator.tsx` |
| Erro ao criar onda | `src/components/ondas/NovoOndaDialog.tsx` |
| Nenhum código de onda livre nas 5 tentativas | `src/components/ondas/NovoOndaDialog.tsx` |
| Onda criada, mas não foi possível vincular as tarefas pendentes. | `src/components/ondas/NovoOndaDialog.tsx` |
| Arquivo vazio ou sem dados válidos. | `src/components/produtos/BulkImportDialog.tsx` |
| Por favor, selecione um arquivo CSV. | `src/components/produtos/BulkImportDialog.tsx` |
| Saldo grande demais para somar de uma vez | `src/components/produtos/ProductCardGrid.tsx` |
| Erro no OCR:  | `src/components/scanner/ScannerOCR.tsx` |
| Imagem de ${(file.size / 1024 / 1024).toFixed(1)} MB continua acima de ${             LIMITE_IMAGEM_BYTES / 1024 / 1024           } MB depois de otimizada | `src/components/scanner/ScannerOCR.tsx` |
| Nao foi possivel gerar os codigos: ${erro} | `src/components/security/CodigosDeRecuperacao.tsx` |
| O codigo tem 10 caracteres. | `src/components/security/CodigosDeRecuperacao.tsx` |
| O navegador bloqueou a copia. Selecione os codigos manualmente. | `src/components/security/CodigosDeRecuperacao.tsx` |
| Erro ao atualizar dispositivo | `src/components/security/DeviceManagement.tsx` |
| Erro ao remover dispositivo | `src/components/security/DeviceManagement.tsx` |
| Erro ao remover método de autenticação | `src/components/security/MFASettings.tsx` |
| É preciso estar logado com e-mail para verificar a passkey | `src/components/security/PasskeySettings.tsx` |
| Não é possível alterar permissões do Administrador | `src/components/security/PermissionsManager.tsx` |
| Ative as notificações primeiro | `src/components/security/SecurityAlerts.tsx` |
| Notificação ativada, mas o registro no servidor falhou | `src/components/security/SecurityAlerts.tsx` |
| Informe o cliente | `src/components/trocas-page/NovoRegistroDialog.tsx` |
| Informe o numero do pedido | `src/components/trocas-page/NovoRegistroDialog.tsx` |
| Informe o produto | `src/components/trocas-page/NovoRegistroDialog.tsx` |
| Quantidade deve ser um numero inteiro maior que zero | `src/components/trocas-page/NovoRegistroDialog.tsx` |
| Valor unitario deve ser um numero maior ou igual a zero | `src/components/trocas-page/NovoRegistroDialog.tsx` |
|  className={cn(alertVariants({ variant }), className)} {...props} /> )); Alert.displayName =  | `src/components/ui/alert.tsx` |
| useChart must be used within a <ChartContainer /> | `src/components/ui/chart.tsx` |
| useFormField should be used within <FormField> | `src/components/ui/form.tsx` |
| ; import { Button } from  | `src/components/wms/ReorderAlert.tsx` |
| useApp must be used within AppProvider | `src/contexts/AppContext.tsx` |
| useAuth must be used within an AuthProvider | `src/contexts/AuthContext.tsx` |
| Não foi possível marcar como lida | `src/contexts/NotificationContext.tsx` |
| Não foi possível marcar todas como lidas | `src/contexts/NotificationContext.tsx` |
| useNotifications must be used within a NotificationProvider | `src/contexts/NotificationContext.tsx` |
| useTenant precisa estar dentro de <TenantProvider> | `src/contexts/TenantContext.tsx` |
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
| Falha ao criar posição | `src/features/inventory/hooks/useEstoque.ts` |
| ID não fornecido | `src/features/inventory/hooks/useEstoque.ts` |
| Erro ao realizar atualização em massa | `src/features/inventory/pages/EstoquePage.tsx` |
| Nenhuma posicao para exportar | `src/features/inventory/pages/EstoquePage.tsx` |
| Resposta de regras de ponto de pedido inválida | `src/features/inventory/services/regraPontoPedidoService.ts` |
|  className= | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| ; import type { ResultadoRota } from  | `src/features/picking/components/RotaColetaResultado.tsx` |
| Erro ao atualizar tarefa: ${err.message} | `src/features/picking/hooks/usePicking.ts` |
| Código escaneado não corresponde ao produto da tarefa | `src/features/picking/pages/PickingPage.tsx` |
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
| Falha ao priorizar as triagens selecionadas | `src/features/quality/pages/TriagemPage.tsx` |
| Conserto precisa de lote ou produto para rastrear a origem | `src/features/quality/services/consertoService.ts` |
|  className= | `src/features/receiving/components/CompararNotas.tsx` |
|        className= | `src/features/receiving/components/ComprasSemLote.tsx` |
|  className= | `src/features/receiving/components/ComprasSemLote.tsx` |
| Cadastre os produtos antes de importar. SKUs sem cadastro: ${desconhecidos.join( | `src/features/receiving/components/ImportarNFDialog.tsx` |
| Erro ao importar NF-e:  | `src/features/receiving/components/ImportarNFDialog.tsx` |
|  className= | `src/features/receiving/components/PerguntaNotaRepetida.tsx` |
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
| ${total - concluidos} de ${total} itens ainda estão sem entrega registrada.  | `src/features/shipping/services/shippingService.ts` |
| Adicione ao menos um item ao romaneio antes de confirmar | `src/features/shipping/services/shippingService.ts` |
| Este romaneio não pode ser cancelado | `src/features/shipping/services/shippingService.ts` |
| Nao autenticado | `src/features/shipping/services/shippingService.ts` |
| Romaneio alterado por outro usuário; recarregue a lista e tente de novo | `src/features/shipping/services/shippingService.ts` |
| Romaneio já foi alterado por outro usuário; tente novamente | `src/features/shipping/services/shippingService.ts` |
| Romaneio nao encontrado | `src/features/shipping/services/shippingService.ts` |
| Romaneio não encontrado | `src/features/shipping/services/shippingService.ts` |
| So e possivel adicionar itens em romaneios no estado rascunho | `src/features/shipping/services/shippingService.ts` |
| So e possivel remover itens de romaneios no estado rascunho | `src/features/shipping/services/shippingService.ts` |
| Somente romaneios em rascunho podem ser confirmados | `src/features/shipping/services/shippingService.ts` |
| O tempo tem de ser maior que zero minutos. | `src/features/wms/services/temposService.ts` |
| Nenhum volume com o código ${codigoBipado}. Confira a etiqueta. | `src/features/wms/services/volumesService.ts` |
| O código bipado é do volume ${volume.codigo}, não do volume selecionado. | `src/features/wms/services/volumesService.ts` |
| Erro ao solicitar ajuste | `src/hooks/useAdjustments.ts` |
| Não foi possível mudar o status do ajuste | `src/hooks/useAdjustments.ts` |
| Usuário não autenticado | `src/hooks/useAdjustments.ts` |
| Falha ao registrar auditoria: ${error instanceof Error ? error.message : String(error)} | `src/hooks/useAuditLog.ts` |
| Aguarde estabilização | `src/hooks/useBalanca.ts` |
| Erro: ${msg} | `src/hooks/useBalanca.ts` |
| Navegador não suporta conexão serial | `src/hooks/useBalanca.ts` |
| Nenhuma leitura | `src/hooks/useBalanca.ts` |
| ${table} nao permite exclusao em massa: essa tabela guarda historico. Arquive em vez de excluir. | `src/hooks/useBulkActions.ts` |
| Erro ao atualizar: ${error.message} | `src/hooks/useBulkActions.ts` |
| Erro ao duplicar: ${error.message} | `src/hooks/useBulkActions.ts` |
| Erro ao excluir: ${error.message} | `src/hooks/useBulkActions.ts` |
| Erro ao restaurar: ${error.message} | `src/hooks/useBulkActions.ts` |
| Erro na exclusão em massa | `src/hooks/useCRUD.ts` |
| Não foi possível gerar novos desafios | `src/hooks/useDesafiosDiarios.ts` |
| Erro ao enviar alerta: ${mensagem} | `src/hooks/useDivergencias.ts` |
| Erro ao duplicar: ${error.message} | `src/hooks/useDuplicate.ts` |
| Registro não encontrado | `src/hooks/useDuplicate.ts` |
| CEP sem cidade | `src/hooks/useEnderecoPorCep.ts` |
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
| Não foi possível concluir a ação | `src/hooks/usePutaway.ts` |
| ${depois} movimentação(ões) sem conexão ainda não foram enviadas. Confira em Modo Offline antes de lançar de novo. | `src/hooks/useReenvioFilaOffline.ts` |
| Erro ao salvar filtro: ${error.message} | `src/hooks/useSavedFilters.ts` |
| Usuário não autenticado | `src/hooks/useSavedFilters.ts` |
| Imagem de ${(file.size / 1024 / 1024).toFixed(1)} MB excede o limite de ${             LIMITE_IMAGEM_BYTES / 1024 / 1024           } MB | `src/hooks/useScanner.ts` |
| Nenhum resultado do OCR | `src/hooks/useScanner.ts` |
| Erro ao remover: ${error.message} | `src/hooks/useSoftDelete.ts` |
| Erro ao restaurar: ${error.message} | `src/hooks/useSoftDelete.ts` |
| Nenhuma filial selecionada para a tarefa | `src/hooks/useTarefas.ts` |
| Tarefa com status  | `src/hooks/useTarefas.ts` |
| Arquivo nao aceito | `src/hooks/useTriagemFotos.ts` |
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
| … +576 linhas — lista completa em `context.json` | |

## J. Controle de acesso no código (checagens de perfil/permissão)

| Valor comparado | Arquivo |
|---|---|
| `supervisor` | `src/components/compras/FornecedoresPainel.tsx` |
| `denied` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `granted` | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| `admin` | `src/components/layout/SidebarContent.tsx` |
| `supervisor` | `src/components/ocupacao/SituacaoEndereco.tsx` |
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
| `admin` | `src/contexts/NotificationContext.tsx` |
| `supervisor` | `src/contexts/NotificationContext.tsx` |
| `supervisor` | `src/features/analytics/pages/ABCAnalysisPage.tsx` |
| `admin` | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `supervisor` | `src/features/receiving/pages/RecebimentoPage.tsx` |
| `supervisor` | `src/hooks/useDistribuicaoTarefas.ts` |
| `admin` | `src/hooks/useInventarioConfig.ts` |
| `admin` | `src/hooks/useNotificationOperations.ts` |
| `supervisor` | `src/hooks/useNotificationOperations.ts` |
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
| `admin` | `src/pages/TemposSetor.tsx` |
| `supervisor` | `src/pages/TemposSetor.tsx` |
| `p` | `src/pages/admin/RolesPage.tsx` |
| `perm` | `src/pages/admin/RolesPage.tsx` |
| `role` | `src/pages/admin/RolesPage.tsx` |
| `roleId` | `src/pages/admin/RolesPage.tsx` |
| `supervisor` | `src/pages/notifications/NotificationsPage.tsx` |
| `operador` | `src/pages/orders/OrderDetailPage.tsx` |
| `supervisor` | `src/pages/orders/OrderDetailPage.tsx` |
| `admin` | `src/pages/profile/ProfilePage.tsx` |
| `supervisor` | `src/pages/profile/ProfilePage.tsx` |
| `admin` | `src/pages/putaway/PutawayPage.tsx` |
| `supervisor` | `src/pages/putaway/PutawayPage.tsx` |
| `assistant` | `supabase/functions/_shared/ai-provider.ts` |
| `system` | `supabase/functions/_shared/ai-provider.ts` |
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
| `admin` | `supabase/migrations/20261223190000_SEC_audit_log_tenant_e_insert.sql` |
| `admin` | `supabase/migrations/20261224140000_SEC_filial_isolation_locations.sql` |
| `admin` | `supabase/migrations/20261229100000_F124_concluir_tarefa_armazenagem.sql` |
| `supervisor` | `supabase/migrations/20261229100000_F124_concluir_tarefa_armazenagem.sql` |
| `admin` | `supabase/migrations/20270105100000_LOTE1_recebimento_e_conferencia.sql` |
| `operador` | `supabase/migrations/20270105100000_LOTE1_recebimento_e_conferencia.sql` |
| `supervisor` | `supabase/migrations/20270105100000_LOTE1_recebimento_e_conferencia.sql` |
| `admin` | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `operador` | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `supervisor` | `supabase/migrations/20270105105000_ARMAZENAGEM_nao_baixa_saldo_do_lote.sql` |
| `admin` | `supabase/migrations/20270105120000_LOTE3_movimentacao_de_estoque.sql` |
| `supervisor` | `supabase/migrations/20270105120000_LOTE3_movimentacao_de_estoque.sql` |
| `admin` | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `operador` | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `supervisor` | `supabase/migrations/20270105200000_E356_chegada_do_material.sql` |
| `admin` | `supabase/migrations/20270105210000_ARMAZENAGEM_cancelar_com_motivo.sql` |
| `supervisor` | `supabase/migrations/20270105210000_ARMAZENAGEM_cancelar_com_motivo.sql` |
| `admin` | `supabase/migrations/20270105220000_INVENTARIO_ciclo_gera_contagens.sql` |
| `supervisor` | `supabase/migrations/20270105220000_INVENTARIO_ciclo_gera_contagens.sql` |
| `admin` | `supabase/migrations/20270105225000_INVENTARIO_hora_do_servidor.sql` |
| `supervisor` | `supabase/migrations/20270105225000_INVENTARIO_hora_do_servidor.sql` |
| `admin` | `supabase/migrations/20270204010000_E314_movimento_sem_lote_de_prova.sql` |
| `admin` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261226090000_F365_tenant_restrictivo_pagamentos_membros.sql` |
| `admin` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261226110000_F313_move_stock_saldo_todos_eventos.sql` |
| `supervisor` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261226110000_F313_move_stock_saldo_todos_eventos.sql` |
| `admin` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261229190000_F291_nfe_item_fracionado_e_conferencia.sql` |
| `supervisor` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261229190000_F291_nfe_item_fracionado_e_conferencia.sql` |
| `admin` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261230120000_SEC_movimentacao_produto_exige_papel.sql` |
| `operador` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261230120000_SEC_movimentacao_produto_exige_papel.sql` |
| `supervisor` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20261230120000_SEC_movimentacao_produto_exige_papel.sql` |
| `admin` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `operador` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `supervisor` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120000_F291_lote_entra_e_saldo_na_conferencia.sql` |
| `admin` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120001_F291_import_nfe_lote_previsto.sql` |
| `supervisor` | `supabase/migrations/_archived/2026-12-27-nunca-aplicadas/20270102120001_F291_import_nfe_lote_previsto.sql` |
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
| `admin` | `supabase/rollbacks/20270204010000_E314_movimento_sem_lote_de_prova.volta.sql` |

## K. Testes como especificação (2453 testes em 404 arquivos — nomes completos em `context.json`)

| Arquivo | Testes | Exemplos do que o sistema DEVE fazer |
|---|---|---|
| `supabase/functions/_shared/promo-tarefas/contrato.test.ts` | 75 | o registro tem os 98 contratos da espinha e dos acrescimos · cada contrato diz quem e o dono e para quem vai · tipo ou versao sem contrato registrado levanta erro (nunca passa calado) · pedido.criado com todos os ids e aprovado … |
| `src/lib/__tests__/sentryPrivacidade.test.ts` | 45 | mascararTexto · troca e-mail, CPF, telefone e token por marcadores · esconde o valor da chave em erro do Postgres, qualquer que seja a coluna · bateria de cenários: dado de pessoa nunca passa … |
| `supabase/functions/_shared/promo-tarefas/horasUteis.test.ts` | 30 | somarDiasUteis / subtrairDiasUteis: fim de semana não conta: sexta + 1 = segunda; sábado + 1 = segunda · somarDiasUteis / subtrairDiasUteis: feriado no meio da semana é pulado · somarDiasUteis / subtrairDiasUteis: feriado na sexta + na segunda: quinta + 1 = terça · somarDiasUteis / subtrairDiasUteis: virada de ano: 31/12 + 1 = 02/01 com 01/01 feriado … |
| `supabase/functions/_shared/promo-tarefas/contrato.endpoints.test.ts` | 28 | tarefas-api válido: listar e atualizar passam, com resposta de forma fixa · tarefas-api válido: desde_seq ausente, negativo ou texto vira 0 (como sempre foi) · tarefas-api válido: chave fora do contrato é descartada, não recusada · tarefas-api: acao ausente, null, tipo errado, vazia ou desconhecida → 422 acao_desconhecida … |
| `supabase/functions/_shared/promo-tarefas/envelope.test.ts` | 25 | lerChaves: vazio nao devolve chave nenhuma (fail-closed) · lerChaves: formato v1 (texto e virgula) continua valendo · lerChaves: JSON com nomes · lerChaves: JSON por sistema vira sistema.nome … |
| `src/features/picking/pages/__tests__/PickingPage.fluxo.test.tsx` | 20 | PickingPage — fluxo de coleta · U-148: ordena a fila por prioridade e depois pela rota (corredor numerico) · U-148: mostra a proxima posicao da rota no card · U-014: iniciar a tarefa navega para a URL da execucao … |
| `src/features/receiving/components/__tests__/AcoesDaChegada.test.tsx` | 20 | AcoesDaChegada · operador registra a chegada completa · chegada parcial obriga dizer se o resto vem · sem nota e  … |
| `src/lib/edge/__tests__/invoke.test.ts` | 20 | invokeFn · devolve o corpo quando não há erro · lança EdgeValidationError com os campos do 422 · lança EdgeHttpError quando o corpo não tem campos … |
| `supabase/functions/_shared/promo-tarefas/chaveNegocio.test.ts` | 20 | todo formato declarado no registro é legível por este módulo · os 4 formatos do plano estão declarados nos tipos certos · formato mal escrito é recusado, não compilado em silêncio · {ciclo} e {k} só aceitam número; {id} aceita uuid e código … |
| `src/lib/__tests__/fornecedorScore.test.ts` | 19 | calcularScoreFornecedor · sem entregas não inventa score · penaliza atraso médio em dobro sobre a conformidade · usa o valor absoluto do desvio (adiantamento também é desvio) … |
| `scripts/db-audit/check-catalog-fresh.test.mjs` | 18 | aceita conjuntos identicos em ordem diferente · falha quando surge coluna nova no banco · falha quando o tipo de uma coluna muda · falha quando a nulabilidade de uma coluna muda … |
| `src/features/picking/services/pickingService.test.ts` | 18 | pickingService · getTasks normaliza produto/posição ausentes · getTasks propaga erros do banco · getTasks filtra por warehouse_id quando a filial vem do chamador … |
| `src/lib/csv.test.ts` | 18 | parseCsv · quebra CSV simples · mantem virgula dentro de campo entre aspas · trata aspas escapadas como aspas literal … |
| `src/features/quality/services/__tests__/triagemConclusao.test.ts` | 17 | RB-100 · regras da conclusao da triagem · inclui os 5 motivos que faltavam no Bitrix · deriva aprovado, aprovado parcial e reprovado das quantidades · aceita triagem com 2 grupos de reprovacao e liberada ate o aprovado … |
| `src/lib/__tests__/export.test.ts` | 17 | rowsToCSV · escapa aspas duplas dobrando o caractere dentro das aspas · escapa virgula, ponto e virgula e quebra de linha · neutraliza formula ao abrir no Excel … |
| `src/lib/validations/__tests__/cadastros.test.ts` | 16 | cnpjValido / cpfValido · aceita CNPJ e CPF com dígito verificador correto · recusa dígito verificador errado, sequência repetida e tamanho inválido · armazemSchema … |
| `scripts/db-audit/check-grants-fresh.test.mjs` | 15 | aceita baselines identicas · ignora mudanca so em metadados (generated_at/note/how_to_regenerate) · falha quando um grant novo aparece no banco (anon_execute) · falha quando um grant e removido do banco (anon_table_select) … |
| `scripts/db-audit/check-manifest-fresh.test.mjs` | 15 | aceita manifesto identico apesar da ordem e do generated_at · detecta objeto novo na secao  · detecta alteracao de default pelo hash · detecta constraint removida do banco … |
| `src/features/quality/services/__tests__/consertoService.test.ts` | 15 | validarResultado · aceita recuperação parcial que fecha a conta · recusa soma acima do que entrou no setor · recusa resultado vazio … |
| `src/services/__tests__/fornecedorScoreService.test.ts` | 15 | calcularMetricasPorFornecedor · só mede pontualidade nos lotes que têm previsão de chegada · conta divergência pelo status do lote · agrupa triagens por lote e trata conserto/reprovado como problema … |
| `src/hooks/__tests__/useInventoryCount.test.ts` | 14 | agregarContagensPorSku (etapas 224/247) · soma todas as posicoes do mesmo SKU em vez de descartar as repetidas · mantem SKUs distintos separados e preserva a ordem de aparicao · descarta linhas sem produto em vez de funde-las num SKU  … |
| `scripts/db-audit/database-identity.test.mjs` | 13 | fingerprint versionado corresponde ao projeto oficial documentado · extrai project-ref do host direto sem depender de senha · extrai project-ref do usuario do pooler · rejeita host parecido que nao e Supabase Cloud … |
| `src/lib/__tests__/deepLinkEcossistema.test.ts` | 13 | normalizarTelefone · aceita celular e fixo com mascara e devolve digitos com DDI · nao duplica o 55 de um numero que ja veio com DDI · recusa numero incompleto, vazio ou nulo … |
| `supabase/functions/_shared/promo-tarefas/versionamento.test.ts` | 13 | lerData: só AAAA-MM-DD de calendário vira data; o resto some (env mal escrita não vira cabeçalho) · lerModoEnvelope: v1 (padrão), v2 e transicao; qualquer outra coisa é v1 · cabeçalhos: Deprecation @epoch (RFC 9745), Sunset em data HTTP (RFC 8594), datas mais cedo vencem · registro: a marca vale só para a versão marcada; a v2 e os outros tipos seguem em dia … |
| `src/components/alertas/__tests__/AlertasConfigTable.test.tsx` | 12 | AlertasConfigTable · mostra o limiar na unidade certa e o estado ativo de cada regra · liga e desliga a regra direto no switch · so habilita o salvar depois de mudar limiar ou severidade … |
| `src/features/quality/pages/__tests__/FormularioTriagem.etapas.test.tsx` | 12 | FormularioTriagem — etapa na URL e rascunho · U-015: sem ?etapa= comeca na fase 1 · U-015: ?etapa=2 abre direto na fase do checklist · U-015: etapa fora da faixa e limitada ao ultimo passo … |
| `src/features/shipping/services/shippingService.test.ts` | 12 | shippingService · should fetch romaneios successfully · should handle errors when fetching romaneios · should create a new romaneio … |
| `src/lib/__tests__/pedidosParados.test.ts` | 12 | regra de pedidos parados (alert-pending-orders) · calcula as horas parado arredondando para baixo · vira crítico só acima de 48h · monta alerta de alertas_historico com tenant, fonte e pedido_id … |
| `src/lib/importacao/__tests__/importacao.test.ts` | 12 | células da planilha · quantidade vazia é erro, não zero · lê código numérico do Excel, milhar com ponto e motivo com acento · pedirAjustes … |
| `src/services/__tests__/movimentacaoService.test.ts` | 12 | movimentacaoService · getAll pagina, normaliza campos aninhados e retorna total · getAll recorta por período quando dataInicio/dataFim são informadas · getAll sem período não filtra por data … |
| `src/services/__tests__/productService.test.ts` | 12 | productService.getAll · filtra a busca e a curva no banco e pagina com range · nao envia filtros quando a busca e a curva estao vazias · nao filtra por ativo quando o catalogo pede os inativos … |
| `supabase/functions/_shared/envelope.test.ts` | 12 | montarErro devolve success:false, codigo e sem details vazio · semValidacao responde 422 com details por campo · erro interno é 500, nunca 400, e não vaza a mensagem · ErroPublico mantém status e mensagem … |
| `supabase/functions/mestres-sync/contract.test.ts` | 12 | mestres-sync: contatos sao consultados em lotes de no maximo 300 ids · mestres-sync: uma URL de contatos com 300 ids cabe no limite do Singu · mestres-sync: a pagina seguinte comeca na data do cursor, para o Singu usar o indice · mestres-sync: cursor de empresa usa a data de alteracao … |
| `scripts/audit-queries.test.mjs` | 11 | listagem sem .limit() e violacao · .limit() na mesma cadeia libera · .range() tambem e teto explicito · busca por chave (.single/.maybeSingle) nao precisa de .limit() … |
| `scripts/db-audit/psql-environment.test.mjs` | 11 | separates URI parameters, preserves TLS and hides credentials in private temporary passfile · cleans the exact temporary password file on child failure · IPv6, escaped usernames/databases and empty password preserve libpq semantics · rejects URI overrides/ambiguous options: ${query.split( … |
| `src/components/auth/__tests__/ProtectedRoute.test.tsx` | 11 | ProtectedRoute · libera o conteudo quando o papel esta na lista permitida · manda para /unauthorized com o papel exigido quando o papel nao esta na lista · papel indefinido fica na tela de recurso, sem ir para /unauthorized … |
| `src/lib/edge/__tests__/contracts.test.ts` | 11 | CONTRATOS_CLIENTE · espelha o header do registry da edge · aponta para um contrato que existe na edge · devolve undefined para função sem contrato versionado … |
| `src/lib/navigation/__tests__/breadcrumbLabels.test.ts` | 11 | montarCrumbs · resolve rotulo de rota conhecida e nao deixa a atual como link · mascara segmento identificador como Detalhes · titulo publicado pela tela vence o mapa e o mascaramento … |
| `src/services/__tests__/inventoryService.test.ts` | 11 | inventoryService.updateStatus · grava status_anterior e o operador no log (F404) · grava o log mesmo sem operador (operador_id nulo) · recusa liberar posicao que ainda tem saldo (E-141) … |
| `src/services/__tests__/qualityService.test.ts` | 11 | qualityService · getAll retorna lista · getAll lança erro do banco · create injeta data_inicio ISO … |
| `supabase/functions/_shared/promo-tarefas/assinatura.compativel.test.ts` | 11 | dialeto do kit: carimbo + corpo · dialeto do corpo só passa no modo transicao · aceita hex cru, sem o prefixo sha256= · recusa corpo alterado nos dois dialetos … |
| `scripts/gen-openapi.test.mjs` | 10 | adiciona 422 so onde ha requestBody · cria os schemas do envelope · Error documenta o envelope real, nao o inventado antes · remove FieldError: o envelope real nao tem array de field … |
| `scripts/db-audit/aplicar-pendentes.test.mjs` | 10 | aplicar fora do fluxo oficial e recusado sem falar com o banco · conferir continua livre, e o fluxo oficial na main continua aplicando · o workflow oficial disparado de outro ramo nao aplica · versao que o ledger ja carimba nao e reaplicada, mesmo com o objeto ausente … |
| `scripts/lib/seguranca-processo.test.mjs` | 10 | resolverExecutavel devolve caminho absoluto existente igual ao do shell · resolverExecutavel lanca para comando inexistente · estaDentro aceita a raiz e subpastas · estaDentro recusa  … |
| `src/features/analytics/hooks/__tests__/useCurvaABC.test.tsx` | 10 | useCurvaABC · classifica pelo acumulado de movimento em 80/15/5, nao por faixas absolutas · deixa tudo em C quando nao houve movimento, em vez de forcar uma reparticao · ordena por giro: produto pesado e parado nao vira classe A … |
| `src/features/analytics/hooks/__tests__/useOperationalLive.test.tsx` | 10 | useOperationalLive — contagens no servidor (E-155) · deriva os KPIs dos counts, não das linhas baixadas · sem evento no dia, acuracidade e aprovação ficam nulas em vez de 100% · faz 16 contagens head:true e só 2 selects de atividade … |
| `src/features/inventory/pages/__tests__/EstoqueSegurancaPage.test.tsx` | 10 | EstoqueSegurancaPage · lista produtos abaixo do ponto com a quantidade sugerida · mostra estado vazio quando nada está abaixo do ponto · avisa quantos produtos estão sem giro mensal … |
| `src/hooks/__tests__/useBackNavigation.test.tsx` | 10 | useBackNavigation · sem history.state (aba aberta direto na URL) sobe para o pai da rota · com idx=0 (primeira entrada da sessao) nao chama navigate(-1) · com idx=3 volta pelo historico, sem recalcular pai … |
| `src/hooks/__tests__/useNavigationShortcuts.test.tsx` | 10 | useNavigationShortcuts · navega com Alt+H quando o foco esta fora de campos · nao captura mais Ctrl+letra nem Cmd+letra, que pertencem ao navegador · nao dispara enquanto o usuario digita em input … |
| `src/services/__tests__/batchService.test.ts` | 10 | batchService · createBatch grava apenas status do enum do banco · updateQuantity zera o lote sem marcar como cancelado · updateQuantity recusa deixar o lote negativo … |
| `src/services/__tests__/distribuicaoTarefasService.test.ts` | 10 | distribuicaoTarefasService · listarOperadores chama picking-assign (listar_operadores) e valida a resposta · listarOperadores devolve o mapa de responsáveis e envia a filial quando existe · atribuirTarefa e distribuirAutomaticamente enviam warehouse_id só com filial … |
| `src/services/__tests__/gamificacaoService.test.ts` | 10 | gamificacaoService.addXP · grava o historico com as colunas reais da tabela · nao devolve false quando o historico falha depois do saldo gravado · gamificacaoService.checkConquistas … |
| `src/services/__tests__/quantidadeDaOcorrencia.test.ts` | 10 | lerQuantidade · recusa campo vazio em vez de virar zero · aceita peca inteira e positiva · recusa zero, negativo e fracao … |
| `src/test/headers-seguranca.test.ts` | 10 | headers de seguranca no vercel.json · envia HSTS com validade longa · desliga DNS prefetch e mantem nosniff · bloqueia enquadramento e limita referrer e permissoes … |
| `scripts/db-audit/psql-safe.test.mjs` | 9 | forwards flags/args to psql without the connection string in argv · propagates psql stdin (heredoc), stdout and stderr, and its exit code · propagates a non-zero psql exit code unchanged · derives PGHOST/PGPORT/PGUSER/PGDATABASE/PGPASSFILE from DESTINO_URL and never leaks DESTINO_URL to the child … |
| `src/components/common/__tests__/LeaveGuard.test.tsx` | 9 | LeaveGuard sem data router (<BrowserRouter>, que e o que o app usa) · renderiza sem lancar, com e sem alteracao pendente · nao derruba a tela que o monta · protege F5 e fechar a aba: beforeunload registrado e pedindo confirmacao … |
| `src/contexts/__tests__/TenantContext.test.tsx` | 9 | TenantContext · cai na primeira filial quando nada foi persistido · troca de filial persiste e volta do localStorage · id persistido que saiu da lista cai na primeira filial, nao trava a tela … |
| `src/features/analytics/hooks/__tests__/useRealtimeKPIs.test.tsx` | 9 | useRealtimeKPIs · assina as nove tabelas de KPI · invalida as chaves reais quando %s muda · nao invalida chaves inexistentes (bug do E-154) … |
| `src/features/inventory/__tests__/enderecamento.test.ts` | 9 | parsePosicaoCodigo · lê o código padrão rua/nível/coluna · lê o código de porta-palete · cai no padrão seguro quando o código não bate … |
| `src/features/shipping/services/__tests__/shippingService.transicoes.test.ts` | 9 | shippingService — transicoes de status (V12) · recusa entregar de novo um romaneio ja entregue · recusa pular do cancelado para em transito · confirma a transicao permitida confirmado -> em_transito … |
| `src/hooks/__tests__/useDistribuicaoTarefas.test.tsx` | 9 | useDistribuicaoTarefas · supervisor/admin carrega a lista de operadores · com filial atual, lista, atribui e distribui enviando warehouse_id · expõe o mapa de responsáveis (admin/supervisor) separado dos operadores elegíveis … |
| `src/hooks/__tests__/useNotificationOperations.test.ts` | 9 | useNotificationOperations — linha afetada no UPDATE de lida · markAsRead propaga erro quando notificacoes e alertas_historico afetam 0 linhas · markAsRead resolve sem cair no fallback quando notificacoes afeta 1 linha · markAsRead cai no fallback de alertas_historico e resolve quando esse afeta 1 linha … |
| `src/lib/__tests__/redirectPosLogin.test.ts` | 9 | U-036 - destino pos-login · usa o redirectTo interno que o guard montou · sem redirectTo cai na raiz · recusa destino externo (open redirect) … |
| `src/pages/admin/__tests__/CobrancasPage.test.tsx` | 9 | CobrancasPage · mostra o aviso de somente consulta · estado de carregamento · estado de erro com nova tentativa … |
| `src/pages/admin/__tests__/IntegrationsPage.test.tsx` | 9 | IntegrationsPage — badge de conexao · marca Falha quando a edge function responde mas o ERP nao (sem upstream_ok) · marca Testado agora so quando upstream_ok vem true · mostra o status HTTP do terceiro quando vem upstream_status … |
| `src/pages/putaway/__tests__/PutawayPage.test.tsx` | 9 | PutawayPage: concluir a armazenagem · recusada pelo banco: mostra o motivo e o que fazer, e a tarefa fica aberta · gravada: avisa e volta para a lista · quantidade quebrada nem chega ao banco … |
| `src/services/__tests__/ipWhitelistService.test.ts` | 9 | ipValido · aceita %s · recusa %s · ipWhitelistService … |
| `src/services/__tests__/orderService.test.ts` | 9 | orderService.updateStatus · grava o novo status e retorna a linha afetada · falha quando a RLS bloqueia (0 linhas afetadas em silêncio) · orderService.create … |
| `src/services/__tests__/pagamentosService.test.ts` | 9 | pagamentosService.listar · lê a tabela pagamentos, mais recentes primeiro, com teto de 500 · aplica status, método e origem no servidor · busca por pagador ou referência com o termo limpo … |
| `scripts/audit-zod.test.mjs` | 8 | GenericPayloadSchema citado so em comentario NAO conta como uso · GenericPayloadSchema usado de verdade continua sendo contrato vazio · import de zod por URL sobrevive a limpeza de comentario · funcao que nao le corpo fica fora da conta … |
| `scripts/contract-inventory.test.mjs` | 8 | le nome e as duas versoes com status e sunset · versao sem status declarado conta como ativa · nao le defineContract sem bloco versoes · versao duplicada e inconsistencia … |
| `scripts/ci/f153-controles-sem-nome.test.mjs` | 8 | campo sem label, aria-label nem aria-labelledby e achado · aria-label resolve · aria-labelledby resolve · Label htmlFor literal associado ao id resolve … |
| `src/components/kanban/__tests__/LoteCard.test.tsx` | 8 | LoteCard (F244 — kanban de lotes) · mostra o lote e entrega o próprio lote ao clique · não re-renderiza quando o pai re-renderiza com o mesmo lote e o mesmo handler · o botão Ver detalhes abre os detalhes uma vez só (F231) … |
| `src/components/tarefas/__tests__/DistribuicaoTarefasUI.test.tsx` | 8 | DistribuirAutomaticoDialog · mostra quantas pendentes sem operador e envia o limite digitado · bloqueia limite fora de 1..50 e o caso sem tarefas · AtribuirOperadorSelect … |
| `src/features/dashboard/hooks/__tests__/useDashboard.test.tsx` | 8 | useDashboard hook · should fetch and return dashboard metrics · monta a serie de 7 dias com os eventos reais de rastreamento (F194) · filtra entradas, saidas e triagens pelo inicio do dia local … |
| `src/features/receiving/components/__tests__/ImportarNFDialog.rpc.test.tsx` | 8 | ImportarNFDialog Ã¢â‚¬â€ etapa 207 · grava documento, itens e lotes numa unica RPC transacional · nao escreve em nfe_documents nem em lotes direto do cliente · barra a importacao quando o XML traz SKU sem cadastro, sem chamar a RPC … |
| `src/hooks/__tests__/useSwipeBack.test.tsx` | 8 | useSwipeBack · volta ao arrastar da borda esquerda além do limiar · ignora o gesto que começa longe da borda · ignora arrasto curto ou muito vertical … |
| `src/lib/__tests__/masks.test.ts` | 8 | maskDocumento · formata CPF e, passando de 11 dígitos, CNPJ · maskPhone · maskCEP … |
| `src/lib/__tests__/offlineQueue.test.ts` | 8 | fila de operacoes offline · enfileira e conta as operacoes pendentes · remove a operacao quando o PostgREST confirma · mantem a operacao quando o PostgREST devolve erro sem lancar excecao … |
| `src/lib/navigation/__tests__/sugerirRota.test.ts` | 8 | distanciaEdicao · devolve 0 para strings iguais e o tamanho quando uma e vazia · conta uma troca de caractere como distancia 1 · sugerirRota … |
| `src/lib/schemas/__tests__/pedidoFormSchema.test.ts` | 8 | podeTransicionar · permite o fluxo normal do pedido · permite cancelar antes do envio e voltar uma etapa · bloqueia pular etapas e sair de estados finais … |
| `src/pages/__tests__/GestaoTarefasDistribuicao.test.tsx` | 8 | GestaoTarefas - distribuição aos operadores · supervisor vê o operador de cada tarefa, a coluna Atribuída e o botão de distribuir · mostra o nome de responsável admin/supervisor (fora do rodízio) e rótulo neutro sem nome, nunca UUID · o seletor de uma tarefa de admin mostra o nome dele em vez de ficar vazio … |
| `supabase/functions/_shared/promo-tarefas/contrato.receptor.test.ts` | 8 | lerModoContrato: so aceita avisar e exigir; qualquer outra coisa e off · off: nada muda — corpo fora do contrato ainda entra (como antes da etapa) · avisar: entra, mas o defeito fica no log em vez de sumir · exigir: 422 com o motivo, e a caixa de entrada nao e tocada … |
| `scripts/rls-audit.test.mjs` | 7 | tabela com RLS e sem nenhuma policy reprova (etapa 109) · policy nova sem cláusula TO reprova e é nomeada com arquivo e linha (etapa 261) · policy nova FOR UPDATE sem WITH CHECK reprova (etapa 265) · passivo congelado no baseline não reprova, e comentário não conta como policy … |
| `scripts/smoke-webhooks.test.mjs` | 7 | passa quando o status esta na lista esperada · falha quando o status nao esta na lista esperada · falha quando o corpo nao traz o codigo esperado · falha quando nao ha resposta (funcao fora do ar) … |
| `src/components/ImportExport/__tests__/ExportButton.test.tsx` | 7 | ExportButton · renderiza label default  · respeita a prop disabled · exibe spinner e texto  … |
| `src/components/common/__tests__/page-states-lote7.test.ts` | 7 | estados de tela (erro + nova tentativa) — lote 7 · SecurityOverview não finge conta segura quando a consulta falha · SecurityAlerts não mostra zero alertas quando a consulta falha · DeviceManagement mostra erro dos dispositivos com nova tentativa … |
| `src/components/forms/__tests__/RichTextEditor.test.tsx` | 7 | RichTextEditor (forms) · renderiza o conteúdo inicial e a barra de formatação · botão de negrito executa o comando sem erro · barra reflete o negrito ativo no cursor (re-render por transação) … |
| `src/components/governanca/__tests__/OcorrenciasTab.test.tsx` | 7 | lerQuantidade · %o vira %o · OcorrenciasTab · sem quantidade não registra; quem não sabe diz o motivo e vai vazia … |
| `src/components/organisms/layout/__tests__/MobileNavigation.test.tsx` | 7 | MobileNavigation — acessibilidade do FAB (U-116) · fecha com clique fora e aria-expanded acompanha o estado · abre com clique, mostra o painel como dialog e aria-expanded vira true · abre com Enter no FAB … |
| `src/features/dashboard/pages/__tests__/DashboardPage.test.tsx` | 7 | DashboardPage (F416) · mostra a primeira palavra do nome do usuario · conta recebimentos aguardando e em transito no card de Aguardando · usa triagensPendentes dos KPIs no card de Triagem … |
| `src/features/inventory/services/estoqueSegurancaService.test.ts` | 7 | estoqueSegurancaService · calcular chama a edge com somente_abaixo=true (evita ~21 mil linhas) · calcular rejeita resposta fora do contrato · calcular propaga o erro da edge … |
| `src/features/receiving/__tests__/RecebimentoPagePapel.test.tsx` | 7 | RecebimentoPage — acoes de escrita por papel · nao oferece registrar nem importar para o operador, e explica o motivo · oferece registrar e importar para o supervisor · nao leva o operador a tela de conferencia pelo cartao … |
| `src/features/receiving/components/__tests__/OQueVaiChegar.test.tsx` | 7 | OQueVaiChegar · separa por prazo, e o lote sem compra não aparece como atrasado · operador não consulta as compras que não viraram lote · supervisor vê a compra sem lote e o motivo, sem o botão de tentar … |
| `src/features/wms/services/__tests__/temposService.test.ts` | 7 | temposService.minutosEmTexto · mostra horas cheias como a regra R160 escreve · mostra dias quando passa de 24 h · cai para minutos quando nao fecha hora … |
| `src/hooks/__tests__/useDraft.test.ts` | 7 | useDraft (U-128) · grava o rascunho depois do debounce e le de volta · nao grava antes do debounce · expoe o rascunho anterior sem aplica-lo e descarta quando pedido … |
| `src/hooks/__tests__/useMalhaEventos.test.tsx` | 7 | useMalhaEventos · lê o resumo pela edge eventos-painel · manda o filtro de status junto da ação saidas · só pede pendentes quando o filtro está ligado … |
| `src/hooks/useInventarioCiclico/__tests__/registrarContagem.test.ts` | 7 | registrarContagem — contagem fantasma (etapa 133) · busca o saldo real em estoque_posicao e cria a contagem quando a posicao nao tem linha no ciclo · propaga erro do select em vez de fabricar uma linha · explica o caso de dois lotes em vez de repassar o texto do PostgREST … |
| `src/lib/__tests__/monitoring.test.ts` | 7 | logError · grava uma vez por erro distinto, mas sempre reporta ao Sentry · F695: nao grava PII em audit_log · trata a mesma mensagem de origens diferentes como registros distintos … |
| `src/pages/__tests__/AjustesEstoqueLote.test.tsx` | 7 | AjustesEstoque — lote obrigatorio · nao envia ajuste sem lote escolhido · endereço com dois lotes: o pedido leva o endereço e o lote escolhidos · AjustesEstoque — aprovacao confirmada … |
| `src/pages/admin/__tests__/AutomacoesPage.test.tsx` | 7 | AutomacoesPage · mostra os totais de execucoes, falhas e sugestoes pendentes · mostra a saude dos jobs de cron e do catalogo replicado · aprova uma sugestao de reposicao … |
| `src/pages/admin/__tests__/BackupsPage.test.tsx` | 7 | BackupsPage · lista os arquivos com nome e tamanho · mostra o estado vazio quando não há backup · mostra erro com nova tentativa quando a lista falha … |
| `src/pages/customers/__tests__/CustomerDetailPage.test.tsx` | 7 | CustomerDetailPage · mostra o cadastro do cliente buscado por id · leva o telefone do cliente ao Hello e ao Zapp, nao ao aparelho de quem clica · esconde os botoes quando o telefone do cliente esta incompleto … |
| `src/pages/orders/__tests__/OrderDetailPage.test.tsx` | 7 | OrderDetailPage · mostra o pedido, o armazém vinculado e o vazio de itens · lista os itens com o progresso de atendimento · mostra estado de erro quando a consulta do pedido falha … |
| `src/pages/orders/__tests__/OrdersPage.test.tsx` | 7 | OrdersPage · carrega os pedidos do serviço e mostra a contagem real · mostra o pedido cancelado no board em vez de escondê-lo · arrastar para uma coluna válida grava o novo status … |
| `src/plugins/__tests__/registry.test.ts` | 7 | Plugin SDK · satisfiesMinVersion respeita semver simples · registra, ativa e desativa plugin · concede so as permissoes declaradas e validas … |
| `src/services/__tests__/authService.test.ts` | 7 | authService.getRole fail-closed · retorna null quando o banco falha (nao libera operador) · retorna null quando usuario nao tem role cadastrada · tenta de novo e devolve a role quando a 1a leitura falha por erro transitorio … |
| `src/services/__tests__/comprasService.test.ts` | 7 | comprasService · só deixa avançar o pedido pelo fluxo permitido · soma os itens com arredondamento de centavos · cria o pedido pela edge, sem mandar campo vazio … |
| `src/services/__tests__/pedidosParadosService.test.ts` | 7 | pedidosParadosService · chama a edge alert-pending-orders com o limite e devolve a resposta validada · usa 24h quando o limite não é informado · falha quando a resposta não tem o formato esperado (edge antiga/errada) … |
| `src/services/__tests__/receivingService.test.ts` | 7 | receivingService · getRecebimentos retorna lista ordenada · getRecebimentos propaga erro via handleReceivingError · createRecebimento aplica defaults obrigatórios … |
| `src/utils/__tests__/parseNFXML.barreira.test.ts` | 7 | parseNFeXML — barreira antes do DOMParser · recusa DOCTYPE · recusa ENTITY solta · recusa script, inclusive com espaco antes do fechamento … |
| `supabase/functions/_shared/credencial-config.test.ts` | 7 | SAP recebe o token como session_id e a base_url da configuracao · TOTVS manda token; Rappi manda api_key; Amazon manda marketplace_id · configuracao inativa ou sem segredo nao chama o terceiro · ERP sem base_url e recusado antes de sair para a rede … |
| `scripts/ci/migrations-preservadas.test.mjs` | 6 | o repositório está em dia: nada voltou, nada se perdeu · nenhuma das preservadas pode voltar com o próprio nome · versão que só existe no banco não pode ganhar arquivo na pasta · o mesmo conteúdo com outro número é recusado, mesmo com comentário ou espaço a mais … |
| `src/components/common/__tests__/PendenciasEtapa.test.tsx` | 6 | PendenciasEtapa (U-133) · nao renderiza nada sem pendencia · lista cada pendencia e pluraliza o titulo · usa o singular com uma pendencia … |
| `src/components/common/__tests__/confirmacao-destrutiva.test.tsx` | 6 | confirmacao destrutiva · nao usa confirm() nativo em nenhum arquivo de src · mantem dialogo de confirmacao nas acoes destrutivas que nao tinham · MutationCache global … |
| `src/components/common/__tests__/page-states-lote6.test.ts` | 6 | estados de tela (erro + nova tentativa) — lote 6 · AdminTelemetria mostra erro no lugar da tabela e permite tentar novamente · Etiquetas não mostra lista vazia quando a consulta falha · Integração de transportadoras sinaliza erro dos romaneios em trânsito … |
| `src/components/conferencia/__tests__/ConferenciaForm.volumes.test.tsx` | 6 | ConferenciaForm — volumes declarados (E-128) · mostra o total de volumes atual e repassa o numero informado pelo operador · nao estima esperado por volume quando a origem nao informou · mostra o esperado por volume quando ele existe … |
| `src/components/inventario/__tests__/InventarioConfigTab.test.tsx` | 6 | InventarioConfigTab · mostra os valores gravados no banco, nao as constantes do codigo · grava a tolerancia editada na tabela inventario_config · nao deixa quem nao e admin editar … |
| `src/components/trocas-page/__tests__/NovoRegistroDialog.falha.test.tsx` | 6 | NovoRegistroDialog — gravacao que falha · mantem o dialogo aberto e os campos quando onSave devolve null · fecha e limpa os campos quando onSave devolve o registro gravado · NovoRegistroDialog — F296 valor unitario e obrigatorios … |
| `src/config/__tests__/supabaseEnvAlias.test.ts` | 6 | aliasSupabaseEnv · usa os nomes da integração quando faltam as VITE_* · nunca sobrescreve VITE_* já definidas · prefere a publishable à anon legada e ignora valores vazios … |
| `src/features/analytics/services/__tests__/backtestDemanda.test.ts` | 6 | preverConsumoDiario · usa o backtest walk-forward e escolhe um modelo quando a série é longa · zero-fill de dias sem saída: o buraco de 5 dias entra na série como 0 · reflete queda recente no consumo em vez de repetir a média cheia … |
| `src/features/quality/components/__tests__/amostragemUtils.test.ts` | 6 | avaliarAmostragem · reprova no proprio numero de rejeite (Ac=0 / Re=1 com 1 defeito) · aprova quando os defeitos ficam no limite de aceite · marca limite entre aceite e rejeite (Ac=1 / Re=3 com 2 defeitos) … |
| `src/features/quality/services/__tests__/triagemIndicadores.test.ts` | 6 | filtroDeTravados · mostra reprovados primeiro e conta só o que o filtro vai mostrar · sem reprovado, aprovado parcial conta como travado · aprovado e em andamento não travam … |
| `src/features/receiving/components/__tests__/ResumoRevisaoConferencia.test.tsx` | 6 | ResumoRevisaoConferencia (U-139) · mostra zero de diferenca quando bate com o esperado · mostra o delta negativo da quantidade quando falta item · mostra o delta positivo com sinal explicito … |
| `src/features/shipping/services/__tests__/shippingService.getRomaneios.test.ts` | 6 | shippingService.getRomaneios · le a lista de romaneios de forma paginada, sem teto fixo · ignora o campo status do item (coluna inexistente em romaneio_itens) e usa pendente · usa o status do comprovante mais recente do item … |
| `src/hooks/__tests__/useInventarioCiclico.transicoes.test.ts` | 6 | useInventarioCiclico — transicoes do ciclo (etapa 244) · iniciar cria as contagens no banco, numa chamada so, sem escrever nas tabelas · recusa do banco aparece na tela e nao vira sucesso · filtra o update de finalizar por status em_andamento … |
| `src/hooks/__tests__/useProdutividade.test.tsx` | 6 | useProdutividade · mantem as metricas por operador e nao perde quem nao tem gamificacao · faz 5 consultas no total, nao 3 por operador · agrega todas as paginas: a triagem 501 nao e perdida nem some do operador … |
| `src/hooks/__tests__/useScrollRestoration.test.tsx` | 6 | useScrollRestoration · vai ao topo ao abrir uma tela nova (PUSH) · restaura a posição guardada no Voltar (POP) · assume o controle do scroll do navegador … |
| `src/hooks/__tests__/useTriagemTimer.test.ts` | 6 | useTriagemTimer (F419) · conta o tempo real do relogio, nao o numero de ticks · nao atrasa quando a aba fica em segundo plano e o setInterval e estrangulado · desconta o tempo pausado … |
| `src/lib/__tests__/auditoriaFiltros.test.ts` | 6 | filtroBuscaAuditoria · procura o começo do e-mail, da entidade e do ID · não filtra com a busca vazia · não deixa o texto digitado fechar o valor e virar outro filtro … |
| `src/lib/__tests__/dataLocal.test.ts` | 6 | dataLocalISO · devolve o dia do fuso do operador, nao o dia em UTC · preenche mes e dia com zero a esquerda · nao desloca o dia no comeco do dia … |
| `src/lib/__tests__/flowTelemetry.test.ts` | 6 | flowTelemetry (U-166) · emite flow_start, flow_step e flow_finish como eventos · mede a duracao entre start e finish e guarda a amostra · devolve null quando o inicio nao foi registrado (recarregou no meio) … |
| `src/lib/__tests__/mfaCodigosBackup.test.ts` | 6 | codigos de recuperacao do MFA · gera 10 caracteres agrupados e fora do alfabeto ambiguo · aceita o mesmo codigo com hifen, espaco ou minuscula · recusa codigo com tamanho errado … |
| `src/lib/__tests__/ocupacaoEndereco.test.ts` | 6 | ocupacaoPorPeso · soma o peso de todos os produtos do endereço · endereço vazio é 0% · não inventa número sem capacidade ou sem nenhum peso … |
| `src/lib/__tests__/queryKeys.test.ts` | 6 | queryKeys (E-189) · toda raiz de RAIZES_WMS e usada como queryKey literal em src/ · ehChaveWms aceita chave de raiz WMS e recusa dominio de fora · chaves.detalhe inclui o id e chaves.lista aceita filtro … |
| `src/lib/__tests__/seo-canonico.test.ts` | 6 | SEO canônico e tema único · canonical e og:url usam o domínio próprio, nunca o preview do Lovable · theme-color é única e igual em index.html, manifest e SEO · telas internas são noindex por padrão … |
| `src/lib/__tests__/seo-pwa.test.ts` | 6 | SEO/PWA — manifest único e rotas públicas (E-184) · não emite dois manifests concorrentes · usa a mesma cor de tema no HTML e no manifest · robots.txt bloqueia rotas internas e libera só raiz e login … |
| `src/lib/__tests__/sugestaoLote.test.ts` | 6 | sugestaoLote — rotacao de consumo · FEFO traz primeiro o lote que vence antes e joga lote sem validade para o fim · FIFO pega o recebido primeiro e LIFO o recebido por ultimo · escolhe FEFO quando existe validade e FIFO quando nenhum lote vence … |
| `src/pages/__tests__/AlertasInteligentesPapel.test.tsx` | 6 | AlertasInteligentes — reconhecer alerta por papel · nao grava nada quando o papel nao pode tratar alerta · grava o reconhecimento quando o papel e supervisor · so reconhece alerta que ainda esta ativo (filtro de status de origem) … |
| `src/pages/__tests__/AutomacoesPedidosParados.test.tsx` | 6 | Automações — alerta de pedidos parados · dispara a edge com o limite digitado, avisa o resultado e recarrega os alertas · mostra o estado vazio quando nenhum pedido está parado · avisa que os pedidos já tinham alerta aberto (dedupe) … |
| `src/pages/__tests__/InventarioCicloDetalhe.test.tsx` | 6 | InventarioCicloDetalhe · ciclo aberto sem contagem: o botao gera e a lista aparece com endereco e produto · clique duplo nao chama duas vezes · divergencia pode ser contada de novo, e so grava ao salvar … |
| `src/pages/__tests__/ProdutosPage.test.tsx` | 6 | ProdutosPage · should display skeletons during search transition · envia a busca para o servidor usando o valor com debounce · mostra o recorte da pagina e avanca para a proxima pagina … |
| `src/pages/__tests__/ProdutosTabela.test.tsx` | 6 | Produtos — tabela com ordenar, filtrar e paginar (DataTable) · mostra os produtos numa tabela com cabecalho ordenavel e pagina · filtra a tabela pela busca interna do DataTable · pagina a tabela em 10 linhas e avanca para a proxima pagina … |
| `src/pages/admin/__tests__/CircuitBreakersPage.test.tsx` | 6 | CircuitBreakersPage · lista o circuito local e o do gateway de IA · conta como aberto o circuito em estado OPEN · mostra  … |
| `src/pages/auth/__tests__/Auth.test.tsx` | 6 | Authentication Flow · should render login form · should call supabase signInWithPassword on form submit · envia o email sem espacos extras ao autenticar (F273) … |
| `src/pages/auth/__tests__/ResetPassword.test.tsx` | 6 | ResetPassword · barra senha que nao cumpre as 5 regras · barra quando a confirmacao nao bate · aceita senha que cumpre as 5 regras e chama o Supabase … |
| `src/pages/orders/components/__tests__/GerarListaSeparacaoDialog.test.tsx` | 6 | GerarListaSeparacaoDialog · mostra o resumo e envia o pedido com a estratégia escolhida · exibe linhas da lista, selo de estoque insuficiente e faltantes · avisa quando não há saldo para nenhum item … |
| `src/services/__tests__/backupService.test.ts` | 6 | backupService · lista chama backup-database com acao listar e devolve os arquivos · rejeita resposta de lista fora do contrato · gera backup pela edge backup-database … |
| `src/services/__tests__/barcodeService.test.ts` | 6 | gerarCodigoBarras · gera EAN-13 com prefixo brasileiro e digito verificador valido · gera CODE128 interno com prefixo EST · barcodeService.generateBarcode … |
| `src/services/__tests__/loginComLockout.test.ts` | 6 | entrarComBloqueio (F093) · aplica a sessão devolvida pela edge auth-login · mostra a mensagem de bloqueio e não tenta o login direto · credencial errada vem da edge, sem fallback … |
| `src/services/__tests__/pickingPedidoService.test.ts` | 6 | itensParaSeparar · usa o que falta atender, soma o mesmo produto e ignora linha concluída ou sem produto · pickingPedidoService.gerarLista · chama a edge generate-pick-list com o contrato e valida a resposta … |
| `src/test/webhooks-sem-cors.test.ts` | 6 | webhooks de entrada sem CORS (E-048) · %s nao importa getCorsHeaders · %s nao trata preflight OPTIONS · %s nao devolve Access-Control-Allow-Origin … |
| `src/components/ImportExport/__tests__/ExportSection.paginacao.test.tsx` | 5 | ExportSection — paginacao (F423) · lote de prova nao sai na planilha (E314) · pagina ate a ultima linha em vez de cortar em 5.000 · avisa quando atinge o teto de seguranca … |
| `src/components/admin/__tests__/CronHttpBadge.test.tsx` | 5 | CronHttpBadge · trata 4xx/5xx e ausência de resposta como falha, 2xx como ok · avisa quando não há retorno HTTP medido · mostra o erro da edge quando a última execução falhou … |
| `src/components/alertas/__tests__/AlertasHistoricoTable.test.tsx` | 5 | AlertasHistoricoTable · renderiza o status ignorado sem derrubar a aba · não quebra com severidade fora da lista conhecida · mantém os botões de tratamento do alerta ativo … |
| `src/components/common/__tests__/CampoCep.test.tsx` | 5 | CampoCep · só consulta com o CEP completo e preenche rua, cidade e UF · não apaga a rua que a pessoa já escreveu · CEP inexistente avisa e mantém o que foi digitado … |
| `src/components/common/__tests__/GlobalSearchDialog.test.tsx` | 5 | GlobalSearchDialog · leva o produto encontrado para a ficha dele, nao para a lista · leva o lote para a trilha e a posicao para os detalhes · leva o pedido encontrado para o proprio pedido … |
| `src/components/common/__tests__/page-states-lote4.test.ts` | 5 | estados de tela nas paginas administrativas (E-181 lote 4) · %s trata erro com nova tentativa · %s nao recarrega a pagina inteira como retry · %s tem estado de carregamento … |
| `src/components/common/__tests__/page-states-lote5.test.ts` | 5 | E-181 lote 5 — falha de carregamento visível e recuperável · ${arquivo} mostra erro com nova tentativa · SerialsPage não cai em  · UsersPage substitui o card de erro sem saída por ErrorState com nova tentativa … |
| `src/components/common/__tests__/page-states.test.ts` | 5 | estados de tela nas paginas operacionais (E-181) · %s trata erro com nova tentativa · %s nao recarrega a pagina inteira como retry · %s tem estado de carregamento … |
| `src/components/data/__tests__/BulkActionsBar.semExcluir.test.tsx` | 5 | BulkActionsBar — so separar e etiquetar · some quando nenhum item esta selecionado · mostra a acao de separar e nao oferece excluir nem duplicar · segue as acoes extras ligadas a separar e etiquetar e dispara o clique … |
| `src/components/filters/__tests__/SavedFiltersDropdown.test.tsx` | 5 | SavedFiltersDropdown · mostra estado vazio quando o usuário não tem filtro salvo · aplica o filtro salvo e conta o uso ao clicar · salva o filtro atual com o nome digitado … |
| `src/components/kpis/__tests__/KPITrendIndicator.test.tsx` | 5 | KPITrendIndicator · pinta alta como ganho no KPI normal · pinta alta como alerta quando menor e melhor · pinta queda como ganho quando menor e melhor … |
| `src/components/layout/__tests__/MobileMenuDrawer.test.tsx` | 5 | MobileMenuDrawer · não renderiza nada quando fechada · é um diálogo modal e recebe o foco ao abrir · fecha no Escape … |
| `src/components/layout/header/__tests__/FilialSwitcher.test.tsx` | 5 | FilialSwitcher · nao aparece quando o usuario tem uma filial so · nao aparece enquanto a lista carrega · aparece com o codigo e o nome da filial em uso … |
| `src/components/layout/sidebar/__tests__/SidebarNavButton.test.tsx` | 5 | SidebarNavButton · tem min-h-11 (44px) no item expandido · mantem min-h-11 tambem no item colapsado (alem do h-11 fixo) · ativo: icone recebe stroke-width maior que o inativo … |
| `src/components/layout/sidebar/__tests__/sidebarNavFlag.test.ts` | 5 | menu lateral — item que depende de flag de ambiente · mostra gamificacao e modo offline quando as duas flags estao ligadas · esconde cada item so pela sua propria flag · nao mexe em item sem flag declarada … |
| `src/components/layout/sidebar/__tests__/sidebarNavPapel.test.ts` | 5 | menu lateral — itens de rota fechada por papel · esconde do operador todo item cuja rota exige admin/supervisor · mantem esses itens para supervisor e admin · nao esconde nada enquanto o papel ainda e desconhecido … |
| `src/components/produtos/__tests__/ProductGrid.test.tsx` | 5 | ProductGrid · should display skeletons when loading prop is true · should display product list when loading is false and products are provided · avisa o produto ativo aqui que está inativo no catálogo, e só ele … |
| `src/components/search/__tests__/AdvancedSearch.test.tsx` | 5 | SearchHighlight · marca o trecho buscado, sem diferenciar maiuscula de minuscula · nao estoura quando o registro nao tem o texto, e sim mostra vazio · nao marca nada com menos de 2 caracteres … |
| `src/components/trocas/__tests__/slaTrocas.test.tsx` | 5 | SLA de trocas e devolucoes · conta dias corridos desde a abertura · vence so depois do prazo e enquanto nao estiver concluido · mostra o aviso de SLA no card do registro vencido … |
| `src/components/trocas/__tests__/statusTrocas.test.ts` | 5 | status de trocas/devolucoes · distingue recebido de em_transito · leva recebido de volta para o enum do banco · coloca recebido entre enviado e concluido no fluxo … |
| `src/components/wms/__tests__/ExpirationWarning.test.tsx` | 5 | ExpirationWarning · marca lote ja vencido com os dias passados · marca lote proximo do vencimento como critico ate 7 dias · marca de 8 a 30 dias como atencao … |
| `src/contexts/__tests__/NotificationContext.filtro.test.tsx` | 5 | NotificationContext — F378 descarta evento de outro usuario · canal de notificacoes assina filtrado pelo proprio user_id · operador nao assina o canal de alertas_historico · INSERT de outro usuario nao aparece na lista, no toast nem no som … |
| `src/features/inventory/__tests__/filtrosEContagem.test.ts` | 5 | filtros salvos do estoque · guarda  · descarta rua que não existe mais e filtro sem formato conhecido · linhasDeContagem … |
| `src/features/receiving/components/__tests__/PerguntaNotaRepetida.test.tsx` | 5 | Novo Recebimento com nota que já tem lote · pergunta antes de criar, mostrando o lote que existe · outra parte: cria · mesma mercadoria: fecha sem criar … |
| `src/features/receiving/pages/__tests__/ConferenciaRecebimento.concorrencia.test.tsx` | 5 | ConferenciaRecebimento — lock otimista no salvamento · filtra por id e version e navega quando a linha e gravada · com outro lote na fila, oferece o proximo item em vez de voltar a lista (U-138) · nao navega e avisa quando o UPDATE afeta 0 linhas (version divergente ou RLS) … |
| `src/features/receiving/utils/__tests__/chegadasPrevistas.test.ts` | 5 | chegadasPrevistas · previsão %s fica em %s · no sábado a semana acaba no próprio dia · só o que ainda não chegou entra, na ordem do prazo, com a soma das peças … |
| `src/features/shipping/services/__tests__/romaneiopdf.test.ts` | 5 | montarEntregasDoRomaneio · mapeia cada parada para uma etiqueta de entrega · preserva nulos quando o romaneio não tem peso ou nota fiscal · usa o código do romaneio como nome do produto quando pedido … |
| `src/hooks/__tests__/useAcoesLote.separarEtiquetar.test.ts` | 5 | useAcoesLote — separar e etiquetar · executa a acao em cada item da selecao · segue com as restantes quando uma falha e conta as falhas · so oferece separar e etiquetar (nunca excluir ou cancelar) … |
| `src/hooks/__tests__/useDocumentTitle.test.tsx` | 5 | useDocumentTitle · define o título da aba e restaura o anterior ao desmontar · sem título (layout aninhado) não mexe no título atual · acompanha a troca de rota … |
| `src/hooks/__tests__/useIndexedDB.test.tsx` | 5 | useIndexedDB (F418) · fecha a conexao que realmente foi aberta ao desmontar · fecha a conexao quando o banco e trocado · grava, le e remove o registro … |
| `src/hooks/__tests__/useNotificacaoPushAtiva.test.ts` | 5 | useNotificacaoPushAtiva · assume ativo quando ainda nao ha preferencia gravada · desliga quando o operador desmarcou o switch · acompanha o aviso de configuracao alterada sem recarregar a pagina … |
| `src/hooks/__tests__/useSelecaoPersistida.test.tsx` | 5 | useSelecaoPersistida · começa vazia e grava na sessão · restaura a seleção gravada ao montar de novo · aceita atualização por função e limpa a chave quando esvazia … |
| `src/hooks/__tests__/useTrocasDevolucoes.sucesso-falso.test.tsx` | 5 | useTrocasDevolucoes — sucesso falso em UPDATE de 0 linhas · atualizarStatus devolve false e avisa quando a RLS barra (0 linhas) · atualizarStatus devolve true e confirma quando a linha e gravada · atualizarStatus grava analisado_por quando o status sai de aberto … |
| `src/lib/__tests__/erroPermissao.test.ts` | 5 | mensagemDeErro · explica falta de permissao a partir do codigo 42501 · explica falta de permissao quando so a mensagem cita RLS · mantem a mensagem do Error quando nao e permissao … |
| `src/lib/__tests__/exigeSegundoFator.test.ts` | 5 | exigeSegundoFator · exige /2fa quando o usuario tem fator verificado e a sessao esta em aal1 · nao exige quando a sessao ja esta em aal2 · nao exige quando o usuario nao tem 2FA habilitado … |
| `src/lib/__tests__/exigirLinhaAfetada.test.ts` | 5 | exigirLinhaAfetada · aceita quando ao menos uma linha foi afetada · 0 linhas (bloqueado pela RLS) vira erro de permissão · exige o total esperado quando informado (lote parcial vira erro) … |
| `src/lib/__tests__/initAnalytics.test.ts` | 5 | initAnalytics · loader do GA4 · sem VITE_GA_ID não injeta script nem define gtag · com VITE_GA_ID injeta o script, define gtag e envia config · boot · validação de ambiente e telemetria ligadas no main.tsx … |
| `src/lib/__tests__/rotuloRota.test.ts` | 5 | rotuloDaRota · usa o nome do menu, com acento, quando a rota está lá · casa subrota com o item de menu mais longo · mantém o slug humanizado para rota fora do menu … |
| `src/lib/__tests__/state-machines.lote.test.ts` | 5 | maquina de estados do lote · mantem o fluxo de recebimento intacto · permite bloquear em quarentena a partir de qualquer status ativo · libera a quarentena devolvendo o lote para conferido (fluxo da tela de Lotes) … |
| `src/pages/__tests__/DestinoDaBusca.test.tsx` | 5 | destino da busca abre o registro · /produtos?produto=id abre o produto daquele id, mesmo fora da primeira página · /lotes?verLote=id abre o lote daquele id · /posicoes?posicao=id abre a posição daquele id … |
| `src/pages/__tests__/OndasRota.test.tsx` | 5 | Ondas — planejar e otimizar rota · planejar chama wave-planning e avisa quantas ondas nasceram · sem tarefa pendente avisa em vez de comemorar onda criada · otimizar rota abre o dialogo com a sequencia devolvida pela funcao … |
| `src/pages/__tests__/PedidosCompra.test.tsx` | 5 | PedidosCompra · mostra o estado vazio quando não há pedidos · bloqueia o cadastro de fornecedor para quem não é admin nem supervisor (etapa 259) · mostra o prazo medido do fornecedor e avisa quando ainda não há compra recebida … |
| `src/pages/__tests__/PosicoesLoteConfirmacao.test.tsx` | 5 | Posicoes: bloquear/liberar em massa · nao altera nada ao clicar em Liberar: abre a confirmacao · avisa quantas selecionadas tem saldo e seriam recusadas · confirma e aplica o status escolhido no lote … |
| `src/pages/__tests__/ProdutosPapel.test.tsx` | 5 | ProdutosPage — acoes de escrita por papel · esconde  · mostra  · nao oferece  … |
| `src/pages/admin/__tests__/AcessoIpPage.test.tsx` | 5 | AcessoIpPage · mostra o aviso de que a lista ainda não bloqueia o login · mostra erro com tentar novamente · lista os IPs cadastrados … |
| `src/pages/warehouses/__tests__/WarehousesPage.test.tsx` | 5 | WarehousesPage — desativação (soft delete) · desativa com update ativo=false em vez de apagar a linha · bloqueia a desativação quando há posições ocupadas e não chama update · bloqueia a desativação quando há tarefas em aberto e pedidos em andamento … |
| `src/plugins/__tests__/host.test.tsx` | 5 | Plugin host · monta caminho da rota dentro do prefixo de plugin · converte nav de plugin em item de sidebar com papel e icone · entrega evento de dominio ao handler do plugin ativo … |
| `src/test/convite-admin-tenant.test.ts` | 5 | admin-convidar-usuario — guarda de admin por tenant · usa a guarda de papel escopada por tenant · nao consulta mais o papel global por RPC has_role · vincula o convidado ao tenant resolvido pela guarda … |
| `src/utils/__tests__/logger.producao.test.ts` | 5 | logger.info em producao (F345) · nao descarta a metrica: entra no buffer consultavel · repassa para o Sentry como breadcrumb quando configurado · mascara PII no metadata enviado ao Sentry … |
| `src/utils/__tests__/role.test.ts` | 5 | highestRole · escolhe a role de maior poder entre tenants · devolve null quando nao ha role · ignora valores desconhecidos … |
| `supabase/functions/_shared/promo-tarefas/registrador.test.ts` | 5 | ${caso.nome}: sem registrador, o erro vai para console.error (como sempre foi) · ${caso.nome}: com registrador injetado, ele é chamado e console.error não · as falhas levam tipo, id do evento e código — o suficiente para achar o evento · registradorDe: devolve o injetado; sem ele, o console.error do momento da chamada … |
| `supabase/functions/alert-monitor/contract.test.ts` | 5 | alert-monitor: aceita payload vazio · alert-monitor: aceita severidade válida · alert-monitor: rejeita severidade inválida · alert-monitor: rejeita limite negativo … |
| `supabase/functions/analytics/contract.test.ts` | 5 | Contract Test: analytics - evento unico continua aceito · Contract Test: F218 - lote do front (flush de 5s) e aceito · Contract Test: F218 - lote vazio e recusado · Contract Test: F218 - evento do front sem category/action e recusado … |
| `supabase/functions/create-sales-order/contract.test.ts` | 5 | Contract: create-sales-order - valid payload · Contract: create-sales-order - empty items · Contract: create-sales-order - invalid customerId · Contract: create-sales-order - negative quantity … |
| `supabase/functions/eventos-inbox/contract.test.ts` | 5 | pedido do Champions entra com a chave dele, e o reenvio não duplica · a chave do Champions não fala em nome de outro sistema · a lista comum continua valendo igual, com e sem a chave nova · sem a variável, a chave do Champions é recusada como antes … |
| `supabase/functions/wave-split/contract.test.ts` | 5 | onda pendente e em_andamento aceitam merge · onda concluida e cancelada sao estado final · status desconhecido nao passa · tarefa ja iniciada nao muda de onda no split … |
| `tests/e2e/auth-navigation.spec.ts` | 5 | Auth and Navigation Flow · Redirect to login when unauthenticated · Login and Logout Flow · Protected Routes access control … |
| `tests/e2e/basic-flow.spec.ts` | 5 | E2E: Fluxos Críticos do Sistema WMS · Módulo: Inventário (estoque) - navegação e renderização · Módulo: Recebimento - renderização do módulo · Módulo: Romaneios - verificação de entrega … |
| `scripts/ci/f068-queries-sem-limite.test.mjs` | 4 | o scanner reconhece .from com tabela simples · supabase.from( · o scanner considera .limit, .range e single como teto explicito · o teto esta versionado e so pode cair |
| `src/__tests__/e2e-console-guard.test.ts` | 4 | whitelist de console do E2E · não engole falha real: %s · reconhece ruído esperado do mock: %s · não está vazia nem virou catch-all |
| `src/components/ImportExport/__tests__/ExportButton.error.test.tsx` | 4 | ExportButton — telemetria de erro · registra breadcrumb de start em cada exportação · chama captureException quando onExport lança · reseta o spinner mesmo após onExport falhar |
| `src/components/__tests__/DataImporter.test.tsx` | 4 | DataImporter · mostra a prévia e entrega a linha certa de cada registro · linha recusada na gravação aparece na tela e não dá para importar de novo · baixa o modelo Excel |
| `src/components/a11y/__tests__/SkipLinks.test.tsx` | 4 | SkipLinks · expõe os alvos existentes no AppLayout: #main-content e #main-nav · usa um landmark de navegação rotulado · respeita alvos customizados |
| `src/components/auth/__tests__/RoleRoute.test.tsx` | 4 | RoleRoute · mostra carregamento enquanto o papel ainda nao chegou, sem renderizar a rota filha · manda para /unauthorized quando o papel nao esta na lista permitida · renderiza a rota filha quando o papel esta na lista permitida |
| `src/components/common/__tests__/Breadcrumbs.test.tsx` | 4 | Breadcrumbs (U-152) · monta a trilha de uma rota de detalhe de recebimento · mascara id longo como Detalhes · nao renderiza na home nem no dashboard |
| `src/components/common/__tests__/FiltroRolavel.test.tsx` | 4 | FiltroRolavel (U-114) · aplica scroll-snap na lista e mantem role/aria-label · traz a aba focada para a viewport · nao mostra seta quando nada esta fora da viewport |
| `src/components/common/__tests__/GlobalLoadingBar.test.tsx` | 4 | GlobalLoadingBar · fica fora do DOM quando não há busca nem navegação · usa o tom discreto quando só há refetch de dados · usa o tom primary quando a rota muda |
| `src/components/common/__tests__/ProdutoSearchSelect.test.tsx` | 4 | ProdutoSearchSelect · busca no servidor, 50 por vez, em vez de carregar o catalogo inteiro · escolher devolve id e produto · termo digitado vira filtro por nome ou SKU, sem caracteres que quebram o filtro |
| `src/components/common/__tests__/async-states.dom.test.tsx` | 4 | estados de tela (E-181) · erro e anunciado como alert e o botao repete a busca · erro sem onRetry nao mostra botao morto · vazio e carregamento sao anunciados (role=status) |
| `src/components/common/__tests__/page-states-lote3.test.ts` | 4 | estados de tela nas paginas de estoque (E-181 lote 3) · %s trata erro com nova tentativa · %s nao recarrega a pagina inteira como retry · %s tem estado de carregamento e lista |
| `src/components/dashboard/__tests__/DashboardKPIs.test.tsx` | 4 | DashboardKPIs · desenha o sparkline de 7 dias quando ha serie · omite o sparkline sem serie suficiente · nao quebra sem a prop de serie |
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
| `src/components/ondas/__tests__/NovoOndaDialog.codigo.test.tsx` | 4 | NovoOndaDialog — codigo unico por tenant (E-162) · regera o codigo e repete o INSERT quando o banco recusa com 23505 · nao repete o INSERT quando o erro nao e de codigo duplicado · sem codigo, avisa e nao grava a onda |
| `src/components/produtos/__tests__/ProductCardGrid.test.tsx` | 4 | ProductCardGrid · soma o saldo de todas as posições e não inventa curva · avisa pelo lote que vence primeiro · validade distante não vira aviso |
| `src/components/produtos/__tests__/produtoSchema.int.test.ts` | 4 | produtoSchema (F290) · recusa decimal em coluna INTEGER (estoque_minimo) · recusa estoque_maximo menor que estoque_minimo · aceita inteiros coerentes e mantem peso_unitario decimal |
| `src/components/rastreabilidade/__tests__/FluxoOperacionalPainel.test.tsx` | 4 | resumirFluxo · agrupa os eventos do enum nas etapas e ignora tipos sem etapa · FluxoOperacionalPainel · mostra contagens reais de hoje, peças retidas e abre o setor de conserto |
| `src/components/ui/__tests__/field-label-a11y.test.ts` | 4 | rótulo associado em todos os campos (E-172) · todo controle de formulário tem nome acessível · todo htmlFor estático aponta para um id existente no mesmo arquivo · nenhum id estático se repete no mesmo arquivo |
| `src/components/ui/kanban/__tests__/KanbanBoard.test.tsx` | 4 | KanbanBoard · mostra os itens na coluna certa e permite arrastar entre colunas · não avisa movimento quando o card cai na mesma coluna · sem onMoveItem o card não é arrastável |
| `src/features/analytics/hooks/__tests__/useDemandForecast.test.ts` | 4 | useDemandForecast · resumo e período da análise IA · expõe o resumo e o período devolvidos pela edge previsao-demanda · resposta sem resumo e sem período (formato antigo) não quebra a tela · erro na edge não mantém resumo/período de uma execução anterior |
| `src/features/inventory/__tests__/bulk-guards.test.ts` | 4 | atualização em massa não dispara duas vezes · %s ignora clique repetido e seleção vazia · %s desabilita os dois botoes durante a mutacao · Posicoes trata a falha do clique em massa com aviso |
| `src/features/inventory/__tests__/sugestaoPosicoes.test.ts` | 4 | selecionarPosicoesLivres · devolve só posições livres, em ordem de código natural · respeita o limite pedido · sem posição livre devolve lista vazia (a tela avisa em vez de inventar sugestão) |
| `src/features/inventory/components/__tests__/MapaCalorOcupacao.test.tsx` | 4 | MapaCalorOcupacao · mede a ocupacao das zonas reais, nao porcentagens fixas · sugere redirecionar da zona critica para a mais livre · sem posicoes cadastradas, diz que nao ha o que medir |
| `src/features/inventory/components/estoque-page/__tests__/EstoqueVirtualList.selecao.test.tsx` | 4 | EstoqueVirtualList — seleção em massa · mostra o identificador da posição formatado, sem placeholder literal · sem onToggleSelection não renderiza a caixa de seleção · a caixa alterna a seleção sem abrir os detalhes da posição |
| `src/features/quality/components/formulario/__tests__/triagemHelpers.test.ts` | 4 | getStatus — F299: resultado desconhecido nao vira aprovado · triagem sem data_fim esta em andamento · mapeia os resultados oficiais · resultado desconhecido ou vazio em triagem finalizada cai em ressalva, nunca em aprovado |
| `src/features/quality/components/triagem-page/__tests__/RepescarTriagemButton.test.tsx` | 4 | RepescarTriagemButton · antes do limite oferece a repescagem · reprovada na última repescagem: diz que o caso é de Compras · última repescagem aprovada ou ainda aberta não mostra nada |
| `src/features/quality/pages/__tests__/DashboardTriador.erro.test.tsx` | 4 | DashboardTriador (E-137) · avisa quando as leituras de atividade falham · avisa quando a atualizacao automatica nao conecta · some o aviso quando o canal realtime assina |
| `src/features/quality/pages/__tests__/TriagemPage.acoes-massa.test.tsx` | 4 | TriagemPage - acoes em massa (E-136) · o menu Acoes oferece exportar, priorizar e limpar · exportar selecionadas gera o CSV das duas triagens marcadas · priorizar como urgente atualiza so as selecionadas depois de confirmar |
| `src/features/shipping/components/__tests__/CotarFreteForm.test.tsx` | 4 | CotarFreteForm · valida antes de chamar a edge · modo real mostra preço e prazo e envia o corpo certo · modo simulado NÃO mostra preço, só o aviso de integração |
| `src/features/shipping/services/__tests__/shippingService.linhaAfetada.test.ts` | 4 | shippingService - linha afetada (E-110) · recusa quando o comprovante some entre a leitura e a gravacao · recusa remover item que ja nao existe no romaneio · recusa adicionar item quando os totais do romaneio nao sao gravados |
| `src/features/tarefas/__tests__/clienteDoKit.test.ts` | 4 | clienteDoKit · lê tarefas_kit quando o kit pede tarefas, e não a fila do armazém · não mexe nas outras tabelas nem nas funções · escuta as mudanças de tarefas_kit |
| `src/hooks/__tests__/useBarcodeScanner.test.tsx` | 4 | useBarcodeScanner — leitor USB · entrega o codigo lido quando termina com Enter · ignora digitacao dentro de campo de texto para nao capturar busca por nome · nao dispara com leitura curta nem quando desabilitado |
| `src/hooks/__tests__/useDesafiosDiarios.geracao-automatica.test.tsx` | 4 | useDesafiosDiarios — geracao automatica (F188) · pede a geracao do dia uma vez e recarrega quando o dia carrega vazio · nao pede geracao quando o dia ja tem desafios · nao pede geracao quando a leitura falhou (evita mascarar erro de permissao) |
| `src/hooks/__tests__/useDivergencias.contagem.test.ts` | 4 | useDivergencias: compara a contagem, não o saldo · banco de antes: ignora a nota não conferida e mantém a divergência antiga · banco novo: lote conferido e já consumido não vira falta · não pede a coluna pelo nome, para não derrubar a tela no banco de antes |
| `src/hooks/__tests__/useInventarioCiclico.acuracidade.test.ts` | 4 | mapCiclo.acuracidade · preserva 0 do banco em vez de transformar em ausente · devolve undefined quando o ciclo ainda nao foi avaliado · preserva o valor decimal do banco |
| `src/hooks/__tests__/useRecentRoutes.test.ts` | 4 | registrarRotaRecente · empilha a mais recente primeiro, sem repetir rota · limita a pilha a 6 entradas · ignora registro sem rótulo |
| `src/hooks/__tests__/useRouteFocus.test.tsx` | 4 | useRouteFocus · não rouba o foco no primeiro render · foca o container na troca de rota · respeita o flag de desabilitado (instância aninhada do layout) |
| `src/hooks/__tests__/useSoftDelete.test.tsx` | 4 | useSoftDelete ? a tela n?o mente quando o banco recusa (E415) · avisa sucesso quando o banco arquivou a linha · mostra erro, e n?o  · mesma checagem ao restaurar |
| `src/hooks/__tests__/useTarefas.transicoes.test.ts` | 4 | useTarefas - transicoes da maquina de estados (V12) · recusa concluir tarefa pendente sem gravar · permite iniciar tarefa pendente direto · recusa iniciar tarefa cancelada |
| `src/hooks/__tests__/useTriagemFotos.test.ts` | 4 | F691 — validacao de foto de triagem · aceita imagem dentro do limite · recusa arquivo que nao e imagem · recusa imagem acima do limite de tamanho |
| `src/hooks/__tests__/useWebAuthn.autenticacao.test.ts` | 4 | useWebAuthn · authenticateWithPasskey · sem sessão não chama a edge e avisa que precisa estar logado · verifica a assertion e devolve success quando a edge aprova · assertion reprovada pela edge vira erro na tela e retorno nulo |
| `src/hooks/useInventarioCiclico/__tests__/updateCicloProgress.test.ts` | 4 | updateCicloProgress (F460) · usa o total guardado no ciclo, nao a amostra ja contada · E314: lote de prova nao muda acuracidade nem divergencias, so o progresso · E314: ciclo so com lote de prova fica sem acuracidade; contagem sem lote conta |
| `src/i18n/__tests__/i18n-lang.test.ts` | 4 | idioma do documento · atualiza <html lang> quando o idioma muda · carrega en e es sob demanda, sem tirar pt-BR do bundle inicial · carrega apenas os idiomas suportados, sem en-US duplicado |
| `src/lib/__tests__/cache-unico.test.ts` | 4 | cache e helpers sem duplicata · existe um único QueryClient no app (o de src/lib/queryClient.ts) · módulos duplicados e mortos foram removidos · nenhum arquivo importa o helper de head removido |
| `src/lib/__tests__/comprimirImagem.test.ts` | 4 | comprimirImagem · devolve o mesmo arquivo para formato que nao deve ser reencodado · devolve o mesmo arquivo quando nao ha canvas disponivel · mantem o teto da edge em 4 MB |
| `src/lib/__tests__/create-lot-tabela-real.test.ts` | 4 | create-lot grava na tabela e nas colunas que existem · usa a tabela lotes, nunca a tabela lots · toda coluna do insert existe no Insert de lotes · nao sobra nome de coluna do modelo antigo em ingles |
| `src/lib/__tests__/edges-tabelas-existentes.test.ts` | 4 | edge functions so consultam tabela que existe · a lista medida bate com o baseline, tabela por tabela · os totais do baseline batem com o diff medido · nenhuma funcao quebrada le tabela que nao existe em silencio |
| `src/lib/__tests__/filaArmazenagem.test.ts` | 4 | mapearTarefasArmazenagem · mapeia as tarefas reais para a fila · nao inventa dados quando produto ou posicao estao ausentes · devolve fila vazia quando a consulta nao retorna nada |
| `src/lib/__tests__/logout-limpa-cache.test.ts` | 4 | F272 — logout nao pode deixar dado do operador anterior no cache · limparCacheDeQueries esvazia as queries em cache · o signOut limpa o cache antes de devolver sucesso · a troca de sessao (evento sem usuario) tambem limpa o cache |
| `src/lib/__tests__/loteDeProvaForaDosRelatorios.test.tsx` | 4 | indicadores ignoram lote de prova · totais da tela de lotes contam so o lote real · indicadores de qualidade contam so a inspecao do lote real · totais do recebimento contam so o lote real |
| `src/lib/__tests__/serviceWorker.test.ts` | 4 | serviceWorker: cache de páginas · página aberta direto vem da rede, mesmo com cópia antiga no cache · sem rede, a página vem do cache · sem rede e sem cópia, mostra a página offline |
| `src/lib/__tests__/simulacao-cenarios-edge.test.ts` | 4 | cenarios do simulador apontam para edge que existe · tem pelo menos um cenario para conferir · cada slug tem index.ts em supabase/functions · cada slug esta no inventario e nao foi classificado como removido |
| `src/lib/__tests__/validators-documentos.test.ts` | 4 | validacao de documentos brasileiros (F363) · aceita CPF/CNPJ validos com e sem mascara · recusa digito verificador errado, tamanho errado e sequencia repetida · formata CPF/CNPJ e devolve o valor original quando o tamanho nao fecha |
| `src/lib/validations/__tests__/romaneio.test.ts` | 4 | romaneioSchema.data_prevista_entrega (F278) · aceita data futura no formato AAAA-MM-DD · recusa data no passado · recusa texto que não é data e data de calendário inexistente |
| `src/pages/__tests__/FornecedoresAvancado.test.tsx` | 4 | FornecedoresAvancado · mostra travessão em vez de 0% quando o score é desconhecido · informa erro real quando o recálculo falha · avisa quando parte dos fornecedores não foi atualizada |
| `src/pages/__tests__/Produtos.barcode.test.tsx` | 4 | Produtos: codigo de barras no cadastro · preenche o campo pelo botao de gerar e envia o codigo no cadastro · salva barcode nulo quando o campo fica vazio · mostra o erro de validacao e nao salva quando o formulario esta vazio |
| `src/pages/admin/__tests__/AdminTelemetriaPageLimpeza.test.tsx` | 4 | AdminTelemetriaPage — Limpar +7d · clicar no botão não apaga nada: só abre a confirmação com a contagem · confirmar apaga e registra a auditoria com a contagem · cancelar não apaga nem audita |
| `src/pages/admin/__tests__/FeatureFlagsPage.test.tsx` | 4 | FeatureFlagsPage · lista as funcionalidades com a contagem de ligadas, desligadas e ocultas · desliga uma funcionalidade ligada e propaga para o servico de flags · nao deixa criar chave fora do formato area.nome |
| `src/pages/admin/__tests__/ObservabilidadePage.test.tsx` | 4 | ObservabilidadePage · mostra os totais agregados que a RPC devolve · avisa quando nao ha indicadores no periodo · mostra o erro da RPC em vez de tela vazia |
| `src/pages/admin/__tests__/WebhookEventsPage.test.tsx` | 4 | WebhookEventsPage · mostra estado vazio sem eventos · lista origem, tipo, ID externo e se foi processado · mostra erro com a mensagem traduzida |
| `src/pages/help/__tests__/HelpPage.test.tsx` | 4 | HelpPage · filtra as perguntas frequentes pelo termo digitado · mostra mensagem de vazio quando nada casa com a busca · abre o e-mail de suporte ao clicar em Falar com Consultor |
| `src/pages/orders/components/__tests__/EmbalagemPedido.test.tsx` | 4 | EmbalagemPedido · pedido separado chama packing-start com o id do pedido · sem permissão não mostra iniciar nem romaneio (RLS de clientes é só admin/supervisor) · pedido em embalagem abre o romaneio com cliente e itens |
| `src/pages/profile/__tests__/EstatisticasOperacionais.test.tsx` | 4 | desempenho do usuario logado · mostra %i triagens e nivel %i, do proprio usuario · zero real aparece como 0; o que nao tem fonte diz  · falha na consulta mostra erro, nunca zero |
| `src/pages/serials/__tests__/SerialsPage.test.tsx` | 4 | SerialsPage · consulta serial_numbers ordenando pela coluna real  · mostra o lote de cada serial e permite buscar por ele · busca filtra pelo código e pelo nome do produto |
| `src/pages/warehouses/__tests__/WarehouseDetailPage.test.tsx` | 4 | WarehouseDetailPage · mostra o armazém e os indicadores contados no banco · avisa quando o armazém não existe · mostra estado de erro quando a consulta de indicadores falha |
| `src/routes/__tests__/publicRoutes.test.tsx` | 4 | rotas publicas — F429 · erro dentro de uma rota publica cai no boundary, sem tela branca · rota publica saudavel continua renderizando normalmente · as outras rotas publicas tambem estao montadas |
| `src/utils/__tests__/logger.test.ts` | 4 | Logger utility · should format info messages correctly · should format error messages correctly · mascara campos sensiveis antes de escrever no console |
| `supabase/functions/_shared/promo-tarefas/despachante-cron.test.ts` | 4 | despachante: só o banco configurado — vale o que o banco aceita · despachante: env var e banco juntos — qualquer um dos dois vale · despachante: banco com erro → 401, nunca abre · despachante: nada configurado → 500 sem_segredo; GET → 405 |
| `supabase/functions/adjust-inventory/contract.test.ts` | 4 | Contract Test: adjust-inventory - Valid Payload · Contract Test: adjust-inventory - Invalid UUIDs · Contract Test: adjust-inventory - Negative Quantity · Contract Test: adjust-inventory - Missing Motivo |
| `supabase/functions/calculate-shipping/contract.test.ts` | 4 | Contract Test: calculate-shipping - Valid Request · Contract Test: calculate-shipping - Invalid Carrier · Contract Test: calculate-shipping - Invalid Zip Code · Contract Test: calculate-shipping - Missing Fields |
| `supabase/functions/carrier-book/contract.test.ts` | 4 | Contract: carrier-book - valid payload · Contract: carrier-book - missing carrier · Contract: carrier-book - weight above limit · Contract: carrier-book - invalid shipment_id |
| `supabase/functions/create-shipment/contract.test.ts` | 4 | Contract: create-shipment - valid payload · Contract: create-shipment - invalid orderId · Contract: create-shipment - missing carrier · Contract: create-shipment - missing trackingNumber |
| `supabase/functions/integration-mercado-livre/contract.test.ts` | 4 | ${TIPADO}: credenciais do Mercado Livre sobrevivem a validacao · ${TIPADO}: credencial do Rappi (api_key) nao e descartada pelo schema · ${TIPADO}: update_stock do SAP passa com item_code, warehouse e quantity · ${TIPADO}: access_token vazio e recusado em vez de virar  |
| `supabase/functions/inventory-transfer/contract.test.ts` | 4 | Contract: inventory-transfer - valid payload · Contract: inventory-transfer - negative quantity · Contract: inventory-transfer - invalid UUIDs · Contract: inventory-transfer - optional lote_id UUID |
| `supabase/functions/label-print/contract.test.ts` | 4 | label-print: etiqueta de produto passa e preserva os campos · label-print: tipo desconhecido e recusado com 400 em vez de 500 · label-print: sem data nao passa (antes virava TypeError no switch) · shipping-label: order_id e carrier_id obrigatorios |
| `supabase/functions/nfe-import/contract.test.ts` | 4 | nfe-import: aceita access_key de 44 dígitos · nfe-import: rejeita access_key inválida · nfe-import: exige xml_content OU access_key · nfe-import: aceita xml_content |
| `supabase/functions/pix-generate/contract.test.ts` | 4 | Contract: pix-generate - valid payload · Contract: pix-generate - amount zero · Contract: pix-generate - amount above cap · Contract: pix-generate - expiration out of range |
| `supabase/functions/wave-merge/contract.test.ts` | 4 | so onda pendente ou em_andamento aceita merge · status desconhecido nao passa no filtro de onda · tarefa ja iniciada nao muda de onda no split · split move a metade impar das tarefas moveis para a nova onda |
| `tests/e2e/auth-flow.spec.ts` | 4 | Fluxo crítico: autenticação · redireciona rotas protegidas para /auth quando deslogado · sessão persistida no localStorage mantém acesso após reload · credenciais inválidas exibem mensagem de erro |
| `tests/e2e/auth-real.spec.ts` | 4 | fluxo logado real (sem mocks) · login, sessão real e RPCs de picking autorizadas · edge com sessao obrigatoria recusa a chave publica sem login · telas ligadas na auditoria de órfãos funcionam com sessão real |
| … +104 linhas — lista completa em `context.json` | | |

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
| `invoke(` | `src/config/analytics.ts` |
| `invoke(` | `src/features/inventory/components/NovoLoteDialog.tsx` |
| `notify` | `src/hooks/use-toast.ts` |
| `.add("animate-pulse"` | `src/hooks/useAppLayoutState.ts` |
| `messages.create` | `src/hooks/useCRUD.ts` |
| `invoke(` | `src/hooks/useWebhookEvents.ts` |
| `notifyListeners` | `src/lib/featureFlags.ts` |
| `invoke(` | `src/lib/pushSubscription.ts` |
| `invoke(` | `src/lib/edge/invoke.ts` |
| `invoke(` | `src/pages/admin/UsersPage.tsx` |
| `notify` | `src/plugins/registry.ts` |
| `invoke(` | `src/plugins/host/PluginContextProvider.tsx` |
| `notify` | `src/utils/performance.ts` |
| `.add("m"` | `supabase/functions/_shared/prometheus_test.ts` |
| `.add("x"` | `supabase/functions/_shared/prometheus_test.ts` |
| `fcm.` | `supabase/functions/_shared/webpush_test.ts` |
| `.add("estoki_contract_requests_total"` | `supabase/functions/_shared/contracts/telemetria.ts` |
| `stripe.customers.create` | `supabase/functions/create-customer/index.ts` |
| `stripe.paymentIntents.create` | `supabase/functions/create-payment-intent/index.ts` |
| `.add("estoki_alerts_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_audit_events_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_contract_requests_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_metrics_scrape_duration_ms"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_metrics_up"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_operation_errors_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_operation_requests_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_queries_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_query_duration_ms"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_query_errors_total"` | `supabase/functions/metrics/index.ts` |
| `.add("estoki_webhook_assinatura_invalida_total"` | `supabase/functions/metrics/webhooks.ts` |
| `.add("estoki_webhook_eventos_total"` | `supabase/functions/metrics/webhooks.ts` |
| `.add("estoki_webhook_ultimo_evento_segundos"` | `supabase/functions/metrics/webhooks.ts` |
| `notify` | `supabase/functions/notify-slack/index.ts` |
| `notify` | `supabase/functions/notify-user/index.ts` |
| `notify_user` | `supabase/functions/process-queue/index.ts` |
| `notify_user` | `supabase/functions/schedule-task/index.ts` |
| `invoke(` | `supabase/migrations/_history/20261210001000_FIX_transferir_estoque_recebe_user_id.sql` |

## N. Regras citadas em comentários do código

| Comentário | Arquivo |
|---|---|
| se alguma linha foi afetada. Regra local em eslint-rules/. | `eslint.config.js` |
| e não deve decidir contra qual servidor o teste roda. | `playwright.config.ts` |
| Retém trace, vídeo e screenshot somente quando o teste falhar — essenciais para debug no CI */ | `playwright.config.ts` |
| apenas as chaves que FALTAM (src/config/supabaseEnvAlias.ts:18-20: `if (url && !env.VITE_...)`). | `vite.config.ts` |
| recharts + d3 (nome dado pelo Rollup; `.size-limit.json` falha se ele mudar) | `vite.config.ts` |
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
| O minimo de 2 caracteres era silencioso (`:85`): com 1 letra a lista zerava sem dizer por que. */} | `src/components/common/GlobalSearchDialog.tsx` |
| de rota e o App nao pode ter logica de analytics no corpo. | `src/components/common/PageViewTracker.tsx` |
| U-117: extraidos de OnboardingTour.tsx para o componente caber no limite de | `src/components/common/onboardingTourSteps.ts` |
| Este booleano so evita botao que falha com erro de permissao; hierarquico como a policy. | `src/components/compras/FornecedoresPainel.tsx` |
| * Prazo que o fornecedor cumpre de verdade, ao lado do que está no cadastro. */ | `src/components/compras/PrazoRealFornecedor.tsx` |
| 7 dias e o mesmo prazo usado em useTriagemFotos. | `src/components/conferencia/AssinaturaConferenciaDialog.tsx` |
| Grava o CAMINHO do arquivo, nao a URL assinada: a URL expira em 7 dias e o | `src/components/conferencia/AssinaturaConferenciaDialog.tsx` |
| registro ficaria com um link morto. O caminho nao expira e pode ser assinado | `src/components/conferencia/AssinaturaConferenciaDialog.tsx` |
| Solicitar permissão para notificações push | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| Verificar permissão na montagem | `src/components/gamificacao/ConquistaNotificacoes.tsx` |
| .limit(500) escondia itens da loja, que ficavam impossiveis de resgatar. | `src/components/gamificacao/GamificacaoLoja.tsx` |
| libera espaco no orcamento de bundle do `size-limit`. | `src/components/layout/AppLayout.tsx` |
| redireciona (ver `featureRoutes`), mas o menu nao deve oferecer o caminho. | `src/components/layout/sidebar/sidebarNavData.ts` |
| Limit based on available actions | `src/components/mobile/SwipeableListItem.tsx` |
| Voltar com deteccao de historico e fallback — a regra mora em | `src/components/molecules/navigation/BackButton.tsx` |
| .limit(500) escondia o que esta na posicao: o detalhe mostrava menos | `src/components/ocupacao/PosicaoDetalhePanel.tsx` |
| `query.select("id")` abaixo; a regra só reconhece o select inline. | `src/components/ondas/NovoOndaDialog.tsx` |
| A onda ja existe: falhar o vinculo aqui nao deve desfazer a criacao, | `src/components/ondas/NovoOndaDialog.tsx` |
| * O mesmo prazo que a tela de Lotes usa para "a vencer". */ | `src/components/produtos/ValidadeProxima.tsx` |
| * Aviso do lote com peça que vence primeiro. Longe do prazo, não aparece. */ | `src/components/produtos/ValidadeProxima.tsx` |
| decimal passava pela validacao do formulario e estourava no INSERT ("invalid input syntax | `src/components/produtos/produtoSchema.ts` |
| Mesma regra do KPI "aguardando" de SetorConserto.tsx: status fora de recuperado/sucata | `src/components/rastreabilidade/ConsertoRetidosCard.tsx` |
| F181: semear a permissao nao bastava — a inscricao do navegador morria no browser e a | `src/components/security/SecurityAlerts.tsx` |
| F144: sem prazo, o registro envelhecia sem nenhum sinal na tela. */} | `src/components/trocas/RegistroCard.tsx` |
| * F144: registros em andamento fora do prazo de resolucao. */ | `src/components/trocas/TrocasKPIs.tsx` |
| Tracking de eventos, métricas de negócio e performance | `src/config/analytics.ts` |
| Backend próprio para métricas de negócio. | `src/config/analytics.ts` |
| Em dev, apenas logar no console | `src/config/analytics.ts` |
| Verificar cache (apenas para GET) | `src/config/api-client.ts` |
| Validacao de ambiente no boot. Quem chama e `lib/init.ts`, que decide o resto | `src/config/index.ts` |
| F272: troca de operador na mesma aba nao pode herdar o cache do anterior. | `src/contexts/AuthContext.tsx` |
| canAccess e inclusao exata e e a unica regra de acesso a rota (ProtectedRoute). | `src/contexts/AuthContext.tsx` |
| ja valida suporte+permissao e trata o erro. | `src/contexts/NotificationContext.tsx` |
| * Classifica a carteira por giro acumulado, o Pareto 80/15/5 da regra de dominio | `src/features/analytics/hooks/useCurvaABC.ts` |
| Paginado e ordenado, nao `.limit(500)`: `giroTotal` abaixo e o denominador dos cortes 80/95 e | `src/features/analytics/hooks/useCurvaABC.ts` |
| Um UPDATE por classe (no maximo 3), so para os produtos cuja classe mudou em relacao ao que | `src/features/analytics/hooks/useCurvaABC.ts` |
| Paginado: `.limit(500)` cortava o catalogo em silencio e produto alem do teto sumia do seletor | `src/features/analytics/pages/DemandForecastPage.tsx` |
| Paginado: `.limit(5000)` truncava em silêncio e a média saía de um subconjunto do período. | `src/features/analytics/pages/DemandForecastPage.tsx` |
| F191: `.limit(1)` devolvia 1 linha (ou 0), entao "giro medio" era sempre 0 ou | `src/features/dashboard/hooks/useDashboard.ts` |
| Paginado, nao `.limit(500)`: entradas/saidas do dia sao SOMA dos eventos — um | `src/features/dashboard/hooks/useDashboard.ts` |
| F343: os graficos e o estoque parado vinham de paginas de dados (`.limit(2000)` sem | `src/features/dashboard/hooks/useDashboard.ts` |
| ORDER BY e `.limit(50)`), entao divergiam do KPI por COUNT e "Itens Parados" saturava | `src/features/dashboard/hooks/useDashboard.ts` |
| deve ser guardada a partir do peso e da rotatividade do item (F421). | `src/features/inventory/enderecamento.ts` |
| * Valores do cálculo atual, usados quando ainda não existe regra. */ | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| * Regra de reposição por produto. Sem ela a edge `reorder-check` calcula ponto e | `src/features/inventory/components/seguranca/RegraPontoPedidoDialog.tsx` |
| * O saldo vem da edge `safety-stock`. A coluna de regra é a única escrita da tela: o | `src/features/inventory/components/seguranca/TabelaSeguranca.tsx` |
| A regra (recusar posição com saldo) fica no serviço; aqui só a chamada e o aviso. | `src/features/inventory/hooks/useEstoque.ts` |
| Paginado, nao `.limit(500)`: `quantidade` abaixo e a SOMA das linhas da posicao, entao | `src/features/inventory/hooks/usePosicaoDetalhes.ts` |
| A regra altera ponto e quantidade sugerida que a edge `safety-stock` devolve. | `src/features/inventory/hooks/useRegrasPontoPedido.ts` |
| minimo, lead time, quantidade sugerida e fornecedor preferencial. A edge | `src/features/inventory/services/regraPontoPedidoService.ts` |
| Toda a tabela, paginada: `.limit(500)` escondia as regras dos produtos alem do 500o, que | `src/features/inventory/services/regraPontoPedidoService.ts` |
| * Upsert pela chave natural: uma regra por produto. */ | `src/features/inventory/services/regraPontoPedidoService.ts` |
| * Mesmo minimo que a RPC `pular_item_picking` exige (length(trim(motivo)) >= 3). */ | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| * Cancelar a tarefa (motivo opcional) ou pular o item (motivo obrigatorio). A validacao final e a | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| * Selo da amostragem a partir dos contadores da triagem. Antes a regra vivia dentro do | `src/features/quality/components/amostragemUtils.ts` |
| Ac=0/Re=1, 1 defeito caia em "limite" em vez de "rejeitado" — o numero de rejeite e o | `src/features/quality/components/amostragemUtils.ts` |
| * RB-100: soma dos grupos de reprovacao (somente leitura aqui). */ | `src/features/quality/components/formulario/ResultadoInspecaoCard.tsx` |
| F299: resultado desconhecido (texto livre antigo, null ou valor novo) nao pode ser | `src/features/quality/components/formulario/triagemHelpers.ts` |
| Sem regra definida para acuracidade por pessoa: nao ha numero a mostrar. */} | `src/features/quality/components/triagem-page/MeuDesempenhoCard.tsx` |
| * RB-100: abre a repescagem das pecas reprovadas (no maximo 4 por cadeia). */ | `src/features/quality/components/triagem-page/RepescarTriagemButton.tsx` |
| E-134: a triagem nascia sem lote (o service inseria apenas `operador_id`), entao o laudo | `src/features/quality/hooks/useLotesParaTriagem.ts` |
| aconteceu em `concluir_triagem` e nao pode falhar por causa de uma metrica. | `src/features/quality/services/triagemConclusao.ts` |
| O cartão inteiro abre a ficha do lote: o clique daqui não pode chegar nele. | `src/features/receiving/components/AcoesDaChegada.tsx` |
| O banco recusa: a compra não pode levar mais peças do que a nota importada traz. | `src/features/receiving/components/CompararNotas.tsx` |
| * O que a doca espera, por prazo. A data vem de Compras: aqui ninguém a muda. */ | `src/features/receiving/components/OQueVaiChegar.tsx` |
| U-017: a etapa de validacao vive em `?etapa=`. Antes `itemScanned`/`locationScanned` eram | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| E-128: um lote só carrega volumes uma vez — refetch da lista não pode zerar a contagem. | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| Prova de que o produto e a posicao foram lidos de verdade, nao apenas sinalizados. | `src/features/receiving/pages/ConferenciaRecebimento.tsx` |
| * Não é status: reúne o que ainda não chegou, por prazo. */ | `src/features/receiving/pages/RecebimentoPage.tsx` |
| some para quem nao pode registrar sao as portas de escrita: os dois dialogos do header e | `src/features/receiving/pages/RecebimentoPage.tsx` |
| tabela do kit é `tarefas_kit`. A cópia vendorizada pede `tarefas` e não pode ser editada: | `src/features/tarefas/registrar.ts` |
| * O adaptador pede o id de forma sincrônica (não pode ser hook), então a | `src/features/tarefas/registrar.ts` |
| * "4 h", "8 h", "30 dias" - o jeito que a regra R160 fala. */ | `src/features/wms/services/temposService.ts` |
| * Sem paginacao na tela: teto explicito para a lista de um lote nao crescer sem limite. */ | `src/features/wms/services/volumesService.ts` |
| para manter o componente dentro do limite de tamanho e porque o mesmo par | `src/hooks/useAcoesMalhaEventos.ts` |
| Notifications request permission should ideally be triggered by a user action | `src/hooks/useAppLayoutState.ts` |
| Sem isto, uma falha de auditoria (RLS, permissao, rede) some em silencio | `src/hooks/useAuditLog.ts` |
| * Unica regra de Voltar do app. Antes a mesma logica vivia copiada em | `src/hooks/useBackNavigation.ts` |
| * Tempo maximo entre duas teclas para ainda serem do mesmo codigo (leitor envia tudo de uma vez). */ | `src/hooks/useBarcodeScanner.ts` |
| E150: exclusao em massa so em tabela de apoio. As tabelas de negocio | `src/hooks/useBulkActions.ts` |
| Apenas com taxa > 10% | `src/hooks/useDivergencias.ts` |
| Devolve os lotes na ordem de consumo e qual deve sair primeiro. | `src/hooks/useFEFO.ts` |
| Paginado, nao `.limit(500)`: conquista fora da primeira pagina sumia da tela e o usuario | `src/hooks/useGamificacao.ts` |
| observa novamente apenas quando as opções escalares mudam (options é objeto novo a cada render) | `src/hooks/useIntersectionObserver.ts` |
| * Padrao `true`: quem ja concedeu a permissao do navegador continua recebendo, e so | `src/hooks/useNotificacaoPushAtiva.ts` |
| * Agora ela e apenas tradutor: le a lista do NotificationContext (fonte unica do poll e | `src/hooks/useNotificacoes.ts` |
| apenas sai da lista, como antes. Aviso local: o contexto e a fonte da lista. | `src/hooks/useNotificacoes.ts` |
| Notificacoes regulares nao sao apagadas, apenas saem da lista. | `src/hooks/useNotificacoes.ts` |
| permissao de push mudam, tocar no botao de som derrubava e recriava os canais. A | `src/hooks/useNotificationRealtime.ts` |
| Permissao fora do teto = usuario sem acesso ao que deveria ver. | `src/hooks/usePermissions.ts` |
| Paginado, nao `.limit(500)`: `profiles` define a lista de operadores (e os `ids` das tres | `src/hooks/useProdutividade.ts` |
| em vez de `.limit(500)`: aqui o resultado e CONTAGEM e media por operador, e um corte | `src/hooks/useProdutividade.ts` |
| Transicao invalida nao pode virar UPDATE silencioso: a maquina de estados e a mesma | `src/hooks/useTarefas.ts` |
| Limita a execução a no máximo uma vez por intervalo | `src/hooks/useThrottle.ts` |
| 1024)).toFixed(1)} MB; o limite e ${mb} MB.`; | `src/hooks/useTriagemFotos.ts` |
| F304: o array guardava a URL assinada (expira em 7 dias). Para salvar, o que interessa e o | `src/hooks/useTriagemFotos.ts` |
| `consulta.select("id")` abaixo; a regra só reconhece o select inline. | `src/hooks/useTrocasDevolucoes.ts` |
| `"useBlocker must be used within a data router"` NA RENDERIZAÇÃO — e `LeaveGuard` é montado | `src/hooks/useUnsavedChanges.ts` |
| — cada um chamando seus hooks sem condição — não viola a regra dos hooks. | `src/hooks/useUnsavedChanges.ts` |
| escopo produto+lote identifica no maximo uma linha; sem teto a leitura traz a | `src/hooks/useInventarioCiclico/index.ts` |
| Paginado, nao `.limit(500)`: `saldoSistema` abaixo e a SOMA das linhas da posicao e | `src/hooks/useInventarioCiclico/index.ts` |
| Posicao bloqueada nao pode ser contada por ninguem; entrar no denominador transformaria | `src/hooks/useInventarioCiclico/utils.ts` |
| do `.size-limit.json` sem que o usuario pt-BR jamais usasse dois deles. | `src/i18n/index.ts` |
| * O F375 achou a tela /configuracoes salvando apenas em localStorage com um | `src/lib/configuracoesOperador.ts` |
| médio de prazo em dias, limitado a 0-100. Sem entregas não existe score. | `src/lib/fornecedorScore.ts` |
| 5. Request notification permission | `src/lib/init.ts` |
| O id e o que tira a operacao certa da fila: nao pode repetir no mesmo milissegundo. | `src/lib/offlineQueue.ts` |
| Regra de ouro do useOfflineCache: insert/update direto na tabela. | `src/lib/offlineQueue.ts` |
| * Reenvia a fila. Devolve quantas ficaram pendentes (falha de rede ou de negocio). | `src/lib/offlineQueue.ts` |
| * Prazo medido por fornecedor. `received` é o fim do fluxo da compra, então a última | `src/lib/prazoReal.ts` |
| * Pede permissao (se preciso), cria a inscricao e a persiste no servidor. | `src/lib/pushSubscription.ts` |
| refazer apenas as consultas de estoque, em vez das 203 do app. Tela que o usuario esta vendo e | `src/lib/queryKeys.ts` |
| * Destino para onde o usuario deve ir depois de entrar (etapa U-036 do PLANO_200). | `src/lib/redirectPosLogin.ts` |
| que recebe o destino por `state` (nao por query) e precisa da mesma validacao. */ | `src/lib/redirectPosLogin.ts` |
| Request notification permission | `src/lib/register-sw.ts` |
| Nunca enviar email — apenas identificador opaco. | `src/lib/sentry.ts` |
| (organização `promobrindes`, dados na Europa). Regra da casa: nenhuma | `src/lib/sentryPrivacidade.ts` |
| * Limite conhecido: a máscara reconhece FORMATO (e-mail, CPF, telefone, token, | `src/lib/sentryPrivacidade.ts` |
| não é reconhecido — por isso mensagem de erro não deve carregar nome. | `src/lib/sentryPrivacidade.ts` |
| sistemas e não tem limite de taxa por projeto (isso é do plano Business). | `src/lib/sentryPrivacidade.ts` |
| * - O MESMO erro sai no máximo `tetoRepeticao` vezes enquanto a aba estiver | `src/lib/sentryPrivacidade.ts` |
| - Erros DIFERENTES saem no máximo `tetoTotal` vezes por janela; a janela zera | `src/lib/sentryPrivacidade.ts` |
| * Limite de assinaturas lembradas; acima disso a aba para de enviar. */ | `src/lib/sentryPrivacidade.ts` |
| * F144: prazo de resolucao de trocas e devolucoes. | `src/lib/slaTrocas.ts` |
| * O registro nascia com `data_abertura` e nenhum prazo: ficava em `aberto` para sempre sem | `src/lib/slaTrocas.ts` |
| * true quando passou do prazo e o registro continua em andamento. */ | `src/lib/slaTrocas.ts` |
| * Ordenacao de consumo de lotes (regra de dominio "Consumo de lote FIFO, FEFO e LIFO"). | `src/lib/sugestaoLote.ts` |
| * Ordena os lotes na ordem em que devem ser consumidos. Somente leitura: devolve um | `src/lib/sugestaoLote.ts` |
| * Um `.limit(500)` solto numa consulta sem `.order()` devolve um subconjunto arbitrario, que pode | `src/lib/supabasePaginacao.ts` |
| ── Shared validation messages (PT-BR) ── | `src/lib/validations.ts` |
| // F363: a validacao de CPF/CNPJ vivia em QUATRO copias, e a unica que rodava | `src/lib/validators.ts` |
| justamente a que nenhum teste cobria. A regra do digito verificador passa a | `src/lib/validators.ts` |
| * Limite do rascunho aceito pelo Zapp na rota de entrada | `src/lib/zappWeb.ts` |
| puxava o zod para o chunk de entrada e estourava o orçamento do `size-limit`. | `src/lib/zodSemEval.ts` |
| * Mensagem legível no nível do corpo. O 429 do rate limit manda `error: "rate_limited"` + | `src/lib/edge/invoke.ts` |
| * Quanto esperar num 429. `_shared/rate-limit.ts:rateLimitResponse` manda o número no header | `src/lib/edge/invoke.ts` |
| 429 antes de qualquer outra leitura: o corpo de rate limit não tem `details` de campo, e sem | `src/lib/edge/invoke.ts` |
| * O `in.(...)` viaja na URL: lista longa estoura o limite dela. */ | `src/lib/importacao/ajustesPorPlanilha.ts` |
| Tolerancia proporcional ao tamanho: ~1 erro a cada 3 caracteres, no maximo 4. | `src/lib/navigation/sugerirRota.ts` |
| $/, "Telefone aceita apenas números, espaços, ( ) + -"), | `src/lib/validations/cadastros.ts` |
| [0-9A-Fa-f]{6}$/, "Cor deve estar no formato #RRGGBB"), | `src/lib/validations/cadastros.ts` |
| Teto da lista de lotes/posicoes por produto. Era um .limit(500) silencioso: | `src/pages/AjustesEstoque.tsx` |
| validacao do hook terminava fora do render, sem nenhum aviso. | `src/pages/AjustesEstoque.tsx` |
| .limit(500) escondia as solicitacoes mais antigas: aprovacao pendente que | `src/pages/AprovacaoMovimentacoes.tsx` |
| .limit(500) aqui deixava lote vencido fora do bloqueio, ou seja, | `src/pages/Automacoes.tsx` |
| A regra de alerta é da edge function `stock-alert` (e da configuração em | `src/pages/Automacoes.tsx` |
| real (403 de papel, 503 de configuração, 429 de limite). | `src/pages/Automacoes.tsx` |
| .limit(500) aqui nao podia cortar: as posicoes "livres" saem deste conjunto, | `src/pages/EndereçamentoAutomatico.tsx` |
| Push so depois de gesto do usuario: o hook pede permissao na montagem | `src/pages/Gamificacao.tsx` |
| .limit(500) sumia com o excedente: lote que nao aparece na lista nao e expedido. | `src/pages/Lotes.tsx` |
| V056: a tela era somente leitura. Bloquear e quarentenar usam o enum | `src/pages/Lotes.tsx` |
| wave-planning (mesmo limite de 20 por onda), entao a previa e o retrato do | `src/pages/Ondas.tsx` |
| .limit(500) escondia os agendamentos mais antigos, que continuavam rodando | `src/pages/RelatoriosAgendados.tsx` |
| (wmsRoutes.tsx:119-146): quem nao pode conferir vai para a lista, nao para "Acesso Negado". | `src/pages/Scanner.tsx` |
| Arquivo dedicado: a regra react-refresh/only-export-components conta como | `src/pages/chavesIndicadores360Lazy.tsx` |
| .limit(500) era um teto silencioso: ao passar de 500 usuarios, os demais | `src/pages/admin/UsersPage.tsx` |
| permissao para ler `auth.sessions`. | `src/pages/admin/UsersPage.tsx` |
| .limit(500) escondia as categorias seguintes do cadastro. | `src/pages/categories/CategoriesPage.tsx` |
| perdeu a permissao; o update ainda e validado pela RLS. | `src/pages/notifications/NotificationsPage.tsx` |
| O pedido nao guarda preco por item, entao a faixa vem do valor de negocio informado aqui. | `src/pages/orders/components/PresenteDoPedidoCard.tsx` |
| Sem regra definida para acuracidade por pessoa: nao ha numero a mostrar. */} | `src/pages/profile/EstatisticasOperacionais.tsx` |
| F270: antes so olhava tamanho minimo e trocava sem confirmar quem esta no teclado. | `src/pages/profile/ProfilePage.tsx` |
| Validação real do local: o destino precisa conferir com o sugerido | `src/pages/putaway/PutawayPage.tsx` |
| .limit(500) escondia produtos do seletor de controle de qualidade. | `src/pages/quality/QualityPage.tsx` |
| .limit(500) escondia lotes do seletor: o lote que existe nao podia ser | `src/pages/quality/QualityPage.tsx` |
| Colunas explicitas + `.limit(500)`: `select("*")` sem teto cresce com a tabela. | `src/pages/serials/SerialsPage.tsx` |
| .limit(500) escondia os armazens seguintes do cadastro. | `src/pages/warehouses/WarehousesPage.tsx` |
| as entradas abaixo. O registry recusa permissao nao concedida e versao | `src/plugins/host/catalogo.ts` |
| * Deliberadamente nao lanca: uma integracao de plugin quebrada nao pode | `src/plugins/host/eventos.ts` |
| derrubar o fluxo de negocio que emitiu o evento. O registry ja isola cada | `src/plugins/host/eventos.ts` |
| papeis que o usuario atual alcanca. Item de plugin passa pela mesma regra de | `src/plugins/host/permissaoDeRota.ts` |
| "sem permissao cadastrada" (falar com o admin) e nao "erro, tente de novo". | `src/services/authService.ts` |
| * Status de negocio do lote. `esgotado` e derivado de `quantidade_atual = 0` | `src/services/batchService.ts` |
| * Atribui até `limite` tarefas pendentes sem operador ao operador de menor carga | `src/services/distribuicaoTarefasService.ts` |
| (a edge escolhe; as `limite` tarefas vão para o MESMO operador). | `src/services/distribuicaoTarefasService.ts` |
| O score e uma media sobre o historico: com `.limit(2000)` o fornecedor mais antigo ficava com | `src/services/fornecedorScoreService.ts` |
| Sem `limit` explicito a lista vinha cortada em 500 posicoes sem nenhum aviso na tela. | `src/services/inventoryService.ts` |
| RLS bloqueada devolve 0 linhas como "sucesso"; e um lote parcial não pode passar por inteiro. | `src/services/inventoryService.ts` |
| * Validacao leve no cliente; o tipo `inet` do banco e a validacao final. */ | `src/services/ipWhitelistService.ts` |
| tentativas — a senha podia ser testada sem limite. | `src/services/loginComLockout.ts` |
| mensagem. O rate limit por IP cai aqui como 429 — a edge manda `retry_after_seconds` no | `src/services/loginComLockout.ts` |
| assim mesmo — o limite de 10 tentativas por minuto por IP não valia nada. | `src/services/loginComLockout.ts` |
| Codigo que nao existe nao pode virar "sem posicao": a RPC aplicaria so o outro lado. | `src/services/movimentacaoService.ts` |
| apenas soma no destino. Alocacao com origem e um deslocamento entre posicoes. | `src/services/movimentacaoService.ts` |
| * Id do pedido quando o alerta foi gerado pela regra de pedido parado; senão `null`. */ | `src/services/pedidosParadosService.ts` |
| o saldo so cai quando a saida e confirmada com foto. Toda a regra vive no banco | `src/services/presenteService.ts` |
| tela e qualquer outro consumidor obedeçam a mesma regra. | `src/services/presenteService.ts` |
| * Regra da quantidade de uma ocorrencia de perda. | `src/services/quantidadeDaOcorrencia.ts` |
| * Fica fora da tela porque e regra de negocio: o saldo do fornecedor espera enquanto ha ocorrencia aberta, e | `src/services/quantidadeDaOcorrencia.ts` |
| * Texto do campo, e nao numero: vazio nao pode virar zero. */ | `src/services/quantidadeDaOcorrencia.ts` |
| * Pecas devolvidas ao fornecedor: nao pode passar do que foi ocorrido. | `src/services/quantidadeDaOcorrencia.ts` |
| F292: `.limit(500)` sem paginacao cortava a lista em silencio — lote recebido depois do | `src/services/receivingService.ts` |
| * Extrai apenas os produtos do XML para importação rápida | `src/utils/parseNFXML.ts` |
| unica parte da funcao com regra de negocio e ficava inline. A funcao escolhe | `supabase/functions/_shared/abc.ts` |
| Devolve `null` quando o erro e do pedido e deve seguir o fluxo normal. | `supabase/functions/_shared/ai-provider.ts` |
| Sem linha em alertas_config a regra continua valendo (comportamento historico); a | `supabase/functions/_shared/alertas.ts` |
| ter `estoque_minimo` configurado. Antes nao gerava alerta nenhum: a regra exigia | `supabase/functions/_shared/alertas.ts` |
| `minimo > 0`, e `out_of_stock` ficava so como metrica da resposta da funcao. | `supabase/functions/_shared/alertas.ts` |
| * Autoriza por papel. Devolve `Response` quando deve recusar e `Autorizacao` | `supabase/functions/_shared/auth.ts` |
| Consolida CORS, validação Zod, client e erros — contratos inalterados. | `supabase/functions/_shared/bulk.ts` |
| * Executa `tasks` com no máximo `limit` promessas em voo simultaneamente. */ | `supabase/functions/_shared/bulk.ts` |
| * Mesma regra de `src/lib/contagemDoLote.ts`: quantas pecas o conferente contou, ou `null` se o | `supabase/functions/_shared/contagem-lote.ts` |
| F279: os fetch do cliente Correios passavam sem deadline e um Correios degradado prendia a | `supabase/functions/_shared/correios-timeout_test.ts` |
| edge ate o limite da plataforma. O contrato e que TODA chamada de rede carregue `timeoutMs` | `supabase/functions/_shared/correios-timeout_test.ts` |
| * F279: sem deadline, um Correios *degradado* (nao fora) deixava a edge pendurada ate o limite da | `supabase/functions/_shared/correios.ts` |
| qualquer conta da Vercel, entao nao pode continuar na lista de origens confiaveis. | `supabase/functions/_shared/cors_test.ts` |
| * Nao existia nenhuma validacao de CPF/CNPJ/CEP no repo (grep em src/ e | `supabase/functions/_shared/documentos.ts` |
| verdade — nao apenas o tamanho. | `supabase/functions/_shared/documentos.ts` |
| Validacao de codigo de barras usada por validate-ean e scan-barcode. | `supabase/functions/_shared/ean.ts` |
| * Erro de negócio esperado dentro do `try` deve ser lançado como `ErroPublico`. | `supabase/functions/_shared/envelope.ts` |
| o front mostra "sem permissão", não manda o usuário logar de novo. */ | `supabase/functions/_shared/envelope.ts` |
| * Erro de negócio deliberado: a mensagem é segura para o cliente. */ | `supabase/functions/_shared/envelope.ts` |
| CHECK violation: valor viola regra de cadastro (quantidade negativa, status invalido) | `supabase/functions/_shared/envelope.ts` |
| `ErroPublico` escapa dessa regra e responde com o próprio status. | `supabase/functions/_shared/envelope.ts` |
| NOT_IMPLEMENTED tem de ser distinguivel de "sem sessao" e de "sem permissao": sao tres decisoes | `supabase/functions/_shared/envelope_test.ts` |
| E-109: erro do banco nao pode sair como 500 generico. Cada codigo tem um status que o front | `supabase/functions/_shared/envelope_test.ts` |
| sabe tratar; sem isso, violacao de unicidade e "sem permissao" chegavam iguais a "servidor caiu". | `supabase/functions/_shared/envelope_test.ts` |
| * Cliente HTTP compartilhado para integrações ERP (SAP Business One Service Layer | `supabase/functions/_shared/erp.ts` |
| ---------- SAP Business One (Service Layer) ---------- | `supabase/functions/_shared/erp.ts` |
| * Expoe so `from(...).select(...)`: serve a funcao que apenas le, onde esquecer um `.eq` em uma | `supabase/functions/_shared/escopo-tenant.ts` |
| Testes do ExternalBridgeSchema: cleanup_telemetry nao pode aceitar prazo que apaga tudo. | `supabase/functions/_shared/external-bridge-schema_test.ts` |
| travava a function ate o limite da plataforma (150s) e o cliente ficava sem | `supabase/functions/_shared/fetch-resiliente.ts` |
| * Tempo maximo em ms. Padrao 10_000. */ | `supabase/functions/_shared/fetch-resiliente.ts` |
| * Cliente mínimo que os executores precisam — injetado para o teste nao tocar a rede. */ | `supabase/functions/_shared/fila.ts` |
| sem gaps — o chamador deve reamostrar/zero-fill antes) e devolvem | `supabase/functions/_shared/forecast.ts` |
| O último valor observado é 29 → previsão de 5 passos deve superar 30 | `supabase/functions/_shared/forecast_test.ts` |
| * Regra de status: 400 é requisição malformada (JSON ilegível, método errado, | `supabase/functions/_shared/http.ts` |
| * Limite padrão de upload das funções multipart (10 MB). */ | `supabase/functions/_shared/http.ts` |
| * Tamanho máximo por arquivo; 0 desliga a checagem. */ | `supabase/functions/_shared/http.ts` |
| cria nada, apenas devolve o primeiro. | `supabase/functions/_shared/idempotencia.ts` |
| * Limite conservador: a chave vai para o indice do numero do documento. */ | `supabase/functions/_shared/idempotencia.ts` |
| arrays. `MAX_DEPTH` evita estouro em estrutura ciclica; a partir do limite o | `supabase/functions/_shared/logger.ts` |
| F339: excecao nao tratada num handler envolto por withLogging deve sair como | `supabase/functions/_shared/logger_test.ts` |
| `.limit(20000)`: o resultado vinha truncado sem erro. A consulta recebe o intervalo | `supabase/functions/_shared/paginar.ts` |
| `[de, ate]` e deve ter `.order(...)` estável para as páginas não se sobreporem. | `supabase/functions/_shared/paginar.ts` |
| * Regra pura do alerta de pedidos parados (`alert-pending-orders`). | `supabase/functions/_shared/pedidosParados.ts` |
| * Valor de `dados_contexto.fonte` que identifica alerta gerado por esta regra. */ | `supabase/functions/_shared/pedidosParados.ts` |
| * Regra do alerta de qualidade da triagem (`alert-quality`). | `supabase/functions/_shared/qualidade-triagem.ts` |
| * Monta o alerta so dos tenants que passaram do limite. */ | `supabase/functions/_shared/qualidade-triagem.ts` |
| "entregue". Dado de negocio inventado e pior do que dado ausente: o operador fecha o romaneio | `supabase/functions/_shared/rastreio.ts` |
| * Regra desta camada: ou o evento veio da transportadora, ou NAO EXISTE evento. Nunca simular. | `supabase/functions/_shared/rastreio.ts` |
| * Shared rate-limit middleware for Edge Functions. | `supabase/functions/_shared/rate-limit.ts` |
| are ephemeral and can be replicated, this is a soft limit — good | `supabase/functions/_shared/rate-limit.ts` |
| // O que muda aqui: o teto passa a ser 256 KB, declarado num só lugar, e a chave do limite passa a | `supabase/functions/_shared/rate-limit.ts` |
| * Chave de rate limit de webhook por `source`. O IP entra depois, dentro de `rateLimit()` | `supabase/functions/_shared/rate-limit.ts` |
| * A tela gravava tipos de negocio ("estoque", "triagem") e mandava `reportType` para | `supabase/functions/_shared/relatorios.ts` |
| * Documento de estoque do SAP Business One Service Layer (F680). | `supabase/functions/_shared/sap-estoque.ts` |
| Extrair para cá deixa a regra coberta por teste sem subir servidor. | `supabase/functions/_shared/sap-estoque.ts` |
| * Shared Zod schemas for Edge Function input validation | `supabase/functions/_shared/schemas.ts` |
| Whitelist rigorosa: apenas tabelas operacionais podem ser alvo dos | `supabase/functions/_shared/schemas.ts` |
| pelo cliente, e o `limit` da consulta vinha sem teto. Agora e uniao | `supabase/functions/_shared/schemas.ts` |
| Teto fechado: antes o cliente mandava `limit` livre sobre `select("*")`. | `supabase/functions/_shared/schemas.ts` |
| na validacao e os eventos nunca chegavam ao banco. | `supabase/functions/_shared/schemas.ts` |
| Legado: aceito para `permission` sem recurso ("view" + "estoque"). | `supabase/functions/_shared/schemas.ts` |
| * Formato legado de validação (objeto `{success,data}` / `{success:false,...}`). | `supabase/functions/_shared/schemas.ts` |
| devolve a `Response` 422 no envelope único. Mantido apenas para compatibilidade | `supabase/functions/_shared/schemas.ts` |
| * `webhook-receiver` v1: envelope minimo de um webhook generico de provedor externo. | `supabase/functions/_shared/schemas.ts` |
| * Regras puras do alerta de prazo estourado das tarefas (D1-ALE-M10). | `supabase/functions/_shared/sla-tarefas.ts` |
| * `alert-sla-breach` publicada em producao apenas devolvia o proprio corpo: nao | `supabase/functions/_shared/sla-tarefas.ts` |
| concluida ou cancelada nao responde por prazo. | `supabase/functions/_shared/sla-tarefas.ts` |
| * Prazo vencido ha mais que isso vira alerta critico; menos, aviso. */ | `supabase/functions/_shared/sla-tarefas.ts` |
| * `agora` e injetado para o teste ser deterministico. Prazo nulo, vazio, invalido | `supabase/functions/_shared/sla-tarefas.ts` |
| Prazo exatamente igual a agora ainda nao estourou: atraso comeca depois. | `supabase/functions/_shared/sla-tarefas.ts` |
| Testes de readUpstream: falha de terceiro nao pode virar sucesso. | `supabase/functions/_shared/upstream_test.ts` |
| * Shared validation utilities for Edge Functions | `supabase/functions/_shared/validation.ts` |
| com `x-request-id` e CORS. Este módulo fica apenas como compatibilidade. | `supabase/functions/_shared/validation.ts` |
| Tipo mínimo para não depender do lib.dom na compilação das funções. | `supabase/functions/_shared/webauthn.ts` |
| * REGRA DESTA CAMADA: o caminho sem segredo configurado RECUSA. `exigirSegredo` lança, e o | `supabase/functions/_shared/webhooks.ts` |
| secrets set X=""` não deve virar "autenticação desligada". | `supabase/functions/_shared/webhooks.ts` |
| que impede replay — reenviar a requisição antiga mantém o timestamp antigo, que expira. */ | `supabase/functions/_shared/webhooks.ts` |
| * Mínimo do cliente Supabase que estas funções usam. Estrutural de propósito: o cliente real do | `supabase/functions/_shared/webhooks.ts` |
| * Nome da transportadora do corpo bruto do webhook, antes de qualquer validacao de schema. | `supabase/functions/_shared/webhooks.ts` |
| * Vive aqui, e nao em `carrier-webhooks/`, porque o replay (E-043) precisa da MESMA regra para | `supabase/functions/_shared/webhooks.ts` |
| seguros para nome de env var — uma transportadora com nome "estranho" no corpo nao deve | `supabase/functions/_shared/webhooks.ts` |
| Evento tratado sem golden e caminho de negocio sem prova de que o formato real entra. | `supabase/functions/_shared/contracts/compat_test.ts` |
| - header ausente = versao mais ANTIGA ativa, nunca a mais nova (cliente velho nao pode | `supabase/functions/_shared/contracts/registry.ts` |
| validacao de corpo: 422 e "o corpo nao casa com o schema", 400 aqui e "nao existe o contrato | `supabase/functions/_shared/contracts/registry.ts` |
| a declaracao violar a politica do ADR 0003. Cada regra abaixo existe porque sua ausencia e um | `supabase/functions/_shared/contracts/registry.ts` |
| depreciacao so quando a versao esta depreciada, para o emissor descobrir o prazo sem ler doc. | `supabase/functions/_shared/contracts/registry.ts` |
| definido dentro de um `_test.ts` nao pode cair na varredura de politica. | `supabase/functions/_shared/contracts/registry.ts` |
| nao tem prazo e o emissor antigo quebra sem aviso (ou ja quebrou); | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| 2. o default de um contrato nao pode ser a versao mais nova enquanto houver versao ativa mais | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| 3. a canonica nao pode estar depreciada e toda versao nao canonica tem de ter `upcast`. | `supabase/functions/_shared/contracts/registry_policy_test.ts` |
| … +191 linhas — lista completa em `context.json` | |
