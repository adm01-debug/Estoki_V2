# Policies (RLS)


Visão consolidada (inclui `storage.objects` e `realtime.messages`); detalhes por tabela em `tables/`.

| tabela | policy | cmd | tipo | roles | USING | WITH CHECK |
|---|---|---|---|---|---|---|
| arquivo.products | Authenticated read products | SELECT | PERMISSIVE | authenticated | `true` |  |
| arquivo.products | Staff delete products | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| arquivo.products | Staff insert products | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| arquivo.products | Staff update products | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| arquivo.products | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.agv_devices | Admins/supervisores gerenciam AGVs | ALL | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| public.agv_devices | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.agv_missions | Admins deletam | DELETE | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.agv_missions | Admins/supervisores atualizam | UPDATE | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |  |
| public.agv_missions | Autenticados criam missões | INSERT | PERMISSIVE | authenticated |  | `((requested_by = auth.uid()) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role))` |
| public.agv_missions | Autenticados leem missões | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.agv_missions | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.ajustes_estoque | Ajustes são visíveis para admins e supervisores | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |  |
| public.ajustes_estoque | Apenas admins e supervisores podem atualizar status de ajuste | UPDATE | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| public.ajustes_estoque | Qualquer operador autenticado pode criar pedido de ajuste | INSERT | PERMISSIVE | authenticated |  | `((( SELECT auth.uid() AS uid) = operador_id) AND (status = 'pendente'::text) AND (aprovado_por IS NULL))` |
| public.ajustes_estoque | Solicitante ve o proprio ajuste | SELECT | PERMISSIVE | authenticated | `(auth.uid() = operador_id)` |  |
| public.ajustes_estoque | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.alertas_config | Admins can manage alertas_config | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| public.alertas_config | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.alertas_historico | Admins and supervisors can insert alerts | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.alertas_historico | Admins and supervisors can manage alerts | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.alertas_historico | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.analytics_events | Authenticated users can insert own analytics events | INSERT | PERMISSIVE | authenticated |  | `(user_id = ( SELECT auth.uid() AS uid))` |
| public.analytics_events | Users can read their own analytics events | SELECT | PERMISSIVE | authenticated | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role))` |  |
| public.aprovacoes_movimentacao | Admins and supervisors can update approvals | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.aprovacoes_movimentacao | Authenticated users can insert own approvals | INSERT | PERMISSIVE | authenticated |  | `(( SELECT auth.uid() AS uid) = solicitante_id)` |
| public.aprovacoes_movimentacao | Users can view relevant approvals | SELECT | PERMISSIVE | authenticated | `((solicitante_id = ( SELECT auth.uid() AS uid)) OR (aprovador_id = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.aprovacoes_movimentacao | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.armazens | armazens_delete | DELETE | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.armazens | armazens_insert | INSERT | PERMISSIVE | authenticated |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.armazens | armazens_select | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.armazens | armazens_select_all | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.armazens | armazens_update | UPDATE | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.armazens | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.audit_log | Only service role can insert audit logs | INSERT | PERMISSIVE | service_role |  | `true` |
| public.audit_log | View own or admin audit logs | SELECT | PERMISSIVE | authenticated | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role))` |  |
| public.audit_log | audit_log_select_por_tenant | SELECT | PERMISSIVE | authenticated | `(tenant_id = effective_tenant_id())` |  |
| public.audit_log | audit_log_tenant_restritivo | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.cadastros_contatos | cadastros_contatos_select_logado | SELECT | PERMISSIVE | authenticated | `(auth.uid() IS NOT NULL)` |  |
| public.cadastros_contatos | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.cadastros_parceiros | cadastros_parceiros_select_logado | SELECT | PERMISSIVE | authenticated | `(auth.uid() IS NOT NULL)` |  |
| public.cadastros_parceiros | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.categorias | categorias_delete | DELETE | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.categorias | categorias_insert | INSERT | PERMISSIVE | authenticated |  | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| public.categorias | categorias_select | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.categorias | categorias_select_all | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.categorias | categorias_update | UPDATE | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |  |
| public.categorias | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.checkpoints_zona | Authenticated users can insert own checkpoints | INSERT | PERMISSIVE | authenticated |  | `(( SELECT auth.uid() AS uid) = operador_id)` |
| public.checkpoints_zona | Staff can view checkpoints | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'operador'::app_role))` |  |
| public.checkpoints_zona | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.clientes | clientes_delete | DELETE | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.clientes | clientes_insert | INSERT | PERMISSIVE | authenticated |  | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| public.clientes | clientes_select_staff | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |  |
| public.clientes | clientes_update | UPDATE | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |  |
| public.clientes | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.colaboradores_espelho | colaboradores_espelho_select_gestao | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |  |
| public.comprovantes_entrega | Admins and supervisors can manage delivery proofs | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.comprovantes_entrega | Assigned drivers can view delivery proofs | SELECT | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role) OR (EXISTS ( SELECT 1    FROM romaneios r   WHERE ((r.id = comprovantes_entrega.romaneio_id) AND (r.responsavel_id = ( SELECT auth.uid() AS uid))))))` |  |
| public.comprovantes_entrega | Assigned users can insert delivery proofs | INSERT | PERMISSIVE | authenticated |  | `((EXISTS ( SELECT 1    FROM romaneios r   WHERE ((r.id = comprovantes_entrega.romaneio_id) AND (r.responsavel_id = ( SELECT auth.uid() AS uid))))) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.comprovantes_entrega | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.conquistas_definicoes | Admins can manage conquistas | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| public.conquistas_definicoes | conquistas_definicoes_leitura_autenticada | SELECT | PERMISSIVE | authenticated | `ativo` |  |
| public.conquistas_definicoes | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.conquistas_usuarios | Users can view own achievements | SELECT | PERMISSIVE | authenticated | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.conquistas_usuarios | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.contratos_produzidos | contratos_produzidos_service_role | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.convites_usuario | convites_usuario_escrita_admin | ALL | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.convites_usuario | convites_usuario_leitura | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR (lower(email) = lower(COALESCE((auth.jwt() ->> 'email'::text), ''::text))))` |  |
| public.custodia_transferencias | Admins and supervisors can manage custody transfers | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.custodia_transferencias | Operators can insert own custody transfers | INSERT | PERMISSIVE | authenticated |  | `(( SELECT auth.uid() AS uid) = operador_origem_id)` |
| public.custodia_transferencias | Staff or involved operators can view custody transfers | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR (operador_origem_id = auth.uid()) OR (operador_destino_id = auth.uid()))` |  |
| public.custodia_transferencias | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.db_health_snapshots | Admins podem ver snapshots de saude | SELECT | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.desafios_diarios | Admins can manage desafios | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| public.desafios_diarios | Authenticated users can view active daily challenges | SELECT | PERMISSIVE | authenticated | `(ativo = true)` |  |
| public.desafios_diarios | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.desafios_usuarios | Users can view their own challenge progress | SELECT | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.desafios_usuarios | Usuários podem atualizar seus próprios desafios | UPDATE | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.desafios_usuarios | Usuários podem ver seus próprios desafios | SELECT | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.desafios_usuarios | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.entity_versions | Staff read entity_versions | SELECT | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.entity_versions | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.estoque_posicao | Admins and supervisors can manage stock positions | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.estoque_posicao | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.evento_destinos | evento_destinos_service_role | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.evento_inbox | evento_inbox_service_role | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.evento_inbox_erros | evento_inbox_erros_service_role | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.evento_publicacao_falha | evento_publicacao_falha_service_role | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.eventos_picking | Admins and supervisors can manage picking events | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.eventos_picking | Operators can insert own picking events | INSERT | PERMISSIVE | authenticated |  | `(( SELECT auth.uid() AS uid) = operador_id)` |
| public.eventos_picking | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.eventos_triagem | Admins and supervisors can delete triage | DELETE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.eventos_triagem | Admins and supervisors can manage triage events | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.eventos_triagem | Operators can insert own triage events | INSERT | PERMISSIVE | authenticated |  | `(( SELECT auth.uid() AS uid) = operador_id)` |
| public.eventos_triagem | Operators can update own open triage | UPDATE | PERMISSIVE | authenticated | `((operador_id = auth.uid()) AND (data_fim IS NULL))` | `(operador_id = auth.uid())` |
| public.eventos_triagem | Operators can view own triage | SELECT | PERMISSIVE | authenticated | `(operador_id = ( SELECT auth.uid() AS uid))` |  |
| public.eventos_triagem | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.feature_flags | feature_flags_atualizacao | UPDATE | PERMISSIVE | authenticated | `is_tenant_admin(effective_tenant_id(), auth.uid())` | `is_tenant_admin(effective_tenant_id(), auth.uid())` |
| public.feature_flags | feature_flags_exclusao | DELETE | PERMISSIVE | authenticated | `is_tenant_admin(effective_tenant_id(), auth.uid())` |  |
| public.feature_flags | feature_flags_insercao | INSERT | PERMISSIVE | authenticated |  | `is_tenant_admin(effective_tenant_id(), auth.uid())` |
| public.feature_flags | feature_flags_leitura | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.fornecedor_scores | Admins can manage supplier scores | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.fornecedor_scores | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.gamificacao_loja | Authenticated users can view store | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.gamificacao_loja | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.gamificacao_transacoes | Usuários podem comprar itens | INSERT | PERMISSIVE | authenticated |  | `(( SELECT auth.uid() AS uid) = user_id)` |
| public.gamificacao_transacoes | Usuários veem suas próprias transações | SELECT | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.gamificacao_transacoes | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.gamificacao_usuarios | Users can view own gamification data | SELECT | PERMISSIVE | authenticated | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.gamificacao_usuarios | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.geo_whitelist | Admins can manage geo_whitelist | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| public.historico_reposicao | historico_reposicao_leitura_tenant | SELECT | PERMISSIVE | authenticated | `((tenant_id = effective_tenant_id()) AND (has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role)))` |  |
| public.historico_reposicao | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.indicadores_360_chaves | tenant_isolation | ALL | RESTRICTIVE | authenticated | `((tenant_id IS NULL) OR (tenant_id = effective_tenant_id()))` | `((tenant_id IS NULL) OR (tenant_id = effective_tenant_id()))` |
| public.inspecoes_qualidade | Staff can view quality inspections | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'operador'::app_role))` |  |
| public.inspecoes_qualidade | Usuários inserem inspeções próprias | INSERT | PERMISSIVE | authenticated |  | `(inspecionado_por = auth.uid())` |
| public.inspecoes_qualidade | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.integration_configuracoes | integration_configuracoes_admin_all | ALL | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` | `(has_role(auth.uid(), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` |
| public.integration_credenciais | integration_credenciais_sem_acesso_de_usuario | ALL | RESTRICTIVE | anon, authenticated | `false` | `false` |
| public.integration_logs | integration_logs_delete_do_tenant | DELETE | PERMISSIVE | authenticated | `(tenant_id = effective_tenant_id())` |  |
| public.integration_logs | integration_logs_escrita_do_tenant | INSERT | PERMISSIVE | authenticated |  | `(tenant_id = effective_tenant_id())` |
| public.integration_logs | integration_logs_read_admin | SELECT | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.integration_logs | integration_logs_update_do_tenant | UPDATE | PERMISSIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.inventario_ciclos | Admins and supervisors can manage inventory cycles | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.inventario_ciclos | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.inventario_config | Admins can insert config | INSERT | PERMISSIVE | authenticated |  | `has_role(auth.uid(), 'admin'::app_role)` |
| public.inventario_config | Admins can update config | UPDATE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.inventario_config | Authenticated users can view config | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.inventario_config | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.inventario_contagens | Admins and supervisors can manage inventory counts | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.inventario_contagens | Operators can insert and update own counts | UPDATE | PERMISSIVE | authenticated | `((contado_por = ( SELECT auth.uid() AS uid)) OR (recontado_por = ( SELECT auth.uid() AS uid)))` |  |
| public.inventario_contagens | Operators can insert own counts | INSERT | PERMISSIVE | authenticated |  | `(contado_por = auth.uid())` |
| public.inventario_contagens | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.inventory_lots | Authenticated read inventory_lots | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.inventory_lots | Staff delete inventory_lots | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.inventory_lots | Staff insert inventory_lots | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.inventory_lots | Staff update inventory_lots | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.inventory_lots | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.ip_whitelist | Admins and supervisors can view IP whitelist | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |  |
| public.ip_whitelist | Admins can manage ip_whitelist | ALL | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` | `has_role(auth.uid(), 'admin'::app_role)` |
| public.job_queue | Admins can view all jobs | SELECT | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.job_queue | Service role manages job_queue | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.locations | Authenticated read locations | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.locations | Staff delete locations | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.locations | Staff insert locations | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.locations | Staff update locations | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.locations | filial_isolation | ALL | RESTRICTIVE | authenticated | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role))` | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role))` |
| public.locations | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.login_attempts | Admins can view login attempts | SELECT | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.login_attempts | login_attempts_deny_delete | DELETE | RESTRICTIVE | authenticated | `false` |  |
| public.login_attempts | login_attempts_deny_insert | INSERT | RESTRICTIVE | authenticated |  | `false` |
| public.login_attempts | login_attempts_deny_update | UPDATE | RESTRICTIVE | authenticated | `false` | `false` |
| public.login_attempts | login_attempts_sem_delete | DELETE | RESTRICTIVE | anon, authenticated | `false` |  |
| public.login_attempts | login_attempts_sem_insert | INSERT | RESTRICTIVE | anon, authenticated |  | `false` |
| public.login_attempts | login_attempts_sem_select_anon | SELECT | RESTRICTIVE | anon | `false` |  |
| public.login_attempts | login_attempts_sem_update | UPDATE | RESTRICTIVE | anon, authenticated | `false` |  |
| public.login_logs | Users can view their own login logs | SELECT | PERMISSIVE | authenticated | `((auth.uid() = user_id) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.lot_movements | Authenticated read lot_movements | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.lot_movements | Staff delete lot_movements | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.lot_movements | Staff insert lot_movements | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.lot_movements | Staff update lot_movements | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.lot_movements | lot_movements_sem_delete | DELETE | RESTRICTIVE | anon, authenticated | `false` |  |
| public.lot_movements | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.lotes | Admins and supervisors can insert lots | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.lotes | Admins and supervisors can update lots | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.lotes | Authenticated users can view lots | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.lotes | filial_isolation | ALL | RESTRICTIVE | authenticated | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` |
| public.lotes | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.mestres_sync_estado | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.metas_kpi | Admins can manage KPI targets | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| public.metas_kpi | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.metricas_dashboard | Admins can manage metrics dashboard | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.metricas_dashboard | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.metricas_operacionais | Admins and supervisors can manage metrics | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.metricas_operacionais | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.nfe_documents | Admins and supervisors can insert nfe_documents | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.nfe_documents | Admins and supervisors can manage nfe_documents | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.nfe_documents | Admins and supervisors can view nfe_documents | SELECT | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.nfe_documents | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.nfe_items | Admins and supervisors can manage nfe_items | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.nfe_items | Admins and supervisors can view nfe_items | SELECT | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.nfe_items | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.notificacoes | Users can insert own notifications | INSERT | PERMISSIVE | authenticated |  | `(user_id = ( SELECT auth.uid() AS uid))` |
| public.notificacoes | Users can read own notifications | SELECT | PERMISSIVE | authenticated | `((user_id = ( SELECT auth.uid() AS uid)) OR ((user_id IS NULL) AND (has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))))` |  |
| public.notificacoes | Users can update their own notifications | UPDATE | PERMISSIVE | authenticated | `(user_id = ( SELECT auth.uid() AS uid))` |  |
| public.notificacoes | Users create own notifications or staff broadcast | INSERT | PERMISSIVE | authenticated |  | `((user_id = auth.uid()) OR ((user_id IS NULL) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))))` |
| public.notificacoes | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.ocorrencias_perda | Admins and supervisors can manage incidents | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.ocorrencias_perda | Authenticated users can report incidents | INSERT | PERMISSIVE | authenticated |  | `(( SELECT auth.uid() AS uid) = reportado_por)` |
| public.ocorrencias_perda | Users can view relevant incidents | SELECT | PERMISSIVE | authenticated | `((reportado_por = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.ocorrencias_perda | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.ondas_separacao | Admins and supervisors can manage waves | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.ondas_separacao | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.order_items | Staff can view order items | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'operador'::app_role))` |  |
| public.order_items | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.orders | Gestão para supervisores e admins | ALL | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| public.orders | Staff can view orders | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'operador'::app_role))` |  |
| public.orders | filial_isolation | ALL | RESTRICTIVE | authenticated | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` |
| public.orders | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.outbox | outbox_service_role | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.outbox_entregas | outbox_entregas_service_role | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.pagamentos | pagamentos_escrita_gestor | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` |
| public.pagamentos | pagamentos_leitura_autenticada | SELECT | PERMISSIVE | authenticated | `((tenant_id = effective_tenant_id()) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.pagamentos | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.passkey_credentials | Service role can manage passkeys | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.passkey_credentials | Users can delete their own passkeys | DELETE | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.passkey_credentials | Users can view their own passkeys | SELECT | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.password_reset_requests | Admins can update reset requests | UPDATE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| public.password_reset_requests | Users can create own reset requests | INSERT | PERMISSIVE | authenticated |  | `((( SELECT auth.uid() AS uid) = user_id) AND (user_email = (( SELECT users.email    FROM auth.users   WHERE (users.id = ( SELECT auth.uid() AS uid))))::text))` |
| public.password_reset_requests | View own or admin reset requests | SELECT | PERMISSIVE | authenticated | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role))` |  |
| public.pedidos_esperados | pedidos_esperados_leitura | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.pedidos_esperados | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.permissions | Admins can manage permissions | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| public.posicao_status_log | Authenticated can view status logs | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.posicao_status_log | Usuários inserem logs de posição próprios | INSERT | PERMISSIVE | authenticated |  | `((operador_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| public.posicao_status_log | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.posicoes_estoque | Admins and supervisors can insert positions | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.posicoes_estoque | Admins and supervisors can manage positions | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.posicoes_estoque | Admins and supervisors can update positions | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.posicoes_estoque | filial_isolation | ALL | RESTRICTIVE | authenticated | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` |
| public.posicoes_estoque | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.produtos | Admins and supervisors can insert products | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.produtos | Admins and supervisors can update products | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.produtos | Produtos: Leitura autenticados | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.produtos | Users can view products | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.produtos | produtos_delete_admin | DELETE | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.produtos | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.produtos_sync_estado | produtos_sync_estado_leitura | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.profiles | Users can update their own profile | UPDATE | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = id)` | `(( SELECT auth.uid() AS uid) = id)` |
| public.profiles | View own or staff profiles | SELECT | PERMISSIVE | authenticated | `((( SELECT auth.uid() AS uid) = id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.profiles | profiles_tenant_isolation | ALL | RESTRICTIVE | authenticated | `((id = auth.uid()) OR is_tenant_member(effective_tenant_id(), id) OR (NOT (EXISTS ( SELECT 1    FROM tenant_members tm   WHERE (tm.user_id = profiles.id)))))` | `((id = auth.uid()) OR is_tenant_member(effective_tenant_id(), id) OR (NOT (EXISTS ( SELECT 1    FROM tenant_members tm   WHERE (tm.user_id = profiles.id)))))` |
| public.profiles | profiles_update_self | UPDATE | PERMISSIVE | authenticated | `(id = auth.uid())` | `(id = auth.uid())` |
| public.purchase_orders | Authenticated read purchase_orders | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.purchase_orders | Staff delete purchase_orders | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.purchase_orders | Staff insert purchase_orders | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.purchase_orders | Staff update purchase_orders | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.purchase_orders | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.push_subscriptions | push_subscriptions_insert_proprias | INSERT | PERMISSIVE | authenticated |  | `(user_id = ( SELECT auth.uid() AS uid))` |
| public.push_subscriptions | push_subscriptions_select_proprias | SELECT | PERMISSIVE | authenticated | `((user_id = ( SELECT auth.uid() AS uid)) OR is_tenant_admin(tenant_id, ( SELECT auth.uid() AS uid)))` |  |
| public.push_subscriptions | push_subscriptions_update_proprias | UPDATE | PERMISSIVE | authenticated | `(user_id = ( SELECT auth.uid() AS uid))` | `(user_id = ( SELECT auth.uid() AS uid))` |
| public.push_subscriptions | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.quality_inspections | Admins can delete inspections | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.quality_inspections | Authenticated users can read inspections | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.quality_inspections | Inspectors and admins can update inspections | UPDATE | PERMISSIVE | authenticated | `((inspector_id = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `((inspector_id = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.quality_inspections | Inspectors create own inspections | INSERT | PERMISSIVE | authenticated |  | `(inspector_id = auth.uid())` |
| public.quality_inspections | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.query_telemetry | Admins can manage telemetry | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| public.query_telemetry | Authenticated users can insert own telemetry | INSERT | PERMISSIVE | authenticated |  | `(user_id = ( SELECT auth.uid() AS uid))` |
| public.query_telemetry | Users can view own telemetry | SELECT | PERMISSIVE | authenticated | `(user_id = ( SELECT auth.uid() AS uid))` |  |
| public.rastreamento_historico | Admins and supervisors can manage tracking history | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.rastreamento_historico | Users can insert own tracking history | INSERT | PERMISSIVE | authenticated |  | `(operador_id = ( SELECT auth.uid() AS uid))` |
| public.rastreamento_historico | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.receiving_items | Authenticated read receiving_items | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.receiving_items | Staff delete receiving_items | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.receiving_items | Staff insert receiving_items | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.receiving_items | Staff update receiving_items | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.receiving_items | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.receivings | Authenticated read receivings | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.receivings | Staff delete receivings | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.receivings | Staff insert receivings | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.receivings | Staff update receivings | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.receivings | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.recuperacao_materiais | Admins can manage recuperacao | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.recuperacao_materiais | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.regras_ponto_pedido | Admins and supervisors can manage reorder rules | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.regras_ponto_pedido | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.relatorios_agendados | Admins and supervisors can view scheduled reports | SELECT | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.relatorios_agendados | Admins can manage scheduled reports | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.relatorios_agendados | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.reorder_suggestions | reorder_suggestions_escrita_por_papel | ALL | PERMISSIVE | authenticated | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)))` | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)))` |
| public.reorder_suggestions | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.role_permissions | Admins and supervisors can view role permissions | SELECT | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.role_permissions | Admins can manage role_permissions | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |
| public.romaneio_itens | Admins and supervisors can manage manifest items | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.romaneio_itens | Authorized users can view manifest items | SELECT | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role) OR (EXISTS ( SELECT 1    FROM romaneios r   WHERE ((r.id = romaneio_itens.romaneio_id) AND (r.responsavel_id = ( SELECT auth.uid() AS uid))))))` |  |
| public.romaneio_itens | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.romaneios | Admins and supervisors can manage manifests | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.romaneios | Staff or assigned driver can view romaneios | SELECT | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR (responsavel_id = auth.uid()))` |  |
| public.romaneios | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.saved_filters | Users can manage own saved filters | ALL | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` | `(( SELECT auth.uid() AS uid) = user_id)` |
| public.saved_filters | Users can read shared saved filters | SELECT | PERMISSIVE | authenticated | `(is_shared = true)` |  |
| public.saved_filters | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.serial_numbers | serial_numbers_delete | DELETE | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.serial_numbers | serial_numbers_delete_admin_supervisor | DELETE | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |  |
| public.serial_numbers | serial_numbers_insert | INSERT | PERMISSIVE | authenticated |  | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'operador'::app_role))` |
| public.serial_numbers | serial_numbers_select | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.serial_numbers | serial_numbers_select_all | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.serial_numbers | serial_numbers_update | UPDATE | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |  |
| public.serial_numbers | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.setores_checkpoint | Admins can manage checkpoints | ALL | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.setores_checkpoint | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.shipments | shipments_delete_admin | DELETE | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.shipments | shipments_insert_tenant | INSERT | PERMISSIVE | authenticated |  | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role)))` |
| public.shipments | shipments_select_tenant | SELECT | PERMISSIVE | authenticated | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role)))` |  |
| public.shipments | shipments_update_tenant | UPDATE | PERMISSIVE | authenticated | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role)))` | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role)))` |
| public.shipments | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.stock_alerts | stock_alerts_escrita_por_papel | ALL | PERMISSIVE | authenticated | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)))` | `((tenant_id = effective_tenant_id()) AND (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role)))` |
| public.stock_alerts | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.stock_movements | Authenticated read stock_movements | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.stock_movements | Staff delete stock_movements | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.stock_movements | Staff insert stock_movements | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.stock_movements | Staff update stock_movements | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.stock_movements | stock_movements_sem_delete | DELETE | RESTRICTIVE | anon, authenticated | `false` |  |
| public.stock_movements | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.streaks_historico | Users can view their own streak history | SELECT | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.streaks_historico | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.streaks_usuarios | Users can view own streaks | SELECT | PERMISSIVE | authenticated | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.streaks_usuarios | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.suppliers | Authenticated users can view suppliers | SELECT | PERMISSIVE | authenticated | `true` |  |
| public.suppliers | Staff delete suppliers | DELETE | PERMISSIVE | authenticated | `has_role(( SELECT auth.uid() AS uid), 'admin'::app_role)` |  |
| public.suppliers | Staff insert suppliers | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.suppliers | Staff update suppliers | UPDATE | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.suppliers | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.system_settings | system_settings_insert | INSERT | PERMISSIVE | authenticated |  | `((tenant_id = effective_tenant_id()) AND has_role(auth.uid(), 'admin'::app_role))` |
| public.system_settings | system_settings_select | SELECT | PERMISSIVE | authenticated | `(tenant_id = effective_tenant_id())` |  |
| public.system_settings | system_settings_update | UPDATE | PERMISSIVE | authenticated | `(tenant_id = effective_tenant_id())` | `((tenant_id = effective_tenant_id()) AND has_role(auth.uid(), 'admin'::app_role))` |
| public.system_settings | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.tarefas | Admins and supervisors can manage tasks | ALL | PERMISSIVE | authenticated | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.tarefas | Operators can update own tasks | UPDATE | PERMISSIVE | authenticated | `(operador_id = ( SELECT auth.uid() AS uid))` | `(operador_id = ( SELECT auth.uid() AS uid))` |
| public.tarefas | filial_isolation | ALL | RESTRICTIVE | authenticated | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` | `((warehouse_id IS NULL) OR (warehouse_id = user_warehouse_id()) OR has_role(auth.uid(), 'admin'::app_role))` |
| public.tarefas | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.tenant_members | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.tenant_members | tenant_members_auth_hook_072 | SELECT | PERMISSIVE | supabase_auth_admin | `true` |  |
| public.tenant_members | tenant_members_manage_admin | ALL | PERMISSIVE | authenticated | `(is_tenant_admin(tenant_id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` | `(is_tenant_admin(tenant_id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| public.tenant_members | tenant_members_select_self | SELECT | PERMISSIVE | authenticated | `((user_id = auth.uid()) OR is_tenant_admin(tenant_id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.tenants | tenants_select_membros | SELECT | PERMISSIVE | authenticated | `(is_tenant_member(id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |  |
| public.tenants | tenants_update_admins | UPDATE | PERMISSIVE | authenticated | `(is_tenant_admin(id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` | `(is_tenant_admin(id, auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))` |
| public.triagem_reprovacoes | Admins and supervisors can manage triage rejections | ALL | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| public.triagem_reprovacoes | Operators can add rejections to own open triage | INSERT | PERMISSIVE | authenticated |  | `(EXISTS ( SELECT 1    FROM eventos_triagem t   WHERE ((t.id = triagem_reprovacoes.triagem_id) AND (t.operador_id = auth.uid()) AND (t.data_fim IS NULL))))` |
| public.triagem_reprovacoes | tenant_isolation | ALL | RESTRICTIVE | authenticated | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.trocas_devolucoes | Admins and supervisors can insert trocas_devolucoes | INSERT | PERMISSIVE | authenticated |  | `(has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |
| public.trocas_devolucoes | Admins and supervisors can update trocas_devolucoes | UPDATE | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` | `(has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role))` |
| public.trocas_devolucoes | Operadores podem inserir trocas | INSERT | PERMISSIVE | authenticated |  | `((auth.uid() IS NOT NULL) AND (has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'supervisor'::app_role) OR has_role(auth.uid(), 'admin'::app_role)))` |
| public.trocas_devolucoes | Users can view relevant trocas_devolucoes | SELECT | PERMISSIVE | authenticated | `((aberto_por = ( SELECT auth.uid() AS uid)) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) OR has_role(( SELECT auth.uid() AS uid), 'supervisor'::app_role))` |  |
| public.trocas_devolucoes | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
| public.user_devices | Users can manage their own devices | ALL | PERMISSIVE | authenticated | `(auth.uid() = user_id)` | `(auth.uid() = user_id)` |
| public.user_devices | Users can view their own devices | SELECT | PERMISSIVE | authenticated | `(auth.uid() = user_id)` |  |
| public.user_roles | View own or admin roles | SELECT | PERMISSIVE | authenticated | `((( SELECT auth.uid() AS uid) = user_id) OR has_role(( SELECT auth.uid() AS uid), 'admin'::app_role))` |  |
| public.user_roles | user_roles_delete_admin_do_tenant | DELETE | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` |  |
| public.user_roles | user_roles_insert_admin_do_tenant | INSERT | PERMISSIVE | authenticated |  | `(has_role(auth.uid(), 'admin'::app_role) AND ((tenant_id = effective_tenant_id()) OR ((tenant_id IS NULL) AND (EXISTS ( SELECT 1    FROM user_roles ur   WHERE ((ur.user_id = auth.uid()) AND (ur.role = 'admin'::app_role) AND (ur.tenant_id IS NULL)))))))` |
| public.user_roles | user_roles_tenant_isolation_select | SELECT | RESTRICTIVE | authenticated | `((tenant_id = effective_tenant_id()) OR (user_id = ( SELECT auth.uid() AS uid)))` |  |
| public.user_roles | user_roles_update_admin_do_tenant | UPDATE | PERMISSIVE | authenticated | `(has_role(auth.uid(), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` | `(has_role(auth.uid(), 'admin'::app_role) AND (tenant_id = effective_tenant_id()))` |
| public.webauthn_challenges | Service role can manage challenges | ALL | PERMISSIVE | service_role | `true` | `true` |
| public.webauthn_challenges | Users can only delete their own challenges | DELETE | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.webauthn_challenges | Users can only insert their own challenges | INSERT | PERMISSIVE | authenticated |  | `(( SELECT auth.uid() AS uid) = user_id)` |
| public.webauthn_challenges | Users can only see their own challenges | SELECT | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.webauthn_challenges | Users can read own unexpired challenges | SELECT | PERMISSIVE | authenticated | `((( SELECT auth.uid() AS uid) = user_id) AND (expires_at > now()))` |  |
| public.webhook_events | webhook_events_leitura_admin | SELECT | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.webhook_events | webhook_events_select_admin | SELECT | PERMISSIVE | authenticated | `has_role(auth.uid(), 'admin'::app_role)` |  |
| public.webhook_events | webhook_events_sem_escrita_de_usuario | ALL | RESTRICTIVE | anon, authenticated | `has_role(auth.uid(), 'admin'::app_role)` | `false` |
| public.xp_historico | Users can view their own XP history | SELECT | PERMISSIVE | authenticated | `(( SELECT auth.uid() AS uid) = user_id)` |  |
| public.xp_historico | tenant_isolation | ALL | RESTRICTIVE | public | `(tenant_id = effective_tenant_id())` | `(tenant_id = effective_tenant_id())` |
