# Métricas (voláteis — mudam sem alteração de schema)

Valores aproximados de propósito, para não gerar commits a cada coleta. Fora de `snapshot.json`; o bruto está em `stats.json`.

## Banco

| métrica | valor |
|---|---|
| tamanho | 46.7 MB |
| schema public | 29.2 MB |


## Tabelas (ordenadas por tamanho)

| tabela | linhas (~) | total | heap | índices | linhas mortas (~) | seq scans (~) | idx scans (~) | último autovacuum |
|---|---|---|---|---|---|---|---|---|
| public.produtos | ~21k | 21.3 MB | 15.2 MB | 6.0 MB | ~4k | ~540 | ~3.2k | 2026-12-03 |
| public.alertas_historico | ~500 | 488.0 KB | 200.0 KB | 256.0 KB | ~20 | ~350 | ~180 |  |
| public.rastreamento_historico | ~500 | 288.0 KB | 80.0 KB | 176.0 KB | 1 | ~170 | ~170 |  |
| public.audit_log | ~70 | 280.0 KB | 56.0 KB | 192.0 KB | ~30 | ~290 | ~70 |  |
| public.tarefas | ~70 | 264.0 KB | 32.0 KB | 192.0 KB | 3 | ~100 | ~740 | 2026-11-22 |
| public.posicoes_estoque | ~160 | 256.0 KB | 40.0 KB | 176.0 KB | 2 | ~130 | ~1k | 2026-11-22 |
| public.lotes | ~40 | 240.0 KB | 24.0 KB | 176.0 KB | 2 | ~170 | ~770 | 2026-11-22 |
| public.inventario_contagens | ~40 | 192.0 KB | 8.0 KB | 176.0 KB | 0 | ~260 | 4 |  |
| public.notificacoes | ~30 | 192.0 KB | 8.0 KB | 176.0 KB | ~10 | ~260 | ~240 |  |
| public.locations | ~380 | 176.0 KB | 88.0 KB | 56.0 KB | 0 | ~180 | ~70 |  |
| public.eventos_triagem | ~10 | 160.0 KB | 8.0 KB | 144.0 KB | 0 | ~380 | ~50 |  |
| public.ajustes_estoque | 4 | 144.0 KB | 8.0 KB | 128.0 KB | ~20 | ~290 | 0 |  |
| public.orders | 5 | 144.0 KB | 8.0 KB | 128.0 KB | ~20 | ~290 | 9 |  |
| public.serial_numbers | ~20 | 136.0 KB | 8.0 KB | 120.0 KB | 0 | ~230 | 2 |  |
| public.products | ~20 | 128.0 KB | 16.0 KB | 80.0 KB | ~30 | ~140 | 0 |  |
| public.armazens | 4 | 112.0 KB | 8.0 KB | 96.0 KB | 0 | ~350 | ~1.1k |  |
| public.db_health_snapshots | ~320 | 112.0 KB | 32.0 KB | 56.0 KB | 1 | ~130 | ~320 |  |
| public.ocorrencias_perda | ~20 | 112.0 KB | 8.0 KB | 96.0 KB | 0 | ~230 | 2 |  |
| public.tenant_members | 7 | 112.0 KB | 8.0 KB | 64.0 KB | 2 | ~162.7k | ~40 | 2026-11-22 |
| public.estoque_posicao | 6 | 104.0 KB | 8.0 KB | 96.0 KB | ~20 | ~14.5k | ~1.5k |  |
| public.user_roles | 2 | 104.0 KB | 8.0 KB | 64.0 KB | 9 | ~940 | ~22.9k | 2026-11-22 |
| public.aprovacoes_movimentacao | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~230 | 2 |  |
| public.checkpoints_zona | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~230 | 2 |  |
| public.clientes | 6 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~310 | 0 |  |
| public.inspecoes_qualidade | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~240 | 2 |  |
| public.inventario_ciclos | ~10 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~240 | 0 |  |
| public.inventory_lots | 5 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~230 | 1 |  |
| public.login_logs | 0 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~70 | 0 |  |
| public.romaneio_itens | ~40 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~230 | ~80 |  |
| public.romaneios | ~20 | 96.0 KB | 8.0 KB | 80.0 KB | 0 | ~260 | 5 |  |
| public.role_permissions | ~60 | 88.0 KB | 8.0 KB | 80.0 KB | 0 | ~160 | 0 |  |
| public.custodia_transferencias | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~230 | 5 |  |
| public.entity_versions | 0 | 80.0 KB | 8.0 KB | 64.0 KB | 1 | ~80 | ~10 |  |
| public.feature_flags | ~10 | 80.0 KB | 8.0 KB | 64.0 KB | ~10 | ~50 | ~10 |  |
| public.ondas_separacao | ~10 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~240 | 2 |  |
| public.posicao_status_log | ~80 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~240 | 0 |  |
| public.quality_inspections | 1 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~240 | 0 |  |
| public.reorder_suggestions | 1 | 80.0 KB | 8.0 KB | 64.0 KB | ~30 | ~250 | 1 |  |
| public.trocas_devolucoes | ~30 | 80.0 KB | 16.0 KB | 32.0 KB | 0 | ~230 | 0 |  |
| public.xp_historico | ~30 | 80.0 KB | 8.0 KB | 64.0 KB | 0 | ~240 | 0 |  |
| public.conquistas_usuarios | 4 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~240 | 0 |  |
| public.gamificacao_usuarios | 6 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~240 | 0 |  |
| public.order_items | ~30 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~230 | 0 |  |
| public.streaks_usuarios | 1 | 72.0 KB | 8.0 KB | 64.0 KB | 0 | ~240 | 0 |  |
| public.alertas_config | 0 | 64.0 KB | 8.0 KB | 48.0 KB | 8 | ~230 | ~80 |  |
| public.categorias | 8 | 64.0 KB | 8.0 KB | 48.0 KB | 1 | ~240 | 0 |  |
| public.conquistas_definicoes | 7 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~230 | 0 |  |
| public.fornecedor_scores | 5 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~230 | 0 |  |
| public.metricas_dashboard | ~10 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~240 | ~20 |  |
| public.metricas_operacionais | ~30 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~230 | 9 |  |
| public.nfe_documents | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~240 | 0 |  |
| public.nfe_items | 1 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~230 | 0 |  |
| public.permissions | ~30 | 64.0 KB | 8.0 KB | 48.0 KB | 0 | ~120 | 0 |  |
| public.agv_missions | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~170 | ~70 |  |
| public.eventos_picking | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~170 | ~110 |  |
| public.inventario_config | 0 | 56.0 KB | 8.0 KB | 48.0 KB | 0 | ~170 | ~70 |  |
| public.recuperacao_materiais | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~170 | ~70 |  |
| public.setores_checkpoint | 0 | 56.0 KB | 0 B | 48.0 KB | 0 | ~170 | ~70 |  |
| public.agv_devices | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~160 | ~60 |  |
| public.desafios_diarios | ~30 | 48.0 KB | 8.0 KB | 32.0 KB | ~20 | ~240 | 0 |  |
| public.gamificacao_loja | 4 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~230 | 0 |  |
| public.integration_logs | 9 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~230 | 0 |  |
| public.metas_kpi | 7 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~230 | 0 |  |
| public.profiles | 7 | 48.0 KB | 8.0 KB | 32.0 KB | ~10 | ~110 | ~1.2k |  |
| public.receivings | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~170 | ~60 |  |
| public.relatorios_agendados | ~20 | 48.0 KB | 8.0 KB | 32.0 KB | 0 | ~240 | 0 |  |
| public.stock_movements | 0 | 48.0 KB | 0 B | 40.0 KB | 0 | ~170 | ~120 |  |
| public.tenants | 1 | 48.0 KB | 8.0 KB | 32.0 KB | ~50 | ~130.2k | 2 |  |
| public.comprovantes_entrega | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~170 | ~90 |  |
| public.desafios_usuarios | 0 | 40.0 KB | 0 B | 40.0 KB | 0 | ~160 | ~70 |  |
| public.ip_whitelist | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~70 | 9 |  |
| public.job_queue | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~70 | 9 |  |
| public.pagamentos | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~20 | 0 |  |
| public.receiving_items | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~160 | ~60 |  |
| public.stock_alerts | 0 | 40.0 KB | 8.0 KB | 24.0 KB | 2 | ~180 | ~60 |  |
| public.user_devices | 0 | 40.0 KB | 0 B | 32.0 KB | 0 | ~70 | 0 |  |
| public.gamificacao_transacoes | 0 | 32.0 KB | 0 B | 32.0 KB | 0 | ~160 | ~70 |  |
| public.geo_whitelist | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~70 | 9 |  |
| public.login_attempts | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~70 | 7 |  |
| public.passkey_credentials | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~70 | 3 |  |
| public.password_reset_requests | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~70 | ~20 |  |
| public.produtividade_operador | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~160 | ~70 |  |
| public.produtos_sync_estado | 1 | 32.0 KB | 8.0 KB | 16.0 KB | 8 | ~560 | ~530 |  |
| public.purchase_orders | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~160 | ~60 |  |
| public.query_telemetry | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~70 | 1 |  |
| public.regras_ponto_pedido | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~160 | ~60 |  |
| public.shipments | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~170 | ~60 |  |
| public.system_settings | 0 | 32.0 KB | 0 B | 24.0 KB | 0 | ~190 | ~90 |  |
| public.analytics_events | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~70 | 9 |  |
| public.lot_movements | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~160 | ~60 |  |
| public.pick_orders | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~170 | ~120 |  |
| public.putaway_orders | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~160 | ~60 |  |
| public.saved_filters | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~160 | ~60 |  |
| public.streaks_historico | 0 | 24.0 KB | 0 B | 24.0 KB | 0 | ~160 | ~70 |  |
| public.suppliers | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~210 | ~60 |  |
| public.webauthn_challenges | 0 | 24.0 KB | 0 B | 16.0 KB | 0 | ~70 | 0 |  |


