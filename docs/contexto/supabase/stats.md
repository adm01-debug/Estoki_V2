# Métricas (voláteis — mudam sem alteração de schema)

Valores aproximados de propósito, para não gerar commits a cada coleta. Fora de `snapshot.json`; o bruto está em `stats.json`.

## Banco

| métrica | valor |
|---|---|
| tamanho | 58.3 MB |
| schema public | 33.8 MB |
| schema arquivo | 128.0 KB |


## Tabelas (ordenadas por tamanho)

| tabela | linhas (~) | total | heap | índices | linhas mortas (~) | seq scans (~) | idx scans (~) | último autovacuum |
|---|---|---|---|---|---|---|---|---|
| public.produtos | ~21.3k | 23.4 MB | 15.2 MB | 8.1 MB | ~3k | ~800 | ~189.6k | 2026-12-17 |
| public.alertas_historico | ~1.3k | 1.2 MB | 632.0 KB | 568.0 KB | ~60 | ~410 | ~750 | 2026-12-12 |
| public.cadastros_parceiros | ~550 | 568.0 KB | 280.0 KB | 248.0 KB | 0 | ~20 | ~1.5k | 2026-12-17 |
| public.audit_log | ~80 | 320.0 KB | 72.0 KB | 208.0 KB | ~20 | ~330 | ~150 | 2026-12-09 |
| public.rastreamento_historico | ~500 | 304.0 KB | 88.0 KB | 184.0 KB | ~30 | ~210 | ~210 |  |
| public.lotes | ~40 | 288.0 KB | 24.0 KB | 224.0 KB | ~20 | ~270 | ~1.1k | 2026-11-22 |
| public.posicoes_estoque | ~160 | 280.0 KB | 48.0 KB | 192.0 KB | ~30 | ~290 | ~2k | 2026-12-07 |
| public.tarefas | ~70 | 280.0 KB | 32.0 KB | 208.0 KB | ~10 | ~150 | ~1.2k | 2026-11-22 |
| public.inventario_contagens | ~40 | 192.0 KB | 8.0 KB | 176.0 KB | 3 | ~330 | 5 |  |
| public.notificacoes | ~30 | 192.0 KB | 8.0 KB | 176.0 KB | ~20 | ~310 | ~460 |  |
| public.eventos_triagem | ~10 | 184.0 KB | 8.0 KB | 168.0 KB | ~20 | ~740 | ~130 |  |
| public.locations | ~380 | 176.0 KB | 88.0 KB | 56.0 KB | 0 | ~200 | ~80 |  |
| public.db_health_snapshots | ~590 | 168.0 KB | 56.0 KB | 88.0 KB | ~40 | ~140 | ~640 |  |
| public.posicao_status_log | ~150 | 152.0 KB | 32.0 KB | 80.0 KB | 5 | ~240 | ~20 | 2026-12-09 |
| public.ajustes_estoque | 4 | 144.0 KB | 8.0 KB | 128.0 KB | ~20 | ~340 | 0 |  |
| public.orders | 5 | 144.0 KB | 8.0 KB | 128.0 KB | ~20 | ~340 | 9 |  |
| public.estoque_posicao | 6 | 136.0 KB | 8.0 KB | 96.0 KB | 7 | ~24.5k | ~2.7k | 2026-12-12 |
| public.romaneio_itens | ~40 | 136.0 KB | 16.0 KB | 88.0 KB | 6 | ~270 | ~130 |  |
| public.serial_numbers | ~20 | 136.0 KB | 8.0 KB | 120.0 KB | 0 | ~250 | 2 |  |
| arquivo.products | ~20 | 128.0 KB | 16.0 KB | 80.0 KB | ~30 | ~180 | 5 |  |
| public.aprovacoes_movimentacao | ~20 | 128.0 KB | 16.0 KB | 80.0 KB | 2 | ~260 | 7 |  |
| public.entity_versions | 0 | 128.0 KB | 8.0 KB | 112.0 KB | ~10 | ~100 | ~40 |  |
| public.tenant_members | ~20 | 128.0 KB | 8.0 KB | 80.0 KB | ~20 | ~881.9k | ~70 | 2026-11-22 |
| public.reorder_suggestions | ~10 | 120.0 KB | 16.0 KB | 64.0 KB | ~30 | ~320 | ~120 | 2026-12-16 |
| public.armazens | 4 | 112.0 KB | 8.0 KB | 96.0 KB | 0 | ~490 | ~1.1k |  |
| public.cadastros_contatos | ~60 | 112.0 KB | 16.0 KB | 64.0 KB | 0 | ~20 | ~60 |  |
| public.ocorrencias_perda | ~20 | 112.0 KB | 8.0 KB | 96.0 KB | 1 | ~250 | 4 |  |
| public.trocas_devolucoes | ~30 | 112.0 KB | 16.0 KB | 64.0 KB | 4 | ~270 | 0 |  |
| public.webhook_events | 0 | 112.0 KB | 8.0 KB | 96.0 KB | 2 | ~20 | 6 |  |
| public.user_roles | 2 | 104.0 KB | 8.0 KB | 64.0 KB | ~30 | ~1.1k | ~118.9k | 2026-11-22 |
| public.checkpoints_zona | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~250 | 2 |  |
| public.clientes | 6 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~340 | 0 |  |
| public.inspecoes_qualidade | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 5 | ~270 | 5 |  |
| public.inventario_ciclos | ~10 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~260 | 5 |  |
| public.inventory_lots | 5 | 96.0 KB | 8.0 KB | 80.0 KB | 5 | ~270 | 1 |  |
| public.login_logs | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~80 | 1 |  |
| public.ondas_separacao | ~10 | 96.0 KB | 8.0 KB | 80.0 KB | ~20 | ~320 | 4 |  |
| public.romaneios | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 1 | ~320 | ~10 |  |
| public.stock_movements | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 2 | ~200 | ~400 |  |
| public.role_permissions | ~60 | 88.0 KB | 8.0 KB | 80.0 KB | 0 | ~180 | 0 |  |
| public.colaboradores_espelho | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~20 | ~20 |  |
| public.custodia_transferencias | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~250 | 7 |  |
| public.feature_flags | ~10 | 80.0 KB | 8.0 KB | 64.0 KB | ~10 | ~80 | ~20 |  |
| public.integration_logs | 9 | 80.0 KB | 16.0 KB | 32.0 KB | 6 | ~280 | 0 |  |
| public.ip_whitelist | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 2 | ~90 | ~10 |  |
| public.quality_inspections | 1 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~260 | 0 |  |
| public.saved_filters | 0 | 80.0 KB | 8.0 KB | 64.0 KB | ~10 | ~200 | ~90 |  |
| public.tenants | 1 | 80.0 KB | 8.0 KB | 32.0 KB | 6 | ~176.6k | 2 | 2026-12-12 |
| public.xp_historico | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | 3 | ~260 | 0 |  |
| public.conquistas_usuarios | 4 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~260 | 0 |  |
| public.gamificacao_usuarios | 6 | 72.0 KB | 8.0 KB | 64.0 KB | 3 | ~270 | 3 |  |
| public.order_items | ~30 | 72.0 KB | 8.0 KB | 64.0 KB | ~20 | ~270 | 2 |  |
| public.purchase_orders | 0 | 72.0 KB | 8.0 KB | 56.0 KB | 2 | ~190 | ~80 |  |
| public.streaks_usuarios | 1 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~260 | 0 |  |
| public.alertas_config | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 8 | ~370 | ~90 |  |
| public.categorias | 8 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | ~250 | 0 |  |
| public.conquistas_definicoes | 7 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~260 | 0 |  |
| public.fornecedor_scores | 5 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~260 | 0 |  |
| public.metricas_dashboard | ~10 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~260 | ~30 |  |
| public.metricas_operacionais | ~40 | 64.0 KB | 8.0 KB | 48.0 KB | 2 | ~260 | ~290 |  |
| public.nfe_documents | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~250 | 0 |  |
| public.nfe_items | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~250 | 0 |  |
| public.outbox | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 8 | ~60 | ~50 |  |
| public.outbox_entregas | 0 | 64.0 KB | 8.0 KB | 48.0 KB | ~20 | ~20 | ~11.4k |  |
| public.permissions | ~30 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~130 | 0 |  |
| public.agv_missions | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~180 | ~80 |  |
| public.eventos_picking | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~190 | ~130 |  |
| public.inventario_config | 0 | 56.0 KB | 8.0 KB | 48.0 KB | 0 | ~180 | ~80 |  |
| public.recuperacao_materiais | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~190 | ~80 |  |
| public.setores_checkpoint | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~180 | ~80 |  |
| public.agv_devices | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~180 | ~60 |  |
| public.desafios_diarios | ~30 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | ~260 | 0 |  |
| public.evento_inbox | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 1 | ~30 | 9 |  |
| public.evento_publicacao_falha | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 1 | ~20 | 0 |  |
| public.gamificacao_loja | 4 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~250 | 0 |  |
| public.metas_kpi | 7 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~250 | 0 |  |
| public.profiles | 7 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | ~38k | ~1.8k |  |
| public.receivings | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~190 | ~70 |  |
| public.relatorios_agendados | 3 | 48.0 KB | 8.0 KB | 32.0 KB | ~40 | ~630 | 0 |  |
| public.suppliers | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 3 | ~240 | ~70 |  |
| public.comprovantes_entrega | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~180 | ~140 |  |
| public.desafios_usuarios | 0 | 40.0 KB | 0 B | 40.0 KB | 0 | ~180 | ~80 |  |
| public.job_queue | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~80 | ~10 |  |
| public.pagamentos | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~50 | 1 |  |
| public.receiving_items | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~190 | ~70 |  |
| public.stock_alerts | 0 | 40.0 KB | 8.0 KB | 24.0 KB | 2 | ~210 | ~60 |  |
| public.user_devices | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~80 | 1 |  |
| public.evento_destinos | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 2 | ~40 | ~60 |  |
| public.evento_inbox_erros | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 1 | 8 | 4 |  |
| public.gamificacao_transacoes | 0 | 32.0 KB | 0 B | 32.0 KB | 0 | ~180 | ~80 |  |
| public.geo_whitelist | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | ~10 |  |
| public.login_attempts | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | 7 |  |
| public.mestres_sync_estado | 0 | 32.0 KB | 8.0 KB | 16.0 KB | 9 | ~20 | ~60 |  |
| public.passkey_credentials | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | 3 |  |
| public.password_reset_requests | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | ~20 |  |
| public.produtos_sync_estado | 1 | 32.0 KB | 8.0 KB | 16.0 KB | 4 | ~1.2k | ~1.1k |  |
| public.query_telemetry | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | 4 |  |
| public.regras_ponto_pedido | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~190 | ~80 |  |
| public.shipments | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~200 | ~70 |  |
| public.system_settings | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~210 | ~260 |  |
| public.triagem_reprovacoes | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~20 | 2 |  |
| public.analytics_events | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~80 | ~10 |  |
| public.convites_usuario | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~10 | 0 |  |
| public.lot_movements | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~180 | ~60 |  |
| public.streaks_historico | 0 | 24.0 KB | 0 B | 24.0 KB | 0 | ~180 | ~80 |  |
| public.webauthn_challenges | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~90 | 0 |  |


