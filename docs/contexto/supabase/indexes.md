# Índices

Uso e tamanho em `stats.md`.

| tabela | índice | método | colunas | único | válido | predicado |
|---|---|---|---|---|---|---|
| arquivo.products | idx_products_sku | btree | sku | não | sim |  |
| arquivo.products | idx_products_supplier_id | btree | supplier_id | não | sim |  |
| arquivo.products | idx_products_tenant_id | btree | tenant_id | não | sim |  |
| arquivo.products | products_pkey | btree | id | sim | sim |  |
| arquivo.products | products_tenant_sku_key | btree | tenant_id, sku | sim | sim |  |
| public.agv_devices | agv_devices_pkey | btree | id | sim | sim |  |
| public.agv_devices | agv_devices_serial_number_key | btree | serial_number | sim | sim |  |
| public.agv_devices | idx_agv_devices_heartbeat | btree | last_heartbeat_at | não | sim |  |
| public.agv_devices | idx_agv_devices_status | btree | status | não | sim | `(ativo = true)` |
| public.agv_devices | idx_agv_devices_tenant_id | btree | tenant_id | não | sim |  |
| public.agv_missions | agv_missions_pkey | btree | id | sim | sim |  |
| public.agv_missions | idx_agv_missions_device | btree | device_id | não | sim |  |
| public.agv_missions | idx_agv_missions_order | btree | order_id | não | sim | `(order_id IS NOT NULL)` |
| public.agv_missions | idx_agv_missions_order_id | btree | order_id | não | sim |  |
| public.agv_missions | idx_agv_missions_requested_by | btree | requested_by | não | sim |  |
| public.agv_missions | idx_agv_missions_status | btree | status, prioridade, created_at | não | sim |  |
| public.agv_missions | idx_agv_missions_tenant_id | btree | tenant_id | não | sim |  |
| public.ajustes_estoque | ajustes_estoque_pkey | btree | id | sim | sim |  |
| public.ajustes_estoque | idx_ajustes_estoque_aprovado_por | btree | aprovado_por | não | sim |  |
| public.ajustes_estoque | idx_ajustes_estoque_lote_id | btree | lote_id | não | sim |  |
| public.ajustes_estoque | idx_ajustes_estoque_operador_id | btree | operador_id | não | sim |  |
| public.ajustes_estoque | idx_ajustes_estoque_posicao_id | btree | posicao_id | não | sim |  |
| public.ajustes_estoque | idx_ajustes_estoque_produto_id | btree | produto_id | não | sim |  |
| public.ajustes_estoque | idx_ajustes_estoque_tenant_id | btree | tenant_id | não | sim |  |
| public.ajustes_estoque | idx_ajustes_pendentes | btree | created_at | não | sim | `(status = 'pendente'::text)` |
| public.alertas_config | alertas_config_pkey | btree | id | sim | sim |  |
| public.alertas_config | alertas_config_tipo_key | btree | tipo | sim | sim |  |
| public.alertas_config | idx_alertas_config_tenant_id | btree | tenant_id | não | sim |  |
| public.alertas_historico | alertas_historico_pkey | btree | id | sim | sim |  |
| public.alertas_historico | brin_alertas_historico_created_at | brin | created_at | não | sim |  |
| public.alertas_historico | idx_alertas_ativos | btree | severidade, created_at | não | sim | `(status = 'ativo'::status_alerta)` |
| public.alertas_historico | idx_alertas_historico_created_at | btree | created_at | não | sim |  |
| public.alertas_historico | idx_alertas_historico_lote_id | btree | lote_id | não | sim |  |
| public.alertas_historico | idx_alertas_historico_posicao_id | btree | posicao_id | não | sim |  |
| public.alertas_historico | idx_alertas_historico_produto_id | btree | produto_id | não | sim |  |
| public.alertas_historico | idx_alertas_historico_reconhecido_por | btree | reconhecido_por | não | sim |  |
| public.alertas_historico | idx_alertas_historico_resolvido_por | btree | resolvido_por | não | sim |  |
| public.alertas_historico | idx_alertas_historico_status_created_at | btree | status, created_at | não | sim |  |
| public.alertas_historico | idx_alertas_historico_tenant_id | btree | tenant_id | não | sim |  |
| public.alertas_historico | uq_alertas_aberto_produto_tipo | btree | tenant_id, produto_id, tipo | sim | sim | `((produto_id IS NOT NULL) AND (status = ANY (ARRAY['ativo'::status_alerta, 'reconhecido'::status_alerta])))` |
| public.analytics_events | analytics_events_pkey | btree | id | sim | sim |  |
| public.analytics_events | idx_analytics_events_user_id | btree | user_id | não | sim |  |
| public.aprovacoes_movimentacao | aprovacoes_movimentacao_pkey | btree | id | sim | sim |  |
| public.aprovacoes_movimentacao | idx_aprovacoes_movimentacao_aprovador_id | btree | aprovador_id | não | sim |  |
| public.aprovacoes_movimentacao | idx_aprovacoes_movimentacao_lote_id | btree | lote_id | não | sim |  |
| public.aprovacoes_movimentacao | idx_aprovacoes_movimentacao_posicao_id | btree | posicao_id | não | sim |  |
| public.aprovacoes_movimentacao | idx_aprovacoes_movimentacao_produto_id | btree | produto_id | não | sim |  |
| public.aprovacoes_movimentacao | idx_aprovacoes_movimentacao_solicitante_id | btree | solicitante_id | não | sim |  |
| public.aprovacoes_movimentacao | idx_aprovacoes_movimentacao_tenant_id | btree | tenant_id | não | sim |  |
| public.armazens | armazens_pkey | btree | id | sim | sim |  |
| public.armazens | armazens_tenant_codigo_key | btree | tenant_id, codigo | sim | sim |  |
| public.armazens | idx_armazens_ativo | btree | ativo | não | sim | `(ativo = true)` |
| public.armazens | idx_armazens_responsavel_id | btree | responsavel_id | não | sim |  |
| public.armazens | idx_armazens_tenant_id | btree | tenant_id | não | sim |  |
| public.audit_log | audit_log_pkey | btree | id | sim | sim |  |
| public.audit_log | brin_audit_log_created_at | brin | created_at | não | sim |  |
| public.audit_log | idx_audit_log_created_at | btree | created_at | não | sim |  |
| public.audit_log | idx_audit_log_entity | btree | entity_type, entity_id, created_at | não | sim |  |
| public.audit_log | idx_audit_log_tenant_id | btree | tenant_id | não | sim |  |
| public.audit_log | idx_audit_log_user_created | btree | user_id, created_at | não | sim |  |
| public.audit_log | idx_audit_log_user_email | btree | user_email | não | sim |  |
| public.audit_log | idx_audit_logs_action | btree | action | não | sim |  |
| public.audit_log | idx_audit_logs_entity_type | btree | entity_type | não | sim |  |
| public.audit_log | idx_audit_logs_user_id | btree | user_id | não | sim |  |
| public.cadastros_contatos | cadastros_contatos_origem_unica | btree | origem, origem_id | sim | sim |  |
| public.cadastros_contatos | cadastros_contatos_pkey | btree | id | sim | sim |  |
| public.cadastros_contatos | idx_cadastros_contatos_empresa | btree | empresa_origem_id | não | sim |  |
| public.cadastros_contatos | idx_cadastros_contatos_tenant | btree | tenant_id | não | sim |  |
| public.cadastros_parceiros | cadastros_parceiros_origem_unica | btree | origem, origem_id, papel | sim | sim |  |
| public.cadastros_parceiros | cadastros_parceiros_pkey | btree | id | sim | sim |  |
| public.cadastros_parceiros | idx_cadastros_parceiros_documento | btree | documento | não | sim |  |
| public.cadastros_parceiros | idx_cadastros_parceiros_papel_nome | btree | papel, nome | não | sim |  |
| public.cadastros_parceiros | idx_cadastros_parceiros_tenant | btree | tenant_id | não | sim |  |
| public.categorias | categorias_pkey | btree | id | sim | sim |  |
| public.categorias | idx_categorias_ativo | btree | ativo | não | sim | `(ativo = true)` |
| public.categorias | idx_categorias_tenant_id | btree | tenant_id | não | sim |  |
| public.checkpoints_zona | checkpoints_zona_pkey | btree | id | sim | sim |  |
| public.checkpoints_zona | idx_checkpoints_zona_lote_id | btree | lote_id | não | sim |  |
| public.checkpoints_zona | idx_checkpoints_zona_operador_id | btree | operador_id | não | sim |  |
| public.checkpoints_zona | idx_checkpoints_zona_posicao_id | btree | posicao_id | não | sim |  |
| public.checkpoints_zona | idx_checkpoints_zona_produto_id | btree | produto_id | não | sim |  |
| public.checkpoints_zona | idx_checkpoints_zona_tenant_id | btree | tenant_id | não | sim |  |
| public.clientes | clientes_pkey | btree | id | sim | sim |  |
| public.clientes | idx_clientes_ativo | btree | ativo | não | sim | `(ativo = true)` |
| public.clientes | idx_clientes_cpf_cnpj | btree | cpf_cnpj | não | sim | `(cpf_cnpj IS NOT NULL)` |
| public.clientes | idx_clientes_nome | btree | nome | não | sim |  |
| public.clientes | idx_clientes_tenant_id | btree | tenant_id | não | sim |  |
| public.colaboradores_espelho | colaboradores_espelho_origem_unica | btree | origem, origem_id | sim | sim |  |
| public.colaboradores_espelho | colaboradores_espelho_pkey | btree | id | sim | sim |  |
| public.colaboradores_espelho | idx_colaboradores_espelho_ativo | btree | ativo | não | sim |  |
| public.colaboradores_espelho | idx_colaboradores_espelho_nome | btree | nome | não | sim |  |
| public.comprovantes_entrega | comprovantes_entrega_pkey | btree | id | sim | sim |  |
| public.comprovantes_entrega | idx_comprovantes_entrega_romaneio_id | btree | romaneio_id | não | sim |  |
| public.comprovantes_entrega | idx_comprovantes_entrega_romaneio_item_id | btree | romaneio_item_id | não | sim |  |
| public.comprovantes_entrega | idx_comprovantes_entrega_tenant_id | btree | tenant_id | não | sim |  |
| public.conquistas_definicoes | conquistas_definicoes_codigo_key | btree | codigo | sim | sim |  |
| public.conquistas_definicoes | conquistas_definicoes_pkey | btree | id | sim | sim |  |
| public.conquistas_definicoes | idx_conquistas_definicoes_tenant_id | btree | tenant_id | não | sim |  |
| public.conquistas_usuarios | conquistas_usuarios_pkey | btree | id | sim | sim |  |
| public.conquistas_usuarios | conquistas_usuarios_user_id_conquista_id_key | btree | user_id, conquista_id | sim | sim |  |
| public.conquistas_usuarios | idx_conquistas_usuarios_conquista | btree | conquista_id | não | sim |  |
| public.conquistas_usuarios | idx_conquistas_usuarios_tenant_id | btree | tenant_id | não | sim |  |
| public.contratos_produzidos | contratos_produzidos_pkey | btree | tipo | sim | sim |  |
| public.convites_usuario | convites_usuario_email_aberto_key | btree |  | sim | sim | `((aceito_em IS NULL) AND (cancelado_em IS NULL))` |
| public.convites_usuario | convites_usuario_pkey | btree | id | sim | sim |  |
| public.custodia_transferencias | custodia_transferencias_pkey | btree | id | sim | sim |  |
| public.custodia_transferencias | idx_custodia_transferencias_lote_id | btree | lote_id | não | sim |  |
| public.custodia_transferencias | idx_custodia_transferencias_operador_destino_id | btree | operador_destino_id | não | sim |  |
| public.custodia_transferencias | idx_custodia_transferencias_operador_origem_id | btree | operador_origem_id | não | sim |  |
| public.custodia_transferencias | idx_custodia_transferencias_produto_id | btree | produto_id | não | sim |  |
| public.custodia_transferencias | idx_custodia_transferencias_tenant_id | btree | tenant_id | não | sim |  |
| public.db_health_snapshots | db_health_snapshots_pkey | btree | id | sim | sim |  |
| public.db_health_snapshots | idx_db_health_snapshots_created_at | btree | created_at | não | sim |  |
| public.desafios_diarios | desafios_diarios_pkey | btree | id | sim | sim |  |
| public.desafios_diarios | idx_desafios_diarios_tenant_id | btree | tenant_id | não | sim |  |
| public.desafios_usuarios | desafios_usuarios_pkey | btree | id | sim | sim |  |
| public.desafios_usuarios | desafios_usuarios_user_id_desafio_id_key | btree | user_id, desafio_id | sim | sim |  |
| public.desafios_usuarios | idx_desafios_usuarios_desafio | btree | desafio_id | não | sim |  |
| public.desafios_usuarios | idx_desafios_usuarios_tenant_id | btree | tenant_id | não | sim |  |
| public.desafios_usuarios | idx_desafios_usuarios_user | btree | user_id, concluido | não | sim |  |
| public.entity_versions | entity_versions_pkey | btree | id | sim | sim |  |
| public.entity_versions | entity_versions_unica | btree | entity_type, entity_id, version_number | sim | sim |  |
| public.entity_versions | idx_entity_versions_changed_by | btree | changed_by | não | sim |  |
| public.entity_versions | idx_entity_versions_tenant_id | btree | tenant_id | não | sim |  |
| public.entity_versions | idx_versions_date | btree | changed_at | não | sim |  |
| public.entity_versions | idx_versions_entity | btree | entity_type, entity_id | não | sim |  |
| public.entity_versions | idx_versions_user | btree | changed_by | não | sim |  |
| public.estoque_posicao | estoque_posicao_pkey | btree | id | sim | sim |  |
| public.estoque_posicao | estoque_posicao_posicao_id_produto_id_lote_id_key | btree | posicao_id, produto_id, lote_id | sim | sim |  |
| public.estoque_posicao | idx_estoque_posicao_lote | btree | lote_id | não | sim |  |
| public.estoque_posicao | idx_estoque_posicao_posicao | btree | posicao_id | não | sim |  |
| public.estoque_posicao | idx_estoque_posicao_produto | btree | produto_id | não | sim |  |
| public.estoque_posicao | idx_estoque_posicao_tenant_id | btree | tenant_id | não | sim |  |
| public.evento_destinos | evento_destinos_pkey | btree | nome | sim | sim |  |
| public.evento_inbox | evento_inbox_motivo_idx | btree | motivo, tipo, recebido_em | não | sim | `(motivo IS NOT NULL)` |
| public.evento_inbox | evento_inbox_pkey | btree | evento_id | sim | sim |  |
| public.evento_inbox | evento_inbox_tipo_idx | btree | tipo, recebido_em | não | sim |  |
| public.evento_inbox_erros | evento_inbox_erros_abertos_idx | btree | ultimo_em | não | sim | `(resolvido_em IS NULL)` |
| public.evento_inbox_erros | evento_inbox_erros_pkey | btree | evento_id | sim | sim |  |
| public.evento_publicacao_falha | evento_publicacao_falha_aberta_idx | btree | tipo, id | não | sim | `(republicado_em IS NULL)` |
| public.evento_publicacao_falha | evento_publicacao_falha_pkey | btree | id | sim | sim |  |
| public.evento_publicacao_falha | evento_publicacao_falha_vez_idx | btree | criado_em | não | sim |  |
| public.eventos_picking | eventos_picking_pkey | btree | id | sim | sim |  |
| public.eventos_picking | idx_eventos_picking_operador_id | btree | operador_id | não | sim |  |
| public.eventos_picking | idx_eventos_picking_posicao_id | btree | posicao_id | não | sim |  |
| public.eventos_picking | idx_eventos_picking_produto_id | btree | produto_id | não | sim |  |
| public.eventos_picking | idx_eventos_picking_tarefa_id | btree | tarefa_id | não | sim |  |
| public.eventos_picking | idx_eventos_picking_tenant_data_inicio | btree | tenant_id, data_inicio | não | sim |  |
| public.eventos_picking | idx_eventos_picking_tenant_id | btree | tenant_id | não | sim |  |
| public.eventos_triagem | eventos_triagem_pkey | btree | id | sim | sim |  |
| public.eventos_triagem | idx_eventos_triagem_data_fim | btree | data_fim | não | sim |  |
| public.eventos_triagem | idx_eventos_triagem_fila_aberta | btree | fila, created_at | não | sim | `(data_fim IS NULL)` |
| public.eventos_triagem | idx_eventos_triagem_lote | btree | lote_id | não | sim |  |
| public.eventos_triagem | idx_eventos_triagem_operador | btree | operador_id, data_fim | não | sim |  |
| public.eventos_triagem | idx_eventos_triagem_operador_data | btree | operador_id, data_fim | não | sim | `(data_fim IS NOT NULL)` |
| public.eventos_triagem | idx_eventos_triagem_operador_id | btree | operador_id | não | sim |  |
| public.eventos_triagem | idx_eventos_triagem_produto_id | btree | produto_id | não | sim |  |
| public.eventos_triagem | idx_eventos_triagem_status | btree | resultado | não | sim | `(data_fim IS NOT NULL)` |
| public.eventos_triagem | idx_eventos_triagem_tenant_data_inicio | btree | tenant_id, data_inicio | não | sim |  |
| public.eventos_triagem | idx_eventos_triagem_tenant_id | btree | tenant_id | não | sim |  |
| public.eventos_triagem | uq_eventos_triagem_origem | btree | triagem_origem_id | sim | sim | `(triagem_origem_id IS NOT NULL)` |
| public.feature_flags | feature_flags_pkey | btree | key | sim | sim |  |
| public.feature_flags | idx_feature_flags_active | btree | active | não | sim | `active` |
| public.feature_flags | idx_feature_flags_key | btree | key | não | sim |  |
| public.feature_flags | idx_feature_flags_updated_by | btree | updated_by | não | sim |  |
| public.fornecedor_scores | fornecedor_scores_fornecedor_key | btree | fornecedor | sim | sim |  |
| public.fornecedor_scores | fornecedor_scores_pkey | btree | id | sim | sim |  |
| public.fornecedor_scores | idx_fornecedor_scores_tenant_id | btree | tenant_id | não | sim |  |
| public.gamificacao_loja | gamificacao_loja_pkey | btree | id | sim | sim |  |
| public.gamificacao_loja | idx_gamificacao_loja_tenant_id | btree | tenant_id | não | sim |  |
| public.gamificacao_transacoes | gamificacao_transacoes_pkey | btree | id | sim | sim |  |
| public.gamificacao_transacoes | idx_gamificacao_transacoes_item_id | btree | item_id | não | sim |  |
| public.gamificacao_transacoes | idx_gamificacao_transacoes_tenant_id | btree | tenant_id | não | sim |  |
| public.gamificacao_transacoes | idx_gamificacao_transacoes_user_id | btree | user_id | não | sim |  |
| public.gamificacao_usuarios | gamificacao_usuarios_pkey | btree | id | sim | sim |  |
| public.gamificacao_usuarios | gamificacao_usuarios_user_id_key | btree | user_id | sim | sim |  |
| public.gamificacao_usuarios | idx_gamificacao_leaderboard | btree | xp_total, nivel | não | sim |  |
| public.gamificacao_usuarios | idx_gamificacao_usuarios_tenant_id | btree | tenant_id | não | sim |  |
| public.geo_whitelist | geo_whitelist_country_code_key | btree | country_code | sim | sim |  |
| public.geo_whitelist | geo_whitelist_pkey | btree | id | sim | sim |  |
| public.geo_whitelist | idx_geo_whitelist_created_by | btree | created_by | não | sim |  |
| public.historico_reposicao | historico_reposicao_pkey | btree | id | sim | sim |  |
| public.historico_reposicao | idx_historico_reposicao_produto | btree | product_id, criado_em | não | sim |  |
| public.historico_reposicao | idx_historico_reposicao_suggestion | btree | suggestion_id, criado_em | não | sim |  |
| public.historico_reposicao | idx_historico_reposicao_tenant_id | btree | tenant_id | não | sim |  |
| public.indicadores_360_chaves | indicadores_360_chaves_chave_hash_key | btree | chave_hash | sim | sim |  |
| public.indicadores_360_chaves | indicadores_360_chaves_pkey | btree | id | sim | sim |  |
| public.indicadores_360_chaves | indicadores_360_chaves_tenant_idx | btree | tenant_id | não | sim |  |
| public.inspecoes_qualidade | idx_inspecoes_inspetor_data | btree | inspecionado_por, created_at | não | sim |  |
| public.inspecoes_qualidade | idx_inspecoes_qualidade_inspecionado_por | btree | inspecionado_por | não | sim |  |
| public.inspecoes_qualidade | idx_inspecoes_qualidade_lote_id | btree | lote_id | não | sim |  |
| public.inspecoes_qualidade | idx_inspecoes_qualidade_tenant_id | btree | tenant_id | não | sim |  |
| public.inspecoes_qualidade | inspecoes_qualidade_pkey | btree | id | sim | sim |  |
| public.integration_configuracoes | integration_configuracoes_atualizado_por_idx | btree | atualizado_por | não | sim |  |
| public.integration_configuracoes | integration_configuracoes_pkey | btree | id | sim | sim |  |
| public.integration_configuracoes | integration_configuracoes_tenant_idx | btree | tenant_id | não | sim |  |
| public.integration_configuracoes | integration_configuracoes_tenant_provedor_uk | btree | tenant_id, provedor | sim | sim |  |
| public.integration_credenciais | integration_credenciais_atualizado_por_idx | btree | atualizado_por | não | sim |  |
| public.integration_credenciais | integration_credenciais_pkey | btree | configuracao_id | sim | sim |  |
| public.integration_logs | idx_integration_logs_tenant_id | btree | tenant_id | não | sim |  |
| public.integration_logs | integration_logs_pkey | btree | id | sim | sim |  |
| public.inventario_ciclos | idx_inventario_ciclos_data | btree | data_agendada | não | sim |  |
| public.inventario_ciclos | idx_inventario_ciclos_responsavel_id | btree | responsavel_id | não | sim |  |
| public.inventario_ciclos | idx_inventario_ciclos_status | btree | status | não | sim |  |
| public.inventario_ciclos | idx_inventario_ciclos_tenant_id | btree | tenant_id | não | sim |  |
| public.inventario_ciclos | inventario_ciclos_pkey | btree | id | sim | sim |  |
| public.inventario_config | idx_inventario_config_tenant_id | btree | tenant_id | não | sim |  |
| public.inventario_config | idx_inventario_config_updated_by | btree | updated_by | não | sim |  |
| public.inventario_config | inventario_config_pkey | btree | id | sim | sim |  |
| public.inventario_contagens | idx_inventario_contagens_ajustado_por | btree | ajustado_por | não | sim |  |
| public.inventario_contagens | idx_inventario_contagens_ciclo | btree | ciclo_id | não | sim |  |
| public.inventario_contagens | idx_inventario_contagens_contado_por | btree | contado_por | não | sim |  |
| public.inventario_contagens | idx_inventario_contagens_lote | btree | lote_id | não | sim |  |
| public.inventario_contagens | idx_inventario_contagens_posicao | btree | posicao_id | não | sim |  |
| public.inventario_contagens | idx_inventario_contagens_produto | btree | produto_id | não | sim |  |
| public.inventario_contagens | idx_inventario_contagens_recontado_por | btree | recontado_por | não | sim |  |
| public.inventario_contagens | idx_inventario_contagens_status | btree | status | não | sim |  |
| public.inventario_contagens | idx_inventario_contagens_tenant_id | btree | tenant_id | não | sim |  |
| public.inventario_contagens | inventario_contagens_ciclo_pos_prod_lote_uidx | btree | ciclo_id, posicao_id, produto_id, lote_id | sim | sim |  |
| public.inventario_contagens | inventario_contagens_pkey | btree | id | sim | sim |  |
| public.inventory_lots | idx_inventory_lots_batch_number | btree | batch_number | não | sim |  |
| public.inventory_lots | idx_inventory_lots_product_id | btree | product_id | não | sim |  |
| public.inventory_lots | idx_inventory_lots_tenant_id | btree | tenant_id | não | sim |  |
| public.inventory_lots | inventory_lots_pkey | btree | id | sim | sim |  |
| public.inventory_lots | inventory_lots_tenant_batch_key | btree | tenant_id, batch_number | sim | sim |  |
| public.ip_whitelist | idx_ip_whitelist_active | btree | is_active | não | sim | `(is_active = true)` |
| public.ip_whitelist | idx_ip_whitelist_created_by | btree | created_by | não | sim |  |
| public.ip_whitelist | ip_whitelist_ip_address_key | btree | ip_address | sim | sim |  |
| public.ip_whitelist | ip_whitelist_pkey | btree | id | sim | sim |  |
| public.job_queue | idx_job_queue_created_by | btree | created_by | não | sim |  |
| public.job_queue | idx_job_queue_pending | btree | queue_name, priority, scheduled_at | não | sim | `(status = 'pending'::text)` |
| public.job_queue | idx_job_queue_status | btree | status, created_at | não | sim |  |
| public.job_queue | job_queue_pkey | btree | id | sim | sim |  |
| public.locations | idx_locations_tenant_id | btree | tenant_id | não | sim |  |
| public.locations | idx_locations_warehouse_id | btree | warehouse_id | não | sim |  |
| public.locations | locations_pkey | btree | id | sim | sim |  |
| public.login_attempts | login_attempts_email_idx | btree | email | sim | sim |  |
| public.login_attempts | login_attempts_last_attempt_idx | btree | last_attempt_at | não | sim |  |
| public.login_attempts | login_attempts_pkey | btree | id | sim | sim |  |
| public.login_logs | idx_login_logs_device_id | btree | device_id | não | sim |  |
| public.login_logs | idx_login_logs_login_at | btree | login_at | não | sim |  |
| public.login_logs | idx_login_logs_user_id | btree | user_id | não | sim |  |
| public.login_logs | idx_login_logs_user_success | btree | user_id, success, login_at | não | sim |  |
| public.login_logs | login_logs_pkey | btree | id | sim | sim |  |
| public.lot_movements | idx_lot_movements_tenant_id | btree | tenant_id | não | sim |  |
| public.lot_movements | lot_movements_pkey | btree | id | sim | sim |  |
| public.lotes | idx_lotes_com_saldo | btree | produto_id, data_validade | não | sim | `(quantidade_atual > 0)` |
| public.lotes | idx_lotes_conferido_por | btree | conferido_por | não | sim |  |
| public.lotes | idx_lotes_created_at | btree | created_at | não | sim |  |
| public.lotes | idx_lotes_lote_origem_id | btree | lote_origem_id | não | sim |  |
| public.lotes | idx_lotes_numero | btree | numero_lote | não | sim |  |
| public.lotes | idx_lotes_produto | btree | produto_id | não | sim |  |
| public.lotes | idx_lotes_produto_id_numero_lote | btree | produto_id, numero_lote | não | sim |  |
| public.lotes | idx_lotes_quantidade_conferida_nula | btree | tenant_id | não | sim | `((quantidade_conferida IS NULL) AND (status = 'conferido'::status_recebimento))` |
| public.lotes | idx_lotes_recebido_por | btree | recebido_por | não | sim |  |
| public.lotes | idx_lotes_status_updated_at | btree | status, updated_at | não | sim |  |
| public.lotes | idx_lotes_tenant_id | btree | tenant_id | não | sim |  |
| public.lotes | idx_lotes_updated_at | btree | updated_at | não | sim |  |
| public.lotes | idx_lotes_validade | btree | data_validade | não | sim |  |
| public.lotes | idx_lotes_warehouse | btree | warehouse_id | não | sim |  |
| public.lotes | lotes_compra_item_produto_uidx | btree | supply_pedido_compra_id, champions_item_id, produto_id | sim | sim | `((supply_pedido_compra_id IS NOT NULL) AND (champions_item_id IS NOT NULL) AND (lote_origem_id IS NULL))` |
| public.lotes | lotes_pkey | btree | id | sim | sim |  |
| public.lotes | lotes_tenant_produto_numero_key | btree | tenant_id, produto_id, numero_lote | sim | sim |  |
| public.mestres_sync_estado | mestres_sync_estado_pkey | btree | tema | sim | sim |  |
| public.metas_kpi | idx_metas_kpi_tenant_id | btree | tenant_id | não | sim |  |
| public.metas_kpi | metas_kpi_pkey | btree | id | sim | sim |  |
| public.metricas_dashboard | idx_metricas_dashboard_tenant_id | btree | tenant_id | não | sim |  |
| public.metricas_dashboard | metricas_dashboard_data_tipo_key | btree | data, tipo | sim | sim |  |
| public.metricas_dashboard | metricas_dashboard_pkey | btree | id | sim | sim |  |
| public.metricas_operacionais | idx_metricas_operacionais_tenant_data | btree | tenant_id, data | não | sim |  |
| public.metricas_operacionais | idx_metricas_operacionais_tenant_id | btree | tenant_id | não | sim |  |
| public.metricas_operacionais | metricas_operacionais_data_key | btree | data | sim | sim |  |
| public.metricas_operacionais | metricas_operacionais_pkey | btree | id | sim | sim |  |
| public.mv_alertas_severidade | mv_alertas_severidade_pk | btree | dia, severidade, tipo, status | sim | sim |  |
| public.mv_audit_daily | mv_audit_daily_dia | btree | dia | não | sim |  |
| public.mv_audit_daily | mv_audit_daily_pk | btree | dia, entity_type, action | sim | sim |  |
| public.mv_notificacoes_tipo | mv_notificacoes_tipo_pk | btree | dia, tipo | sim | sim |  |
| public.nfe_documents | idx_nfe_documents_tenant_id | btree | tenant_id | não | sim |  |
| public.nfe_documents | nfe_documents_access_key_key | btree | access_key | sim | sim |  |
| public.nfe_documents | nfe_documents_pkey | btree | id | sim | sim |  |
| public.nfe_items | idx_nfe_items_nfe_id | btree | nfe_id | não | sim |  |
| public.nfe_items | idx_nfe_items_tenant_id | btree | tenant_id | não | sim |  |
| public.nfe_items | nfe_items_pkey | btree | id | sim | sim |  |
| public.notificacoes | brin_notificacoes_created_at | brin | created_at | não | sim |  |
| public.notificacoes | idx_notificacoes_created_at | btree | created_at | não | sim |  |
| public.notificacoes | idx_notificacoes_lida | btree | lida | não | sim |  |
| public.notificacoes | idx_notificacoes_nao_lidas | btree | user_id, created_at | não | sim | `(lida = false)` |
| public.notificacoes | idx_notificacoes_referencia | btree | referencia_tipo, referencia_id | não | sim |  |
| public.notificacoes | idx_notificacoes_tenant_id | btree | tenant_id | não | sim |  |
| public.notificacoes | idx_notificacoes_user_created | btree | user_id, created_at | não | sim |  |
| public.notificacoes | idx_notificacoes_user_id | btree | user_id | não | sim |  |
| public.notificacoes | notificacoes_pkey | btree | id | sim | sim |  |
| public.ocorrencias_perda | idx_ocorrencias_perda_lote_id | btree | lote_id | não | sim |  |
| public.ocorrencias_perda | idx_ocorrencias_perda_produto_id | btree | produto_id | não | sim |  |
| public.ocorrencias_perda | idx_ocorrencias_perda_tenant_id | btree | tenant_id | não | sim |  |
| public.ocorrencias_perda | idx_ocorrencias_perda_ultima_custodia_id | btree | ultima_custodia_id | não | sim |  |
| public.ocorrencias_perda | idx_ocorrencias_perda_ultimo_checkpoint_id | btree | ultimo_checkpoint_id | não | sim |  |
| public.ocorrencias_perda | idx_ocorrencias_perda_ultimo_operador_id | btree | ultimo_operador_id | não | sim |  |
| public.ocorrencias_perda | ocorrencias_perda_pkey | btree | id | sim | sim |  |
| public.ondas_separacao | idx_ondas_ativas | btree | status, data_criacao | não | sim | `(status = ANY (ARRAY['pendente'::status_onda, 'em_andamento'::status_onda]))` |
| public.ondas_separacao | idx_ondas_separacao_responsavel_id | btree | responsavel_id | não | sim |  |
| public.ondas_separacao | idx_ondas_separacao_tenant_id | btree | tenant_id | não | sim |  |
| public.ondas_separacao | ondas_separacao_pkey | btree | id | sim | sim |  |
| public.ondas_separacao | ondas_separacao_tenant_codigo_key | btree | tenant_id, codigo | sim | sim |  |
| public.order_items | idx_order_items_order_id | btree | order_id | não | sim |  |
| public.order_items | idx_order_items_produto_id | btree | produto_id | não | sim |  |
| public.order_items | idx_order_items_tenant_id | btree | tenant_id | não | sim |  |
| public.order_items | order_items_pkey | btree | id | sim | sim |  |
| public.orders | idx_orders_cliente_id | btree | cliente_id | não | sim |  |
| public.orders | idx_orders_codigo | btree | codigo | não | sim |  |
| public.orders | idx_orders_shipment_id | btree | shipment_id | não | sim |  |
| public.orders | idx_orders_status | btree | status | não | sim |  |
| public.orders | idx_orders_status_created_at | btree | status, created_at | não | sim |  |
| public.orders | idx_orders_tenant_id | btree | tenant_id | não | sim |  |
| public.orders | idx_orders_warehouse | btree | warehouse_id | não | sim |  |
| public.orders | orders_pkey | btree | id | sim | sim |  |
| public.orders | orders_tenant_codigo_key | btree | tenant_id, codigo | sim | sim |  |
| public.outbox | outbox_pkey | btree | evento_id | sim | sim |  |
| public.outbox | outbox_tipo_chave_idx | btree | tipo, chave_unica | sim | sim | `(chave_unica IS NOT NULL)` |
| public.outbox | outbox_tipo_idx | btree | tipo, ocorrido_em | não | sim |  |
| public.outbox_entregas | outbox_entregas_destino_idx | btree | destino | não | sim |  |
| public.outbox_entregas | outbox_entregas_evento_idx | btree | evento_id | não | sim |  |
| public.outbox_entregas | outbox_entregas_pkey | btree | evento_id, destino | sim | sim |  |
| public.outbox_entregas | outbox_entregas_vez_idx | btree | proxima_tentativa_em | não | sim | `(status = ANY (ARRAY['pendente'::text, 'enviando'::text, 'erro'::text]))` |
| public.pagamentos | idx_pagamentos_pedido | btree | pedido_id | não | sim |  |
| public.pagamentos | idx_pagamentos_referencia_externa | btree | referencia_externa | sim | sim | `(referencia_externa IS NOT NULL)` |
| public.pagamentos | idx_pagamentos_status_created | btree | status, created_at | não | sim |  |
| public.pagamentos | pagamentos_pkey | btree | id | sim | sim |  |
| public.passkey_credentials | idx_passkey_credentials_user_id | btree | user_id | não | sim |  |
| public.passkey_credentials | passkey_credentials_credential_id_key | btree | credential_id | sim | sim |  |
| public.passkey_credentials | passkey_credentials_pkey | btree | id | sim | sim |  |
| public.password_reset_requests | idx_password_reset_requests_aprovado_por | btree | aprovado_por | não | sim |  |
| public.password_reset_requests | idx_password_reset_requests_user_id | btree | user_id | não | sim |  |
| public.password_reset_requests | password_reset_requests_pkey | btree | id | sim | sim |  |
| public.pedidos_esperados | pedidos_esperados_pedido_key | btree | tenant_id, champions_pedido_id | sim | sim |  |
| public.pedidos_esperados | pedidos_esperados_pkey | btree | id | sim | sim |  |
| public.permissions | idx_permissions_category | btree | category | não | sim |  |
| public.permissions | permissions_code_key | btree | code | sim | sim |  |
| public.permissions | permissions_pkey | btree | id | sim | sim |  |
| public.posicao_status_log | idx_posicao_status_log_operador_id | btree | operador_id | não | sim |  |
| public.posicao_status_log | idx_posicao_status_log_posicao_id | btree | posicao_id | não | sim |  |
| public.posicao_status_log | idx_posicao_status_log_tenant_id | btree | tenant_id | não | sim |  |
| public.posicao_status_log | posicao_status_log_pkey | btree | id | sim | sim |  |
| public.posicoes_estoque | idx_posicoes_estoque_bloqueado_por | btree | bloqueado_por | não | sim |  |
| public.posicoes_estoque | idx_posicoes_estoque_codigo | btree | codigo | não | sim |  |
| public.posicoes_estoque | idx_posicoes_estoque_reservado_por | btree | reservado_por | não | sim |  |
| public.posicoes_estoque | idx_posicoes_estoque_tenant_id | btree | tenant_id | não | sim |  |
| public.posicoes_estoque | idx_posicoes_estoque_warehouse | btree | warehouse_id | não | sim |  |
| public.posicoes_estoque | idx_posicoes_livres | btree | zona, codigo | não | sim | `(status = 'livre'::status_posicao)` |
| public.posicoes_estoque | idx_posicoes_mapa_ordem | btree | tenant_id, porta_palete, secao, nivel | não | sim |  |
| public.posicoes_estoque | idx_posicoes_status | btree | status | não | sim |  |
| public.posicoes_estoque | idx_posicoes_tipo | btree | tipo | não | sim |  |
| public.posicoes_estoque | idx_posicoes_zona | btree | zona | não | sim |  |
| public.posicoes_estoque | posicoes_estoque_pkey | btree | id | sim | sim |  |
| public.posicoes_estoque | posicoes_estoque_tenant_codigo_key | btree | tenant_id, codigo | sim | sim |  |
| public.produtos | idx_produtos_ativo | btree | ativo | não | sim | `ativo` |
| public.produtos | idx_produtos_barcode | btree | barcode | não | sim |  |
| public.produtos | idx_produtos_curva | btree | curva_abc | não | sim |  |
| public.produtos | idx_produtos_nome | btree | nome | não | sim |  |
| public.produtos | idx_produtos_sku | btree | sku | não | sim |  |
| public.produtos | idx_produtos_tenant_id | btree | tenant_id | não | sim |  |
| public.produtos | produtos_ml_item_id_uidx | btree | tenant_id, ml_item_id | sim | sim | `(ml_item_id IS NOT NULL)` |
| public.produtos | produtos_pkey | btree | id | sim | sim |  |
| public.produtos | produtos_tenant_barcode_key | btree | tenant_id, barcode | sim | sim |  |
| public.produtos | produtos_tenant_sku_key | btree | tenant_id, sku | sim | sim |  |
| public.produtos | produtos_totvs_product_id_uidx | btree | tenant_id, totvs_product_id | sim | sim | `(totvs_product_id IS NOT NULL)` |
| public.produtos_sync_estado | produtos_sync_estado_pkey | btree | id | sim | sim |  |
| public.profiles | idx_profiles_warehouse_id | btree | warehouse_id | não | sim |  |
| public.profiles | profiles_pkey | btree | id | sim | sim |  |
| public.purchase_orders | idx_purchase_orders_supplier_id | btree | supplier_id | não | sim |  |
| public.purchase_orders | idx_purchase_orders_tenant_id | btree | tenant_id | não | sim |  |
| public.purchase_orders | purchase_orders_pkey | btree | id | sim | sim |  |
| public.purchase_orders | purchase_orders_tenant_order_number_key | btree | tenant_id, order_number | sim | sim |  |
| public.push_subscriptions | idx_push_subscriptions_tenant_id | btree | tenant_id | não | sim |  |
| public.push_subscriptions | idx_push_subscriptions_user_id | btree | user_id | não | sim |  |
| public.push_subscriptions | push_subscriptions_endpoint_key | btree | endpoint | sim | sim |  |
| public.push_subscriptions | push_subscriptions_pkey | btree | id | sim | sim |  |
| public.push_subscriptions | push_subscriptions_user_ativo_idx | btree | user_id | não | sim | `ativo` |
| public.quality_inspections | idx_quality_inspections_inspector_id | btree | inspector_id | não | sim |  |
| public.quality_inspections | idx_quality_inspections_product_id | btree | product_id | não | sim |  |
| public.quality_inspections | idx_quality_inspections_tenant_id | btree | tenant_id | não | sim |  |
| public.quality_inspections | quality_inspections_pkey | btree | id | sim | sim |  |
| public.query_telemetry | idx_query_telemetry_created_at | btree | created_at | não | sim |  |
| public.query_telemetry | idx_query_telemetry_severity | btree | severity | não | sim |  |
| public.query_telemetry | idx_query_telemetry_user_id | btree | user_id | não | sim |  |
| public.query_telemetry | query_telemetry_pkey | btree | id | sim | sim |  |
| public.rastreamento_historico | idx_rastreamento_data | btree | data_evento | não | sim |  |
| public.rastreamento_historico | idx_rastreamento_desfecho | btree |  | não | sim | `(detalhes ? 'desfecho'::text)` |
| public.rastreamento_historico | idx_rastreamento_historico_operador_id | btree | operador_id | não | sim |  |
| public.rastreamento_historico | idx_rastreamento_historico_posicao_id | btree | posicao_id | não | sim |  |
| public.rastreamento_historico | idx_rastreamento_historico_tenant_id | btree | tenant_id | não | sim |  |
| public.rastreamento_historico | idx_rastreamento_lote | btree | lote_id | não | sim |  |
| public.rastreamento_historico | idx_rastreamento_produto | btree | produto_id | não | sim |  |
| public.rastreamento_historico | idx_rastreamento_produto_data | btree | produto_id, created_at | não | sim |  |
| public.rastreamento_historico | rastreamento_historico_pkey | btree | id | sim | sim |  |
| public.receiving_items | idx_receiving_items_product_id | btree | product_id | não | sim |  |
| public.receiving_items | idx_receiving_items_receiving_id | btree | receiving_id | não | sim |  |
| public.receiving_items | idx_receiving_items_tenant_id | btree | tenant_id | não | sim |  |
| public.receiving_items | receiving_items_pkey | btree | id | sim | sim |  |
| public.receivings | idx_receivings_purchase_order_id | btree | purchase_order_id | não | sim |  |
| public.receivings | idx_receivings_receiving_number | btree | receiving_number | não | sim |  |
| public.receivings | idx_receivings_tenant_id | btree | tenant_id | não | sim |  |
| public.receivings | receivings_pkey | btree | id | sim | sim |  |
| public.receivings | receivings_tenant_number_key | btree | tenant_id, receiving_number | sim | sim |  |
| public.recuperacao_materiais | idx_recuperacao_lote | btree | lote_id | não | sim |  |
| public.recuperacao_materiais | idx_recuperacao_materiais_operador_responsavel | btree | operador_responsavel | não | sim |  |
| public.recuperacao_materiais | idx_recuperacao_materiais_produto_id | btree | produto_id | não | sim |  |
| public.recuperacao_materiais | idx_recuperacao_materiais_tenant_id | btree | tenant_id | não | sim |  |
| public.recuperacao_materiais | idx_recuperacao_status_created | btree | status, created_at | não | sim |  |
| public.recuperacao_materiais | recuperacao_materiais_pkey | btree | id | sim | sim |  |
| public.regras_ponto_pedido | idx_regras_ponto_pedido_tenant_id | btree | tenant_id | não | sim |  |
| public.regras_ponto_pedido | regras_ponto_pedido_pkey | btree | id | sim | sim |  |
| public.regras_ponto_pedido | regras_ponto_pedido_produto_id_key | btree | produto_id | sim | sim |  |
| public.relatorios_agendados | idx_relatorios_agendados_tenant_id | btree | tenant_id | não | sim |  |
| public.relatorios_agendados | relatorios_agendados_pkey | btree | id | sim | sim |  |
| public.reorder_suggestions | idx_reorder_suggestions_product_id | btree | product_id | não | sim |  |
| public.reorder_suggestions | idx_reorder_suggestions_supplier_id | btree | supplier_id | não | sim |  |
| public.reorder_suggestions | idx_reorder_suggestions_tenant_id | btree | tenant_id | não | sim |  |
| public.reorder_suggestions | reorder_suggestions_pkey | btree | id | sim | sim |  |
| public.reorder_suggestions | uq_reorder_tenant_product_uidx | btree | tenant_id, product_id | sim | sim |  |
| public.role_permissions | idx_role_permissions_granted_by | btree | granted_by | não | sim |  |
| public.role_permissions | idx_role_permissions_permission | btree | permission_id | não | sim |  |
| public.role_permissions | idx_role_permissions_role | btree | role | não | sim |  |
| public.role_permissions | role_permissions_pkey | btree | id | sim | sim |  |
| public.role_permissions | role_permissions_role_permission_id_key | btree | role, permission_id | sim | sim |  |
| public.romaneio_itens | idx_romaneio_itens_lote_id | btree | lote_id | não | sim |  |
| public.romaneio_itens | idx_romaneio_itens_produto_id | btree | produto_id | não | sim |  |
| public.romaneio_itens | idx_romaneio_itens_romaneio_id | btree | romaneio_id | não | sim |  |
| public.romaneio_itens | idx_romaneio_itens_tenant_id | btree | tenant_id | não | sim |  |
| public.romaneio_itens | romaneio_itens_pkey | btree | id | sim | sim |  |
| public.romaneio_itens | romaneio_itens_romaneio_lote_uidx | btree | romaneio_id, lote_id | sim | sim | `(lote_id IS NOT NULL)` |
| public.romaneios | idx_romaneios_codigo | btree | codigo | não | sim |  |
| public.romaneios | idx_romaneios_responsavel_id | btree | responsavel_id | não | sim |  |
| public.romaneios | idx_romaneios_tenant_id | btree | tenant_id | não | sim |  |
| public.romaneios | romaneios_pkey | btree | id | sim | sim |  |
| public.romaneios | romaneios_tenant_codigo_key | btree | tenant_id, codigo | sim | sim |  |
| public.saved_filters | idx_saved_filters_tenant_id | btree | tenant_id | não | sim |  |
| public.saved_filters | idx_saved_filters_user_entity | btree | user_id, entity_type | não | sim |  |
| public.saved_filters | saved_filters_pkey | btree | id | sim | sim |  |
| public.saved_filters | uq_saved_filters_user_entity_name | btree | user_id, entity_type, name | sim | sim |  |
| public.serial_numbers | idx_serial_numbers_lote | btree | lote_id | não | sim |  |
| public.serial_numbers | idx_serial_numbers_posicao | btree | posicao_id | não | sim | `(posicao_id IS NOT NULL)` |
| public.serial_numbers | idx_serial_numbers_posicao_id | btree | posicao_id | não | sim |  |
| public.serial_numbers | idx_serial_numbers_produto | btree | produto_id | não | sim |  |
| public.serial_numbers | idx_serial_numbers_status | btree | status | não | sim |  |
| public.serial_numbers | idx_serial_numbers_tenant_id | btree | tenant_id | não | sim |  |
| public.serial_numbers | serial_numbers_numero_serial_key | btree | numero_serial | sim | sim |  |
| public.serial_numbers | serial_numbers_pkey | btree | id | sim | sim |  |
| public.setores_checkpoint | idx_checkpoint_lote_created | btree | lote_id, created_at | não | sim |  |
| public.setores_checkpoint | idx_setores_checkpoint_lote_id | btree | lote_id | não | sim |  |
| public.setores_checkpoint | idx_setores_checkpoint_operador_id | btree | operador_id | não | sim |  |
| public.setores_checkpoint | idx_setores_checkpoint_produto_id | btree | produto_id | não | sim |  |
| public.setores_checkpoint | idx_setores_checkpoint_tenant_id | btree | tenant_id | não | sim |  |
| public.setores_checkpoint | setores_checkpoint_pkey | btree | id | sim | sim |  |
| public.shipments | idx_shipments_order_id | btree | order_id | não | sim |  |
| public.shipments | idx_shipments_status | btree | status | não | sim |  |
| public.shipments | idx_shipments_tenant_id | btree | tenant_id | não | sim |  |
| public.shipments | shipments_pkey | btree | id | sim | sim |  |
| public.shipments | shipments_tracking_number_key | btree | tracking_number | sim | sim |  |
| public.stock_alerts | idx_stock_alerts_product_id | btree | product_id | não | sim |  |
| public.stock_alerts | idx_stock_alerts_tenant_id | btree | tenant_id | não | sim |  |
| public.stock_alerts | stock_alerts_pkey | btree | id | sim | sim |  |
| public.stock_movements | idx_stock_movements_created_at | btree | created_at | não | sim |  |
| public.stock_movements | idx_stock_movements_product_date | btree | product_id, created_at | não | sim |  |
| public.stock_movements | idx_stock_movements_product_id | btree | product_id | não | sim |  |
| public.stock_movements | idx_stock_movements_tenant_id | btree | tenant_id | não | sim |  |
| public.stock_movements | idx_stock_movements_user_id | btree | user_id | não | sim |  |
| public.stock_movements | stock_movements_pkey | btree | id | sim | sim |  |
| public.streaks_historico | idx_streaks_historico_tenant_id | btree | tenant_id | não | sim |  |
| public.streaks_historico | streaks_historico_pkey | btree | id | sim | sim |  |
| public.streaks_historico | streaks_historico_user_id_data_key | btree | user_id, data | sim | sim |  |
| public.streaks_usuarios | idx_streaks_ranking | btree | streak_atual | não | sim |  |
| public.streaks_usuarios | idx_streaks_usuarios_tenant_id | btree | tenant_id | não | sim |  |
| public.streaks_usuarios | streaks_usuarios_pkey | btree | id | sim | sim |  |
| public.streaks_usuarios | streaks_usuarios_user_id_key | btree | user_id | sim | sim |  |
| public.suppliers | idx_suppliers_tenant_id | btree | tenant_id | não | sim |  |
| public.suppliers | suppliers_pkey | btree | id | sim | sim |  |
| public.system_settings | idx_system_settings_updated_by | btree | updated_by | não | sim |  |
| public.system_settings | system_settings_pkey | btree | id | sim | sim |  |
| public.system_settings | system_settings_tenant_id_key_key | btree | tenant_id, key | sim | sim |  |
| public.tarefas | idx_tarefas_cancelado_por | btree | cancelado_por | não | sim |  |
| public.tarefas | idx_tarefas_created_at | btree | created_at | não | sim |  |
| public.tarefas | idx_tarefas_onda_id | btree | onda_id | não | sim |  |
| public.tarefas | idx_tarefas_operador | btree | operador_id | não | sim | `(operador_id IS NOT NULL)` |
| public.tarefas | idx_tarefas_operador_id | btree | operador_id | não | sim |  |
| public.tarefas | idx_tarefas_operador_status_updated | btree | operador_id, status, updated_at | não | sim |  |
| public.tarefas | idx_tarefas_pendentes | btree | operador_id, prioridade, created_at | não | sim | `(status = ANY (ARRAY['pendente'::status_tarefa, 'em_andamento'::status_tarefa]))` |
| public.tarefas | idx_tarefas_posicao_destino_id | btree | posicao_destino_id | não | sim |  |
| public.tarefas | idx_tarefas_posicao_origem_id | btree | posicao_origem_id | não | sim |  |
| public.tarefas | idx_tarefas_produto_id | btree | produto_id | não | sim |  |
| public.tarefas | idx_tarefas_status_created_at | btree | status, created_at | não | sim |  |
| public.tarefas | idx_tarefas_tenant_id | btree | tenant_id | não | sim |  |
| public.tarefas | idx_tarefas_warehouse | btree | warehouse_id | não | sim |  |
| public.tarefas | tarefas_pkey | btree | id | sim | sim |  |
| public.tenant_members | idx_tenant_members_tenant | btree | tenant_id | não | sim |  |
| public.tenant_members | idx_tenant_members_user | btree | user_id | não | sim |  |
| public.tenant_members | tenant_members_pkey | btree | id | sim | sim |  |
| public.tenant_members | tenant_members_tenant_id_user_id_key | btree | tenant_id, user_id | sim | sim |  |
| public.tenant_members | tenant_members_tenant_user_uidx | btree | tenant_id, user_id | sim | sim |  |
| public.tenants | tenants_pkey | btree | id | sim | sim |  |
| public.tenants | tenants_slug_key | btree | slug | sim | sim |  |
| public.triagem_reprovacoes | idx_triagem_reprovacoes_tenant_id | btree | tenant_id | não | sim |  |
| public.triagem_reprovacoes | triagem_reprovacoes_pkey | btree | id | sim | sim |  |
| public.triagem_reprovacoes | triagem_reprovacoes_triagem_id_grupo_key | btree | triagem_id, grupo | sim | sim |  |
| public.trocas_devolucoes | idx_trocas_devolucoes_tenant_id | btree | tenant_id | não | sim |  |
| public.trocas_devolucoes | idx_trocas_produto | btree | produto_id | não | sim |  |
| public.trocas_devolucoes | trocas_devolucoes_item_ativo_uidx | btree | tenant_id, pedido | sim | sim | `(status = ANY (ARRAY['aberto'::status_registro_td, 'em_analise'::status_registro_td, 'aprovado'::status_registro_td, 'em_transito'::status_registro_td]))` |
| public.trocas_devolucoes | trocas_devolucoes_pkey | btree | id | sim | sim |  |
| public.user_devices | idx_user_devices_fingerprint | btree | device_fingerprint | não | sim |  |
| public.user_devices | idx_user_devices_user_id | btree | user_id | não | sim |  |
| public.user_devices | user_devices_pkey | btree | id | sim | sim |  |
| public.user_devices | user_devices_user_id_device_fingerprint_key | btree | user_id, device_fingerprint | sim | sim |  |
| public.user_roles | idx_user_roles_tenant_id | btree | tenant_id | não | sim |  |
| public.user_roles | idx_user_roles_user_tenant | btree | user_id, tenant_id | não | sim |  |
| public.user_roles | user_roles_pkey | btree | id | sim | sim |  |
| public.user_roles | user_roles_user_role_tenant_key | btree | user_id, role, tenant_id | sim | sim |  |
| public.webauthn_challenges | idx_webauthn_challenges_expires | btree | expires_at | não | sim |  |
| public.webauthn_challenges | webauthn_challenges_pkey | btree | id | sim | sim |  |
| public.webhook_events | idx_webhook_events_source_created | btree | source, created_at | não | sim |  |
| public.webhook_events | webhook_events_pkey | btree | id | sim | sim |  |
| public.webhook_events | webhook_events_source_external_id_key | btree | source, external_id | sim | sim | `(external_id IS NOT NULL)` |
| public.webhook_events | webhook_events_source_external_id_uidx | btree | source, external_id | sim | sim |  |
| public.webhook_events | webhook_events_source_recebido_em_idx | btree | source, recebido_em | não | sim |  |
| public.webhook_events | webhook_events_status_idx | btree | status | não | sim |  |
| public.xp_historico | idx_xp_historico_tenant_id | btree | tenant_id | não | sim |  |
| public.xp_historico | idx_xp_historico_user_created | btree | user_id, created_at | não | sim |  |
| public.xp_historico | idx_xp_historico_user_id | btree | user_id | não | sim |  |
| public.xp_historico | xp_historico_pkey | btree | id | sim | sim |  |
