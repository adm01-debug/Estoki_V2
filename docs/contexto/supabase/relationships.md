# Relacionamentos (chaves estrangeiras)


| de | colunas | para | colunas | on delete | on update |
|---|---|---|---|---|---|
| arquivo.products | supplier_id | public.suppliers | id | SET NULL | NO ACTION |
| arquivo.products | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.agv_devices | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.agv_missions | device_id | public.agv_devices | id | SET NULL | NO ACTION |
| public.agv_missions | order_id | public.orders | id | NO ACTION | NO ACTION |
| public.agv_missions | requested_by | auth.users | id | SET NULL | NO ACTION |
| public.agv_missions | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.ajustes_estoque | aprovado_por | auth.users | id | NO ACTION | NO ACTION |
| public.ajustes_estoque | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.ajustes_estoque | operador_id | auth.users | id | NO ACTION | NO ACTION |
| public.ajustes_estoque | posicao_id | public.posicoes_estoque | id | NO ACTION | NO ACTION |
| public.ajustes_estoque | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.ajustes_estoque | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.alertas_config | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.alertas_historico | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.alertas_historico | posicao_id | public.posicoes_estoque | id | NO ACTION | NO ACTION |
| public.alertas_historico | produto_id | public.produtos | id | SET NULL | NO ACTION |
| public.alertas_historico | reconhecido_por | public.profiles | id | NO ACTION | NO ACTION |
| public.alertas_historico | resolvido_por | public.profiles | id | NO ACTION | NO ACTION |
| public.alertas_historico | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.analytics_events | user_id | auth.users | id | NO ACTION | NO ACTION |
| public.aprovacoes_movimentacao | aprovador_id | auth.users | id | NO ACTION | NO ACTION |
| public.aprovacoes_movimentacao | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.aprovacoes_movimentacao | posicao_id | public.posicoes_estoque | id | NO ACTION | NO ACTION |
| public.aprovacoes_movimentacao | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.aprovacoes_movimentacao | solicitante_id | auth.users | id | NO ACTION | NO ACTION |
| public.aprovacoes_movimentacao | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.armazens | responsavel_id | public.profiles | id | SET NULL | NO ACTION |
| public.armazens | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.audit_log | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.audit_log | user_id | auth.users | id | NO ACTION | NO ACTION |
| public.cadastros_contatos | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.cadastros_parceiros | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.categorias | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.checkpoints_zona | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.checkpoints_zona | operador_id | auth.users | id | NO ACTION | NO ACTION |
| public.checkpoints_zona | posicao_id | public.posicoes_estoque | id | NO ACTION | NO ACTION |
| public.checkpoints_zona | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.checkpoints_zona | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.clientes | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.comprovantes_entrega | romaneio_id | public.romaneios | id | NO ACTION | NO ACTION |
| public.comprovantes_entrega | romaneio_item_id | public.romaneio_itens | id | NO ACTION | NO ACTION |
| public.comprovantes_entrega | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.conquistas_definicoes | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.conquistas_usuarios | conquista_id | public.conquistas_definicoes | id | CASCADE | NO ACTION |
| public.conquistas_usuarios | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.conquistas_usuarios | user_id | auth.users | id | CASCADE | NO ACTION |
| public.convites_usuario | convidado_por | auth.users | id | SET NULL | NO ACTION |
| public.custodia_transferencias | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.custodia_transferencias | operador_destino_id | auth.users | id | NO ACTION | NO ACTION |
| public.custodia_transferencias | operador_origem_id | auth.users | id | NO ACTION | NO ACTION |
| public.custodia_transferencias | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.custodia_transferencias | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.desafios_diarios | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.desafios_usuarios | desafio_id | public.desafios_diarios | id | CASCADE | NO ACTION |
| public.desafios_usuarios | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.desafios_usuarios | user_id | auth.users | id | CASCADE | NO ACTION |
| public.entity_versions | changed_by | auth.users | id | SET NULL | NO ACTION |
| public.entity_versions | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.estoque_posicao | lote_id | public.lotes | id | SET NULL | NO ACTION |
| public.estoque_posicao | posicao_id | public.posicoes_estoque | id | CASCADE | NO ACTION |
| public.estoque_posicao | produto_id | public.produtos | id | RESTRICT | NO ACTION |
| public.estoque_posicao | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.evento_inbox_erros | evento_id | public.evento_inbox | evento_id | NO ACTION | NO ACTION |
| public.eventos_picking | operador_id | public.profiles | id | NO ACTION | NO ACTION |
| public.eventos_picking | posicao_id | public.posicoes_estoque | id | NO ACTION | NO ACTION |
| public.eventos_picking | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.eventos_picking | tarefa_id | public.tarefas | id | NO ACTION | NO ACTION |
| public.eventos_picking | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.eventos_triagem | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.eventos_triagem | operador_id | public.profiles | id | NO ACTION | NO ACTION |
| public.eventos_triagem | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.eventos_triagem | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.eventos_triagem | triagem_origem_id | public.eventos_triagem | id | NO ACTION | NO ACTION |
| public.feature_flags | updated_by | auth.users | id | SET NULL | NO ACTION |
| public.fornecedor_scores | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.gamificacao_loja | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.gamificacao_transacoes | item_id | public.gamificacao_loja | id | NO ACTION | NO ACTION |
| public.gamificacao_transacoes | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.gamificacao_transacoes | user_id | auth.users | id | NO ACTION | NO ACTION |
| public.gamificacao_usuarios | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.gamificacao_usuarios | user_id | auth.users | id | CASCADE | NO ACTION |
| public.geo_whitelist | created_by | auth.users | id | NO ACTION | NO ACTION |
| public.historico_reposicao | suggestion_id | public.reorder_suggestions | id | RESTRICT | NO ACTION |
| public.historico_reposicao | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.indicadores_360_chaves | tenant_id | public.tenants | id | CASCADE | NO ACTION |
| public.inspecoes_qualidade | inspecionado_por | auth.users | id | NO ACTION | NO ACTION |
| public.inspecoes_qualidade | lote_id | public.lotes | id | CASCADE | NO ACTION |
| public.inspecoes_qualidade | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.integration_configuracoes | atualizado_por | auth.users | id | SET NULL | NO ACTION |
| public.integration_credenciais | atualizado_por | auth.users | id | SET NULL | NO ACTION |
| public.integration_credenciais | configuracao_id | public.integration_configuracoes | id | CASCADE | NO ACTION |
| public.integration_logs | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.inventario_ciclos | responsavel_id | public.profiles | id | NO ACTION | NO ACTION |
| public.inventario_ciclos | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.inventario_config | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.inventario_config | updated_by | public.profiles | id | NO ACTION | NO ACTION |
| public.inventario_contagens | ajustado_por | public.profiles | id | NO ACTION | NO ACTION |
| public.inventario_contagens | ciclo_id | public.inventario_ciclos | id | CASCADE | NO ACTION |
| public.inventario_contagens | contado_por | public.profiles | id | NO ACTION | NO ACTION |
| public.inventario_contagens | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.inventario_contagens | posicao_id | public.posicoes_estoque | id | CASCADE | NO ACTION |
| public.inventario_contagens | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.inventario_contagens | recontado_por | public.profiles | id | NO ACTION | NO ACTION |
| public.inventario_contagens | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.inventory_lots | product_id | public.produtos | id | SET NULL | NO ACTION |
| public.inventory_lots | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.ip_whitelist | created_by | auth.users | id | NO ACTION | NO ACTION |
| public.job_queue | created_by | auth.users | id | SET NULL | NO ACTION |
| public.locations | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.locations | warehouse_id | public.armazens | id | NO ACTION | NO ACTION |
| public.login_logs | device_id | public.user_devices | id | NO ACTION | NO ACTION |
| public.lot_movements | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.lotes | conferido_por | auth.users | id | NO ACTION | NO ACTION |
| public.lotes | lote_origem_id | public.lotes | id | NO ACTION | NO ACTION |
| public.lotes | produto_id | public.produtos | id | RESTRICT | NO ACTION |
| public.lotes | recebido_por | auth.users | id | NO ACTION | NO ACTION |
| public.lotes | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.lotes | warehouse_id | public.armazens | id | SET NULL | NO ACTION |
| public.mestres_sync_estado | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.metas_kpi | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.metricas_dashboard | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.metricas_operacionais | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.nfe_documents | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.nfe_items | nfe_id | public.nfe_documents | id | CASCADE | NO ACTION |
| public.nfe_items | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.notificacoes | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.notificacoes | user_id | auth.users | id | NO ACTION | NO ACTION |
| public.ocorrencias_perda | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.ocorrencias_perda | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.ocorrencias_perda | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.ocorrencias_perda | ultima_custodia_id | public.custodia_transferencias | id | NO ACTION | NO ACTION |
| public.ocorrencias_perda | ultimo_checkpoint_id | public.checkpoints_zona | id | NO ACTION | NO ACTION |
| public.ocorrencias_perda | ultimo_operador_id | auth.users | id | NO ACTION | NO ACTION |
| public.ondas_separacao | responsavel_id | public.profiles | id | NO ACTION | NO ACTION |
| public.ondas_separacao | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.order_items | order_id | public.orders | id | CASCADE | NO ACTION |
| public.order_items | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.order_items | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.orders | cliente_id | public.clientes | id | SET NULL | NO ACTION |
| public.orders | shipment_id | public.shipments | id | NO ACTION | NO ACTION |
| public.orders | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.orders | warehouse_id | public.armazens | id | SET NULL | NO ACTION |
| public.outbox_entregas | destino | public.evento_destinos | nome | NO ACTION | NO ACTION |
| public.outbox_entregas | evento_id | public.outbox | evento_id | NO ACTION | NO ACTION |
| public.password_reset_requests | aprovado_por | auth.users | id | NO ACTION | NO ACTION |
| public.password_reset_requests | user_id | auth.users | id | CASCADE | NO ACTION |
| public.pedidos_esperados | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.posicao_status_log | operador_id | auth.users | id | NO ACTION | NO ACTION |
| public.posicao_status_log | posicao_id | public.posicoes_estoque | id | CASCADE | NO ACTION |
| public.posicao_status_log | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.posicoes_estoque | bloqueado_por | auth.users | id | NO ACTION | NO ACTION |
| public.posicoes_estoque | reservado_por | auth.users | id | NO ACTION | NO ACTION |
| public.posicoes_estoque | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.posicoes_estoque | warehouse_id | public.armazens | id | SET NULL | NO ACTION |
| public.produtos | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.profiles | id | auth.users | id | CASCADE | NO ACTION |
| public.profiles | warehouse_id | public.armazens | id | NO ACTION | NO ACTION |
| public.purchase_orders | supplier_id | public.suppliers | id | RESTRICT | NO ACTION |
| public.purchase_orders | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.push_subscriptions | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.push_subscriptions | user_id | auth.users | id | NO ACTION | NO ACTION |
| public.quality_inspections | inspector_id | auth.users | id | NO ACTION | NO ACTION |
| public.quality_inspections | product_id | public.produtos | id | NO ACTION | NO ACTION |
| public.quality_inspections | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.query_telemetry | user_id | auth.users | id | NO ACTION | NO ACTION |
| public.rastreamento_historico | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.rastreamento_historico | operador_id | public.profiles | id | NO ACTION | NO ACTION |
| public.rastreamento_historico | posicao_id | public.posicoes_estoque | id | NO ACTION | NO ACTION |
| public.rastreamento_historico | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.rastreamento_historico | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.receiving_items | product_id | public.produtos | id | SET NULL | NO ACTION |
| public.receiving_items | receiving_id | public.receivings | id | NO ACTION | NO ACTION |
| public.receiving_items | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.receivings | purchase_order_id | public.purchase_orders | id | NO ACTION | NO ACTION |
| public.receivings | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.recuperacao_materiais | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.recuperacao_materiais | operador_responsavel | public.profiles | id | NO ACTION | NO ACTION |
| public.recuperacao_materiais | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.recuperacao_materiais | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.regras_ponto_pedido | produto_id | public.produtos | id | RESTRICT | NO ACTION |
| public.regras_ponto_pedido | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.relatorios_agendados | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.reorder_suggestions | product_id | public.produtos | id | RESTRICT | NO ACTION |
| public.reorder_suggestions | supplier_id | public.suppliers | id | NO ACTION | NO ACTION |
| public.reorder_suggestions | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.role_permissions | granted_by | auth.users | id | NO ACTION | NO ACTION |
| public.role_permissions | permission_id | public.permissions | id | CASCADE | NO ACTION |
| public.romaneio_itens | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.romaneio_itens | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.romaneio_itens | romaneio_id | public.romaneios | id | CASCADE | NO ACTION |
| public.romaneio_itens | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.romaneios | responsavel_id | public.profiles | id | NO ACTION | NO ACTION |
| public.romaneios | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.saved_filters | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.saved_filters | user_id | auth.users | id | NO ACTION | NO ACTION |
| public.serial_numbers | lote_id | public.lotes | id | CASCADE | NO ACTION |
| public.serial_numbers | posicao_id | public.posicoes_estoque | id | SET NULL | NO ACTION |
| public.serial_numbers | produto_id | public.produtos | id | RESTRICT | NO ACTION |
| public.serial_numbers | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.setores_checkpoint | lote_id | public.lotes | id | NO ACTION | NO ACTION |
| public.setores_checkpoint | operador_id | public.profiles | id | NO ACTION | NO ACTION |
| public.setores_checkpoint | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.setores_checkpoint | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.shipments | order_id | public.orders | id | NO ACTION | NO ACTION |
| public.shipments | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.stock_alerts | product_id | public.produtos | id | NO ACTION | NO ACTION |
| public.stock_alerts | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.stock_movements | product_id | public.produtos | id | RESTRICT | NO ACTION |
| public.stock_movements | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.stock_movements | user_id | auth.users | id | NO ACTION | NO ACTION |
| public.streaks_historico | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.streaks_historico | user_id | auth.users | id | CASCADE | NO ACTION |
| public.streaks_usuarios | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.streaks_usuarios | user_id | auth.users | id | CASCADE | NO ACTION |
| public.suppliers | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.system_settings | updated_by | auth.users | id | NO ACTION | NO ACTION |
| public.tarefas | cancelado_por | auth.users | id | NO ACTION | NO ACTION |
| public.tarefas | onda_id | public.ondas_separacao | id | CASCADE | NO ACTION |
| public.tarefas | operador_id | public.profiles | id | NO ACTION | NO ACTION |
| public.tarefas | posicao_destino_id | public.posicoes_estoque | id | NO ACTION | NO ACTION |
| public.tarefas | posicao_origem_id | public.posicoes_estoque | id | NO ACTION | NO ACTION |
| public.tarefas | produto_id | public.produtos | id | NO ACTION | NO ACTION |
| public.tarefas | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.tarefas | warehouse_id | public.armazens | id | SET NULL | NO ACTION |
| public.tenant_members | tenant_id | public.tenants | id | CASCADE | NO ACTION |
| public.tenant_members | user_id | auth.users | id | NO ACTION | NO ACTION |
| public.triagem_reprovacoes | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.triagem_reprovacoes | triagem_id | public.eventos_triagem | id | CASCADE | NO ACTION |
| public.trocas_devolucoes | posicao_retorno_id | public.posicoes_estoque | id | SET NULL | NO ACTION |
| public.trocas_devolucoes | posicao_substituto_id | public.posicoes_estoque | id | SET NULL | NO ACTION |
| public.trocas_devolucoes | produto_id | public.produtos | id | SET NULL | NO ACTION |
| public.trocas_devolucoes | substituir_produto_id | public.produtos | id | SET NULL | NO ACTION |
| public.trocas_devolucoes | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.user_roles | tenant_id | public.tenants | id | CASCADE | NO ACTION |
| public.user_roles | user_id | auth.users | id | CASCADE | NO ACTION |
| public.xp_historico | tenant_id | public.tenants | id | RESTRICT | NO ACTION |
| public.xp_historico | user_id | auth.users | id | CASCADE | NO ACTION |