## Índices nunca usados (candidatos a remoção; ignore PK/UNIQUE)

_nenhum_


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
| postgres | ~30 | ~1M | 37144.83 | `SELECT table_schema AS schema, table_name AS "table", column_name AS "column", grantee, string_agg(privilege_type, $1 ORDER BY privilege_type) AS privileges FROM information_schema.column_privileges cp WHERE grantee NOT ` |
| anon | ~93.1k | ~232.5k | 2.50 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."current_tenant_id"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrst_sca` |
| postgres | ~7.1k | ~136.4k | 19.29 | `select net.http_post( url := $1, headers := jsonb_build_object( $2, $3, $4, (select decrypted_secret from vault.decrypted_secrets where name = $5) ), body := $6::jsonb, timeout_milliseconds := $7 )` |
| postgres | ~620 | ~100.2k | 161.31 | `select public.check_db_alert_thresholds($1, $2) as result` |
| service_role | ~620 | ~89.7k | 144.48 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "tenant_id", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"` |
| authenticated | ~80 | ~82.4k | 969.93 | `WITH pgrst_source AS ( SELECT "public"."produtos"."id", "public"."produtos"."sku", "public"."produtos"."nome", "public"."produtos"."giro_mensal", "public"."produtos"."estoque_minimo", "public"."produtos"."ponto_pedido", ` |
| anon | ~348.5k | ~63.3k | 0.18 | `select set_config('?', $1, true), set_config($2, $3, true), set_config('?', $4, true), set_config('?', $5, true), set_config('?', $6, true), set_config('?', $7, true)` |
| authenticator | ~210 | ~49.4k | 238.52 | `SELECT name FROM pg_timezone_names` |
| service_role | ~540 | ~47.9k | 88.53 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "tenant_id", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"` |
| service_role | ~5.7k | ~46.9k | 8.25 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT $1 AS json_data) pgrst_payload, LATERAL (SELECT "p_limite" FROM json_to_record(pgrst_payload.json_data) AS _("p_limite" integer) LIMIT $4) pgrst_body , LA` |
| service_role | ~670 | ~43.6k | 65.23 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"."descricao",` |
| postgres | ~80 | ~35.1k | 417.48 | `select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname=$1 and exists (select $2 from pg_policies pol where pol.schemaname=$3 and ((coalesce(pol.qual,$4) like $5\|\|p.proname\|\|$6) or (co` |
| postgres | ~17.9k | ~31.6k | 1.77 | `WITH rows AS ( SELECT id FROM net.http_request_queue ORDER BY id LIMIT $1 ) DELETE FROM net.http_request_queue q USING rows WHERE q.id = rows.id RETURNING q.id, q.method, q.url, timeout_milliseconds, array(select key \|\| ` |
| authenticator | ~210 | ~30.4k | 146.99 | `WITH -- Recursively get the base types of domains base_types AS ( WITH RECURSIVE recurse AS ( SELECT oid, typbasetype, typnamespace AS base_namespace, COALESCE(NULLIF(typbasetype, $2), oid) AS base_type FROM pg_type UNIO` |
| postgres | ~17.9k | ~24.7k | 1.39 | `WITH rows AS ( SELECT ctid FROM net._http_response WHERE created < now() - $1 ORDER BY created LIMIT $2 ) DELETE FROM net._http_response r USING rows WHERE r.ctid = rows.ctid` |


## Conexões
| usuário | estado | n |
|---|---|---|
| authenticator | idle | 11 |
| pgbouncer | idle | 2 |
| postgres | active | 1 |
| postgres | idle | 1 |
| supabase_admin | idle | 2 |
| supabase_admin |  | 1 |
| supabase_storage_admin | idle | 1 |
