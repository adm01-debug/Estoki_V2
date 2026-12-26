# Métricas (voláteis — mudam sem alteração de schema)

Valores aproximados de propósito, para não gerar commits a cada coleta. Fora de `snapshot.json`; o bruto está em `stats.json`.

## Banco

| métrica | valor |
|---|---|
| tamanho | 68.6 MB |
| schema public | 36.0 MB |
| schema arquivo | 128.0 KB |


## Tabelas (ordenadas por tamanho)

| tabela | linhas (~) | total | heap | índices | linhas mortas (~) | seq scans (~) | idx scans (~) | último autovacuum |
|---|---|---|---|---|---|---|---|---|
| public.produtos | ~21.4k | 23.4 MB | 15.2 MB | 8.1 MB | ~620 | ~820 | ~252.1k | 2026-12-24 |
| public.cadastros_parceiros | ~3.4k | 1.9 MB | 936.0 KB | 968.0 KB | 0 | ~30 | ~7.9k | 2026-12-22 |
| public.alertas_historico | ~1.3k | 1.2 MB | 632.0 KB | 568.0 KB | ~120 | ~420 | ~1.8k | 2026-12-12 |
| public.cadastros_contatos | ~2.1k | 768.0 KB | 392.0 KB | 336.0 KB | 0 | ~30 | ~2.2k | 2026-12-22 |
| public.db_health_snapshots | ~1.6k | 352.0 KB | 144.0 KB | 176.0 KB | 1 | ~140 | ~1.7k | 2026-12-23 |
| public.audit_log | ~80 | 320.0 KB | 72.0 KB | 208.0 KB | ~20 | ~330 | ~170 | 2026-12-09 |
| public.rastreamento_historico | ~500 | 304.0 KB | 88.0 KB | 184.0 KB | ~30 | ~210 | ~220 |  |
| public.lotes | ~40 | 288.0 KB | 24.0 KB | 224.0 KB | ~30 | ~290 | ~1.2k | 2026-11-22 |
| public.posicoes_estoque | ~160 | 280.0 KB | 48.0 KB | 192.0 KB | ~30 | ~470 | ~2k | 2026-12-07 |
| public.tarefas | ~70 | 280.0 KB | 32.0 KB | 208.0 KB | ~10 | ~150 | ~1.2k | 2026-11-22 |
| public.inventario_contagens | ~40 | 192.0 KB | 8.0 KB | 176.0 KB | 3 | ~340 | 5 |  |
| public.notificacoes | ~30 | 192.0 KB | 8.0 KB | 176.0 KB | ~20 | ~330 | ~470 |  |
| public.eventos_triagem | ~10 | 184.0 KB | 8.0 KB | 168.0 KB | ~20 | ~920 | ~140 |  |
| public.locations | ~380 | 176.0 KB | 88.0 KB | 56.0 KB | 0 | ~210 | ~80 |  |
| public.posicao_status_log | ~150 | 152.0 KB | 32.0 KB | 80.0 KB | 5 | ~240 | ~30 | 2026-12-09 |
| public.ajustes_estoque | 4 | 144.0 KB | 8.0 KB | 128.0 KB | ~20 | ~350 | 0 |  |
| public.orders | 5 | 144.0 KB | 8.0 KB | 128.0 KB | ~20 | ~340 | 9 |  |
| public.estoque_posicao | 6 | 136.0 KB | 8.0 KB | 96.0 KB | 7 | ~28.5k | ~2.7k | 2026-12-12 |
| public.romaneio_itens | ~40 | 136.0 KB | 16.0 KB | 88.0 KB | 6 | ~270 | ~140 |  |
| public.serial_numbers | ~20 | 136.0 KB | 8.0 KB | 120.0 KB | 0 | ~260 | 2 |  |
| arquivo.products | ~20 | 128.0 KB | 16.0 KB | 80.0 KB | ~30 | ~180 | 5 |  |
| public.aprovacoes_movimentacao | ~20 | 128.0 KB | 16.0 KB | 80.0 KB | 2 | ~270 | ~10 |  |
| public.entity_versions | 0 | 128.0 KB | 8.0 KB | 112.0 KB | ~10 | ~110 | ~40 |  |
| public.tenant_members | ~20 | 128.0 KB | 8.0 KB | 80.0 KB | ~20 | ~912.5k | ~70 | 2026-11-22 |
| public.reorder_suggestions | ~10 | 120.0 KB | 16.0 KB | 64.0 KB | ~10 | ~320 | ~200 | 2026-12-23 |
| public.armazens | 4 | 112.0 KB | 8.0 KB | 96.0 KB | 0 | ~500 | ~1.1k |  |
| public.ocorrencias_perda | ~20 | 112.0 KB | 8.0 KB | 96.0 KB | 1 | ~260 | 4 |  |
| public.trocas_devolucoes | ~30 | 112.0 KB | 16.0 KB | 64.0 KB | 4 | ~280 | 0 |  |
| public.webhook_events | 0 | 112.0 KB | 8.0 KB | 96.0 KB | 2 | ~20 | ~910 |  |
| public.user_roles | 2 | 104.0 KB | 8.0 KB | 64.0 KB | ~30 | ~1.2k | ~149.3k | 2026-11-22 |
| public.checkpoints_zona | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~260 | 2 |  |
| public.clientes | 6 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~340 | 0 |  |
| public.inspecoes_qualidade | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 5 | ~280 | 5 |  |
| public.integration_logs | ~110 | 96.0 KB | 32.0 KB | 32.0 KB | 6 | ~300 | 0 |  |
| public.inventario_ciclos | ~10 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~260 | 5 |  |
| public.inventory_lots | 5 | 96.0 KB | 8.0 KB | 80.0 KB | 5 | ~270 | 1 |  |
| public.login_logs | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~90 | 1 |  |
| public.metricas_operacionais | ~50 | 96.0 KB | 16.0 KB | 48.0 KB | ~30 | ~260 | ~460 |  |
| public.ondas_separacao | ~10 | 96.0 KB | 8.0 KB | 80.0 KB | ~20 | ~320 | 4 |  |
| public.romaneios | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 1 | ~320 | ~10 |  |
| public.stock_movements | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 2 | ~200 | ~530 |  |
| public.role_permissions | ~60 | 88.0 KB | 8.0 KB | 80.0 KB | 0 | ~190 | 0 |  |
| public.colaboradores_espelho | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~20 | ~20 |  |
| public.custodia_transferencias | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~260 | 7 |  |
| public.feature_flags | ~10 | 80.0 KB | 8.0 KB | 64.0 KB | ~10 | ~90 | ~20 |  |
| public.ip_whitelist | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 2 | ~90 | ~10 |  |
| public.quality_inspections | 1 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~270 | 0 |  |
| public.saved_filters | 0 | 80.0 KB | 8.0 KB | 64.0 KB | ~10 | ~200 | ~90 |  |
| public.tenants | 1 | 80.0 KB | 8.0 KB | 32.0 KB | 6 | ~183.4k | 2 | 2026-12-12 |
| public.xp_historico | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | 3 | ~270 | 0 |  |
| public.conquistas_usuarios | 4 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~260 | 0 |  |
| public.gamificacao_usuarios | 6 | 72.0 KB | 8.0 KB | 64.0 KB | 3 | ~270 | 3 |  |
| public.order_items | ~30 | 72.0 KB | 8.0 KB | 64.0 KB | ~20 | ~280 | 2 |  |
| public.purchase_orders | 0 | 72.0 KB | 8.0 KB | 56.0 KB | 2 | ~200 | ~80 |  |
| public.streaks_usuarios | 1 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~260 | 0 |  |
| public.alertas_config | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 8 | ~380 | ~90 |  |
| public.categorias | 8 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | ~260 | 0 |  |
| public.conquistas_definicoes | 7 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~260 | 0 |  |
| public.fornecedor_scores | 5 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~260 | 0 |  |
| public.metricas_dashboard | ~10 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~260 | ~30 |  |
| public.nfe_documents | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~260 | 0 |  |
| public.nfe_items | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~250 | 0 |  |
| public.outbox | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 8 | ~70 | ~50 |  |
| public.outbox_entregas | 0 | 64.0 KB | 8.0 KB | 48.0 KB | ~20 | ~20 | ~31.6k |  |
| public.permissions | ~30 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~140 | 0 |  |
| public.agv_missions | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~190 | ~80 |  |
| public.eventos_picking | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~190 | ~130 |  |
| public.inventario_config | 0 | 56.0 KB | 8.0 KB | 48.0 KB | 0 | ~180 | ~80 |  |
| public.recuperacao_materiais | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~190 | ~80 |  |
| public.setores_checkpoint | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~190 | ~80 |  |
| public.agv_devices | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~180 | ~60 |  |
| public.desafios_diarios | ~30 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | ~260 | 0 |  |
| public.evento_inbox | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 8 | ~50 | ~50 |  |
| public.evento_publicacao_falha | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 1 | ~20 | 1 |  |
| public.gamificacao_loja | 4 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~250 | 0 |  |
| public.metas_kpi | 7 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~250 | 0 |  |
| public.profiles | 7 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | ~40.4k | ~1.8k |  |
| public.receivings | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~200 | ~70 |  |
| public.relatorios_agendados | 3 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | ~900 | 0 |  |
| public.suppliers | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 3 | ~260 | ~70 |  |
| public.comprovantes_entrega | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~180 | ~140 |  |
| public.desafios_usuarios | 0 | 40.0 KB | 0 B | 40.0 KB | 0 | ~190 | ~80 |  |
| public.job_queue | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~90 | ~10 |  |
| public.pagamentos | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~60 | 1 |  |
| public.receiving_items | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~200 | ~70 |  |
| public.stock_alerts | 0 | 40.0 KB | 8.0 KB | 24.0 KB | 2 | ~210 | ~60 |  |
| public.user_devices | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~80 | 1 |  |
| public.evento_destinos | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 2 | ~40 | ~60 |  |
| public.evento_inbox_erros | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 1 | ~20 | ~30 |  |
| public.gamificacao_transacoes | 0 | 32.0 KB | 0 B | 32.0 KB | 0 | ~180 | ~80 |  |
| public.geo_whitelist | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | ~10 |  |
| public.login_attempts | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | 7 |  |
| public.mestres_sync_estado | 4 | 32.0 KB | 8.0 KB | 16.0 KB | ~20 | ~280 | ~510 |  |
| public.passkey_credentials | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~90 | 3 |  |
| public.password_reset_requests | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | ~20 |  |
| public.produtos_sync_estado | 1 | 32.0 KB | 8.0 KB | 16.0 KB | 4 | ~1.5k | ~1.4k |  |
| public.query_telemetry | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | 4 |  |
| public.regras_ponto_pedido | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~190 | ~80 |  |
| public.shipments | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~200 | ~70 |  |
| public.system_settings | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~210 | ~270 |  |
| public.triagem_reprovacoes | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 2 |  |
| public.analytics_events | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~80 | ~10 |  |
| public.convites_usuario | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~20 | 0 |  |
| public.lot_movements | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~180 | ~60 |  |
| public.streaks_historico | 0 | 24.0 KB | 0 B | 24.0 KB | 0 | ~180 | ~80 |  |
| public.webauthn_challenges | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~90 | 0 |  |