## Diagrama ER (Mermaid)

```mermaid
erDiagram
    arquivo_products {
        uuid id PK
        text sku
        text name
        integer stock_quantity
        text quality_status
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid supplier_id FK
        integer current_stock
        integer reorder_point
        integer reorder_quantity
        integer min_stock
        integer safety_stock
        integer avg_daily_sales
        integer min_order_qty
        boolean active
        text category
        text totvs_product_id
        text ml_item_id
        text erp_product_id
        text external_ref
        uuid tenant_id FK
    }
    public_agv_devices {
        uuid id PK
        text serial_number
        text manufacturer
        text model
        text protocol
        text endpoint
        text status
        integer battery_pct
        text current_location
        timestamp_with_time_zone last_heartbeat_at
        jsonb metadata
        boolean ativo
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_agv_missions {
        uuid id PK
        uuid device_id FK
        uuid order_id FK
        text mission_type
        text origem
        text destino
        jsonb nodes
        jsonb actions
        integer prioridade
        text status
        integer progresso_pct
        text error_message
        uuid requested_by FK
        timestamp_with_time_zone dispatched_at
        timestamp_with_time_zone started_at
        timestamp_with_time_zone completed_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_ajustes_estoque {
        uuid id PK
        uuid produto_id FK
        uuid lote_id FK
        uuid posicao_id FK
        integer quantidade_anterior
        integer quantidade_nova
        integer diferenca
        text motivo
        text observacoes
        text status
        uuid operador_id FK
        uuid aprovado_por FK
        timestamp_with_time_zone data_aprovacao
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_alertas_config {
        uuid id PK
        tipo_alerta tipo
        boolean ativo
        numeric threshold_valor
        integer threshold_dias
        severidade_alerta severidade
        boolean notificar_email
        boolean notificar_push
        text descricao
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_alertas_historico {
        uuid id PK
        tipo_alerta tipo
        severidade_alerta severidade
        status_alerta status
        text titulo
        text mensagem
        jsonb dados_contexto
        uuid produto_id FK
        uuid posicao_id FK
        uuid lote_id FK
        uuid reconhecido_por FK
        timestamp_with_time_zone data_reconhecimento
        uuid resolvido_por FK
        timestamp_with_time_zone data_resolucao
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_analytics_events {
        uuid id PK
        uuid user_id FK
        text session_id
        text event
        jsonb properties
        text user_agent
        timestamp_with_time_zone timestamp
    }
    public_aprovacoes_movimentacao {
        uuid id PK
        text tipo
        uuid produto_id FK
        uuid lote_id FK
        uuid posicao_id FK
        integer quantidade
        text motivo
        uuid solicitante_id FK
        uuid aprovador_id FK
        text status
        timestamp_with_time_zone data_solicitacao
        timestamp_with_time_zone data_decisao
        text observacao_aprovador
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_armazens {
        uuid id PK
        text codigo
        text nome
        text endereco
        text cidade
        text estado
        text cep
        uuid responsavel_id FK
        integer capacidade_total
        boolean ativo
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_audit_log {
        uuid id PK
        uuid user_id FK
        text user_email
        text user_nome
        text action
        text entity_type
        text entity_id
        text entity_label
        jsonb old_values
        jsonb new_values
        text ip_address
        text user_agent
        jsonb metadata
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_cadastros_contatos {
        uuid id PK
        uuid tenant_id FK
        text origem
        uuid origem_id
        timestamp_with_time_zone origem_atualizada_em
        uuid empresa_origem_id
        text nome
        text cargo
        text email
        text telefone
        text celular
        boolean ativo
        timestamp_with_time_zone sincronizado_em
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        boolean falta_nome
    }
    public_cadastros_parceiros {
        uuid id PK
        uuid tenant_id FK
        text origem
        uuid origem_id
        timestamp_with_time_zone origem_atualizada_em
        text papel
        text nome
        text razao_social
        text nome_fantasia
        text documento
        text inscricao_estadual
        text situacao_cadastral
        text logo_url
        boolean ativo
        timestamp_with_time_zone sincronizado_em
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_categorias {
        uuid id PK
        text nome
        text descricao
        text cor
        text icone
        boolean ativo
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_checkpoints_zona {
        uuid id PK
        uuid produto_id FK
        uuid lote_id FK
        integer quantidade
        text zona
        text tipo
        uuid operador_id FK
        uuid posicao_id FK
        timestamp_with_time_zone created_at
        text observacoes
        uuid tenant_id FK
    }
    public_clientes {
        uuid id PK
        text nome
        text cpf_cnpj
        text email
        text telefone
        text endereco
        text cidade
        text estado
        text cep
        boolean ativo
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_colaboradores_espelho {
        uuid id PK
        text origem
        uuid origem_id
        timestamp_with_time_zone origem_atualizada_em
        uuid empresa_origem_id
        text matricula
        text nome
        text nome_social
        text cpf
        text email
        text telefone
        text cargo
        text departamento
        date data_admissao
        date data_demissao
        text tipo_contrato
        boolean ativo
        timestamp_with_time_zone sincronizado_em
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_comprovantes_entrega {
        uuid id PK
        uuid romaneio_id FK
        uuid romaneio_item_id FK
        status_entrega status
        timestamp_with_time_zone data_entrega
        text recebedor_nome
        text recebedor_documento
        text assinatura_url
        text foto_entrega_url
        numeric latitude
        numeric longitude
        text observacoes
        text motivo_recusa
        date data_reagendamento
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_conquistas_definicoes {
        uuid id PK
        text codigo
        text nome
        text descricao
        text icone
        text raridade
        text categoria
        integer pontos
        integer meta
        text criterio
        boolean ativo
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_conquistas_usuarios {
        uuid id PK
        uuid user_id FK
        uuid conquista_id FK
        integer progresso
        boolean desbloqueada
        timestamp_with_time_zone data_desbloqueio
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_contratos_produzidos {
        text tipo PK
        integer versao
        text dono
        text chave_negocio
        timestamp_with_time_zone criado_em
    }
    public_convites_usuario {
        uuid id PK
        text email
        text nome
        app_role role
        text papel_origem
        uuid convidado_por FK
        timestamp_with_time_zone criado_em
        timestamp_with_time_zone aceito_em
        timestamp_with_time_zone cancelado_em
        text erro
    }
    public_custodia_transferencias {
        uuid id PK
        uuid produto_id FK
        uuid lote_id FK
        integer quantidade
        uuid operador_origem_id FK
        uuid operador_destino_id FK
        text zona_origem
        text zona_destino
        boolean assinatura_origem
        boolean assinatura_destino
        text status
        text motivo
        text observacoes
        timestamp_with_time_zone created_at
        timestamp_with_time_zone confirmado_em
        uuid tenant_id FK
    }
    public_db_health_snapshots {
        uuid id PK
        bigint wal_bytes
        bigint xact_commit
        bigint xact_rollback
        bigint deadlocks
        timestamp_with_time_zone created_at
    }
    public_desafios_diarios {
        uuid id PK
        text titulo
        text descricao
        text tipo
        integer meta
        integer xp_recompensa
        text dificuldade
        date data_ativo
        boolean ativo
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_desafios_usuarios {
        uuid id PK
        uuid user_id FK
        uuid desafio_id FK
        integer progresso
        boolean concluido
        boolean xp_coletado
        timestamp_with_time_zone data_conclusao
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_entity_versions {
        uuid id PK
        text entity_type
        uuid entity_id
        integer version_number
        jsonb data
        jsonb diff
        uuid changed_by FK
        timestamp_with_time_zone changed_at
        text change_summary
        text change_type
        uuid tenant_id FK
    }
    public_estoque_posicao {
        uuid id PK
        uuid posicao_id FK
        uuid produto_id FK
        uuid lote_id FK
        integer quantidade
        timestamp_with_time_zone data_entrada
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        integer version
        uuid tenant_id FK
    }
    public_evento_destinos {
        text nome PK
        text url
        text__ tipos
        text segredo_env
        text nome_chave
        boolean ativo
        integer max_tentativas
        timestamp_with_time_zone criado_em
    }
    public_evento_inbox {
        uuid evento_id PK
        text tipo
        text origem
        timestamp_with_time_zone ocorrido_em
        jsonb ids
        jsonb dados
        timestamp_with_time_zone recebido_em
        timestamp_with_time_zone processado_em
        text motivo
    }
    public_evento_inbox_erros {
        uuid evento_id PK
        text tipo
        text erro
        integer tentativas
        timestamp_with_time_zone primeiro_em
        timestamp_with_time_zone ultimo_em
        timestamp_with_time_zone resolvido_em
    }
    public_evento_publicacao_falha {
        bigint id PK
        uuid evento_id
        text tipo
        text chave_negocio
        text origem
        text motivo
        timestamp_with_time_zone criado_em
        integer versao
        jsonb dados
        jsonb ids
        timestamp_with_time_zone republicado_em
    }
    public_eventos_picking {
        uuid id PK
        uuid tarefa_id FK
        uuid operador_id FK
        uuid produto_id FK
        uuid posicao_id FK
        integer quantidade_solicitada
        integer quantidade_separada
        boolean correto
        timestamp_with_time_zone data_inicio
        timestamp_with_time_zone data_fim
        text observacoes
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_eventos_triagem {
        uuid id PK
        uuid produto_id FK
        uuid lote_id FK
        uuid operador_id FK
        timestamp_with_time_zone data_inicio
        timestamp_with_time_zone data_fim
        text resultado
        text observacoes
        timestamp_with_time_zone created_at
        text__ fotos
        uuid tenant_id FK
        timestamp_with_time_zone updated_at
        text fila
        integer quantidade_recebida
        integer quantidade_aprovada
        integer quantidade_reprovada
        integer quantidade_liberada
        smallint repescagem
        uuid triagem_origem_id FK
        boolean teste_funcional_ok
        text teste_funcional_obs
        integer quantidade_conserto
        jsonb checklist
        jsonb amostragem
        integer tempo_segundos
        text _mais_colunas_
    }
    public_feature_flags {
        text key PK
        boolean enabled
        jsonb value
        text description
        boolean active
        timestamp_with_time_zone updated_at
        uuid updated_by FK
    }
    public_fornecedor_scores {
        uuid id PK
        text fornecedor
        integer total_entregas
        integer entregas_conformes
        integer entregas_divergentes
        numeric lead_time_medio_dias
        numeric score
        timestamp_with_time_zone ultima_entrega
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_gamificacao_loja {
        uuid id PK
        text nome
        text descricao
        integer preco
        text imagem_url
        text categoria
        integer estoque
        boolean ativo
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_gamificacao_transacoes {
        uuid id PK
        uuid user_id FK
        uuid item_id FK
        integer valor
        timestamp_with_time_zone data_compra
        uuid tenant_id FK
    }
    public_gamificacao_usuarios {
        uuid id PK
        uuid user_id FK
        integer xp_total
        integer nivel
        integer xp_proximo_nivel
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        integer pontos
        uuid tenant_id FK
    }
    public_geo_whitelist {
        uuid id PK
        text country_code
        text country_name
        boolean is_active
        timestamp_with_time_zone created_at
        uuid created_by FK
    }
    public_historico_reposicao {
        uuid id PK
        uuid suggestion_id FK
        uuid product_id
        uuid tenant_id FK
        text status_anterior
        text status_novo
        integer quantidade_sugerida
        integer quantidade_ajustada
        uuid usuario_id
        timestamp_with_time_zone criado_em
    }
    public_indicadores_360_chaves {
        uuid id PK
        text nome
        text empresa_id
        text chave_hash
        boolean ativo
        timestamp_with_time_zone expira_em
        timestamp_with_time_zone criado_em
        uuid tenant_id FK
    }
    public_inspecoes_qualidade {
        uuid id PK
        uuid lote_id FK
        uuid inspecionado_por FK
        text resultado
        integer pontuacao
        text observacoes
        text__ fotos
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_integration_configuracoes {
        uuid id PK
        uuid tenant_id
        text provedor
        text rotulo
        text base_url
        text marketplace_id
        boolean ativo
        uuid atualizado_por FK
        timestamp_with_time_zone atualizado_em
        timestamp_with_time_zone criado_em
    }
    public_integration_credenciais {
        uuid configuracao_id PK
        uuid tenant_id
        bytea segredo
        text segredo_sufixo
        uuid atualizado_por FK
        timestamp_with_time_zone atualizado_em
    }
    public_integration_logs {
        uuid id PK
        text integration
        text action
        jsonb request
        jsonb response
        text status
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_inventario_ciclos {
        uuid id PK
        text nome
        text descricao
        text tipo
        text zona_alvo
        text porta_palete_alvo
        date data_agendada
        timestamp_with_time_zone data_inicio
        timestamp_with_time_zone data_fim
        status_ciclo_inventario status
        integer total_posicoes
        integer posicoes_contadas
        integer divergencias_encontradas
        numeric_5_2_ acuracidade
        uuid responsavel_id FK
        text observacoes
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_inventario_config {
        uuid id PK
        numeric_5_2_ threshold_divergencia
        numeric_5_2_ meta_acuracidade
        integer frequencia_zona_a
        integer frequencia_zona_b
        integer frequencia_zona_c
        integer alerta_posicao_ociosa_dias
        integer alerta_vencimento_dias
        timestamp_with_time_zone updated_at
        uuid updated_by FK
        uuid tenant_id FK
    }
    public_inventario_contagens {
        uuid id PK
        uuid ciclo_id FK
        uuid posicao_id FK
        uuid produto_id FK
        uuid lote_id FK
        integer quantidade_sistema
        integer quantidade_contada
        status_contagem status
        uuid contado_por FK
        timestamp_with_time_zone data_contagem
        boolean recontagem_necessaria
        integer quantidade_recontada
        uuid recontado_por FK
        timestamp_with_time_zone data_recontagem
        boolean ajuste_realizado
        text justificativa_ajuste
        uuid ajustado_por FK
        timestamp_with_time_zone data_ajuste
        text observacoes
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        integer version
        uuid tenant_id FK
    }
    public_inventory_lots {
        uuid id PK
        text batch_number
        uuid product_id FK
        integer quantity
        uuid location
        text status
        timestamp_with_time_zone received_at
        jsonb metadata
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_ip_whitelist {
        uuid id PK
        inet ip_address
        text description
        uuid created_by FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone expires_at
        boolean is_active
    }
    public_job_queue {
        uuid id PK
        text queue_name
        text job_type
        jsonb payload
        text status
        integer priority
        integer attempts
        integer max_attempts
        timestamp_with_time_zone scheduled_at
        timestamp_with_time_zone started_at
        timestamp_with_time_zone completed_at
        text worker_id
        jsonb result
        text error
        uuid created_by FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_locations {
        uuid id PK
        uuid warehouse_id FK
        text zone
        text aisle
        text rack
        text level
        text bin
        text status
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_login_attempts {
        uuid id PK
        text email
        inet ip_address
        integer attempts
        timestamp_with_time_zone last_attempt_at
        timestamp_with_time_zone locked_until
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_login_logs {
        uuid id PK
        uuid user_id
        uuid device_id FK
        inet ip_address
        text browser
        text os
        text location
        boolean is_new_device
        timestamp_with_time_zone login_at
        boolean success
        timestamp_with_time_zone created_at
    }
    public_lot_movements {
        uuid id PK
        text lot_number
        text movement_type
        integer quantity
        uuid to_location
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_lotes {
        uuid id PK
        uuid produto_id FK
        text numero_lote
        date data_fabricacao
        date data_validade
        date data_recebimento
        integer quantidade_inicial
        integer quantidade_atual
        text nf_entrada
        text fornecedor
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        status_recebimento status
        integer quantidade_pedida
        date previsao_chegada
        text pedido_compra
        text observacoes_conferencia
        uuid conferido_por FK
        timestamp_with_time_zone data_conferencia
        integer version
        uuid warehouse_id FK
        uuid tenant_id FK
        jsonb volumes_conferencia
        text supply_pedido_compra_id
        text champions_pedido_id
        text _mais_colunas_
    }
    public_mestres_sync_estado {
        text tema PK
        uuid tenant_id FK
        text origem
        timestamp_with_time_zone origem_atualizada_ate
        text origem_id
        timestamp_with_time_zone ultima_execucao
        integer ultima_duracao_ms
        jsonb ultimo_resultado
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_metas_kpi {
        uuid id PK
        text nome
        text descricao
        text tipo
        text metrica
        numeric valor_meta
        text unidade
        boolean ativo
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_metricas_dashboard {
        uuid id PK
        date data
        text tipo
        integer valor
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_metricas_operacionais {
        uuid id PK
        date data
        integer itens_triados
        integer tempo_total_triagem_minutos
        integer itens_aprovados
        integer itens_reprovados
        integer pedidos_separados
        integer itens_separados
        integer erros_picking
        integer tempo_total_picking_minutos
        integer posicoes_totais
        integer posicoes_ocupadas
        integer volumes_recebidos
        integer nfs_processadas
        numeric tempo_medio_recebimento_minutos
        integer movimentacoes_realizadas
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        numeric tempo_medio_triagem_minutos
        numeric taxa_aprovacao
        numeric acuracidade_picking
        numeric taxa_ocupacao
        uuid tenant_id FK
    }
    public_nfe_documents {
        uuid id PK
        text access_key
        integer number
        integer series
        timestamp_with_time_zone issue_date
        text operation_type
        text emitter_cnpj
        text emitter_name
        numeric_15_2_ total_products
        numeric_15_2_ total_nfe
        text status
        text xml_content
        timestamp_with_time_zone imported_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_nfe_items {
        uuid id PK
        uuid nfe_id FK
        text product_code
        text description
        numeric_15_4_ quantity
        numeric_15_4_ unit_price
        numeric_15_2_ total
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_notificacoes {
        uuid id PK
        uuid user_id FK
        text tipo
        text titulo
        text mensagem
        text referencia_tipo
        uuid referencia_id
        boolean lida
        timestamp_with_time_zone data_leitura
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_ocorrencias_perda {
        uuid id PK
        text codigo
        text tipo
        uuid produto_id FK
        uuid lote_id FK
        integer quantidade
        text zona_detectada
        uuid reportado_por
        text status
        uuid ultimo_operador_id FK
        uuid ultimo_checkpoint_id FK
        uuid ultima_custodia_id FK
        uuid investigado_por
        timestamp_with_time_zone data_investigacao
        text parecer
        text acao_corretiva
        numeric valor_prejuizo
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        timestamp_with_time_zone data_encerramento
        uuid tenant_id FK
        integer quantidade_devolvida
        text quantidade_desconhecida_motivo
    }
    public_ondas_separacao {
        uuid id PK
        text codigo
        text descricao
        text zona_alvo
        text rota
        status_onda status
        prioridade_tarefa prioridade
        timestamp_with_time_zone data_criacao
        timestamp_with_time_zone data_inicio
        timestamp_with_time_zone data_conclusao
        integer total_tarefas
        integer tarefas_concluidas
        uuid responsavel_id FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        integer version
        uuid tenant_id FK
    }
    public_order_items {
        uuid id PK
        uuid order_id FK
        uuid produto_id FK
        integer quantidade
        integer quantidade_atendida
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_orders {
        uuid id PK
        text codigo
        uuid cliente_id FK
        text cliente_nome
        order_status status
        integer prioridade
        date data_prometida
        text observacoes
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid warehouse_id FK
        uuid tenant_id FK
        uuid shipment_id FK
        text tracking_number
    }
    public_outbox {
        uuid evento_id PK
        text tipo
        integer versao
        text origem
        timestamp_with_time_zone ocorrido_em
        jsonb ids
        jsonb dados
        text chave_unica
    }
    public_outbox_entregas {
        uuid evento_id PK
        text destino PK
        text status
        integer tentativas
        timestamp_with_time_zone proxima_tentativa_em
        timestamp_with_time_zone reservado_em
        text ultimo_erro
        timestamp_with_time_zone entregue_em
    }
    public_pagamentos {
        uuid id PK
        text metodo
        text origem
        text referencia_externa
        numeric_14_2_ valor
        text descricao
        text pagador_nome
        text pagador_documento
        text pagador_email
        text status
        timestamp_with_time_zone vencimento
        text codigo_pagamento
        text linha_digitavel
        jsonb dados
        uuid pedido_id
        uuid tenant_id
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_passkey_credentials {
        uuid id PK
        uuid user_id
        text credential_id
        text public_key
        integer counter
        text device_name
        text__ transports
        timestamp_with_time_zone created_at
        timestamp_with_time_zone last_used_at
    }
    public_password_reset_requests {
        uuid id PK
        uuid user_id FK
        text user_email
        text status
        text motivo
        text observacao_admin
        timestamp_with_time_zone solicitado_em
        uuid aprovado_por FK
        timestamp_with_time_zone aprovado_em
        timestamp_with_time_zone expira_em
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_pedidos_esperados {
        uuid id PK
        uuid tenant_id FK
        text champions_pedido_id
        text numero
        date entrega_prometida_ate
        jsonb itens
        boolean eh_teste
        uuid evento_id
        timestamp_with_time_zone ocorrido_em
        timestamp_with_time_zone recebido_em
        timestamp_with_time_zone atualizado_em
    }
    public_permissions {
        uuid id PK
        text code
        text name
        text description
        text category
        timestamp_with_time_zone created_at
    }
    public_posicao_status_log {
        uuid id PK
        uuid posicao_id FK
        text status_anterior
        text status_novo
        text motivo
        uuid operador_id FK
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_posicoes_estoque {
        uuid id PK
        text codigo
        tipo_posicao tipo
        text porta_palete
        text secao
        text nivel
        text box
        status_posicao status
        numeric_10_2_ capacidade_kg
        text zona
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid bloqueado_por FK
        timestamp_with_time_zone bloqueado_em
        uuid reservado_por FK
        timestamp_with_time_zone reservado_em
        uuid warehouse_id FK
        uuid tenant_id FK
    }
    public_produtos {
        uuid id PK
        text sku
        text nome
        text descricao
        text unidade
        numeric_10_3_ peso_unitario
        numeric_10_6_ volume_unitario
        text curva_abc
        integer giro_mensal
        integer estoque_minimo
        integer estoque_maximo
        integer ponto_pedido
        text fornecedor_principal
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        text barcode
        uuid tenant_id FK
        boolean ativo
        text totvs_product_id
        text ml_item_id
        boolean ativo_origem
    }
    public_produtos_sync_estado {
        boolean id PK
        text origem
        timestamp_with_time_zone origem_atualizada_ate
        text origem_sku
        timestamp_with_time_zone ultima_execucao
        integer ultima_duracao_ms
        jsonb ultimo_resultado
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_profiles {
        uuid id PK
        text nome
        text email
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        text avatar_url
        text departamento
        uuid warehouse_id FK
        timestamp_with_time_zone desativado_em
    }
    public_purchase_orders {
        uuid id PK
        text order_number
        uuid supplier_id FK
        text status
        jsonb items
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
        numeric_14_2_ total
        date expected_delivery
        text notes
    }
    public_push_subscriptions {
        uuid id PK
        uuid user_id FK
        uuid tenant_id FK
        text endpoint
        text p256dh
        text auth
        text user_agent
        boolean ativo
        timestamp_with_time_zone ultimo_sucesso_em
        timestamp_with_time_zone ultima_falha_em
        text ultimo_erro
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_quality_inspections {
        uuid id PK
        uuid product_id FK
        uuid inspector_id FK
        text inspection_type
        text status
        boolean passed
        jsonb results
        jsonb metadata
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_query_telemetry {
        uuid id PK
        text operation
        text table_name
        text rpc_name
        integer duration_ms
        integer record_count
        integer query_limit
        integer query_offset
        text count_mode
        text severity
        text error_message
        uuid user_id FK
        timestamp_with_time_zone created_at
    }
    public_rastreamento_historico {
        uuid id PK
        uuid produto_id FK
        uuid lote_id FK
        uuid posicao_id FK
        tipo_evento_rastreamento tipo_evento
        text descricao
        jsonb detalhes
        integer quantidade
        text documento_referencia
        uuid operador_id FK
        timestamp_with_time_zone data_evento
        text localizacao
        timestamp_with_time_zone created_at
        text setor_atual
        text status_timeline
        uuid tenant_id FK
    }
    public_receiving_items {
        uuid id PK
        uuid receiving_id FK
        uuid product_id FK
        integer expected_quantity
        integer received_quantity
        text lot_number
        date expiration_date
        text quality_status
        text status
        text notes
        timestamp_with_time_zone received_at
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_receivings {
        uuid id PK
        text receiving_number
        uuid purchase_order_id FK
        text status
        jsonb items
        uuid received_by
        uuid confirmed_by
        timestamp_with_time_zone confirmed_at
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_recuperacao_materiais {
        uuid id PK
        uuid produto_id FK
        uuid lote_id FK
        integer quantidade_original
        integer quantidade_recuperada
        integer quantidade_perda
        text defeito_identificado
        text status
        uuid operador_responsavel FK
        timestamp_with_time_zone data_entrada
        timestamp_with_time_zone data_saida
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_regras_ponto_pedido {
        uuid id PK
        uuid produto_id FK
        integer estoque_minimo
        integer estoque_maximo
        integer ponto_pedido
        integer lead_time_dias
        integer quantidade_pedido_sugerida
        text fornecedor_preferencial
        boolean ativo
        timestamp_with_time_zone ultimo_alerta_em
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_relatorios_agendados {
        uuid id PK
        text nome
        text tipo
        text frequencia
        text__ destinatarios
        boolean ativo
        timestamp_with_time_zone ultimo_envio
        timestamp_with_time_zone proximo_envio
        uuid criado_por
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_reorder_suggestions {
        uuid id PK
        uuid product_id FK
        text product_name
        text sku
        integer current_stock
        integer reorder_point
        integer suggested_quantity
        uuid supplier_id FK
        text supplier_name
        date estimated_delivery
        text status
        timestamp_with_time_zone created_at
        uuid tenant_id FK
        integer quantidade_ajustada
        numeric_14_4_ preco_unitario
        uuid decidido_por
        timestamp_with_time_zone decidido_em
        text observacao
    }
    public_role_permissions {
        uuid id PK
        app_role role
        uuid permission_id FK
        boolean granted
        uuid granted_by FK
        timestamp_with_time_zone granted_at
    }
    public_romaneio_itens {
        uuid id PK
        uuid romaneio_id FK
        uuid produto_id FK
        uuid lote_id FK
        integer quantidade
        numeric peso_kg
        text cliente
        text endereco_entrega
        text contato_cliente
        text telefone_cliente
        text pedido_referencia
        text nf_saida
        text observacoes
        integer ordem_entrega
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_romaneios {
        uuid id PK
        text codigo
        timestamp_with_time_zone data_criacao
        date data_prevista_entrega
        timestamp_with_time_zone data_saida
        timestamp_with_time_zone data_retorno
        status_romaneio status
        text motorista
        text placa_veiculo
        text tipo_veiculo
        text rota
        text observacoes
        integer total_volumes
        numeric total_peso_kg
        integer total_entregas
        integer entregas_realizadas
        uuid responsavel_id FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        integer version
        uuid tenant_id FK
    }
    public_saved_filters {
        uuid id PK
        uuid user_id FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
        text entity_type
        text name
        jsonb filters
        boolean is_default
        boolean is_shared
        text description
        text icon
        text color
        integer usage_count
        timestamp_with_time_zone last_used_at
    }
    public_serial_numbers {
        uuid id PK
        text numero_serial
        uuid lote_id FK
        uuid produto_id FK
        uuid posicao_id FK
        text status
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_setores_checkpoint {
        uuid id PK
        uuid produto_id FK
        uuid lote_id FK
        text setor_origem
        text setor_destino
        integer quantidade
        uuid operador_id FK
        text status_integridade
        text observacoes
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_shipments {
        uuid id PK
        text tracking_number
        text carrier
        text current_status
        timestamp_with_time_zone last_tracking_update
        jsonb tracking_events
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
        uuid order_id FK
        uuid carrier_id
        text service_type
        text status
        jsonb label_data
        numeric_10_3_ total_weight
        numeric_10_4_ total_volume
        timestamp_with_time_zone shipped_at
    }
    public_stock_alerts {
        uuid id PK
        uuid product_id FK
        text type
        text message
        text severity
        text status
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_stock_movements {
        uuid id PK
        uuid product_id FK
        integer quantity
        text type
        uuid from_location
        uuid to_location
        uuid user_id FK
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_streaks_historico {
        uuid id PK
        uuid user_id FK
        date data
        integer xp_ganho
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_streaks_usuarios {
        uuid id PK
        uuid user_id FK
        integer streak_atual
        integer streak_recorde
        date ultimo_checkin
        integer xp_bonus_coletado
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_suppliers {
        uuid id PK
        text name
        text email
        integer lead_time_days
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
    }
    public_system_settings {
        uuid id PK
        uuid tenant_id
        text key
        jsonb value
        uuid updated_by FK
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_tarefas {
        uuid id PK
        uuid onda_id FK
        tipo_tarefa tipo
        status_tarefa status
        prioridade_tarefa prioridade
        uuid produto_id FK
        uuid posicao_origem_id FK
        uuid posicao_destino_id FK
        integer quantidade
        integer quantidade_executada
        uuid operador_id FK
        text zona
        text rota
        text instrucoes
        text observacoes
        timestamp_with_time_zone data_atribuicao
        timestamp_with_time_zone data_inicio
        timestamp_with_time_zone data_conclusao
        integer tempo_estimado_minutos
        integer tempo_real_minutos
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        integer version
        uuid warehouse_id FK
        uuid tenant_id FK
        text _mais_colunas_
    }
    public_tenant_members {
        uuid id PK
        uuid tenant_id FK
        uuid user_id FK
        text papel
        timestamp_with_time_zone created_at
    }
    public_tenants {
        uuid id PK
        text nome
        text slug
        text plano
        boolean ativo
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
    }
    public_triagem_reprovacoes {
        uuid id PK
        uuid triagem_id FK
        smallint grupo
        integer quantidade
        text motivo
        text destino
        text foto_url
        text observacao
        uuid tenant_id FK
        timestamp_with_time_zone created_at
    }
    public_trocas_devolucoes {
        uuid id PK
        tipo_registro_td tipo
        text pedido
        text cliente
        text fornecedor
        text produto
        text sku
        integer quantidade
        numeric valor_unitario
        numeric valor_total
        motivo_td motivo
        text descricao_problema
        text__ fotos
        status_registro_td status
        timestamp_with_time_zone data_abertura
        timestamp_with_time_zone data_analise
        timestamp_with_time_zone data_resolucao
        uuid aberto_por
        uuid analisado_por
        text resolucao
        boolean credito_gerado
        numeric valor_credito
        timestamp_with_time_zone created_at
        timestamp_with_time_zone updated_at
        uuid tenant_id FK
        text _mais_colunas_
    }
    public_user_devices {
        uuid id PK
        uuid user_id
        text device_fingerprint
        text browser
        text os
        inet ip_address
        text location
        boolean is_trusted
        timestamp_with_time_zone first_seen_at
        timestamp_with_time_zone last_seen_at
        timestamp_with_time_zone created_at
    }
    public_user_roles {
        uuid id PK
        uuid user_id FK
        app_role role
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_webauthn_challenges {
        uuid id PK
        uuid user_id
        text challenge
        text type
        timestamp_with_time_zone created_at
        timestamp_with_time_zone expires_at
    }
    public_webhook_events {
        uuid id PK
        text source
        text external_id
        text event_type
        jsonb payload
        timestamp_with_time_zone processed_at
        timestamp_with_time_zone created_at
        text version
        boolean signature_valid
        text status
        text erro
        integer tentativas
        timestamp_with_time_zone recebido_em
        timestamp_with_time_zone processado_em
    }
    public_xp_historico {
        uuid id PK
        uuid user_id FK
        integer quantidade
        text tipo
        text descricao
        uuid referencia_id
        timestamp_with_time_zone created_at
        uuid tenant_id FK
    }
    public_suppliers ||--o{ arquivo_products : "fk_products_supplier"
    public_tenants ||--o{ arquivo_products : "products_tenant_id_fkey"
    public_tenants ||--o{ public_agv_devices : "agv_devices_tenant_id_fkey"
    public_agv_devices ||--o{ public_agv_missions : "agv_missions_device_id_fkey"
    public_orders ||--o{ public_agv_missions : "agv_missions_order_id_fkey"
    auth_users ||--o{ public_agv_missions : "agv_missions_requested_by_fkey"
    public_tenants ||--o{ public_agv_missions : "agv_missions_tenant_id_fkey"
    auth_users ||--o{ public_ajustes_estoque : "ajustes_estoque_aprovado_por_fkey"
    public_lotes ||--o{ public_ajustes_estoque : "ajustes_estoque_lote_id_fkey"
    auth_users ||--o{ public_ajustes_estoque : "ajustes_estoque_operador_id_fkey"
    public_posicoes_estoque ||--o{ public_ajustes_estoque : "ajustes_estoque_posicao_id_fkey"
    public_produtos ||--o{ public_ajustes_estoque : "ajustes_estoque_produto_id_fkey"
    public_tenants ||--o{ public_ajustes_estoque : "ajustes_estoque_tenant_id_fkey"
    public_tenants ||--o{ public_alertas_config : "alertas_config_tenant_id_fkey"
    public_lotes ||--o{ public_alertas_historico : "alertas_historico_lote_id_fkey"
    public_posicoes_estoque ||--o{ public_alertas_historico : "alertas_historico_posicao_id_fkey"
    public_produtos ||--o{ public_alertas_historico : "alertas_historico_produto_id_fkey"
    public_profiles ||--o{ public_alertas_historico : "alertas_historico_reconhecido_por_fkey"
    public_profiles ||--o{ public_alertas_historico : "alertas_historico_resolvido_por_fkey"
    public_tenants ||--o{ public_alertas_historico : "alertas_historico_tenant_id_fkey"
    auth_users ||--o{ public_analytics_events : "analytics_events_user_id_fkey"
    auth_users ||--o{ public_aprovacoes_movimentacao : "aprovacoes_movimentacao_aprovador_id_fkey"
    public_lotes ||--o{ public_aprovacoes_movimentacao : "aprovacoes_movimentacao_lote_id_fkey"
    public_posicoes_estoque ||--o{ public_aprovacoes_movimentacao : "aprovacoes_movimentacao_posicao_id_fkey"
    public_produtos ||--o{ public_aprovacoes_movimentacao : "aprovacoes_movimentacao_produto_id_fkey"
    auth_users ||--o{ public_aprovacoes_movimentacao : "aprovacoes_movimentacao_solicitante_id_fkey"
    public_tenants ||--o{ public_aprovacoes_movimentacao : "aprovacoes_movimentacao_tenant_id_fkey"
    public_profiles ||--o{ public_armazens : "armazens_responsavel_id_fkey"
    public_tenants ||--o{ public_armazens : "armazens_tenant_id_fkey"
    public_tenants ||--o{ public_audit_log : "audit_log_tenant_id_fkey"
    auth_users ||--o{ public_audit_log : "audit_logs_user_id_fkey"
    public_tenants ||--o{ public_cadastros_contatos : "cadastros_contatos_tenant_id_fkey"
    public_tenants ||--o{ public_cadastros_parceiros : "cadastros_parceiros_tenant_id_fkey"
    public_tenants ||--o{ public_categorias : "categorias_tenant_id_fkey"
    public_lotes ||--o{ public_checkpoints_zona : "checkpoints_zona_lote_id_fkey"
    auth_users ||--o{ public_checkpoints_zona : "checkpoints_zona_operador_id_fkey"
    public_posicoes_estoque ||--o{ public_checkpoints_zona : "checkpoints_zona_posicao_id_fkey"
    public_produtos ||--o{ public_checkpoints_zona : "checkpoints_zona_produto_id_fkey"
    public_tenants ||--o{ public_checkpoints_zona : "checkpoints_zona_tenant_id_fkey"
    public_tenants ||--o{ public_clientes : "clientes_tenant_id_fkey"
    public_romaneios ||--o{ public_comprovantes_entrega : "comprovantes_entrega_romaneio_id_fkey"
    public_romaneio_itens ||--o{ public_comprovantes_entrega : "comprovantes_entrega_romaneio_item_id_fkey"
    public_tenants ||--o{ public_comprovantes_entrega : "comprovantes_entrega_tenant_id_fkey"
    public_tenants ||--o{ public_conquistas_definicoes : "conquistas_definicoes_tenant_id_fkey"
    public_conquistas_definicoes ||--o{ public_conquistas_usuarios : "conquistas_usuarios_conquista_id_fkey"
    public_tenants ||--o{ public_conquistas_usuarios : "conquistas_usuarios_tenant_id_fkey"
    auth_users ||--o{ public_conquistas_usuarios : "conquistas_usuarios_user_id_fkey"
    auth_users ||--o{ public_convites_usuario : "convites_usuario_convidado_por_fkey"
    public_lotes ||--o{ public_custodia_transferencias : "custodia_transferencias_lote_id_fkey"
    auth_users ||--o{ public_custodia_transferencias : "custodia_transferencias_operador_destino_id_fkey"
    auth_users ||--o{ public_custodia_transferencias : "custodia_transferencias_operador_origem_id_fkey"
    public_produtos ||--o{ public_custodia_transferencias : "custodia_transferencias_produto_id_fkey"
    public_tenants ||--o{ public_custodia_transferencias : "custodia_transferencias_tenant_id_fkey"
    public_tenants ||--o{ public_desafios_diarios : "desafios_diarios_tenant_id_fkey"
    public_desafios_diarios ||--o{ public_desafios_usuarios : "desafios_usuarios_desafio_id_fkey"
    public_tenants ||--o{ public_desafios_usuarios : "desafios_usuarios_tenant_id_fkey"
    auth_users ||--o{ public_desafios_usuarios : "desafios_usuarios_user_id_fkey"
    auth_users ||--o{ public_entity_versions : "entity_versions_changed_by_fkey"
    public_tenants ||--o{ public_entity_versions : "entity_versions_tenant_id_fkey"
    public_lotes ||--o{ public_estoque_posicao : "estoque_posicao_lote_id_fkey"
    public_posicoes_estoque ||--o{ public_estoque_posicao : "estoque_posicao_posicao_id_fkey"
    public_produtos ||--o{ public_estoque_posicao : "estoque_posicao_produto_id_fkey"
    public_tenants ||--o{ public_estoque_posicao : "estoque_posicao_tenant_id_fkey"
    public_evento_inbox ||--o{ public_evento_inbox_erros : "evento_inbox_erros_evento_id_fkey"
    public_profiles ||--o{ public_eventos_picking : "eventos_picking_operador_id_fkey"
    public_posicoes_estoque ||--o{ public_eventos_picking : "eventos_picking_posicao_id_fkey"
    public_produtos ||--o{ public_eventos_picking : "eventos_picking_produto_id_fkey"
    public_tarefas ||--o{ public_eventos_picking : "eventos_picking_tarefa_id_fkey"
    public_tenants ||--o{ public_eventos_picking : "eventos_picking_tenant_id_fkey"
    public_lotes ||--o{ public_eventos_triagem : "eventos_triagem_lote_id_fkey"
    public_profiles ||--o{ public_eventos_triagem : "eventos_triagem_operador_id_fkey"
    public_produtos ||--o{ public_eventos_triagem : "eventos_triagem_produto_id_fkey"
    public_tenants ||--o{ public_eventos_triagem : "eventos_triagem_tenant_id_fkey"
    public_eventos_triagem ||--o{ public_eventos_triagem : "eventos_triagem_triagem_origem_id_fkey"
    auth_users ||--o{ public_feature_flags : "feature_flags_updated_by_fkey"
    public_tenants ||--o{ public_fornecedor_scores : "fornecedor_scores_tenant_id_fkey"
    public_tenants ||--o{ public_gamificacao_loja : "gamificacao_loja_tenant_id_fkey"
    public_gamificacao_loja ||--o{ public_gamificacao_transacoes : "gamificacao_transacoes_item_id_fkey"
    public_tenants ||--o{ public_gamificacao_transacoes : "gamificacao_transacoes_tenant_id_fkey"
    auth_users ||--o{ public_gamificacao_transacoes : "gamificacao_transacoes_user_id_fkey"
    public_tenants ||--o{ public_gamificacao_usuarios : "gamificacao_usuarios_tenant_id_fkey"
    auth_users ||--o{ public_gamificacao_usuarios : "gamificacao_usuarios_user_id_fkey"
    auth_users ||--o{ public_geo_whitelist : "geo_whitelist_created_by_fkey"
    public_reorder_suggestions ||--o{ public_historico_reposicao : "historico_reposicao_suggestion_id_fkey"
    public_tenants ||--o{ public_historico_reposicao : "historico_reposicao_tenant_id_fkey"
    public_tenants ||--o{ public_indicadores_360_chaves : "indicadores_360_chaves_tenant_id_fkey"
    auth_users ||--o{ public_inspecoes_qualidade : "inspecoes_qualidade_inspecionado_por_fkey"
    public_lotes ||--o{ public_inspecoes_qualidade : "inspecoes_qualidade_lote_id_fkey"
    public_tenants ||--o{ public_inspecoes_qualidade : "inspecoes_qualidade_tenant_id_fkey"
    auth_users ||--o{ public_integration_configuracoes : "integration_configuracoes_atualizado_por_fkey"
    auth_users ||--o{ public_integration_credenciais : "integration_credenciais_atualizado_por_fkey"
    public_integration_configuracoes ||--o{ public_integration_credenciais : "integration_credenciais_configuracao_id_fkey"
    public_tenants ||--o{ public_integration_logs : "integration_logs_tenant_id_fkey"
    public_profiles ||--o{ public_inventario_ciclos : "inventario_ciclos_responsavel_id_fkey"
    public_tenants ||--o{ public_inventario_ciclos : "inventario_ciclos_tenant_id_fkey"
    public_tenants ||--o{ public_inventario_config : "inventario_config_tenant_id_fkey"
    public_profiles ||--o{ public_inventario_config : "inventario_config_updated_by_fkey"
    public_profiles ||--o{ public_inventario_contagens : "inventario_contagens_ajustado_por_fkey"
    public_inventario_ciclos ||--o{ public_inventario_contagens : "inventario_contagens_ciclo_id_fkey"
    public_profiles ||--o{ public_inventario_contagens : "inventario_contagens_contado_por_fkey"
    public_lotes ||--o{ public_inventario_contagens : "inventario_contagens_lote_id_fkey"
    public_posicoes_estoque ||--o{ public_inventario_contagens : "inventario_contagens_posicao_id_fkey"
    public_produtos ||--o{ public_inventario_contagens : "inventario_contagens_produto_id_fkey"
    public_profiles ||--o{ public_inventario_contagens : "inventario_contagens_recontado_por_fkey"
    public_tenants ||--o{ public_inventario_contagens : "inventario_contagens_tenant_id_fkey"
    public_produtos ||--o{ public_inventory_lots : "inventory_lots_product_id_fkey"
    public_tenants ||--o{ public_inventory_lots : "inventory_lots_tenant_id_fkey"
    auth_users ||--o{ public_ip_whitelist : "ip_whitelist_created_by_fkey"
    auth_users ||--o{ public_job_queue : "job_queue_created_by_fkey"
    public_tenants ||--o{ public_locations : "locations_tenant_id_fkey"
    public_armazens ||--o{ public_locations : "locations_warehouse_id_fkey"
    public_user_devices ||--o{ public_login_logs : "login_logs_device_id_fkey"
    public_tenants ||--o{ public_lot_movements : "lot_movements_tenant_id_fkey"
    auth_users ||--o{ public_lotes : "lotes_conferido_por_fkey"
    public_lotes ||--o{ public_lotes : "lotes_lote_origem_id_fkey"
    public_produtos ||--o{ public_lotes : "lotes_produto_id_fkey"
    auth_users ||--o{ public_lotes : "lotes_recebido_por_fkey"
    public_tenants ||--o{ public_lotes : "lotes_tenant_id_fkey"
    public_armazens ||--o{ public_lotes : "lotes_warehouse_id_fkey"
    public_tenants ||--o{ public_mestres_sync_estado : "mestres_sync_estado_tenant_id_fkey"
    public_tenants ||--o{ public_metas_kpi : "metas_kpi_tenant_id_fkey"
    public_tenants ||--o{ public_metricas_dashboard : "metricas_dashboard_tenant_id_fkey"
    public_tenants ||--o{ public_metricas_operacionais : "metricas_operacionais_tenant_id_fkey"
    public_tenants ||--o{ public_nfe_documents : "nfe_documents_tenant_id_fkey"
    public_nfe_documents ||--o{ public_nfe_items : "nfe_items_nfe_id_fkey"
    public_tenants ||--o{ public_nfe_items : "nfe_items_tenant_id_fkey"
    public_tenants ||--o{ public_notificacoes : "notificacoes_tenant_id_fkey"
    auth_users ||--o{ public_notificacoes : "notificacoes_user_id_fkey"
    public_lotes ||--o{ public_ocorrencias_perda : "ocorrencias_perda_lote_id_fkey"
    public_produtos ||--o{ public_ocorrencias_perda : "ocorrencias_perda_produto_id_fkey"
    public_tenants ||--o{ public_ocorrencias_perda : "ocorrencias_perda_tenant_id_fkey"
    public_custodia_transferencias ||--o{ public_ocorrencias_perda : "ocorrencias_perda_ultima_custodia_id_fkey"
    public_checkpoints_zona ||--o{ public_ocorrencias_perda : "ocorrencias_perda_ultimo_checkpoint_id_fkey"
    auth_users ||--o{ public_ocorrencias_perda : "ocorrencias_perda_ultimo_operador_id_fkey"
    public_profiles ||--o{ public_ondas_separacao : "ondas_separacao_responsavel_id_fkey"
    public_tenants ||--o{ public_ondas_separacao : "ondas_separacao_tenant_id_fkey"
    public_orders ||--o{ public_order_items : "order_items_order_id_fkey"
    public_produtos ||--o{ public_order_items : "order_items_produto_id_fkey"
    public_tenants ||--o{ public_order_items : "order_items_tenant_id_fkey"
    public_clientes ||--o{ public_orders : "orders_cliente_id_fkey"
    public_shipments ||--o{ public_orders : "orders_shipment_id_fkey"
    public_tenants ||--o{ public_orders : "orders_tenant_id_fkey"
    public_armazens ||--o{ public_orders : "orders_warehouse_id_fkey"
    public_evento_destinos ||--o{ public_outbox_entregas : "outbox_entregas_destino_fkey"
    public_outbox ||--o{ public_outbox_entregas : "outbox_entregas_evento_id_fkey"
    auth_users ||--o{ public_password_reset_requests : "password_reset_requests_aprovado_por_fkey"
    auth_users ||--o{ public_password_reset_requests : "password_reset_requests_user_id_fkey"
    public_tenants ||--o{ public_pedidos_esperados : "pedidos_esperados_tenant_id_fkey"
    auth_users ||--o{ public_posicao_status_log : "posicao_status_log_operador_id_fkey"
    public_posicoes_estoque ||--o{ public_posicao_status_log : "posicao_status_log_posicao_id_fkey"
    public_tenants ||--o{ public_posicao_status_log : "posicao_status_log_tenant_id_fkey"
    auth_users ||--o{ public_posicoes_estoque : "posicoes_estoque_bloqueado_por_fkey"
    auth_users ||--o{ public_posicoes_estoque : "posicoes_estoque_reservado_por_fkey"
    public_tenants ||--o{ public_posicoes_estoque : "posicoes_estoque_tenant_id_fkey"
    public_armazens ||--o{ public_posicoes_estoque : "posicoes_estoque_warehouse_id_fkey"
    public_tenants ||--o{ public_produtos : "produtos_tenant_id_fkey"
    auth_users ||--o{ public_profiles : "profiles_id_fkey"
    public_armazens ||--o{ public_profiles : "profiles_warehouse_id_fkey"
    public_suppliers ||--o{ public_purchase_orders : "purchase_orders_supplier_id_fkey"
    public_tenants ||--o{ public_purchase_orders : "purchase_orders_tenant_id_fkey"
    public_tenants ||--o{ public_push_subscriptions : "push_subscriptions_tenant_id_fkey"
    auth_users ||--o{ public_push_subscriptions : "push_subscriptions_user_id_fkey"
    auth_users ||--o{ public_quality_inspections : "quality_inspections_inspector_id_fkey"
    public_produtos ||--o{ public_quality_inspections : "quality_inspections_product_id_fkey"
    public_tenants ||--o{ public_quality_inspections : "quality_inspections_tenant_id_fkey"
    auth_users ||--o{ public_query_telemetry : "query_telemetry_user_id_fkey"
    public_lotes ||--o{ public_rastreamento_historico : "rastreamento_historico_lote_id_fkey"
    public_profiles ||--o{ public_rastreamento_historico : "rastreamento_historico_operador_id_fkey"
    public_posicoes_estoque ||--o{ public_rastreamento_historico : "rastreamento_historico_posicao_id_fkey"
    public_produtos ||--o{ public_rastreamento_historico : "rastreamento_historico_produto_id_fkey"
    public_tenants ||--o{ public_rastreamento_historico : "rastreamento_historico_tenant_id_fkey"
    public_produtos ||--o{ public_receiving_items : "receiving_items_product_id_fkey"
    public_receivings ||--o{ public_receiving_items : "receiving_items_receiving_id_fkey"
    public_tenants ||--o{ public_receiving_items : "receiving_items_tenant_id_fkey"
    public_purchase_orders ||--o{ public_receivings : "receivings_purchase_order_id_fkey"
    public_tenants ||--o{ public_receivings : "receivings_tenant_id_fkey"
    public_lotes ||--o{ public_recuperacao_materiais : "recuperacao_materiais_lote_id_fkey"
    public_profiles ||--o{ public_recuperacao_materiais : "recuperacao_materiais_operador_responsavel_fkey"
    public_produtos ||--o{ public_recuperacao_materiais : "recuperacao_materiais_produto_id_fkey"
    public_tenants ||--o{ public_recuperacao_materiais : "recuperacao_materiais_tenant_id_fkey"
    public_produtos ||--o{ public_regras_ponto_pedido : "regras_ponto_pedido_produto_id_fkey"
    public_tenants ||--o{ public_regras_ponto_pedido : "regras_ponto_pedido_tenant_id_fkey"
    public_tenants ||--o{ public_relatorios_agendados : "relatorios_agendados_tenant_id_fkey"
    public_produtos ||--o{ public_reorder_suggestions : "reorder_suggestions_product_id_fkey"
    public_suppliers ||--o{ public_reorder_suggestions : "reorder_suggestions_supplier_id_fkey"
    public_tenants ||--o{ public_reorder_suggestions : "reorder_suggestions_tenant_id_fkey"
    auth_users ||--o{ public_role_permissions : "role_permissions_granted_by_fkey"
    public_permissions ||--o{ public_role_permissions : "role_permissions_permission_id_fkey"
    public_lotes ||--o{ public_romaneio_itens : "romaneio_itens_lote_id_fkey"
    public_produtos ||--o{ public_romaneio_itens : "romaneio_itens_produto_id_fkey"
    public_romaneios ||--o{ public_romaneio_itens : "romaneio_itens_romaneio_id_fkey"
    public_tenants ||--o{ public_romaneio_itens : "romaneio_itens_tenant_id_fkey"
    public_profiles ||--o{ public_romaneios : "romaneios_responsavel_id_fkey"
    public_tenants ||--o{ public_romaneios : "romaneios_tenant_id_fkey"
    public_tenants ||--o{ public_saved_filters : "saved_filters_tenant_id_fkey"
    auth_users ||--o{ public_saved_filters : "saved_filters_user_id_fkey"
    public_lotes ||--o{ public_serial_numbers : "serial_numbers_lote_id_fkey"
    public_posicoes_estoque ||--o{ public_serial_numbers : "serial_numbers_posicao_id_fkey"
    public_produtos ||--o{ public_serial_numbers : "serial_numbers_produto_id_fkey"
    public_tenants ||--o{ public_serial_numbers : "serial_numbers_tenant_id_fkey"
    public_lotes ||--o{ public_setores_checkpoint : "setores_checkpoint_lote_id_fkey"
    public_profiles ||--o{ public_setores_checkpoint : "setores_checkpoint_operador_id_fkey"
    public_produtos ||--o{ public_setores_checkpoint : "setores_checkpoint_produto_id_fkey"
    public_tenants ||--o{ public_setores_checkpoint : "setores_checkpoint_tenant_id_fkey"
    public_orders ||--o{ public_shipments : "shipments_order_id_fkey"
    public_tenants ||--o{ public_shipments : "shipments_tenant_id_fkey"
    public_produtos ||--o{ public_stock_alerts : "stock_alerts_product_id_fkey"
    public_tenants ||--o{ public_stock_alerts : "stock_alerts_tenant_id_fkey"
    public_produtos ||--o{ public_stock_movements : "stock_movements_product_id_fkey"
    public_tenants ||--o{ public_stock_movements : "stock_movements_tenant_id_fkey"
    auth_users ||--o{ public_stock_movements : "stock_movements_user_id_fkey"
    public_tenants ||--o{ public_streaks_historico : "streaks_historico_tenant_id_fkey"
    auth_users ||--o{ public_streaks_historico : "streaks_historico_user_id_fkey"
    public_tenants ||--o{ public_streaks_usuarios : "streaks_usuarios_tenant_id_fkey"
    auth_users ||--o{ public_streaks_usuarios : "streaks_usuarios_user_id_fkey"
    public_tenants ||--o{ public_suppliers : "suppliers_tenant_id_fkey"
    auth_users ||--o{ public_system_settings : "system_settings_updated_by_fkey"
    auth_users ||--o{ public_tarefas : "tarefas_cancelado_por_fkey"
    public_ondas_separacao ||--o{ public_tarefas : "tarefas_onda_id_fkey"
    public_profiles ||--o{ public_tarefas : "tarefas_operador_id_fkey"
    public_posicoes_estoque ||--o{ public_tarefas : "tarefas_posicao_destino_id_fkey"
    public_posicoes_estoque ||--o{ public_tarefas : "tarefas_posicao_origem_id_fkey"
    public_produtos ||--o{ public_tarefas : "tarefas_produto_id_fkey"
    public_tenants ||--o{ public_tarefas : "tarefas_tenant_id_fkey"
    public_armazens ||--o{ public_tarefas : "tarefas_warehouse_id_fkey"
    public_tenants ||--o{ public_tenant_members : "tenant_members_tenant_id_fkey"
    auth_users ||--o{ public_tenant_members : "tenant_members_user_id_fkey"
    public_tenants ||--o{ public_triagem_reprovacoes : "triagem_reprovacoes_tenant_id_fkey"
    public_eventos_triagem ||--o{ public_triagem_reprovacoes : "triagem_reprovacoes_triagem_id_fkey"
    public_posicoes_estoque ||--o{ public_trocas_devolucoes : "trocas_devolucoes_posicao_retorno_id_fkey"
    public_posicoes_estoque ||--o{ public_trocas_devolucoes : "trocas_devolucoes_posicao_substituto_id_fkey"
    public_produtos ||--o{ public_trocas_devolucoes : "trocas_devolucoes_produto_id_fkey"
    public_produtos ||--o{ public_trocas_devolucoes : "trocas_devolucoes_substituir_produto_id_fkey"
    public_tenants ||--o{ public_trocas_devolucoes : "trocas_devolucoes_tenant_id_fkey"
    public_tenants ||--o{ public_user_roles : "user_roles_tenant_id_fkey"
    auth_users ||--o{ public_user_roles : "user_roles_user_id_fkey"
    public_tenants ||--o{ public_xp_historico : "xp_historico_tenant_id_fkey"
    auth_users ||--o{ public_xp_historico : "xp_historico_user_id_fkey"
```
