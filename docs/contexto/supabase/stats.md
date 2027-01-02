# Métricas (voláteis — mudam sem alteração de schema)

Valores aproximados de propósito, para não gerar commits a cada coleta. Fora de `snapshot.json`; o bruto está em `stats.json`.

## Banco

| métrica | valor |
|---|---|
| tamanho | 115.3 MB |
| schema public | 74.2 MB |
| schema arquivo | 128.0 KB |


## Tabelas (ordenadas por tamanho)

| tabela | linhas (~) | total | heap | índices | linhas mortas (~) | seq scans (~) | idx scans (~) | último autovacuum |
|---|---|---|---|---|---|---|---|---|
| public.cadastros_parceiros | ~58.7k | 36.5 MB | 22.7 MB | 13.7 MB | ~9.4k | ~120 | ~195.9k | 2026-12-29 |
| public.produtos | ~21.6k | 23.5 MB | 15.2 MB | 8.2 MB | ~3.2k | ~930 | ~434.7k | 2026-12-31 |
| public.cadastros_contatos | ~9k | 3.0 MB | 2.0 MB | 968.0 KB | ~250 | ~70 | ~25.4k | 2026-12-29 |
| public.alertas_historico | ~1.3k | 1.2 MB | 632.0 KB | 576.0 KB | ~160 | ~450 | ~3.2k | 2026-12-12 |
| public.db_health_snapshots | ~3.7k | 688.0 KB | 320.0 KB | 336.0 KB | 3 | ~160 | ~3.8k | 2026-12-28 |
| public.lotes | ~40 | 336.0 KB | 24.0 KB | 272.0 KB | ~30 | ~410 | ~1.4k | 2026-11-22 |
| public.audit_log | ~80 | 320.0 KB | 72.0 KB | 208.0 KB | ~20 | ~370 | ~210 | 2026-12-09 |
| public.rastreamento_historico | ~500 | 312.0 KB | 88.0 KB | 192.0 KB | ~30 | ~260 | ~280 |  |
| public.tarefas | ~70 | 296.0 KB | 32.0 KB | 224.0 KB | ~10 | ~200 | ~1.3k | 2026-11-22 |
| public.posicoes_estoque | ~160 | 280.0 KB | 48.0 KB | 192.0 KB | ~30 | ~660 | ~2k | 2026-12-07 |
| public.produtos_sync_estado | 1 | 216.0 KB | 168.0 KB | 16.0 KB | ~30 | ~1.8k | ~2.3k |  |
| public.eventos_triagem | ~10 | 200.0 KB | 8.0 KB | 184.0 KB | ~20 | ~1.1k | ~150 |  |
| public.inventario_contagens | ~40 | 192.0 KB | 8.0 KB | 176.0 KB | 3 | ~400 | 5 |  |
| public.locations | ~380 | 192.0 KB | 88.0 KB | 72.0 KB | 0 | ~240 | ~80 |  |
| public.notificacoes | ~30 | 192.0 KB | 8.0 KB | 176.0 KB | ~20 | ~370 | ~510 |  |
| public.aprovacoes_movimentacao | ~20 | 160.0 KB | 16.0 KB | 112.0 KB | 2 | ~310 | ~20 |  |
| public.integration_logs | ~310 | 160.0 KB | 72.0 KB | 56.0 KB | 6 | ~350 | 1 |  |
| public.orders | 5 | 160.0 KB | 8.0 KB | 144.0 KB | ~20 | ~380 | 9 |  |
| public.posicao_status_log | ~150 | 152.0 KB | 32.0 KB | 80.0 KB | 5 | ~260 | ~30 | 2026-12-09 |
| public.ajustes_estoque | 4 | 144.0 KB | 8.0 KB | 128.0 KB | ~20 | ~390 | 0 |  |
| public.estoque_posicao | 6 | 136.0 KB | 8.0 KB | 96.0 KB | 7 | ~442k | ~2.7k | 2026-12-12 |
| public.reorder_suggestions | ~10 | 136.0 KB | 16.0 KB | 80.0 KB | ~40 | ~370 | ~80 | 2026-12-23 |
| public.romaneio_itens | ~40 | 136.0 KB | 16.0 KB | 88.0 KB | 6 | ~300 | ~150 |  |
| public.serial_numbers | ~20 | 136.0 KB | 8.0 KB | 120.0 KB | 0 | ~300 | 2 |  |
| arquivo.products | ~20 | 128.0 KB | 16.0 KB | 80.0 KB | ~30 | ~180 | 5 |  |
| public.entity_versions | 0 | 128.0 KB | 8.0 KB | 112.0 KB | ~10 | ~130 | ~40 |  |
| public.ocorrencias_perda | ~20 | 128.0 KB | 8.0 KB | 112.0 KB | 1 | ~320 | 4 |  |
| public.tenant_members | ~20 | 128.0 KB | 8.0 KB | 80.0 KB | ~20 | ~934.4k | ~90 | 2026-11-22 |
| public.checkpoints_zona | ~20 | 112.0 KB | 8.0 KB | 96.0 KB | 0 | ~300 | 2 |  |
| public.custodia_transferencias | ~30 | 112.0 KB | 8.0 KB | 96.0 KB | 0 | ~300 | 7 |  |
| public.metricas_operacionais | ~60 | 112.0 KB | 16.0 KB | 64.0 KB | 4 | ~290 | ~620 |  |
| public.trocas_devolucoes | ~30 | 112.0 KB | 16.0 KB | 64.0 KB | 4 | ~310 | 0 |  |
| public.webhook_events | 0 | 112.0 KB | 8.0 KB | 96.0 KB | 2 | ~40 | ~2.9k |  |
| public.stock_movements | 0 | 104.0 KB | 8.0 KB | 88.0 KB | 2 | ~240 | ~570 |  |
| public.user_roles | 2 | 104.0 KB | 8.0 KB | 64.0 KB | ~30 | ~1.2k | ~175.6k | 2026-11-22 |
| public.armazens | 4 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~560 | ~1.1k |  |
| public.clientes | 6 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~370 | 0 |  |
| public.inspecoes_qualidade | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 5 | ~320 | 5 |  |
| public.inventario_ciclos | ~10 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~290 | 5 |  |
| public.inventory_lots | 5 | 96.0 KB | 8.0 KB | 80.0 KB | 5 | ~300 | 1 |  |
| public.login_logs | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~110 | 3 |  |
| public.ondas_separacao | ~10 | 96.0 KB | 8.0 KB | 80.0 KB | ~20 | ~350 | 4 |  |
| public.romaneios | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 1 | ~350 | ~10 |  |
| public.evento_inbox | 4 | 88.0 KB | 16.0 KB | 40.0 KB | ~20 | ~230 | ~100 |  |
| public.role_permissions | ~60 | 88.0 KB | 8.0 KB | 80.0 KB | 0 | ~210 | 1 |  |
| public.colaboradores_espelho | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~50 | ~20 |  |
| public.desafios_diarios | ~60 | 80.0 KB | 16.0 KB | 32.0 KB | ~20 | ~300 | ~10 |  |
| public.feature_flags | ~10 | 80.0 KB | 8.0 KB | 64.0 KB | ~10 | ~150 | ~20 |  |
| public.ip_whitelist | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 2 | ~110 | ~10 |  |
| public.quality_inspections | 1 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~300 | 0 |  |
| public.saved_filters | 0 | 80.0 KB | 8.0 KB | 64.0 KB | ~10 | ~240 | ~90 |  |
| public.tenants | 1 | 80.0 KB | 8.0 KB | 32.0 KB | 6 | ~248.7k | 2 | 2026-12-12 |
| public.xp_historico | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | 3 | ~290 | 0 |  |
| public.conquistas_usuarios | 4 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~290 | 3 |  |
| public.gamificacao_usuarios | 6 | 72.0 KB | 8.0 KB | 64.0 KB | 3 | ~300 | 6 |  |
| public.mestres_sync_estado | 4 | 72.0 KB | 24.0 KB | 16.0 KB | ~30 | ~710 | ~1.8k |  |
| public.order_items | ~30 | 72.0 KB | 8.0 KB | 64.0 KB | ~20 | ~300 | 2 |  |
| public.purchase_orders | 0 | 72.0 KB | 8.0 KB | 56.0 KB | 2 | ~220 | ~80 |  |
| public.streaks_usuarios | 1 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~300 | 0 |  |
| public.agv_missions | 0 | 64.0 KB | 0 B | 56.0 KB | 0 | ~220 | ~80 |  |
| public.alertas_config | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 8 | ~550 | ~90 |  |
| public.categorias | 8 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | ~280 | 0 |  |
| public.conquistas_definicoes | 7 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~300 | 7 |  |
| public.eventos_picking | 0 | 64.0 KB | 0 B | 56.0 KB | 0 | ~220 | ~130 |  |
| public.fornecedor_scores | 5 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~280 | 0 |  |
| public.metricas_dashboard | ~10 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~290 | ~30 |  |
| public.nfe_documents | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~280 | 0 |  |
| public.nfe_items | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~280 | 0 |  |
| public.outbox | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 8 | ~140 | ~50 |  |
| public.outbox_entregas | 0 | 64.0 KB | 8.0 KB | 48.0 KB | ~20 | ~80 | ~12.3k |  |
| public.permissions | ~30 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~160 | 0 |  |
| public.evento_publicacao_falha | 0 | 56.0 KB | 8.0 KB | 40.0 KB | 1 | ~70 | 4 |  |
| public.inventario_config | 0 | 56.0 KB | 8.0 KB | 48.0 KB | 0 | ~210 | ~80 |  |
| public.recuperacao_materiais | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~210 | ~90 |  |
| public.setores_checkpoint | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~210 | ~90 |  |
| public.agv_devices | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~210 | ~70 |  |
| public.evento_inbox_erros | 3 | 48.0 KB | 8.0 KB | 32.0 KB | 1 | ~120 | ~40 |  |
| public.gamificacao_loja | 4 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~280 | 0 |  |
| public.metas_kpi | 7 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~280 | 0 |  |
| public.pedidos_esperados | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~20 | 2 |  |
| public.profiles | 7 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | ~47.7k | ~1.9k |  |
| public.push_subscriptions | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 6 | 0 |  |
| public.receivings | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~220 | ~70 |  |
| public.relatorios_agendados | 3 | 48.0 KB | 8.0 KB | 32.0 KB | ~30 | ~1.1k | 0 |  |
| public.shipments | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~240 | ~70 |  |
| public.stock_alerts | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 2 | ~240 | ~70 |  |
| public.suppliers | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 3 | ~290 | ~80 |  |
| public.comprovantes_entrega | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~210 | ~140 |  |
| public.desafios_usuarios | 0 | 40.0 KB | 0 B | 40.0 KB | 0 | ~210 | ~80 |  |
| public.historico_reposicao | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~20 | 0 |  |
| public.integration_configuracoes | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~10 | 0 |  |
| public.job_queue | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~110 | ~10 |  |
| public.pagamentos | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~80 | 1 |  |
| public.query_telemetry | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~110 | 4 |  |
| public.receiving_items | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~220 | ~70 |  |
| public.user_devices | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~110 | 1 |  |
| public.contratos_produzidos | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 0 | ~20 | 4 |  |
| public.evento_destinos | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 4 | ~120 | ~420 |  |
| public.gamificacao_transacoes | 0 | 32.0 KB | 0 B | 32.0 KB | 0 | ~210 | ~80 |  |
| public.geo_whitelist | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~100 | ~10 |  |
| public.indicadores_360_chaves | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 6 | 0 |  |
| public.login_attempts | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~110 | 7 |  |
| public.passkey_credentials | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~110 | 3 |  |
| public.password_reset_requests | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~100 | ~20 |  |
| public.regras_ponto_pedido | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~220 | ~90 |  |
| public.system_settings | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~240 | ~310 |  |
| public.triagem_reprovacoes | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~40 | 3 |  |
| public.analytics_events | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~110 | ~10 |  |
| public.convites_usuario | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~40 | 0 |  |
| public.integration_credenciais | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~10 | 0 |  |
| public.lot_movements | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~210 | ~70 |  |
| public.streaks_historico | 0 | 24.0 KB | 0 B | 24.0 KB | 0 | ~200 | ~90 |  |
| public.webauthn_challenges | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~110 | 0 |  |