## Índices nunca usados (candidatos a remoção; ignore PK/UNIQUE)

| índice | tabela | tamanho |
|---|---|---|
| idx_cadastros_contatos_empresa | public.cadastros_contatos | 88.0 KB |
| idx_cadastros_parceiros_documento | public.cadastros_parceiros | 152.0 KB |
| idx_cadastros_parceiros_papel_nome | public.cadastros_parceiros | 272.0 KB |


## Storage

| bucket | objetos (~) | tamanho |
|---|---|---|
| backups | 1 | 161.7 KB |


## Auth (agregados)

| métrica | valor |
|---|---|
| usuários (~) | 9 |
| confirmados (~) | 9 |
| criados últimos 30d (~) | 2 |

| provider | usuários (~) |
|---|---|
| email | 8 |
| google | 1 |


## Consultas mais custosas (pg_stat_statements, desde o último reset)
| role | chamadas (~) | total ms (~) | média ms | query |
|---|---|---|---|---|
| postgres | ~50 | ~1.9M | 36259.13 | `SELECT table_schema AS schema, table_name AS "table", column_name AS "column", grantee, string_agg(privilege_type, $1 ORDER BY privilege_type) AS privileges FROM information_schema.column_privileges cp WHERE grantee NOT ` |
| service_role | ~910 | ~930.2k | 1026.73 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_wal_limit_mb", "p_rollback_ratio" FROM json_to_record(pgrst_payload.json_data) AS _("p_wal_limit_mb" in` |
| anon | ~110.3k | ~305.1k | 2.77 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."current_tenant_id"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrst_sca` |
| postgres | ~17.7k | ~285.6k | 16.15 | `select net.http_post( url := $1, headers := jsonb_build_object( $2, $3, $4, (select decrypted_secret from vault.decrypted_secrets where name = $5) ), body := $6::jsonb, timeout_milliseconds := $7 )` |
| postgres | ~790 | ~259.2k | 328.52 | `select public.check_db_alert_thresholds($1, $2) as result` |
| service_role | ~1.1k | ~167.2k | 150.25 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "tenant_id", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"` |
| service_role | ~15.8k | ~122.7k | 7.78 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_limite" FROM json_to_record(pgrst_payload.json_data) AS _("p_limite" integer) LIMIT $4) pgrst_body , LA` |
| anon | ~440.5k | ~84.2k | 0.19 | `select set_config('?', $1, true), set_config($2, $3, true), set_config('?', $4, true), set_config('?', $5, true), set_config('?', $6, true), set_config('?', $7, true)` |
| authenticated | ~80 | ~82.4k | 969.93 | `WITH pgrst_source AS ( SELECT "public"."produtos"."id", "public"."produtos"."sku", "public"."produtos"."nome", "public"."produtos"."giro_mensal", "public"."produtos"."estoque_minimo", "public"."produtos"."ponto_pedido", ` |
| postgres | ~44.1k | ~52.2k | 1.18 | `WITH rows AS ( SELECT id FROM net.http_request_queue ORDER BY id LIMIT $1 ) DELETE FROM net.http_request_queue q USING rows WHERE q.id = rows.id RETURNING q.id, q.method, q.url, timeout_milliseconds, array(select key \|\| ` |
| authenticator | ~210 | ~49.4k | 238.52 | `SELECT name FROM pg_timezone_names` |
| service_role | ~540 | ~47.9k | 88.53 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "tenant_id", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"` |
| postgres | ~44.1k | ~45.9k | 1.04 | `WITH rows AS ( SELECT ctid FROM net._http_response WHERE created < now() - $1 ORDER BY created LIMIT $2 ) DELETE FROM net._http_response r USING rows WHERE r.ctid = rows.ctid` |
| service_role | ~670 | ~43.6k | 65.23 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"."descricao",` |
| postgres | ~3.1k | ~41.3k | 13.35 | `select net.http_post( url := $1, headers := jsonb_build_object( $2, $3, $4, $5 \|\| (select decrypted_secret from vault.decrypted_secrets where name = $6), $7, (select decrypted_secret from vault.decrypted_secrets where na` |


## Conexões
| usuário | estado | n |
|---|---|---|
| authenticator | idle | 11 |
| pgbouncer | idle | 2 |
| postgres | active | 1 |
| postgres | idle | 1 |
| supabase_admin | idle | 2 |
| supabase_admin |  | 1 |
