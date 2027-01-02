# 11 · GLOSSÁRIO, DADOS DE REFERÊNCIA E LACUNAS

> Gerado automaticamente por AI Context Sync v1.3.2 · commit `9926ae5ad6` · branch `main` · 2027-01-02 12:32 UTC
> Não edite à mão — regras humanas vão em `manual/`.

## Glossário do domínio (entidades do sistema)

| Termo | Significado / valores | Tamanho | Origem |
|---|---|---|---|
| `agv_devices` | _(sem COMMENT ON TABLE — significado não documentado)_ | 15 colunas | migration |
| `agv_missions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 19 colunas | migration |
| `ajustes_estoque` | _(sem COMMENT ON TABLE — significado não documentado)_ | 16 colunas | migration |
| `alertas_config` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `alertas_historico` | _(sem COMMENT ON TABLE — significado não documentado)_ | 17 colunas | migration |
| `analytics_events` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `aprovacoes_movimentacao` | _(sem COMMENT ON TABLE — significado não documentado)_ | 16 colunas | migration |
| `armazens` | _(sem COMMENT ON TABLE — significado não documentado)_ | 16 colunas | migration |
| `arquivo.products` | Demo do scaffold (22/05/2026), arquivada em 17/12/2026: nao usar. Catalogo real = public.produtos. | 22 colunas | migration |
| `audit_log` | Dedicated audit log table for tracking all system events | 15 colunas | migration |
| `cadastros_contatos` | Espelho de contatos (pessoas) das empresas do Singu. | 16 colunas | migration |
| `cadastros_parceiros` | Espelho de clientes/fornecedores/transportadoras do Singu. A origem e a unica verdade. | 17 colunas | migration |
| `categorias` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `chave_mestra_alvo` | Declaração deste sistema (E039): qual tabela local é qual entidade do ecossistema. Só esta tabela muda de repo para repo. | 3 colunas | migration |
| `chave_mestra_registro` | Catálogo das chaves do dono (E039). Uma linha por entidade do ecossistema: qual coluna leva a chave, de que tipo e de qual sistema-dono. | 6 colunas | migration |
| `checkpoints_zona` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `clientes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 21 colunas | migration |
| `colaboradores_espelho` | Espelho de colaboradores e cargos do Departamento Pessoal. A origem e a unica verdade. | 20 colunas | migration |
| `comprovantes_entrega` | _(sem COMMENT ON TABLE — significado não documentado)_ | 17 colunas | migration |
| `conquistas_definicoes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `conquistas_usuarios` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `contratos_produzidos` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `convites_usuario` | V008/V018: convites de acesso criados em /admin/usuarios. O usuario e criado em auth.users pela edge function admin-convidar-usuario e o convite fica marcado com aceito_em. | 10 colunas | migration |
| `custodia_transferencias` | _(sem COMMENT ON TABLE — significado não documentado)_ | 16 colunas | migration |
| `db_health_snapshots` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `desafios_diarios` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `desafios_usuarios` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `entity_versions` | Historico imutavel de versoes por entidade. Populado pelo trigger registrar_versao_entidade apenas quando ha sessao humana. | 11 colunas | migration |
| `estoque_posicao` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `evento_destinos` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `evento_fila_saude` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | types.ts |
| `evento_inbox` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `evento_inbox_erros` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `evento_publicacao_falha` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `eventos_picking` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `eventos_triagem` | _(sem COMMENT ON TABLE — significado não documentado)_ | 25 colunas | migration |
| `feature_flags` | Flags de funcionalidade lidas por src/lib/featureFlags.ts. Leitura: authenticated. Escrita: admin. | 7 colunas | migration |
| `fornecedor_scores` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `gamificacao_loja` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `gamificacao_transacoes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `gamificacao_usuarios` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `geo_whitelist` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `historico_reposicao` | F268: um registro por decisao tomada na tela de Reposicao (aprovada/ignorada/reaberta). | 10 colunas | migration |
| `import_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `inspecoes_qualidade` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `integration_configuracoes` | Configuracao NAO secreta das integracoes externas (SAP, TOTVS, Amazon, ML, iFood, Rappi). Uma por tenant e provedor. F081. | 10 colunas | migration |
| `integration_credenciais` | Segredo das integracoes cifrado com pgp_sym_encrypt (chave app.integration_secret_key). Sem SELECT para authenticated; leitura so pela RPC integration_credencial_ler, restrita a service_role. F081. | 6 colunas | migration |
| `integration_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `inventario_ciclos` | _(sem COMMENT ON TABLE — significado não documentado)_ | 19 colunas | migration |
| `inventario_config` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `inventario_contagens` | _(sem COMMENT ON TABLE — significado não documentado)_ | 23 colunas | migration |
| `inventory_count_items` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `inventory_counts` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `inventory_lots` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `ip_whitelist` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `job_queue` | _(sem COMMENT ON TABLE — significado não documentado)_ | 17 colunas | migration |
| `locations` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `login_attempts` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `login_logs` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `lot_movements` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `lotes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 30 colunas | migration |
| `mestres_sync_estado` | Cursor da sincronizacao dos cadastros-mestre para o WMS (edge mestres-sync). | 10 colunas | migration |
| `metas_kpi` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `metricas_dashboard` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `metricas_operacionais` | _(sem COMMENT ON TABLE — significado não documentado)_ | 23 colunas | migration |
| `mv_alertas_severidade` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | types.ts |
| `mv_audit_daily` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | types.ts |
| `mv_notificacoes_tipo` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | types.ts |
| `n1` | _(sem COMMENT ON TABLE — significado não documentado)_ | 1 colunas | migration |
| `n2` | _(sem COMMENT ON TABLE — significado não documentado)_ | 1 colunas | migration |
| `n4` | _(sem COMMENT ON TABLE — significado não documentado)_ | 1 colunas | migration |
| `nfe_documents` | _(sem COMMENT ON TABLE — significado não documentado)_ | 24 colunas | migration |
| `nfe_items` | _(sem COMMENT ON TABLE — significado não documentado)_ | 18 colunas | migration |
| `notificacoes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `notifications` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `ocorrencias_perda` | _(sem COMMENT ON TABLE — significado não documentado)_ | 24 colunas | migration |
| `ondas_separacao` | _(sem COMMENT ON TABLE — significado não documentado)_ | 17 colunas | migration |
| `order_items` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `orders` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `outbox` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `outbox_entregas` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `pagamentos` | Registro unico de cobrancas geradas pelas edges pix-generate, boleto-generate, payment-create, invoice-generate e nfe-process. | 18 colunas | migration |
| `passkey_credentials` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `password_reset_requests` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `pedidos_esperados` | Pedido fechado no Champions (pedido.formalizado v2): o que o Estoque pode esperar. Nao e lote nem saldo. | 11 colunas | migration |
| `permissions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `posicao_status_log` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `posicoes_estoque` | _(sem COMMENT ON TABLE — significado não documentado)_ | 18 colunas | migration |
| `products` | _(sem COMMENT ON TABLE — significado não documentado)_ | 10 colunas | migration |
| `produtos` | _(sem COMMENT ON TABLE — significado não documentado)_ | 21 colunas | migration |
| `produtos_sync_estado` | Cursor da replicacao do catalogo mestre para produtos (edge produtos-sync). | 9 colunas | migration |
| `profiles` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `prova_ante` | _(sem COMMENT ON TABLE — significado não documentado)_ | 2 colunas | migration |
| `prova_kit` | _(sem COMMENT ON TABLE — significado não documentado)_ | 2 colunas | migration |
| `prova_ret` | _(sem COMMENT ON TABLE — significado não documentado)_ | 2 colunas | migration |
| `prova_tent` | _(sem COMMENT ON TABLE — significado não documentado)_ | 2 colunas | migration |
| `purchase_orders` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `push_subscriptions` | Inscricao de aviso no navegador, uma por navegador. Escrita pela edge push-subscribe. | 13 colunas | migration |
| `quality_inspections` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `query_telemetry` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `r6` | _(sem COMMENT ON TABLE — significado não documentado)_ | 1 colunas | migration |
| `rastreamento_historico` | _(sem COMMENT ON TABLE — significado não documentado)_ | 16 colunas | migration |
| `recebimentos` | _(sem COMMENT ON TABLE — significado não documentado)_ | 21 colunas | migration |
| `receiving_items` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `receivings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `recuperacao_materiais` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `regras_ponto_pedido` | _(sem COMMENT ON TABLE — significado não documentado)_ | 13 colunas | migration |
| `relatorios_agendados` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `reorder_suggestions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 17 colunas | migration |
| `role_permissions` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `romaneio_itens` | _(sem COMMENT ON TABLE — significado não documentado)_ | 16 colunas | migration |
| `romaneios` | _(sem COMMENT ON TABLE — significado não documentado)_ | 21 colunas | migration |
| `saved_filters` | Filtros salvos pelos usuários para reutilização | 18 colunas | migration |
| `serial_numbers` | _(sem COMMENT ON TABLE — significado não documentado)_ | 14 colunas | migration |
| `setores_checkpoint` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `setores_tempos` | E400/R160: tempo alvo por setor, editavel pela Coordenacao de Logistica. | 8 colunas | migration |
| `setores_tempos_historico` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `shipments` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `stock_alerts` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `stock_movements` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `stock_reservations` | _(sem COMMENT ON TABLE — significado não documentado)_ | 12 colunas | migration |
| `streaks_historico` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `streaks_usuarios` | _(sem COMMENT ON TABLE — significado não documentado)_ | 9 colunas | migration |
| `suppliers` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `system_settings` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `tarefas` | _(sem COMMENT ON TABLE — significado não documentado)_ | 69 colunas | migration |
| `tenant_members` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `tenants` | _(sem COMMENT ON TABLE — significado não documentado)_ | 7 colunas | migration |
| `triagem_reprovacoes` | RB-100: ate 4 grupos de reprovacao por triagem (quantidade, motivo, foto, destino troca x conserto). | 10 colunas | migration |
| `triagens` | _(sem COMMENT ON TABLE — significado não documentado)_ | 24 colunas | migration |
| `trocas_devolucoes` | _(sem COMMENT ON TABLE — significado não documentado)_ | 32 colunas | migration |
| `user_devices` | _(sem COMMENT ON TABLE — significado não documentado)_ | 11 colunas | migration |
| `user_roles` | _(sem COMMENT ON TABLE — significado não documentado)_ | 5 colunas | migration |
| `volume_movimentos` | E400: passagem de volume por setor; insert sem bipe do proprio codigo e recusado. | 10 colunas | migration |
| `volumes` | E400: volume fisico com QR proprio; o codigo e o que se bipa. | 11 colunas | migration |
| `webauthn_challenges` | _(sem COMMENT ON TABLE — significado não documentado)_ | 6 colunas | migration |
| `webhook_events` | Eventos de webhook de ENTRADA: idempotencia por (source, external_id), estado do processamento e auditoria do payload cru. Escrita so por service_role; leitura so por admin. Ver docs/adr/0002-webhooks.md. | 14 colunas | migration |
| `xp_historico` | _(sem COMMENT ON TABLE — significado não documentado)_ | 8 colunas | migration |
| `app_role` (enum) | operador, supervisor, admin |  | banco |
| `motivo_td` (enum) | defeito, cor_errada, tamanho_errado, quantidade_errada, produto_errado, avaria_transporte, desistencia, outro |  | banco |
| `order_status` (enum) | pendente, em_separacao, embalagem, aguardando_transporte, enviado, cancelado |  | banco |
| `prioridade_tarefa` (enum) | baixa, media, alta, urgente |  | banco |
| `severidade_alerta` (enum) | info, aviso, critico, urgente |  | banco |
| `status_alerta` (enum) | ativo, reconhecido, resolvido, ignorado |  | banco |
| `status_ciclo_inventario` (enum) | agendado, em_andamento, concluido, cancelado |  | banco |
| `status_contagem` (enum) | pendente, em_andamento, concluido, divergencia |  | banco |
| `status_entrega` (enum) | pendente, em_rota, entregue, recusado, parcial, reagendado |  | banco |
| `status_onda` (enum) | pendente, em_andamento, concluida, cancelada |  | banco |
| `status_posicao` (enum) | livre, ocupado, reservado, bloqueado |  | banco |
| `status_recebimento` (enum) | aguardando, em_transito, recebido, em_conferencia, conferido, divergencia, cancelado, quarentena |  | banco |
| `status_registro_td` (enum) | aberto, em_analise, aprovado, recusado, em_transito, recebido, finalizado |  | banco |
| `status_romaneio` (enum) | rascunho, confirmado, em_transito, entregue, parcial, cancelado |  | banco |
| `status_tarefa` (enum) | pendente, atribuida, em_andamento, concluida, bloqueada, cancelada, atrasada |  | banco |
| `tipo_alerta` (enum) | estoque_minimo, estoque_maximo, ponto_pedido, posicao_ociosa, vencimento_proximo, gargalo_triagem, divergencia_inventario, item_sem_movimentacao, webhook, sistema |  | banco |
| `tipo_evento_rastreamento` (enum) | recebimento_nf, conferencia, triagem_inicio, triagem_fim, armazenamento, reserva, separacao, conferencia_expedicao, carregamento, saida_transporte, entrega, devolucao, ajuste_estoque, perda_confirmada |  | banco |
| `tipo_evento_rastreamento_v2` (enum) | recebimento_entrada, triagem_conferencia, armazenamento_pallet, saida_para_gravacao, retorno_da_gravacao, saida_para_manuseio, retorno_do_manuseio, setor_conserto_entrada, setor_conserto_saida, expedicao_saida_conferencia, expedicao_saida_liberado, devolucao_fornecedor, perda_confirmada |  | banco |
| `tipo_posicao` (enum) | porta_palete, box |  | banco |
| `tipo_registro_td` (enum) | troca, devolucao |  | banco |
| `tipo_tarefa` (enum) | separacao, armazenagem, transferencia, inventario, expedicao, recebimento, triagem, manutencao |  | banco |
| `tipo_embalagem` (enum) | original, plastica, generica |  | banco |
| `StatusRecebimento` (TS) | aguardando \| em_transito \| recebido \| em_conferencia \| conferido \| divergencia \| cancelado \| quarentena |  | `src/components/conferencia/types.ts` |
| `TipoEmbalagem` (TS) | original \| plastica \| generica |  | `src/components/conferencia/types.ts` |
| `FonteData` (TS) | lotes \| entregas |  | `src/components/etiquetas/types.ts` |
| `TamanhoEtiqueta` (TS) | 10x15 \| 10x7 \| 8x5 |  | `src/components/etiquetas/types.ts` |
| `Trend` (TS) | up \| down \| stable |  | `src/components/kpis/KPITrendIndicator.tsx` |
| `FeatureDeAmbiente` (TS) | gamification \| offlineMode |  | `src/components/layout/sidebar/sidebarNavData.ts` |
| `ViewMode` (TS) | rack \| grid \| heatmap |  | `src/components/ocupacao/types.ts` |
| `SortMode` (TS) | codigo \| status \| ocupacao |  | `src/components/ocupacao/types.ts` |
| `UIStatus` (TS) | pendente \| em_analise \| autorizado \| enviado \| recebido \| concluido \| recusado |  | `src/components/trocas/StatusBadge.tsx` |
| `EventCategory` (TS) | USER = "user", INVENTORY = "inventory", RECEIVING = "receiving", SHIPPING = "shipping", PICKING = "picking", ERROR = "error", PERFORMANCE = "performance", |  | `src/config/analytics.ts` |
| `EventAction` (TS) | // User LOGIN = "login", LOGOUT = "logout", PAGE_VIEW = "page_view", // Inventory STOCK_UPDATE = "stock_update", INVENTORY_COUNT = "inventory_count", LOW_STOCK_ALERT = "low_stock_alert", // Receiving RECEIPT_CREATED = "receipt_created", RECEIPT_COMPLETED = "receipt_completed", // Shipping SHIPMENT_C … |  | `src/config/analytics.ts` |
| `Environment` (TS) | development \| staging \| production |  | `src/config/environment.ts` |
| `ErrorCode` (TS) | NETWORK_ERROR = "NETWORK_ERROR", TIMEOUT = "TIMEOUT", UNAUTHORIZED = "UNAUTHORIZED", FORBIDDEN = "FORBIDDEN", NOT_FOUND = "NOT_FOUND", VALIDATION_ERROR = "VALIDATION_ERROR", SERVER_ERROR = "SERVER_ERROR", UNKNOWN_ERROR = "UNKNOWN_ERROR", OFFLINE = "OFFLINE", RATE_LIMITED = "RATE_LIMITED", |  | `src/config/error-handler.ts` |
| `ClassificacaoABC` (TS) | A \| B \| C |  | `src/features/analytics/hooks/useCurvaABC.ts` |
| `Rotatividade` (TS) | alta \| media \| baixa |  | `src/features/inventory/enderecamento.ts` |
| `FiltroDivergencia` (TS) | todos \| divergentes \| ok |  | `src/features/inventory/components/inventory-page/InventorySessionList.tsx` |
| `StatusPosicao` (TS) | livre \| ocupado \| reservado \| bloqueado |  | `src/features/inventory/types/index.ts` |
| `TipoPosicao` (TS) | porta_palete \| box |  | `src/features/inventory/types/index.ts` |
| `ModoExcecaoPicking` (TS) | cancelar \| pular |  | `src/features/picking/components/ExcecaoPickingDialog.tsx` |
| `FilaTriagem` (TS) | programada \| urgente \| diaria \| evento |  | `src/features/quality/components/IniciarTriagemDialog.tsx` |
| `MetodoAmostragem` (TS) | raiz_quadrada \| aql_normal \| aql_rigoroso \| aql_reduzido |  | `src/features/quality/components/amostragemUtils.ts` |
| `StatusAmostragem` (TS) | em_andamento \| rejeitado \| aprovado \| limite |  | `src/features/quality/components/amostragemUtils.ts` |
| `StatusTriagem` (TS) | em_andamento \| aprovado \| ressalva \| reprovado |  | `src/features/quality/components/formulario/constants.ts` |
| `STATUS_LOTE_APTO_TRIAGEM` (TS) | "recebido", "em_conferencia", "conferido", "divergencia", |  | `src/features/quality/hooks/useLotesParaTriagem.ts` |
| `STATUS_CONSERTO` (TS) | "em_recuperacao", "recuperado", "sucata" |  | `src/features/quality/services/consertoService.ts` |
| `ResultadoConclusao` (TS) | aprovado \| aprovado_parcial \| reprovado |  | `src/features/quality/services/triagemConclusao.ts` |
| `MOTIVOS_REPROVACAO` (TS) | "risco", "mancha", "amassado", "quebrado", "faltando_pecas", "cor_diferente", "tamanho_incorreto", "rachadura", "rasgado_perfurado", "modelo_diferente", "ziper", "embalagem", "outro", |  | `src/features/quality/services/triagemConclusao.ts` |
| `DESTINOS_REPROVACAO` (TS) | "troca", "conserto" |  | `src/features/quality/services/triagemConclusao.ts` |
| `FILAS_TRIAGEM` (TS) | "urgente", "evento", "diaria", "programada" |  | `src/features/quality/services/triagemConclusao.ts` |
| `StatusTriagem` (TS) | em_andamento \| aprovado \| reprovado \| ressalva \| pendente |  | `src/features/quality/types/index.ts` |
| `ResultadoTriagem` (TS) | aprovado \| reprovado \| ressalva |  | `src/features/quality/types/index.ts` |
| `StatusRecebimento` (TS) | aguardando \| em_transito \| recebido \| em_conferencia \| conferido \| divergencia \| cancelado \| quarentena |  | `src/features/receiving/types/index.ts` |
| `TipoEmbalagem` (TS) | original \| pallet \| caixa \| unidade |  | `src/features/receiving/types/index.ts` |
| `GRUPOS_PREVISTOS` (TS) | "atrasadas", "hoje", "estaSemana", "depois", "semPrevisao", |  | `src/features/receiving/utils/chegadasPrevistas.ts` |
| `StatusRomaneio` (TS) | rascunho \| confirmado \| em_transito \| entregue \| parcial \| cancelado |  | `src/features/shipping/types/index.ts` |
| `StatusEntrega` (TS) | pendente \| em_rota \| entregue \| recusado \| parcial \| reagendado |  | `src/features/shipping/types/index.ts` |
| `ExportFormat` (TS) | pdf \| excel \| csv \| json \| print |  | `src/hooks/use-export.ts` |
| `ModifierKey` (TS) | ctrl \| alt \| shift \| meta |  | `src/hooks/use-keyboard-shortcuts.ts` |
| `AcaoLoteId` (TS) | separar \| etiquetar |  | `src/hooks/useAcoesLote.ts` |
| `BACKUPS_QUERY_KEY` (TS) | "backups" |  | `src/hooks/useBackups.ts` |
| `BulkActionType` (TS) | delete \| update \| duplicate \| export \| restore \| archive |  | `src/hooks/useBulkActions.ts` |
| `BadgeRarity` (TS) | comum \| raro \| epico \| lendario |  | `src/hooks/useConquistas.ts` |
| `BadgeCategory` (TS) | produtividade \| qualidade \| consistencia \| especial \| sazonal |  | `src/hooks/useConquistas.ts` |
| `SituacaoCep` (TS) | ocioso \| buscando \| naoEncontrado |  | `src/hooks/useEnderecoPorCep.ts` |
| `ExportFormat` (TS) | csv \| xlsx \| pdf |  | `src/hooks/useExportData.ts` |
| `EtapaFluxo` (TS) | entrada \| triagem \| armazenagem \| separacao \| expedicao \| entrega |  | `src/hooks/useFluxoHoje.ts` |
| `ImportStatus` (TS) | idle \| parsing \| validating \| importing \| complete \| error |  | `src/hooks/useImportData.ts` |
| `StatusEntrega` (TS) | pendente \| enviando \| erro \| entregue \| morto |  | `src/hooks/useMalhaEventos.ts` |
| `CategoriaAtalho` (TS) | navegacao \| acoes \| ajuda \| gestos |  | `src/hooks/useNavigationShortcuts.ts` |
| `PeriodoRanking` (TS) | semanal \| mensal \| geral |  | `src/hooks/useRanking.ts` |
| `SortDirection` (TS) | asc \| desc |  | `src/hooks/useTable.ts` |
| `TipoRegistro` (TS) | troca \| devolucao |  | `src/hooks/useTrocasDevolucoes.ts` |
| `StatusRegistro` (TS) | aberto \| em_analise \| aprovado \| recusado \| em_transito \| recebido \| finalizado |  | `src/hooks/useTrocasDevolucoes.ts` |
| `MotivoTD` (TS) | defeito \| cor_errada \| tamanho_errado \| quantidade_errada \| produto_errado \| avaria_transporte \| desistencia \| outro |  | `src/hooks/useTrocasDevolucoes.ts` |
| `Priority` (TS) | baixa \| media \| alta \| urgente |  | `src/hooks/useWaveManagement.ts` |
| `StatusCiclo` (TS) | agendado \| em_andamento \| concluido \| cancelado |  | `src/hooks/useInventarioCiclico/types.ts` |
| `TipoCiclo` (TS) | completo \| amostragem \| curva_a \| curva_b \| curva_c \| posicao \| zona |  | `src/hooks/useInventarioCiclico/types.ts` |
| `StatusContagem` (TS) | pendente \| em_andamento \| concluido \| divergencia |  | `src/hooks/useInventarioCiclico/types.ts` |
| `ACOES_AUDITORIA` (TS) | "create", "update", "delete", "login", "logout", "approve", "reject", "adjust", "adjust_estorno", "export", "bulk_create", "role_grant", "role_revoke", "error", |  | `src/lib/auditoriaFiltros.ts` |
| `ENTIDADES_AUDITORIA` (TS) | "produtos", "estoque", "ajustes_estoque", "aprovacao_movimentacao", "orders", "receiving", "shipment", "comprovante_entrega", "nfe_document", "gamificacao_transacoes", "user_roles", "session", "system", |  | `src/lib/auditoriaFiltros.ts` |
| `NomeFluxo` (TS) | triagem \| conferencia \| picking |  | `src/lib/flowTelemetry.ts` |
| `ESCALAS_FONTE` (TS) | "md", "lg", "xl" |  | `src/lib/fontScale.ts` |
| `ClassificacaoFornecedor` (TS) | A \| B \| C \| D |  | `src/lib/fornecedorScore.ts` |
| `TendenciaFornecedor` (TS) | subindo \| estavel \| descendo \| sem_dados |  | `src/lib/fornecedorScore.ts` |
| `RESULTADOS_COM_PROBLEMA` (TS) | "reprovado", "conserto" |  | `src/lib/fornecedorScore.ts` |
| `StatusVariant` (TS) | success \| danger \| warning \| info \| default |  | `src/lib/statusColors.ts` |
| `EstrategiaConsumo` (TS) | FEFO \| FIFO \| LIFO |  | `src/lib/sugestaoLote.ts` |
| `PedidoStatus` (TS) | pendente \| em_separacao \| embalagem \| aguardando_transporte \| enviado \| cancelado |  | `src/lib/schemas/pedidoFormSchema.ts` |
| `TransitionName` (TS) | fade \| slide-left \| slide-right \| slide-up \| slide-down \| zoom-in \| zoom-out \| parallax \| none |  | `src/lib/transitions/types.ts` |
| `UFS` (TS) | "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO", |  | `src/lib/validations/cadastros.ts` |
| `ICONES_CATEGORIA` (TS) | "Tag", "Coffee", "Shirt", "Pen", "Book", "KeyRound", "Briefcase", "CupSoda", "Smartphone", "Package", "Box", "Gift", "Palette", "Laptop", "Home", |  | `src/lib/validations/cadastros.ts` |
| `PERMISSOES_VALIDAS` (TS) | "read:estoque", "read:pedidos", "write:notificacoes", "invoke:ai", |  | `src/plugins/sdk.ts` |
| `PluginRole` (TS) | admin \| supervisor \| operador |  | `src/plugins/host/permissaoDeRota.ts` |
| `AuditAction` (TS) | create \| update \| delete \| view \| login \| logout \| export \| import \| approve \| reject \| transfer \| adjust \| bulk_create \| error |  | `src/services/auditService.ts` |
| `AppRole` (TS) | operador \| supervisor \| admin |  | `src/services/authService.ts` |
| `StatusPedido` (TS) | draft \| pending \| sent \| received \| cancelled |  | `src/services/comprasService.ts` |
| `STATUS_PAGAMENTO` (TS) | "pendente", "processando", "pago", "expirado", "cancelado", "falhou", |  | `src/services/pagamentosService.ts` |
| `METODOS_PAGAMENTO` (TS) | "pix", "boleto", "cartao", "transferencia" |  | `src/services/pagamentosService.ts` |
| `ORIGENS_PAGAMENTO` (TS) | "edge", "fatura", "nfe" |  | `src/services/pagamentosService.ts` |
| `ESTRATEGIAS_SEPARACAO` (TS) | "FIFO", "FEFO", "LOCATION" |  | `src/services/pickingPedidoService.ts` |
| `StatusPresente` (TS) | reservado \| separado \| enviado \| cancelado |  | `src/services/presenteService.ts` |
| `HttpMethod` (TS) | GET \| POST \| PUT \| PATCH \| DELETE |  | `src/types/api.ts` |
| `TipoPosicao` (TS) | picking \| pulmao \| blocado \| reserva |  | `src/types/armazenamento.ts` |
| `StatusPosicao` (TS) | disponivel \| ocupado \| bloqueado \| manutencao |  | `src/types/armazenamento.ts` |
| `ZonaArmazem` (TS) | A \| B \| C \| D \| E \| F |  | `src/types/armazenamento.ts` |
| `StatusPosicao` (TS) | livre \| ocupado \| reservado \| bloqueado |  | `src/types/estoque.ts` |
| `StatusRecebimento` (TS) | aguardando \| chegou \| conferencia \| divergencia \| ok \| finalizado |  | `src/types/estoque.ts` |
| `StatusTriagem` (TS) | aguardando \| em_triagem \| aprovado \| ressalva \| reprovado \| conserto \| descarte |  | `src/types/estoque.ts` |
| `StatusItem` (TS) | aguardando \| recebido \| triagem \| aprovado \| armazenado \| separado |  | `src/types/estoque.ts` |
| `TipoMovimentacao` (TS) | recebimento \| armazenamento \| transferencia \| saida_gravacao \| retorno_gravacao \| expedicao \| ajuste |  | `src/types/estoque.ts` |
| `TipoEmbalagem` (TS) | original \| plastica \| generica |  | `src/types/estoque.ts` |
| `TipoDefeito` (TS) | arranhao \| mancha \| costura \| componente_faltando \| cor_diferente \| tamanho_errado \| deformacao \| quebra \| outro |  | `src/types/estoque.ts` |
| `ClassificacaoFornecedor` (TS) | A \| B \| C \| N |  | `src/types/fornecedor.ts` |
| `BadgeRarity` (TS) | comum \| raro \| epico \| lendario |  | `src/types/gamificacao.ts` |
| `BadgeCategory` (TS) | produtividade \| qualidade \| consistencia \| especial \| sazonal |  | `src/types/gamificacao.ts` |
| `PeriodoRanking` (TS) | semanal \| mensal \| geral |  | `src/types/gamificacao.ts` |
| `StatusDesafio` (TS) | ativo \| concluido \| expirado \| cancelado |  | `src/types/gamificacao.ts` |
| `TipoEventoXP` (TS) | triagem_concluida \| triagem_rapida \| triagem_perfeita \| desafio_concluido \| conquista_desbloqueado \| streak_mantido \| bonus_diario |  | `src/types/gamificacao.ts` |
| `SortDirection` (TS) | asc \| desc |  | `src/types/index.ts` |
| `StatusCiclo` (TS) | planejado \| em_andamento \| concluido \| cancelado |  | `src/types/inventario.ts` |
| `TipoCiclo` (TS) | curva_a \| curva_b \| curva_c \| geral \| amostragem |  | `src/types/inventario.ts` |
| `StatusContagem` (TS) | pendente \| em_contagem \| conferido \| divergente \| ajustado |  | `src/types/inventario.ts` |
| `TipoKPI` (TS) | triagem \| picking \| armazenamento \| recebimento \| expedicao \| qualidade \| produtividade |  | `src/types/kpis.ts` |
| `TipoMeta` (TS) | maior_melhor \| menor_melhor |  | `src/types/kpis.ts` |
| `StatusAlerta` (TS) | ativo \| reconhecido \| resolvido \| ignorado |  | `src/types/kpis.ts` |
| `SeveridadeAlerta` (TS) | info \| warning \| critical |  | `src/types/kpis.ts` |
| `PeriodoAnalise` (TS) | hoje \| semana \| mes \| trimestre \| ano |  | `src/types/kpis.ts` |
| `TipoNotificacao` (TS) | estoque_baixo \| triagem_pendente \| recebimento \| recebimento_chegou \| recebimento_divergencia \| recebimento_conferido \| alerta \| info \| success \| warning |  | `src/types/notifications.ts` |
| `PosicaoTipo` (TS) | picking \| pulmao \| blocado \| chao |  | `src/types/posicao.ts` |
| `PosicaoStatus` (TS) | livre \| ocupado \| reservado \| bloqueado |  | `src/types/posicao.ts` |
| `StatusRecebimento` (TS) | aguardando \| em_transito \| recebido \| em_conferencia \| conferido \| divergencia \| cancelado |  | `src/types/recebimento.ts` |
| `TipoRelatorio` (TS) | estoque \| movimentacoes \| recebimentos \| triagens \| produtividade \| divergencias \| fornecedores \| trocas \| inventario \| kpis |  | `src/types/relatorios.ts` |
| `FormatoExportacao` (TS) | pdf \| xlsx \| csv |  | `src/types/relatorios.ts` |
| `PeriodoRelatorio` (TS) | hoje \| semana \| mes \| trimestre \| ano \| personalizado |  | `src/types/relatorios.ts` |
| `StatusTriagem` (TS) | pendente \| em_andamento \| pausado \| concluido \| cancelado |  | `src/types/triagem.ts` |
| `ResultadoTriagem` (TS) | aprovado \| aprovado_parcial \| reprovado \| pendente |  | `src/types/triagem.ts` |
| `TipoDefeito` (TS) | risco \| mancha \| amassado \| quebrado \| faltando_pecas \| cor_diferente \| tamanho_incorreto \| outro |  | `src/types/triagem.ts` |
| `SeveridadeDefeito` (TS) | leve \| moderado \| grave \| critico |  | `src/types/triagem.ts` |
| `TipoFotoTriagem` (TS) | geral \| etiqueta \| detalhe \| defeito |  | `src/types/triagem.ts` |
| `UsuarioRole` (TS) | admin \| supervisor \| operador \| visualizador |  | `src/types/usuario.ts` |
| `AppRoleValue` (TS) | operador \| supervisor \| admin |  | `src/utils/role.ts` |
| `AgvProtocol` (TS) | vda5050 \| rest \| mqtt \| custom |  | `supabase/functions/_shared/agv.ts` |
| `Papel` (TS) | operador \| supervisor \| admin |  | `supabase/functions/_shared/auth.ts` |
| `Provedor` (TS) | sap \| totvs \| amazon \| mercado-livre \| ifood \| rappi |  | `supabase/functions/_shared/credencial-config.ts` |
| `FormatoEan` (TS) | EAN-8 \| UPC-A \| EAN-13 \| GTIN-14 |  | `supabase/functions/_shared/ean.ts` |
| `TIPOS_COM_EXECUTOR` (TS) | "send_email", "generate_report", "sync_inventory", |  | `supabase/functions/_shared/fila.ts` |
| `ForecastModel` (TS) | naive \| sma \| ses \| holt \| holt_winters_additive |  | `supabase/functions/_shared/forecast.ts` |
| `LogLevel` (TS) | debug \| info \| warn \| error |  | `supabase/functions/_shared/logger.ts` |
| `Canal` (TS) | push \| sms \| whatsapp |  | `supabase/functions/_shared/notificacoes.ts` |
| `MetricType` (TS) | counter \| gauge \| histogram \| summary |  | `supabase/functions/_shared/prometheus.ts` |
| `ModoRastreio` (TS) | real \| indisponivel |  | `supabase/functions/_shared/rastreio.ts` |
| `DocumentoEstoqueSap` (TS) | InventoryGenEntries \| InventoryGenExits |  | `supabase/functions/_shared/sap-estoque.ts` |
| `STATUS_RASTREIO_CARRIER` (TS) | "postado", "coletado", "em_transito", "saiu_para_entrega", "tentativa_entrega", "entregue", "devolvido", "extraviado", "cancelado", |  | `supabase/functions/_shared/schemas.ts` |
| `STATUS_RASTREIO_SHIPPING_V2` (TS) | ...STATUS_RASTREIO_CARRIER, "desconhecido", |  | `supabase/functions/_shared/schemas.ts` |
| `STATUS_ABERTOS` (TS) | "backlog", "todo", "doing", "waiting" |  | `supabase/functions/_shared/sla-tarefas.ts` |
| `MotivoRecusa` (TS) | ausente \| timestamp_ausente \| timestamp_invalido \| expirada \| invalida |  | `supabase/functions/_shared/webhooks.ts` |
| `STATUS_EVENTO` (TS) | "recebido", "processado", "erro", "ignorado" |  | `supabase/functions/_shared/webhooks.ts` |
| `StatusVersao` (TS) | ativa \| depreciada |  | `supabase/functions/_shared/contracts/registry.ts` |
| `OrigemVersao` (TS) | header \| header-ou-path |  | `supabase/functions/_shared/contracts/registry.ts` |
| `EVENTOS_TRATADOS` (TS) | "checkout.session.completed", "checkout.session.expired", "payment_intent.succeeded", "payment_intent.payment_failed", "payment_intent.canceled", "charge.refunded", "invoice.paid", "invoice.payment_failed", "customer.subscription.created", "customer.subscription.updated", "customer.subscription.dele … |  | `supabase/functions/_shared/contracts/webhooks/stripe-webhook.v1.ts` |
| … +9 linhas — lista completa em `context.json` | | | |

## Dados de referência (seed — planos, categorias, perfis fixos)

| Tabela | Colunas | Valores | Origem |
|---|---|---|---|
| `categories` | `id, name, code, description, parent_id, is_active` | `(gen_random_uuid(), 'Brindes Promocionais', 'BRINDES', 'Produtos para brindes corporativos', NULL, true), (gen_random_uuid(), 'Eletrônicos', 'ELETRO', 'Dispositivos eletrônicos', NULL, true), (gen_random_uuid(), 'Escritório', 'ESCRIT', 'Material de escritório', NULL, true), (gen_random_uuid(), 'Têxteis', 'TEXTIL', 'Camisetas, bonés, bolsas', NULL, true), (gen_random_uuid(), 'Embalagens', 'EMBAL', …` | `supabase/seed.sql` |
| `locations` | `id, code, name, zone, aisle, rack, level, position, type, capacity, is_active` | `(gen_random_uuid(), 'REC-01', 'Recebimento 01', 'RECEBIMENTO', 'A', '01', '01', '01', 'receiving', 1000, true), (gen_random_uuid(), 'REC-02', 'Recebimento 02', 'RECEBIMENTO', 'A', '01', '01', '02', 'receiving', 1000, true), (gen_random_uuid(), 'ARM-A-01-01', 'Estante A-01-01', 'ARMAZENAGEM', 'A', '01', '01', '01', 'storage', 100, true), (gen_random_uuid(), 'ARM-A-01-02', 'Estante A-01-02', 'ARMAZE …` | `supabase/seed.sql` |
| `units_of_measure` | `id, code, name, symbol, base_unit, conversion_factor` | `(gen_random_uuid(), 'UN', 'Unidade', 'un', 'UN', 1), (gen_random_uuid(), 'CX', 'Caixa', 'cx', 'UN', 12), (gen_random_uuid(), 'PC', 'Pacote', 'pct', 'UN', 10), (gen_random_uuid(), 'KG', 'Quilograma', 'kg', 'KG', 1), (gen_random_uuid(), 'MT', 'Metro', 'm', 'MT', 1), (gen_random_uuid(), 'LT', 'Litro', 'L', 'LT', 1) ON CONFLICT (code) DO NOTHING` | `supabase/seed.sql` |
| `order_statuses` | `id, code, name, description, color, sequence, is_final` | `(gen_random_uuid(), 'PENDING', 'Pendente', 'Aguardando processamento', '#f59e0b', 1, false), (gen_random_uuid(), 'PROCESSING', 'Em Processamento', 'Sendo processado', '#3b82f6', 2, false), (gen_random_uuid(), 'PICKING', 'Em Separação', 'Itens sendo separados', '#8b5cf6', 3, false), (gen_random_uuid(), 'PACKED', 'Embalado', 'Pronto para expedição', '#06b6d4', 4, false), (gen_random_uuid(), 'SHIPPED …` | `supabase/seed.sql` |
| `carriers` | `id, code, name, cnpj, phone, email, tracking_url, is_active` | `(gen_random_uuid(), 'CORREIOS', 'Correios', '34028316000103', '0800-725-7282', 'faleconosco@correios.com.br', 'https://rastreamento.correios.com.br/app/index.php?objetos={tracking}', true), (gen_random_uuid(), 'JADLOG', 'Jadlog', '04884082000135', '0800-725-3569', 'contato@jadlog.com.br', 'https://www.jadlog.com.br/tracking?code={tracking}', true), (gen_random_uuid(), 'LALAMOVE', 'Lalamove', '2743 …` | `supabase/seed.sql` |
| `suppliers` | `id, code, name, cnpj, phone, email, address, city, state, is_active` | `(gen_random_uuid(), 'XBZ', 'XBZ Brindes', '12345678000199', '11-99999-9999', 'contato@xbz.com.br', 'Rua dos Brindes, 100', 'São Paulo', 'SP', true), (gen_random_uuid(), 'ASIA', 'Asia Import', '98765432000188', '11-88888-8888', 'vendas@asiaimport.com.br', 'Av. Importadora, 500', 'São Paulo', 'SP', true), (gen_random_uuid(), 'SOMARCAS', 'Só Marcas', '11111111000111', '11-77777-7777', 'comercial@soma …` | `supabase/seed.sql` |
| `system_settings` | `key, value, description, type` | `('company_name', '"Promo Brindes"', 'Nome da empresa', 'string'), ('company_cnpj', '"12345678000190"', 'CNPJ da empresa', 'string'), ('default_warehouse', '"MATRIZ"', 'Armazém padrão', 'string'), ('stock_alert_threshold', '10', 'Limite para alerta de estoque baixo', 'number'), ('auto_generate_lots', 'true', 'Gerar lotes automaticamente no recebimento', 'boolean'), ('require_lot_on_pick', 'true', ' …` | `supabase/seed.sql` |
| `activity_logs` | `action, entity_type, entity_id, changes, created_by` | `( 'SEED_DATABASE', 'system', 'seed_script', '{"version": "1.0", "executed_at": "' \|\| NOW() \|\| '"}', '00000000-0000-0000-0000-000000000001' )` | `supabase/seed.sql` |

## Auditoria de consistência (código × schema) — trate como NÃO VERIFICADO

> `status`: inclui estados só de UI/realtime (ex.: `uploading`, `SUBSCRIBED`) que nunca vão ao banco — confira o arquivo antes de concluir que falta valor no enum.

| Tipo | Problema | Onde |
|---|---|---|
| status | valor `SUBSCRIBED` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/common/PresenceAvatars.tsx`<br>`compara:src/features/analytics/pages/RealtimeDashboardPage.tsx`<br>`compara:src/features/quality/pages/DashboardTriador.tsx`<br>`compara:src/hooks/usePresence.ts` |
| status | valor `optimal` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/dashboard/SystemHealthHUD.tsx` |
| status | valor `degraded` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/dashboard/SystemHealthHUD.tsx` |
| status | valor `current` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/data/Timeline.tsx`<br>`compara:src/features/shipping/components/ExpedicaoTimeline.tsx`<br>`escreve:src/features/shipping/components/ExpedicaoTimeline.tsx` |
| status | valor `loading` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/display/OptimizedImage.tsx` |
| status | valor `loaded` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/display/OptimizedImage.tsx` |
| status | valor `investigacao` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/governanca/OcorrenciasTab.tsx`<br>`compara:src/hooks/useGovernanca.ts`<br>`escreve:src/components/governanca/OcorrenciasTab.tsx` |
| status | valor `encerrado` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/governanca/OcorrenciasTab.tsx`<br>`compara:src/hooks/useGovernanca.ts`<br>`escreve:src/components/governanca/OcorrenciasTab.tsx` |
| status | valor `incomplete` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/components/security/SecurityOverview.tsx` |
| status | valor `available` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/hooks/useSerialTracking.ts`<br>`escreve:src/components/wms/LocationPicker.tsx`<br>`escreve:src/hooks/useSerialTracking.ts`<br>`escreve:src/types/wms.ts` |
| status | valor `ja_entrou` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/features/receiving/hooks/useRegistrarChegada.ts` |
| status | valor `alert` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/features/shipping/components/ExpedicaoTimeline.tsx`<br>`escreve:src/features/shipping/components/ExpedicaoTimeline.tsx` |
| status | valor `string` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/AlertasInteligentes.tsx`<br>`compara:src/pages/GestaoTarefas.tsx`<br>`compara:src/pages/Lotes.tsx`<br>`compara:src/pages/Romaneios.tsx` |
| status | valor `aprovada` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/AprovacaoMovimentacoes.tsx` |
| status | valor `rejeitada` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/AprovacaoMovimentacoes.tsx` |
| status | valor `sem_rastreio` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/pages/IntegracaoTransportadoras.tsx` |
| status | valor `delivered` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/IntegracaoTransportadoras.tsx` |
| status | valor `out_for_delivery` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/IntegracaoTransportadoras.tsx`<br>`escreve:supabase/functions/_shared/rastreio_test.ts` |
| status | valor `transito` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/IntegracaoTransportadoras.tsx` |
| status | valor `in_transit` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/IntegracaoTransportadoras.tsx`<br>`escreve:supabase/functions/_shared/rastreio_test.ts` |
| status | valor `posted` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:src/pages/IntegracaoTransportadoras.tsx`<br>`escreve:supabase/functions/_shared/rastreio_test.ts` |
| status | valor `dismissed` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/pages/admin/AutomacoesPage.tsx` |
| status | valor `imported` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/types/integrations.ts`<br>`escreve:supabase/functions/nfe-import/index.ts` |
| status | valor `planned` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:src/types/wms.ts` |
| status | valor `otimizada` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/_shared/ondaRota.ts`<br>`escreve:supabase/functions/wave-optimize/index.ts` |
| status | valor `entrgue` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/_shared/schemas_carrier_strict_test.ts` |
| status | valor `status_que_nao_existe` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/_shared/contracts/webhooks/contratos_test.ts` |
| status | valor `open` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/alert-stock-low/alerta-repetido_test.ts`<br>`filtra:supabase/functions/alert-stock-low/index.ts` |
| status | valor `resolved` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/alert-stock-low/alerta-repetido_test.ts` |
| status | valor `label_generated` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/carrier-label/index.ts`<br>`escreve:supabase/functions/shipping-label/index.ts` |
| status | valor `healthy` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/health-check/index.ts`<br>`escreve:supabase/functions/health/index.ts` |
| status | valor `pass` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/health-check/index.ts` |
| status | valor `fail` para `status` usado no código não existe em nenhum enum do banco/TS | `compara:supabase/functions/health-check/index.ts` |
| status | valor `manifested` para `status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/shipping-manifest/index.ts` |
| status | valor `verify` para `step` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/MFAEnroll.tsx` |
| status | valor `start` para `step` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/MFAEnroll.tsx` |
| status | valor `scan` para `step` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/MFAEnroll.tsx` |
| status | valor `blocked` para `state` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/common/LeaveGuard.tsx`<br>`compara:src/hooks/useNavigationGuard.ts` |
| status | valor `installed` para `state` usado no código não existe em nenhum enum do banco/TS | `compara:src/components/pwa/UpdatePrompt.tsx`<br>`compara:src/lib/register-sw.ts` |
| status | valor `suspended` para `state` usado no código não existe em nenhum enum do banco/TS | `compara:src/features/analytics/hooks/useKPIAlerts.ts` |
| status | valor `HALF_OPEN` para `state` usado no código não existe em nenhum enum do banco/TS | `compara:src/lib/circuit-breaker.ts`<br>`escreve:src/lib/circuit-breaker.ts` |
| status | valor `CLOSED` para `state` usado no código não existe em nenhum enum do banco/TS | `compara:src/lib/circuit-breaker.ts`<br>`compara:src/pages/admin/CircuitBreakersPage.tsx`<br>`escreve:src/lib/circuit-breaker.ts`<br>`escreve:src/pages/admin/CircuitBreakersPage.tsx` |
| status | valor `OPEN` para `state` usado no código não existe em nenhum enum do banco/TS | `compara:src/lib/circuit-breaker.ts`<br>`compara:src/pages/admin/CircuitBreakersPage.tsx` |
| status | valor `label_generated` para `current_status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/carrier-label/index.ts` |
| status | valor `delivered` para `current_status` usado no código não existe em nenhum enum do banco/TS | `compara:supabase/functions/carrier-label/index.ts` |
| status | valor `manifested` para `current_status` usado no código não existe em nenhum enum do banco/TS | `escreve:supabase/functions/shipping-manifest/index.ts` |
| coluna | coluna `count` usada no código não existe no schema de `posicoes_estoque` |  |
| coluna | coluna `product_id` usada no código não existe no schema de `order_items` |  |
| coluna | coluna `quantity` usada no código não existe no schema de `order_items` |  |
| coluna | coluna `preco_unitario` usada no código não existe no schema de `reorder_suggestions` |  |
| tabela | tabela `a` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs`<br>`scripts/audit-queries.test.mjs` |
| tabela | tabela `b` usada no código não existe nas migrations/types do repo | `scripts/audit-queries.test.mjs` |
| tabela | tabela `backups` usada no código não existe nas migrations/types do repo | `scripts/inventario/coerencia.unit.mjs`<br>`supabase/functions/backup-database/index.ts`<br>`supabase/functions/merge-pdfs/index.ts` |
| tabela | tabela `contacts` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `dashboard_table` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `emails` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `fantasma` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `fixture_table` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `ghost_table` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `movimentacoes` usada no código não existe nas migrations/types do repo | `scripts/audit-queries.test.mjs`<br>`scripts/ci/f068-queries-sem-limite.test.mjs` |
| tabela | tabela `payments` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `runtime_table` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `sales_orders` usada no código não existe nas migrations/types do repo | `scripts/inventario/coerencia.unit.mjs` |
| tabela | tabela `so_teste` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `t` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `t1` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `tabela` usada no código não existe nas migrations/types do repo | `scripts/inventario/coerencia.mjs`<br>`scripts/inventario/gerar-banco.mjs`<br>`scripts/inventario/gerar-repo.mjs` |
| tabela | tabela `tabela_nova` usada no código não existe nas migrations/types do repo | `scripts/inventario/coerencia.unit.mjs` |
| tabela | tabela `tarefas_kit` usada no código não existe nas migrations/types do repo | `supabase/functions/alert-sla-breach/index.ts` |
| tabela | tabela `tools_runtime` usada no código não existe nas migrations/types do repo | `scripts/ai-context/gerar.unit.mjs` |
| tabela | tabela `tx` usada no código não existe nas migrations/types do repo | `scripts/ai-context/cenarios.mjs` |
| tabela | tabela `w` usada no código não existe nas migrations/types do repo | `scripts/ci/f697-select-estreito.test.mjs` |
| tabela | tabela `x` usada no código não existe nas migrations/types do repo | `scripts/audit-queries.test.mjs`<br>`scripts/ci/f068-queries-sem-limite.mjs`<br>`scripts/ci/f697-select-estreito.test.mjs` |
| tabela | tabela `y` usada no código não existe nas migrations/types do repo | `scripts/ci/f697-select-estreito.test.mjs` |
| tabela | tabela `z` usada no código não existe nas migrations/types do repo | `scripts/ci/f697-select-estreito.test.mjs` |
| rls | `integration_configuracoes`: RLS ligado sem nenhuma política → só service_role acessa |  |
| rls | `integration_credenciais`: RLS ligado sem nenhuma política → só service_role acessa |  |
| rls | `setores_tempos`: front faz UPDATE mas nenhuma política RLS permite UPDATE → vai falhar/retornar vazio para usuários | `src/features/wms/services/temposService.ts` |
| tenant | `analytics_events` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `colaboradores_espelho` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `convites_usuario` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `db_health_snapshots` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `feature_flags` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `geo_whitelist` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `ip_whitelist` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `job_queue` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `passkey_credentials` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `password_reset_requests` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `permissions` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `produtos_sync_estado` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `query_telemetry` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `user_devices` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `webauthn_challenges` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `webhook_events` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `evento_destinos` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `outbox` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `outbox_entregas` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `evento_inbox` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `evento_publicacao_falha` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `evento_inbox_erros` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `contratos_produzidos` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `notifications` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `inventory_counts` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `inventory_count_items` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `stock_reservations` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `recebimentos` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `triagens` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `chave_mestra_registro` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `chave_mestra_alvo` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `n1` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `n2` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `n4` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `r6` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `prova_ante` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `prova_ret` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `prova_tent` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `prova_kit` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `evento_fila_saude` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `mv_alertas_severidade` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| tenant | `mv_notificacoes_tipo` não tem coluna `tenant_id` (isolamento por tenant pode estar incompleto) |  |
| edge | edge function `dashboard-edge` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `fixture-edge` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `ghost-edge` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `inexistente` invocada mas não existe em supabase/functions/ | `scripts/ai-context/cenarios.mjs` |
| edge | edge function `orphan-fn` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `other` invocada mas não existe em supabase/functions/ | `scripts/ai-context/cenarios.mjs` |
| edge | edge function `runtime-fn` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `runtime-missing` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| edge | edge function `tools-edge` invocada mas não existe em supabase/functions/ | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `cancelar_reserva_de_presente` chamada mas não definida nas migrations/types | `src/services/presenteService.ts` |
| rpc | RPC `confirmar_saida_presente` chamada mas não definida nas migrations/types | `src/services/presenteService.ts` |
| rpc | RPC `dashboard_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `demo` chamada mas não definida nas migrations/types | `scripts/supabase_snapshot/test_snapshot.py` |
| rpc | RPC `fixture_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `fn` chamada mas não definida nas migrations/types | `scripts/supabase_snapshot/snapshot.py` |
| rpc | RPC `funcao` chamada mas não definida nas migrations/types | `scripts/inventario/coerencia.mjs` |
| rpc | RPC `ghost_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `historico_presentes_do_cliente` chamada mas não definida nas migrations/types | `src/services/presenteService.ts` |
| rpc | RPC `indicadores_360_chave_emitir` chamada mas não definida nas migrations/types | `src/hooks/useChavesIndicadores360.ts` |
| rpc | RPC `indicadores_360_chave_revogar` chamada mas não definida nas migrations/types | `src/hooks/useChavesIndicadores360.ts` |
| rpc | RPC `indicadores_360_chaves_listar` chamada mas não definida nas migrations/types | `src/hooks/useChavesIndicadores360.ts` |
| rpc | RPC `is_admin` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `nome` chamada mas não definida nas migrations/types | `scripts/supabase_snapshot/snapshot.py` |
| rpc | RPC `presente_do_pedido` chamada mas não definida nas migrations/types | `src/services/presenteService.ts` |
| rpc | RPC `r1` chamada mas não definida nas migrations/types | `scripts/ai-context/cenarios.mjs` |
| rpc | RPC `reservar_presente_do_pedido` chamada mas não definida nas migrations/types | `src/services/presenteService.ts` |
| rpc | RPC `runtime_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `separar_presente` chamada mas não definida nas migrations/types | `src/services/presenteService.ts` |
| rpc | RPC `tarefas_api_atualizar` chamada mas não definida nas migrations/types | `supabase/functions/_shared/promo-tarefas/bancoSupabase.ts` |
| rpc | RPC `tarefas_api_listar` chamada mas não definida nas migrations/types | `supabase/functions/_shared/promo-tarefas/bancoSupabase.ts` |
| rpc | RPC `tarefas_pode_configurar_algum` chamada mas não definida nas migrations/types | `src/features/tarefas/__tests__/clienteDoKit.test.ts` |
| rpc | RPC `tarefas_processar_evento` chamada mas não definida nas migrations/types | `supabase/functions/_shared/promo-tarefas/bancoSupabase.ts` |
| rpc | RPC `tools_rpc` chamada mas não definida nas migrations/types | `scripts/ai-context/gerar.unit.mjs` |
| rpc | RPC `x` chamada mas não definida nas migrations/types | `scripts/inventario/gerar-rotas.mjs` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `scripts/audit-queries.mjs` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `scripts/inventario/gerar-banco.mjs` |
| dinâmico | 2 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `scripts/regras_negocio/generate.py` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/components/ImportExport/ExportSection.tsx` |
| dinâmico | 6 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `src/hooks/useDuplicate.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/_shared/escopo-tenant.ts` |
| dinâmico | 2 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/backup-database/index.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/cleanup-sessions/index.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/export-data/index.ts` |
| dinâmico | 2 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/import-data/index.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/reports/index.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/upload-file/index.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/upload-image/index.ts` |
| dinâmico | 1 chamada(s) `.from(variável)` — tabela só conhecida em runtime | `supabase/functions/upload-multiple/index.ts` |
| segurança | função `incrementar_metrica_dashboard` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/_history/20260512154028_f6e87c7d-35b1-41d9-9cee-b45e216c3279.sql` |
| segurança | função `log_posicao_status_change` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/_history/20260512193751_e5fcb1fd-f193-4ba6-a6d6-781e544b9a92.sql` |
| segurança | função `audit_trigger_func` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/_archived/20240116_audit_logs.sql` |
| segurança | função `release_expired_reservations` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/_archived/20240118_stock_reservations.sql` |
| segurança | função `create_entity_version` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/_history/20251231000002_create_entity_versions_table.sql` |
| segurança | função `get_entity_history` é SECURITY DEFINER sem `set search_path` (risco de escalação) | `supabase/migrations/_history/20251231000002_create_entity_versions_table.sql` |
| webhook | edge function `external-db-bridge` processa eventos de webhook sem sinal de idempotência (evento duplicado = efeito duplicado) | `supabase/functions/external-db-bridge/index.ts` |

## Lacunas — o que este contexto NÃO consegue responder (perguntas para o dono do negócio)

- Nenhuma regra manual em `manual/`: prazos, limites, exceções comerciais, quem aprova o quê — só o negócio sabe.
- `aprovacoes_movimentacao.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `armazens.estado` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `cadastros_parceiros.situacao_cadastral` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `clientes.estado` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `custodia_transferencias.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `integration_logs.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `inventory_lots.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `locations.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `nfe_documents.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `ocorrencias_perda.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `posicao_status_log.status_anterior` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `posicao_status_log.status_novo` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `purchase_orders.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `receiving_items.quality_status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `receiving_items.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `receivings.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `recuperacao_materiais.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `reorder_suggestions.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `setores_checkpoint.status_integridade` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `shipments.current_status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `stock_alerts.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `tarefas.status_mudou_em` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `webhook_events.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `arquivo.products.quality_status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `historico_reposicao.status_anterior` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `historico_reposicao.status_novo` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `triagens.status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- `products.quality_status` é uma coluna de status sem enum/CHECK — os valores válidos e as transições permitidas não estão no banco.
- 114/138 tabelas sem `COMMENT ON TABLE` — o significado de negócio não está no schema: `gamificacao_usuarios`, `streaks_usuarios`, `agv_devices`, `agv_missions`, `ajustes_estoque`, `alertas_config`, `alertas_historico`, `analytics_events`, `aprovacoes_movimentacao`, `armazens`, `categorias`, `checkpoints_zona` …
- Há tabelas usadas no código sem migration no repo — o schema real pode ter sido alterado pelo painel.

## Regras manuais presentes

_nenhuma — copie `manual/TEMPLATE-regras-de-negocio.md`_
