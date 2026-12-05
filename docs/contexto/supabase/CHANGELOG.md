# CHANGELOG do snapshot Supabase

Diff semântico gerado a cada coleta em que algo mudou.

## 2026-12-05 12:54 UTC

- **colunas** removido (1): `public.entity_versions.tenant_id`
- **colunas** alterado (76): `public.agv_devices.tenant_id`, `public.agv_missions.tenant_id`, `public.ajustes_estoque.tenant_id`, `public.alertas_config.tenant_id`, `public.alertas_historico.tenant_id`, `public.aprovacoes_movimentacao.tenant_id`, `public.armazens.tenant_id`, `public.audit_log.tenant_id`, `public.categorias.tenant_id`, `public.checkpoints_zona.tenant_id`, `public.clientes.tenant_id`, `public.comprovantes_entrega.tenant_id`, `public.conquistas_definicoes.tenant_id`, `public.conquistas_usuarios.tenant_id`, `public.custodia_transferencias.tenant_id`, `public.desafios_diarios.tenant_id`, `public.desafios_usuarios.tenant_id`, `public.estoque_posicao.tenant_id`, `public.eventos_picking.tenant_id`, `public.eventos_triagem.tenant_id`, `public.fornecedor_scores.tenant_id`, `public.gamificacao_loja.tenant_id`, `public.gamificacao_transacoes.tenant_id`, `public.gamificacao_usuarios.tenant_id`, `public.inspecoes_qualidade.tenant_id`, `public.integration_logs.tenant_id`, `public.inventario_ciclos.tenant_id`, `public.inventario_config.tenant_id`, `public.inventario_contagens.tenant_id`, `public.inventory_lots.tenant_id`, `public.locations.tenant_id`, `public.lot_movements.tenant_id`, `public.lotes.tenant_id`, `public.metas_kpi.tenant_id`, `public.metricas_dashboard.tenant_id`, `public.metricas_operacionais.tenant_id`, `public.nfe_documents.tenant_id`, `public.nfe_items.tenant_id`, `public.notificacoes.tenant_id`, `public.ocorrencias_perda.tenant_id` … (+36)
- **constraints** adicionado (1): `public.trocas_devolucoes.trocas_devolucoes_quantidade_positiva`
- **functions** alterado (7): `public.aplicar_ajuste_estoque()`, `public.current_tenant_id()`, `public.default_tenant_id()`, `public.effective_tenant_id()`, `public.handle_new_user()`, `public.has_role(_user_id uuid, _role app_role)`, `public.is_tenant_admin(_tenant_id uuid, _user_id uuid)`
- **grants** alterado (1): `public.entity_versions:authenticated`
- **indexes** adicionado (5): `public.idx_feature_flags_active`, `public.idx_feature_flags_key`, `public.idx_versions_date`, `public.idx_versions_entity`, `public.idx_versions_user`
- **indexes** removido (1): `public.idx_entity_versions_tenant`
- **lints** adicionado (7): `policy_auth_fn_not_wrapped:public.ip_whitelist.Admins and supervisors can view IP whitelist`, `policy_auth_fn_not_wrapped:public.ip_whitelist.Admins can manage ip_whitelist`, `policy_auth_fn_not_wrapped:public.login_logs.Users can view their own login logs`, `policy_auth_fn_not_wrapped:public.produtos.produtos_delete_admin`, `policy_auth_fn_not_wrapped:public.user_devices.Users can manage their own devices`, `policy_auth_fn_not_wrapped:public.user_devices.Users can view their own devices`, `rls_no_policies:public.entity_versions`
- **lints** removido (1): `policy_auth_fn_not_wrapped:public.entity_versions.entity_versions_insercao`
- **migrations** adicionado (6): `20261205110000_SEC_effective_tenant_sem_fallback_F469`, `20261205111000_FIX_handle_new_user_tenant_id`, `20261205170000_F471_delete_produtos_admin`, `20261205171000_F466_baseline_ip_whitelist_login_logs_user_devices`, `20261205172000_F140_trocas_quantidade_positiva`, `20261205173000_F016_ajuste_estoque_por_posicao`
- **policies (RLS)** adicionado (1): `public.produtos.produtos_delete_admin`
- **policies (RLS)** removido (3): `public.entity_versions.entity_versions_insercao`, `public.entity_versions.entity_versions_leitura`, `public.entity_versions.entity_versions_tenant_isolation`
- **policies (RLS)** alterado (5): `public.ip_whitelist.Admins and supervisors can view IP whitelist`, `public.ip_whitelist.Admins can manage ip_whitelist`, `public.login_logs.Users can view their own login logs`, `public.user_devices.Users can manage their own devices`, `public.user_devices.Users can view their own devices`

## 2026-12-05 08:35 UTC

- Snapshot inicial.

