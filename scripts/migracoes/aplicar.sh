#!/usr/bin/env bash
# Aplica em producao as migrations do repo que ainda nao estao em
# supabase_migrations.schema_migrations.
#
# Existe porque nenhum workflow do repo rodava `supabase db push`: uma migration commitada
# ficava no git e nunca chegava ao banco — foi o caso de 20261128230000 (move_stock), que
# seguiu quebrada em producao mesmo depois do merge.
#
# Regras:
#   - modo=simular (padrao): apenas LISTA o que aplicaria. Nao escreve nada.
#   - modo=aplicar: exige confirmacao=APLICAR e aplica em ordem lexicografica.
#   - cada arquivo roda dentro de UMA transacao; se falhar, nada daquele arquivo persiste
#     e o script para (nao segue para o proximo).
#   - a versao e registrada em supabase_migrations.schema_migrations com o mesmo formato que
#     a CLI do Supabase usa, para que um `supabase db push` futuro nao repita o arquivo.
set -uo pipefail

MODO="${MODO:-simular}"
CONFIRMACAO="${CONFIRMACAO:-}"
TOKEN="${SUPABASE_ACCESS_TOKEN:?}"
SB_URL="${SB_URL:?}"
REF="${SB_URL#https://}"
REF="${REF%%.supabase.co*}"
DIR="${DIR_MIGRACOES:-supabase/migrations}"

if [ "$MODO" = "aplicar" ] && [ "$CONFIRMACAO" != "APLICAR" ]; then
  echo "::error::modo=aplicar exige confirmacao=APLICAR"
  exit 2
fi

consulta() {
  jq -nc --arg q "$1" '{query:$q}' \
    | curl -sS -o /tmp/_r.json -w '%{http_code}' -X POST "https://api.supabase.com/v1/projects/$REF/database/query" \
        -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" --data-binary @-
}

lista_versao() {
  local code
  code=$(consulta "select version from supabase_migrations.schema_migrations order by version")
  if [ "$code" != "200" ] && [ "$code" != "201" ]; then
    echo "::error::nao foi possivel ler schema_migrations (http $code): $(head -c 300 /tmp/_r.json)" >&2
    return 1
  fi
  jq -r '.[].version // empty' /tmp/_r.json | sed 's/[^0-9]//g'
}

echo "== projeto: $REF | modo: $MODO | dir: $DIR =="
APLICADAS=$(lista_versao) || exit 1
echo "ja aplicadas no banco: $(printf '%s\n' "$APLICADAS" | grep -c . )"

PENDENTES=()
for f in $(ls "$DIR"/*.sql 2>/dev/null | sort); do
  base=$(basename "$f" .sql)
  versao=$(printf '%s' "$base" | sed 's/[^0-9]//g' | cut -c1-14)
  [ -n "$versao" ] || continue
  if printf '%s\n' "$APLICADAS" | grep -qx "$versao"; then continue; fi
  PENDENTES+=("$f")
done

if [ "${#PENDENTES[@]}" -eq 0 ]; then
  echo "nada pendente: repo e banco estao alinhados"
  exit 0
fi

echo "pendentes: ${#PENDENTES[@]}"
printf '  %s\n' "${PENDENTES[@]}"

if [ "$MODO" != "aplicar" ]; then
  echo "modo=simular: nada foi escrito. Use modo=aplicar + confirmacao=APLICAR."
  exit 0
fi

FAIL=0
for f in "${PENDENTES[@]}"; do
  base=$(basename "$f" .sql)
  versao=$(printf '%s' "$base" | sed 's/[^0-9]//g' | cut -c1-14)
  echo "===== aplicando $base ====="
  sql="begin; $(cat "$f")
insert into supabase_migrations.schema_migrations (version, name)
values ('$versao', '$base')
on conflict (version) do nothing; commit;"
  code=$(consulta "$sql")
  if [ "$code" = "200" ] || [ "$code" = "201" ]; then
    echo "ok: $base -> http $code"
  else
    echo "FALHA $base -> http $code: $(head -c 500 /tmp/_r.json)"
    echo "$base" >> /tmp/falhas-migracao.txt
    FAIL=1
    break
  fi
done

if [ "$FAIL" = "1" ]; then
  echo "::error::migration falhou; aplicacao interrompida"
  exit 1
fi
echo "todas as pendentes foram aplicadas"
