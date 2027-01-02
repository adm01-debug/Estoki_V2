# Tabelas

Um arquivo por tabela em `tables/<schema>/<tabela>.md` (colunas, constraints, índices, RLS/policies, triggers, grants). Métricas de volume em `stats.md`.

| tabela | tipo | RLS | policies | colunas | realtime | comentário |
|---|---|---|---|---|---|---|
| [arquivo.products](tables/arquivo/products.md) | table | sim | 5 | 22 | não | Demo do scaffold (22/05/2026), arquivada em 17/12/2026: nao usar. Catalogo real = public.produtos. |
| [public.agv_devices](tables/public/agv_devices.md) | table | sim | 2 | 15 | não |  |
| [public.agv_missions](tables/public/agv_missions.md) | table | sim | 5 | 19 | não |  |
| [public.ajustes_estoque](tables/public/ajustes_estoque.md) | table | sim | 5 | 16 | não |  |
| [public.alertas_config](tables/public/alertas_config.md) | table | sim | 2 | 12 | não |  |
| [public.alertas_historico](tables/public/alertas_historico.md) | table | sim | 3 | 17 | sim |  |
| [public.analytics_events](tables/public/analytics_events.md) | table | sim | 2 | 7 | não |  |
| [public.aprovacoes_movimentacao](tables/public/aprovacoes_movimentacao.md) | table | sim | 4 | 16 | não |  |
| [public.armazens](tables/public/armazens.md) | table | sim | 6 | 13 | não |  |
| [public.audit_log](tables/public/audit_log.md) | table | sim | 4 | 15 | não |  |
| [public.cadastros_contatos](tables/public/cadastros_contatos.md) | table | sim | 2 | 16 | não | Espelho de contatos (pessoas) das empresas do Singu. |
| [public.cadastros_parceiros](tables/public/cadastros_parceiros.md) | table | sim | 2 | 17 | não | Espelho de clientes/fornecedores/transportadoras do Singu. A origem e a unica verdade. |
| [public.categorias](tables/public/categorias.md) | table | sim | 6 | 9 | não |  |
| [public.checkpoints_zona](tables/public/checkpoints_zona.md) | table | sim | 3 | 11 | não |  |
| [public.clientes](tables/public/clientes.md) | table | sim | 5 | 13 | não |  |
| [public.colaboradores_espelho](tables/public/colaboradores_espelho.md) | table | sim | 1 | 20 | não | Espelho de colaboradores e cargos do Departamento Pessoal. A origem e a unica verdade. |
| [public.comprovantes_entrega](tables/public/comprovantes_entrega.md) | table | sim | 4 | 17 | não |  |
| [public.conquistas_definicoes](tables/public/conquistas_definicoes.md) | table | sim | 3 | 13 | não |  |
| [public.conquistas_usuarios](tables/public/conquistas_usuarios.md) | table | sim | 2 | 9 | não |  |
| [public.contratos_produzidos](tables/public/contratos_produzidos.md) | table | sim | 1 | 5 | não |  |
| [public.convites_usuario](tables/public/convites_usuario.md) | table | sim | 2 | 10 | não | V008/V018: convites de acesso criados em /admin/usuarios. O usuario e criado em auth.users pela edge function admin-convidar-usuario e o convite fica marcado com aceito_em. |
| [public.custodia_transferencias](tables/public/custodia_transferencias.md) | table | sim | 4 | 16 | não |  |
| [public.db_health_snapshots](tables/public/db_health_snapshots.md) | table | sim | 1 | 6 | não |  |
| [public.desafios_diarios](tables/public/desafios_diarios.md) | table | sim | 3 | 11 | não |  |
| [public.desafios_usuarios](tables/public/desafios_usuarios.md) | table | sim | 4 | 10 | não |  |
| [public.entity_versions](tables/public/entity_versions.md) | table | sim | 2 | 11 | não | Historico imutavel de versoes por entidade. Populado pelo trigger registrar_versao_entidade apenas quando ha sessao humana. |
| [public.estoque_posicao](tables/public/estoque_posicao.md) | table | sim | 2 | 10 | sim |  |
| [public.evento_destinos](tables/public/evento_destinos.md) | table | sim | 1 | 8 | não |  |
| [public.evento_inbox](tables/public/evento_inbox.md) | table | sim | 1 | 9 | não |  |
| [public.evento_inbox_erros](tables/public/evento_inbox_erros.md) | table | sim | 1 | 7 | não |  |
| [public.evento_publicacao_falha](tables/public/evento_publicacao_falha.md) | table | sim | 1 | 11 | não |  |
| [public.eventos_picking](tables/public/eventos_picking.md) | table | sim | 3 | 13 | sim |  |
| [public.eventos_triagem](tables/public/eventos_triagem.md) | table | sim | 6 | 26 | sim |  |
| [public.feature_flags](tables/public/feature_flags.md) | table | sim | 4 | 7 | não | Flags de funcionalidade lidas por src/lib/featureFlags.ts. Leitura: authenticated. Escrita: admin. |
| [public.fornecedor_scores](tables/public/fornecedor_scores.md) | table | sim | 2 | 11 | não |  |
| [public.gamificacao_loja](tables/public/gamificacao_loja.md) | table | sim | 2 | 10 | não |  |
| [public.gamificacao_transacoes](tables/public/gamificacao_transacoes.md) | table | sim | 3 | 6 | não |  |
| [public.gamificacao_usuarios](tables/public/gamificacao_usuarios.md) | table | sim | 2 | 9 | não |  |
| [public.geo_whitelist](tables/public/geo_whitelist.md) | table | sim | 1 | 6 | não |  |
| [public.historico_reposicao](tables/public/historico_reposicao.md) | table | sim | 2 | 10 | não | F268: um registro por decisao tomada na tela de Reposicao (aprovada, ignorada, reaberta). |
| [public.indicadores_360_chaves](tables/public/indicadores_360_chaves.md) | table | sim | 1 | 8 | não | Chaves de leitura da porta indicadores-360 (Q70). Uma por consumidor; guarda so o hash sha256. |
| [public.inspecoes_qualidade](tables/public/inspecoes_qualidade.md) | table | sim | 3 | 9 | não |  |
| [public.integration_configuracoes](tables/public/integration_configuracoes.md) | table | sim | 1 | 10 | não | Configuracao NAO secreta das integracoes externas (SAP, TOTVS, Amazon, ML, iFood, Rappi). Uma por tenant e provedor. F081. |
| [public.integration_credenciais](tables/public/integration_credenciais.md) | table | sim | 1 | 6 | não | Segredo das integracoes cifrado com pgp_sym_encrypt (chave integration_secret_key do Vault). Sem SELECT para authenticated; leitura so pela RPC integration_credencial_ler, restrita a service_role. F081. |
| [public.integration_logs](tables/public/integration_logs.md) | table | sim | 4 | 8 | não |  |
| [public.inventario_ciclos](tables/public/inventario_ciclos.md) | table | sim | 2 | 19 | não |  |
| [public.inventario_config](tables/public/inventario_config.md) | table | sim | 4 | 11 | não |  |
| [public.inventario_contagens](tables/public/inventario_contagens.md) | table | sim | 4 | 23 | não |  |
| [public.inventory_lots](tables/public/inventory_lots.md) | table | sim | 5 | 10 | não |  |
| [public.ip_whitelist](tables/public/ip_whitelist.md) | table | sim | 2 | 7 | não |  |
| [public.job_queue](tables/public/job_queue.md) | table | sim | 2 | 17 | não |  |
| [public.locations](tables/public/locations.md) | table | sim | 6 | 11 | não |  |
| [public.login_attempts](tables/public/login_attempts.md) | table | sim | 8 | 8 | não |  |
| [public.login_logs](tables/public/login_logs.md) | table | sim | 1 | 11 | não |  |
| [public.lot_movements](tables/public/lot_movements.md) | table | sim | 6 | 7 | não |  |
| [public.lotes](tables/public/lotes.md) | table | sim | 5 | 36 | sim |  |
| [public.mestres_sync_estado](tables/public/mestres_sync_estado.md) | table | sim | 1 | 10 | não | Cursor da sincronizacao dos cadastros-mestre para o WMS (edge mestres-sync). |
| [public.metas_kpi](tables/public/metas_kpi.md) | table | sim | 2 | 11 | não |  |
| [public.metricas_dashboard](tables/public/metricas_dashboard.md) | table | sim | 2 | 7 | não |  |
| [public.metricas_operacionais](tables/public/metricas_operacionais.md) | table | sim | 2 | 23 | sim |  |
| [public.nfe_documents](tables/public/nfe_documents.md) | table | sim | 4 | 16 | não |  |
| [public.nfe_items](tables/public/nfe_items.md) | table | sim | 3 | 9 | não |  |
| [public.notificacoes](tables/public/notificacoes.md) | table | sim | 5 | 11 | não |  |
| [public.ocorrencias_perda](tables/public/ocorrencias_perda.md) | table | sim | 4 | 23 | não |  |
| [public.ondas_separacao](tables/public/ondas_separacao.md) | table | sim | 2 | 17 | não |  |
| [public.order_items](tables/public/order_items.md) | table | sim | 2 | 7 | não |  |
| [public.orders](tables/public/orders.md) | table | sim | 4 | 14 | não |  |
| [public.outbox](tables/public/outbox.md) | table | sim | 1 | 8 | não |  |
| [public.outbox_entregas](tables/public/outbox_entregas.md) | table | sim | 1 | 8 | não |  |
| [public.pagamentos](tables/public/pagamentos.md) | table | sim | 3 | 18 | não | Registro unico de cobrancas geradas pelas edges pix-generate, boleto-generate, payment-create, invoice-generate e nfe-process. |
| [public.passkey_credentials](tables/public/passkey_credentials.md) | table | sim | 3 | 9 | não |  |
| [public.password_reset_requests](tables/public/password_reset_requests.md) | table | sim | 3 | 12 | não |  |
| [public.pedidos_esperados](tables/public/pedidos_esperados.md) | table | sim | 2 | 11 | não | Pedido fechado no Champions (pedido.formalizado v2): o que o Estoque pode esperar. Nao e lote nem saldo. |
| [public.permissions](tables/public/permissions.md) | table | sim | 1 | 6 | não |  |
| [public.posicao_status_log](tables/public/posicao_status_log.md) | table | sim | 3 | 8 | não |  |
| [public.posicoes_estoque](tables/public/posicoes_estoque.md) | table | sim | 5 | 18 | sim |  |
| [public.produtos](tables/public/produtos.md) | table | sim | 6 | 21 | não |  |
| [public.produtos_sync_estado](tables/public/produtos_sync_estado.md) | table | sim | 1 | 9 | não | Cursor da replicacao do catalogo mestre para produtos (edge produtos-sync). |
| [public.profiles](tables/public/profiles.md) | table | sim | 4 | 9 | não |  |
| [public.purchase_orders](tables/public/purchase_orders.md) | table | sim | 5 | 11 | não |  |
| [public.push_subscriptions](tables/public/push_subscriptions.md) | table | sim | 4 | 13 | não | Inscricao de aviso no navegador, uma por navegador. Escrita pela edge push-subscribe. |
| [public.quality_inspections](tables/public/quality_inspections.md) | table | sim | 5 | 11 | não |  |
| [public.query_telemetry](tables/public/query_telemetry.md) | table | sim | 3 | 13 | não |  |
| [public.rastreamento_historico](tables/public/rastreamento_historico.md) | table | sim | 3 | 16 | sim |  |
| [public.receiving_items](tables/public/receiving_items.md) | table | sim | 5 | 13 | não |  |
| [public.receivings](tables/public/receivings.md) | table | sim | 5 | 11 | não |  |
| [public.recuperacao_materiais](tables/public/recuperacao_materiais.md) | table | sim | 2 | 13 | não |  |
| [public.regras_ponto_pedido](tables/public/regras_ponto_pedido.md) | table | sim | 2 | 13 | não |  |
| [public.relatorios_agendados](tables/public/relatorios_agendados.md) | table | sim | 3 | 12 | não |  |
| [public.reorder_suggestions](tables/public/reorder_suggestions.md) | table | sim | 2 | 18 | não |  |
| [public.role_permissions](tables/public/role_permissions.md) | table | sim | 2 | 6 | não |  |
| [public.romaneio_itens](tables/public/romaneio_itens.md) | table | sim | 3 | 16 | sim |  |
| [public.romaneios](tables/public/romaneios.md) | table | sim | 3 | 21 | sim |  |
| [public.saved_filters](tables/public/saved_filters.md) | table | sim | 3 | 15 | não |  |
| [public.serial_numbers](tables/public/serial_numbers.md) | table | sim | 7 | 9 | não |  |
| [public.setores_checkpoint](tables/public/setores_checkpoint.md) | table | sim | 2 | 11 | não |  |
| [public.shipments](tables/public/shipments.md) | table | sim | 5 | 17 | não |  |
| [public.stock_alerts](tables/public/stock_alerts.md) | table | sim | 2 | 8 | não |  |
| [public.stock_movements](tables/public/stock_movements.md) | table | sim | 6 | 9 | não |  |
| [public.streaks_historico](tables/public/streaks_historico.md) | table | sim | 2 | 6 | não |  |
| [public.streaks_usuarios](tables/public/streaks_usuarios.md) | table | sim | 2 | 9 | não |  |
| [public.suppliers](tables/public/suppliers.md) | table | sim | 5 | 7 | não |  |
| [public.system_settings](tables/public/system_settings.md) | table | sim | 4 | 7 | não |  |
| [public.tarefas](tables/public/tarefas.md) | table | sim | 4 | 28 | sim |  |
| [public.tenant_members](tables/public/tenant_members.md) | table | sim | 4 | 5 | não |  |
| [public.tenants](tables/public/tenants.md) | table | sim | 2 | 7 | não |  |
| [public.triagem_reprovacoes](tables/public/triagem_reprovacoes.md) | table | sim | 3 | 10 | não | RB-100: ate 4 grupos de reprovacao por triagem (quantidade, motivo, foto, destino troca x conserto). |
| [public.trocas_devolucoes](tables/public/trocas_devolucoes.md) | table | sim | 5 | 32 | não |  |
| [public.user_devices](tables/public/user_devices.md) | table | sim | 2 | 11 | não |  |
| [public.user_roles](tables/public/user_roles.md) | table | sim | 5 | 5 | não |  |
| [public.webauthn_challenges](tables/public/webauthn_challenges.md) | table | sim | 5 | 6 | não |  |
| [public.webhook_events](tables/public/webhook_events.md) | table | sim | 3 | 14 | não | Eventos de webhook de ENTRADA: idempotencia por (source, external_id), estado do processamento e auditoria do payload cru. Escrita so por service_role; leitura so por admin. Ver docs/adr/0002-webhooks.md. |
| [public.xp_historico](tables/public/xp_historico.md) | table | sim | 2 | 8 | não |  |
