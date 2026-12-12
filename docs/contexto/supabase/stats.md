# Métricas (voláteis — mudam sem alteração de schema)

Valores aproximados de propósito, para não gerar commits a cada coleta. Fora de `snapshot.json`; o bruto está em `stats.json`.

## Banco

| métrica | valor |
|---|---|
| tamanho | 49.5 MB |
| schema public | 30.9 MB |


## Tabelas (ordenadas por tamanho)

| tabela | linhas (~) | total | heap | índices | linhas mortas (~) | seq scans (~) | idx scans (~) | último autovacuum |
|---|---|---|---|---|---|---|---|---|
| public.produtos | ~21.2k | 22.2 MB | 15.2 MB | 6.9 MB | ~3.5k | ~680 | ~53.5k | 2026-12-11 |
| public.alertas_historico | ~1.1k | 752.0 KB | 432.0 KB | 288.0 KB | ~40 | ~390 | ~480 |  |
| public.audit_log | ~80 | 320.0 KB | 72.0 KB | 208.0 KB | ~20 | ~320 | ~120 | 2026-12-09 |
| public.rastreamento_historico | ~500 | 304.0 KB | 88.0 KB | 184.0 KB | ~20 | ~200 | ~200 |  |
| public.posicoes_estoque | ~160 | 264.0 KB | 48.0 KB | 176.0 KB | 8 | ~160 | ~1.8k | 2026-12-07 |
| public.tarefas | ~70 | 264.0 KB | 32.0 KB | 192.0 KB | ~10 | ~130 | ~1.1k | 2026-11-22 |
| public.lotes | ~40 | 240.0 KB | 24.0 KB | 176.0 KB | 7 | ~220 | ~990 | 2026-11-22 |
| public.inventario_contagens | ~40 | 192.0 KB | 8.0 KB | 176.0 KB | 3 | ~320 | 4 |  |
| public.notificacoes | ~30 | 192.0 KB | 8.0 KB | 176.0 KB | ~20 | ~290 | ~400 |  |
| public.eventos_triagem | ~10 | 184.0 KB | 8.0 KB | 168.0 KB | ~10 | ~540 | ~100 |  |
| public.locations | ~380 | 176.0 KB | 88.0 KB | 56.0 KB | 0 | ~190 | ~80 |  |
| public.db_health_snapshots | ~400 | 152.0 KB | 48.0 KB | 80.0 KB | ~40 | ~130 | ~480 |  |
| public.posicao_status_log | ~150 | 152.0 KB | 32.0 KB | 80.0 KB | 0 | ~240 | ~20 | 2026-12-09 |
| public.ajustes_estoque | 4 | 144.0 KB | 8.0 KB | 128.0 KB | ~20 | ~330 | 0 |  |
| public.orders | 5 | 144.0 KB | 8.0 KB | 128.0 KB | ~20 | ~320 | 9 |  |
| public.serial_numbers | ~20 | 136.0 KB | 8.0 KB | 120.0 KB | 0 | ~240 | 2 |  |
| public.aprovacoes_movimentacao | ~20 | 128.0 KB | 16.0 KB | 80.0 KB | 2 | ~260 | 6 |  |
| public.entity_versions | 0 | 128.0 KB | 8.0 KB | 112.0 KB | ~10 | ~100 | ~40 |  |
| public.products | ~20 | 128.0 KB | 16.0 KB | 80.0 KB | ~30 | ~160 | 3 |  |
| public.armazens | 4 | 112.0 KB | 8.0 KB | 96.0 KB | 0 | ~470 | ~1.1k |  |
| public.ocorrencias_perda | ~20 | 112.0 KB | 8.0 KB | 96.0 KB | 0 | ~240 | 2 |  |
| public.tenant_members | 7 | 112.0 KB | 8.0 KB | 64.0 KB | 7 | ~770.8k | ~60 | 2026-11-22 |
| public.estoque_posicao | 6 | 104.0 KB | 8.0 KB | 96.0 KB | ~50 | ~18.4k | ~2.4k |  |
| public.user_roles | 2 | 104.0 KB | 8.0 KB | 64.0 KB | ~20 | ~1.1k | ~87.7k | 2026-11-22 |
| public.checkpoints_zona | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~240 | 2 |  |
| public.clientes | 6 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~330 | 0 |  |
| public.inspecoes_qualidade | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 5 | ~260 | 5 |  |
| public.inventario_ciclos | ~10 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~250 | 3 |  |
| public.inventory_lots | 5 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~250 | 1 |  |
| public.login_logs | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~80 | 1 |  |
| public.romaneio_itens | ~40 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~250 | ~100 |  |
| public.romaneios | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~280 | 9 |  |
| public.trocas_devolucoes | ~30 | 96.0 KB | 16.0 KB | 48.0 KB | 0 | ~250 | 0 |  |
| public.role_permissions | ~60 | 88.0 KB | 8.0 KB | 80.0 KB | 0 | ~180 | 0 |  |
| public.custodia_transferencias | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~240 | 6 |  |
| public.feature_flags | ~10 | 80.0 KB | 8.0 KB | 64.0 KB | ~10 | ~60 | ~10 |  |
| public.ip_whitelist | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 2 | ~80 | ~10 |  |
| public.ondas_separacao | ~10 | 80.0 KB | 8.0 KB | 64.0 KB | 7 | ~280 | 4 |  |
| public.purchase_orders | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 2 | ~180 | ~70 |  |
| public.quality_inspections | 1 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~260 | 0 |  |
| public.reorder_suggestions | 1 | 80.0 KB | 8.0 KB | 64.0 KB | ~40 | ~290 | ~10 |  |
| public.saved_filters | 0 | 80.0 KB | 8.0 KB | 64.0 KB | ~10 | ~190 | ~90 |  |
| public.xp_historico | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | 2 | ~260 | 0 |  |
| public.conquistas_usuarios | 4 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~250 | 0 |  |
| public.gamificacao_usuarios | 6 | 72.0 KB | 8.0 KB | 64.0 KB | 2 | ~260 | 2 |  |
| public.order_items | ~30 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~250 | 2 |  |
| public.streaks_usuarios | 1 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~250 | 0 |  |
| public.alertas_config | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 8 | ~310 | ~90 |  |
| public.categorias | 8 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | ~250 | 0 |  |
| public.conquistas_definicoes | 7 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~240 | 0 |  |
| public.fornecedor_scores | 5 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~250 | 0 |  |
| public.metricas_dashboard | ~10 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~250 | ~30 |  |
| public.metricas_operacionais | ~40 | 64.0 KB | 8.0 KB | 48.0 KB | 4 | ~250 | ~130 |  |
| public.nfe_documents | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~250 | 0 |  |
| public.nfe_items | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~240 | 0 |  |
| public.permissions | ~30 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~130 | 0 |  |
| public.agv_missions | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~180 | ~80 |  |
| public.eventos_picking | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~180 | ~120 |  |
| public.inventario_config | 0 | 56.0 KB | 8.0 KB | 48.0 KB | 0 | ~180 | ~80 |  |
| public.recuperacao_materiais | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~180 | ~70 |  |
| public.setores_checkpoint | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~180 | ~80 |  |
| public.agv_devices | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~170 | ~60 |  |
| public.cadastros_parceiros | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | 9 | 1 |  |
| public.desafios_diarios | ~30 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | ~250 | 0 |  |
| public.gamificacao_loja | 4 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~240 | 0 |  |
| public.integration_logs | 9 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~250 | 0 |  |
| public.metas_kpi | 7 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~240 | 0 |  |
| public.profiles | 7 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | ~28.1k | ~1.3k |  |
| public.receivings | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~190 | ~70 |  |
| public.relatorios_agendados | ~20 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~370 | 0 |  |
| public.stock_movements | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~180 | ~240 |  |
| public.suppliers | 0 | 48.0 KB | 8.0 KB | 32.0 KB | 3 | ~230 | ~70 |  |
| public.tenants | 1 | 48.0 KB | 8.0 KB | 32.0 KB | ~50 | ~174.9k | 2 |  |
| public.colaboradores_espelho | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | 7 | 0 |  |
| public.comprovantes_entrega | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~180 | ~120 |  |
| public.desafios_usuarios | 0 | 40.0 KB | 0 B | 40.0 KB | 0 | ~180 | ~80 |  |
| public.job_queue | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~80 | ~10 |  |
| public.pagamentos | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~40 | 1 |  |
| public.receiving_items | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~180 | ~70 |  |
| public.stock_alerts | 0 | 40.0 KB | 8.0 KB | 24.0 KB | 2 | ~200 | ~60 |  |
| public.user_devices | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~70 | 1 |  |
| public.cadastros_contatos | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 8 | 0 |  |
| public.gamificacao_transacoes | 0 | 32.0 KB | 0 B | 32.0 KB | 0 | ~170 | ~80 |  |
| public.geo_whitelist | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~70 | ~10 |  |
| public.login_attempts | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~70 | 7 |  |
| public.passkey_credentials | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~80 | 3 |  |
| public.password_reset_requests | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~70 | ~20 |  |
| public.produtos_sync_estado | 1 | 32.0 KB | 8.0 KB | 16.0 KB | ~10 | ~870 | ~750 |  |
| public.query_telemetry | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~70 | 4 |  |
| public.regras_ponto_pedido | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~180 | ~70 |  |
| public.shipments | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~180 | ~60 |  |
| public.system_settings | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~200 | ~240 |  |
| public.triagem_reprovacoes | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 8 | 2 |  |
| public.webhook_events | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | 4 | 0 |  |
| public.analytics_events | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~80 | ~10 |  |
| public.convites_usuario | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | 5 | 0 |  |
| public.lot_movements | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~180 | ~60 |  |
| public.streaks_historico | 0 | 24.0 KB | 0 B | 24.0 KB | 0 | ~170 | ~80 |  |
| public.webauthn_challenges | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~80 | 0 |  |
| public.mestres_sync_estado | 0 | 16.0 KB | 0 B | 8.0 KB | 0 | 6 | 0 |  |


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
| postgres | ~10 | ~413.9k | 37628.61 | `SELECT table_schema AS schema, table_name AS "table", column_name AS "column", grantee, string_agg(privilege_type, $1 ORDER BY privilege_type) AS privileges FROM information_schema.column_privileges cp WHERE grantee NOT ` |
| anon | ~67.4k | ~118.9k | 1.77 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."current_tenant_id"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrst_sca` |
| authenticated | ~60 | ~74.2k | 1177.63 | `WITH pgrst_source AS ( SELECT "public"."produtos"."id", "public"."produtos"."sku", "public"."produtos"."nome", "public"."produtos"."giro_mensal", "public"."produtos"."estoque_minimo", "public"."produtos"."ponto_pedido", ` |
| service_role | ~670 | ~43.6k | 65.23 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"."descricao",` |
| authenticator | ~160 | ~40.6k | 260.45 | `SELECT name FROM pg_timezone_names` |
| postgres | ~470 | ~37.5k | 80.05 | `select public.check_db_alert_thresholds($1, $2) as result` |
| postgres | ~900 | ~35.5k | 39.22 | `select net.http_post( url := $1, headers := jsonb_build_object( $2, $3, $4, (select decrypted_secret from vault.decrypted_secrets where name = $5) ), body := $6::jsonb, timeout_milliseconds := $7 )` |
| postgres | ~80 | ~35.1k | 417.48 | `select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname=$1 and exists (select $2 from pg_policies pol where pol.schemaname=$3 and ((coalesce(pol.qual,$4) like $5\|\|p.proname\|\|$6) or (co` |
| anon | ~227.2k | ~34k | 0.15 | `select set_config('?', $1, true), set_config($2, $3, true), set_config('?', $4, true), set_config('?', $5, true), set_config('?', $6, true), set_config('?', $7, true)` |
| service_role | ~310 | ~26.6k | 84.85 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "tenant_id", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"` |
| authenticator | ~160 | ~20.4k | 130.90 | `WITH -- Recursively get the base types of domains base_types AS ( WITH RECURSIVE recurse AS ( SELECT oid, typbasetype, typnamespace AS base_namespace, COALESCE(NULLIF(typbasetype, $2), oid) AS base_type FROM pg_type UNIO` |
| pgbouncer | ~890 | ~14.2k | 15.91 | `SELECT * FROM pgbouncer.get_auth($1)` |
| postgres | ~2.7k | ~13.3k | 4.94 | `WITH rows AS ( SELECT id FROM net.http_request_queue ORDER BY id LIMIT $1 ) DELETE FROM net.http_request_queue q USING rows WHERE q.id = rows.id RETURNING q.id, q.method, q.url, timeout_milliseconds, array(select key \|\| ` |
| postgres | ~120 | ~12.4k | 105.65 | `select schemaname\|\|$1\|\|viewname as v from pg_views where definition ~* $2 -- source: POST /v1/projects/:ref/database/query -- user: scoped_pat:581e321e-4b32-4d3c-b0b7-202c9adb81f1 -- date: 2026-11-24T21:06:16.238Z` |
| postgres | ~60 | ~10.4k | 185.77 | `with x as (select c.relname as t, btrim(array_to_string(xpath($1, query_to_xml($2 \|\| c.relname \|\| $3, $4, $5, $6)), $7))::int as n from pg_class c join pg_namespace ns on ns.oid=c.relnamespace where ns.nspname=$8 and c.r` |


## Conexões
| usuário | estado | n |
|---|---|---|
| authenticator | idle | 11 |
| pgbouncer | idle | 2 |
| postgres | active | 1 |
| postgres | idle | 1 |
| supabase_admin | active | 1 |
| supabase_admin | idle | 8 |
| supabase_admin |  | 1 |
| supabase_auth_admin | idle | 1 |
