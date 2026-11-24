#!/usr/bin/env bash
# Consulta read-only no Postgres de produ??o via Management API para responder
# com dado real, n?o com infer?ncia:
#   - as RPCs de picking existem no schema public?
#   - anon e authenticated t?m EXECUTE nelas?
#   - system_settings tem linhas e RLS?
set +e

TOKEN="${SUPABASE_ACCESS_TOKEN:?}"
SB_URL="${SB_URL:?}"
REF="${SB_URL#https://}"
REF="${REF%%.supabase.co*}"
echo "== projeto: $REF =="

q() {
  local label="$1" sql="$2"
  echo "===== $label ====="
  local body
  body=$(jq -nc --arg q "$sql" '{query:$q}')
  curl -s -X POST "https://api.supabase.com/v1/projects/$REF/database/query" \
    -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
    --data-binary "$body" | head -c 1200
  echo
}

q "RPCs de picking no catalogo" "select p.proname, pg_get_function_identity_arguments(p.oid) as args, p.prosecdef as security_definer from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('iniciar_tarefa_picking','concluir_tarefa_picking') order by 1"

q "EXECUTE por role" "select has_function_privilege('anon','public.iniciar_tarefa_picking(uuid)','EXECUTE') as anon_iniciar, has_function_privilege('authenticated','public.iniciar_tarefa_picking(uuid)','EXECUTE') as auth_iniciar, has_function_privilege('anon','public.concluir_tarefa_picking(uuid,numeric,text)','EXECUTE') as anon_concluir, has_function_privilege('authenticated','public.concluir_tarefa_picking(uuid,numeric,text)','EXECUTE') as auth_concluir"

q "Registros em system_settings" "select count(*) as linhas from public.system_settings"

q "RLS em system_settings" "select relrowsecurity as rls_on, (select count(*) from pg_policies where schemaname='public' and tablename='system_settings') as policies from pg_class where oid='public.system_settings'::regclass"

q "Usuarios e admins" "select (select count(*) from auth.users) as usuarios, (select count(*) from public.user_roles where role='admin') as admins"

q "Tarefas de picking existentes" "select count(*) as tarefas, count(*) filter (where status in ('pendente','PENDENTE')) as pendentes from public.tarefas_picking"