## Índices nunca usados (candidatos a remoção; ignore PK/UNIQUE)

| índice | tabela | tamanho |
|---|---|---|
| idx_cadastros_contatos_empresa | public.cadastros_contatos | 208.0 KB |
| idx_cadastros_parceiros_documento | public.cadastros_parceiros | 2.4 MB |


## Storage

| bucket | objetos (~) | tamanho |
|---|---|---|
| backups | 1 | 161.7 KB |


## Auth (agregados)

| métrica | valor |
|---|---|
| usuários (~) | 9 |
| confirmados (~) | 9 |
| criados últimos 30d (~) | 1 |

| provider | usuários (~) |
|---|---|
| email | 8 |
| google | 1 |


## Consultas mais custosas (pg_stat_statements, desde o último reset)
| role | chamadas (~) | total ms (~) | média ms | query |
|---|---|---|---|---|
| service_role | ~2.9k | ~3.6M | 1276.09 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_wal_limit_mb", "p_rollback_ratio" FROM json_to_record(pgrst_payload.json_data) AS _("p_wal_limit_mb" in` |
| postgres | ~80 | ~2.8M | 36959.58 | `SELECT table_schema AS schema, table_name AS "table", column_name AS "column", grantee, string_agg(privilege_type, $1 ORDER BY privilege_type) AS privileges FROM information_schema.column_privileges cp WHERE grantee NOT ` |
| postgres | ~27.9k | ~471.9k | 16.89 | `select net.http_post( url := $1, headers := jsonb_build_object( $2, $3, $4, (select decrypted_secret from vault.decrypted_secrets where name = $5) ), body := $6::jsonb, timeout_milliseconds := $7 )` |
| postgres | ~950 | ~420.2k | 441.35 | `select public.check_db_alert_thresholds($1, $2) as result` |
| anon | ~126.4k | ~392.6k | 3.11 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."current_tenant_id"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrst_sca` |
| service_role | ~25.5k | ~218.8k | 8.57 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_limite" FROM json_to_record(pgrst_payload.json_data) AS _("p_limite" integer) LIMIT $4) pgrst_body , LA` |
| service_role | ~1.3k | ~194.7k | 148.84 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "tenant_id", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"` |
| service_role | ~1.3k | ~144.2k | 107.55 | `WITH pgrst_source AS (INSERT INTO "public"."cadastros_parceiros"("ativo", "documento", "inscricao_estadual", "logo_url", "nome", "nome_fantasia", "origem", "origem_atualizada_em", "origem_id", "papel", "razao_social", "s` |
| service_role | ~1.1k | ~113.5k | 106.60 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("ativo_origem", "barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "tenant_id", "unidade", "volume_unitario") SELECT "pgrst_body"."ativo_` |
| anon | ~502.2k | ~99.8k | 0.20 | `select set_config('?', $1, true), set_config($2, $3, true), set_config('?', $4, true), set_config('?', $5, true), set_config('?', $6, true), set_config('?', $7, true)` |
| authenticated | ~80 | ~82.4k | 969.93 | `WITH pgrst_source AS ( SELECT "public"."produtos"."id", "public"."produtos"."sku", "public"."produtos"."nome", "public"."produtos"."giro_mensal", "public"."produtos"."estoque_minimo", "public"."produtos"."ponto_pedido", ` |
| postgres | ~5.4k | ~80.9k | 15.07 | `select net.http_post( url := $1, headers := jsonb_build_object( $2, $3, $4, $5 \|\| (select decrypted_secret from vault.decrypted_secrets where name = $6), $7, (select decrypted_secret from vault.decrypted_secrets where na` |
| postgres | ~69.5k | ~77.7k | 1.12 | `WITH rows AS ( SELECT id FROM net.http_request_queue ORDER BY id LIMIT $1 ) DELETE FROM net.http_request_queue q USING rows WHERE q.id = rows.id RETURNING q.id, q.method, q.url, timeout_milliseconds, array(select key \|\| ` |
| supabase_read_only_user | ~30 | ~75.2k | 2279.29 | `select json_build_object( $1, (jsonb_build_object($2, to_regclass($3) is not null,$4, to_regprocedure($5) is not null and to_regprocedure($6) is not null,$7, not exists (select $8 from pg_proc p join pg_namespace n on n.` |
| authenticator | ~240 | ~69.4k | 285.56 | `SELECT name FROM pg_timezone_names` |


## Conexões
| usuário | estado | n |
|---|---|---|
| authenticator | idle | 10 |
| pgbouncer | idle | 2 |
| postgres | active | 1 |
| postgres | idle | 1 |
| supabase_admin | idle | 2 |
| supabase_admin |  | 1 |
| supabase_auth_admin | idle | 1 |
| supabase_storage_admin | idle | 1 |
