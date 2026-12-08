#!/usr/bin/env bash
# Le, somente leitura, as relacoes que apontam para public.profiles e auth.users.
# Nao grava, nao altera: so responde quantas sao, qual a regra de exclusao de cada uma
# e se algum profile ficou sem usuario correspondente no auth.
set -euo pipefail

TOKEN="${SUPABASE_ACCESS_TOKEN:?}"
REF="${SB_REF:-ookjbflsnoefnsixrspc}"
SUMMARY="${GITHUB_STEP_SUMMARY:-}"

# Um unico json_build_object evita N idas a API e devolve tudo num contrato estavel.
# `nome` (e nao `constraint`) porque CONSTRAINT e palavra reservada e quebra o ORDER BY.
read -r -d '' SQL <<'SQL' || true
with fk as (
  select c.conrelid::regclass::text as tabela,
         c.conname as nome,
         a.attname as coluna,
         c.confrelid::regclass::text as alvo,
         case c.confdeltype
           when 'a' then 'NO_ACTION'
           when 'r' then 'RESTRICT'
           when 'c' then 'CASCADE'
           when 'n' then 'SET_NULL'
           when 'd' then 'SET_DEFAULT'
         end as on_delete
  from pg_constraint c
  join unnest(c.conkey) k(attnum) on true
  join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.attnum
  where c.contype = 'f'
    and c.confrelid in ('public.profiles'::regclass, 'auth.users'::regclass)
)
select json_build_object(
  'total', (select count(*) from fk),
  'com_regra', (select count(*) from fk where on_delete in ('CASCADE','SET_NULL','SET_DEFAULT')),
  'sem_regra', (select count(*) from fk where on_delete in ('NO_ACTION','RESTRICT')),
  'por_regra', (select json_object_agg(on_delete, n) from
                 (select on_delete, count(*) n from fk group by 1) s),
  'por_alvo', (select json_object_agg(alvo, n) from
                (select alvo, count(*) n from fk group by 1) s),
  'detalhe', (select json_agg(fk order by tabela, nome) from fk),
  'profiles_total', (select count(*) from public.profiles),
  'profiles_sem_usuario', (select count(*) from public.profiles p
                            where not exists (select 1 from auth.users u where u.id = p.id))
) as r;
SQL

body=$(jq -nc --arg q "$SQL" '{query:$q}')
resp=$(curl -sS --fail-with-body -X POST \
  "https://api.supabase.com/v1/projects/$REF/database/query/read-only" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  --data-binary "$body")

echo "$resp" | jq -e . >/dev/null || { echo "resposta nao e JSON: ${resp:0:300}"; exit 1; }

# `.r` e a coluna do json_build_object; o fallback cobre resposta achatada pela API.
echo "$resp" | jq -c '.[0].r // .[0] // .' > fk-perfis.json

resumo=$(echo "$resp" | jq '.[0].r // .[0] // . | {total, com_regra, sem_regra, por_regra, por_alvo, profiles_total, profiles_sem_usuario}')

echo "$resumo"
echo "$resumo" | jq -r '"sem regra de exclusao: \(.sem_regra) de \(.total) relacoes; profiles sem usuario no auth: \(.profiles_sem_usuario)"'

if [ -z "$SUMMARY" ]; then
  echo "(GITHUB_STEP_SUMMARY ausente: resumo so no stdout)"
  exit 0
fi

{
  echo "### Relacoes que apontam para profiles/auth.users"
  echo
  echo '```json'
  echo "$resumo"
  echo '```'
  echo
  echo "### Detalhe por relacao"
  echo
  echo "| tabela | coluna | alvo | on_delete |"
  echo "|---|---|---|---|"
  echo "$resp" | jq -r '.[0].r // .[0] // . | .detalhe[] | "| \(.tabela) | \(.coluna) | \(.alvo) | \(.on_delete) |"'
} >> "$SUMMARY"