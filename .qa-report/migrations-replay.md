# Replay das migrations num Postgres descartavel

- Migrations em `supabase/migrations`: **65**
- Aplicadas sem erro: **21**
- Abortaram: **44**

## Onde aborta

| Arquivo | Erro |
| --- | --- |
| `00000000000000_baseline_public.sql` | unrecognized configuration parameter "transaction_timeout" |
| `20261212092000_F226_auth_hook_tenant_claim_072.sql` | relation "public.tenant_members" does not exist |
| `20261212170000_SEC_drop_policies_permissivas_trocas_077.sql` | relation "public.trocas_devolucoes" does not exist |
| `20261212171000_SEC_login_attempts_restrictive_079.sql` | relation "public.login_attempts" does not exist |
| `20261212172000_SEC_audit_log_insert_authenticated_080.sql` | relation "public.audit_log" does not exist |
| `20261213230000_FIX_unique_alerta_aberto_produto_tipo.sql` | relation "public.alertas_historico" does not exist |
| `20261214002000_SEC090_integration_logs_leitura_admin.sql` | relation "public.integration_logs" does not exist |
| `20261214021000_SEC260_grant_reorder_stock.sql` | relation "public.suppliers" does not exist |
| `20261214029000_WMS_produtos_ativo.sql` | relation "public.produtos" does not exist |
| `20261214040000_SEC113_solicitante_ve_ajuste.sql` | relation "public.ajustes_estoque" does not exist |
| `20261214041000_AUDIT_log_colunas_identidade.sql` | relation "public.audit_log" does not exist |
| `20261214043000_AUDIT_insert_autenticado.sql` | relation "public.audit_log" does not exist |
| `20261214044000_ENUM_status_recebimento_alinhado.sql` | type "public.status_recebimento" does not exist |
| `20261214046000_WMS204_215_indices_kanban_produtividade.sql` | relation "public.lotes" does not exist |
| `20261216120000_SEC266_policies_cadastro_dedup_has_role.sql` | relation "public.clientes" does not exist |
| `20261216130000_WMS242_romaneio_ativacao_lote_unico.sql` | relation "public.romaneios" does not exist |
| `20261216140000_SEC174_transferir_estoque_escopo_tenant.sql` | relation "public.stock_movements" does not exist |
| `20261216160000_SEC174_tenant_id_contexto_insercao.sql` | relation "public.estoque_posicao" does not exist |
| `20261216170000_CONS_purchase_order_number_por_tenant.sql` | relation "public.purchase_orders" does not exist |
| `20261216170100_FIX_reorder_suggestions_fk_produto.sql` | relation "public.reorder_suggestions" does not exist |
| `20261216180000_FIX_fk_lotes_recebimento_produtos.sql` | relation "public.inventory_lots" does not exist |
| `20261217090000_FEAT_produtos_ids_externos.sql` | relation "public.produtos" does not exist |
| `20261217100000_FIX_rpcs_estoque_e_arquivo_products.sql` | relation "arquivo.products" does not exist |
| `20261217110000_PERF_posicoes_mapa_ordem.sql` | relation "public.posicoes_estoque" does not exist |
| `20261218133000_SEC_cadastros_mestres_tenant_isolation.sql` | relation "public.cadastros_contatos" does not exist |
| `20261219091000_INF_baseline_webhook_events_mapa_ordem_e_ledger.sql` | type "public.app_role" does not exist |
| `20261219130000_PERF_idx_posicoes_mapa_ordem_e_fk_produtos_restrict.sql` | relation "public.posicoes_estoque" does not exist |
| `20261220130000_QUAL_operador_le_propria_triagem.sql` | relation "public.eventos_triagem" does not exist |
| `20261221100000_INTEG_lote_previsto_compra_emitida.sql` | relation "public.lotes" does not exist |
| `20261221110000_INTEG_triagem_ok_publica.sql` | relation "public.eventos_triagem" does not exist |
| `20261221120000_SEC_shipments_select_por_tenant.sql` | relation "public.shipments" does not exist |
| `20261221130000_SEC_fecha_anon_nas_tabelas_de_leitura.sql` | relation "public.clientes" does not exist |
| `20261221140000_CONS_romaneio_itens_lote_unico.sql` | relation "public.romaneio_itens" does not exist |
| `20261221150000_DATA_order_items_atendida_clamp.sql` | relation "public.order_items" does not exist |
| `20261222100000_SEC_webhook_events_retomada.sql` | function public.has_role(uuid, unknown) does not exist |
| `20261222130000_FIX_fks_produtos_sem_cascade.sql` | relation "public.reorder_suggestions" does not exist |
| `20261222131000_SEC_trocas_insert_exige_papel.sql` | relation "public.trocas_devolucoes" does not exist |
| `20261223120000_SEC_user_roles_escrita_admin_do_tenant.sql` | relation "public.user_roles" does not exist |
| `20261223121000_SEC_integration_logs_leitura_so_admin.sql` | relation "public.integration_logs" does not exist |
| `20261223122000_SEC_um_unico_trigger_de_cadastro.sql` | relation "public.tenant_members" does not exist |
| `20261224120000_FEAT_triagem_tempo_segundos.sql` | relation "public.eventos_triagem" does not exist |
| `20261224140000_SEC_filial_isolation_locations.sql` | relation "public.locations" does not exist |
| `20261224150000_INTEG_ocorrencia_aberta_publica.sql` | relation "public.lotes" does not exist |
| `20261224151000_INTEG_ocorrencia_aberta_da_ocorrencia.sql` | relation "public.ocorrencias_perda" does not exist |