## Índices nunca usados (candidatos a remoção; ignore PK/UNIQUE)

| índice | tabela | tamanho |
|---|---|---|
| idx_produtos_barcode | public.produtos | 160.0 KB |
| idx_produtos_nome | public.produtos | 1.6 MB |
| idx_produtos_sku | public.produtos | 672.0 KB |


## Storage

| bucket | objetos (~) | tamanho |
|---|---|---|
| backups | 1 | 161.7 KB |


## Auth (agregados)

| métrica | valor |
|---|---|
| usuários (~) | 8 |
| confirmados (~) | 8 |
| criados últimos 30d (~) | 1 |

| provider | usuários (~) |
|---|---|
| email | 7 |
| google | 1 |


## Consultas mais custosas (pg_stat_statements, desde o último reset)
| role | chamadas (~) | total ms (~) | média ms | query |
|---|---|---|---|---|
| postgres | 2 | ~82k | 41019.38 | `SELECT table_schema AS schema, table_name AS "table", column_name AS "column", grantee, string_agg(privilege_type, $1 ORDER BY privilege_type) AS privileges FROM information_schema.column_privileges cp WHERE grantee NOT ` |
| service_role | ~670 | ~43.6k | 65.23 | `WITH pgrst_source AS (INSERT INTO "public"."produtos"("barcode", "descricao", "fornecedor_principal", "nome", "peso_unitario", "sku", "unidade", "volume_unitario") SELECT "pgrst_body"."barcode", "pgrst_body"."descricao",` |
| postgres | ~80 | ~35.1k | 417.48 | `select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname=$1 and exists (select $2 from pg_policies pol where pol.schemaname=$3 and ((coalesce(pol.qual,$4) like $5\|\|p.proname\|\|$6) or (co` |
| authenticator | ~110 | ~32.4k | 286.94 | `SELECT name FROM pg_timezone_names` |
| anon | ~36.2k | ~27.9k | 0.77 | `WITH pgrst_source AS (SELECT pgrst_call.pgrst_scalar FROM (SELECT "public"."current_tenant_id"() pgrst_scalar) pgrst_call) SELECT $3::bigint AS total_result_set, $4 AS page_total, coalesce(json_agg(_postgrest_t.pgrst_sca` |
| postgres | ~350 | ~25.6k | 72.36 | `select public.check_db_alert_thresholds($1, $2) as result` |
| postgres | ~480 | ~19.3k | 40.42 | `select net.http_post( url := $1, headers := jsonb_build_object( $2, $3, $4, (select decrypted_secret from vault.decrypted_secrets where name = $5) ), body := $6::jsonb, timeout_milliseconds := $7 )` |
| authenticator | ~110 | ~15.9k | 140.87 | `WITH -- Recursively get the base types of domains base_types AS ( WITH RECURSIVE recurse AS ( SELECT oid, typbasetype, typnamespace AS base_namespace, COALESCE(NULLIF(typbasetype, $2), oid) AS base_type FROM pg_type UNIO` |
| postgres | ~120 | ~12.4k | 105.65 | `select schemaname\|\|$1\|\|viewname as v from pg_views where definition ~* $2 -- source: POST /v1/projects/:ref/database/query -- user: scoped_pat:581e321e-4b32-4d3c-b0b7-202c9adb81f1 -- date: 2026-11-24T21:06:16.238Z` |
| postgres | ~60 | ~10.4k | 185.77 | `with x as (select c.relname as t, btrim(array_to_string(xpath($1, query_to_xml($2 \|\| c.relname \|\| $3, $4, $5, $6)), $7))::int as n from pg_class c join pg_namespace ns on ns.oid=c.relnamespace where ns.nspname=$8 and c.r` |
| anon | ~111.3k | ~8.2k | 0.07 | `select set_config('?', $1, true), set_config($2, $3, true), set_config('?', $4, true), set_config('?', $5, true), set_config('?', $6, true), set_config('?', $7, true)` |
| pgbouncer | ~580 | ~7.9k | 13.66 | `SELECT * FROM pgbouncer.get_auth($1)` |
| postgres | ~1.3k | ~7k | 5.43 | `WITH rows AS ( SELECT id FROM net.http_request_queue ORDER BY id LIMIT $1 ) DELETE FROM net.http_request_queue q USING rows WHERE q.id = rows.id RETURNING q.id, q.method, q.url, timeout_milliseconds, array(select key \|\| ` |
| authenticator | ~110 | ~6.6k | 61.12 | `WITH -- Recursively get the base types of domains base_types AS ( WITH RECURSIVE recurse AS ( SELECT oid, typbasetype, typnamespace AS base_namespace, COALESCE(NULLIF(typbasetype, $3), oid) AS base_type FROM pg_type UNIO` |
| postgres | ~60 | ~5.9k | 97.55 | `select json_build_object($1,(select count(distinct tenant_id) from public.produtos),$2,(select count(distinct tenant_id) from public.tarefas),$3,(select count(distinct tenant_id) from public.clientes),$4,(select count(di` |


## Conexões
| usuário | estado | n |
|---|---|---|
| authenticator | idle | 4 |
| pgbouncer | idle | 2 |
| postgres | active | 1 |
| postgres | idle | 1 |
| supabase_admin | idle | 2 |
| supabase_admin |  | 1 |
