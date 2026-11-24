#!/usr/bin/env bash
# Obt?m um JWT `authenticated` sem depender das credenciais do secret (que est?o
# inv?lidas) para discriminar as tr?s causas poss?veis do 404 PGRST202 nas RPCs:
#   (a) fun??o inexistente no banco
#   (b) fun??o existe, mas sem EXECUTE para o role
#   (c) fun??o existe e tem grant, mas fora do schema cache do PostgREST
set +e

SB_URL="${SB_URL:?}"
SB_ANON="${SB_ANON:?}"

echo "===== auth/settings ====="
curl -s "$SB_URL/auth/v1/settings" -H "apikey: $SB_ANON" | head -c 400
echo

STAMP=$(date +%s)
EMAIL="e2e-diag-${STAMP}@estoki.invalid"
PASS="Diag-${STAMP}-Aa1!"
echo "== signup de usuario descartavel: $EMAIL =="

RAW=$(curl -s -X POST "$SB_URL/auth/v1/signup" \
  -H "apikey: $SB_ANON" -H "Content-Type: application/json" \
  --data-binary "$(jq -nc --arg e "$EMAIL" --arg p "$PASS" '{email:$e,password:$p}')")

AT=$(printf '%s' "$RAW" | jq -r '.access_token // empty' 2>/dev/null)
echo "== signup: token_len=${#AT} =="
if [ -z "$AT" ]; then
  echo "SEM_SESSAO_NO_SIGNUP: $(printf '%s' "$RAW" | head -c 300)"
  echo "== tentativa de login direto =="
  RAW=$(curl -s -X POST "$SB_URL/auth/v1/token?grant_type=password" \
    -H "apikey: $SB_ANON" -H "Content-Type: application/json" \
    --data-binary "$(jq -nc --arg e "$EMAIL" --arg p "$PASS" '{email:$e,password:$p}')")
  AT=$(printf '%s' "$RAW" | jq -r '.access_token // empty' 2>/dev/null)
  echo "== login pos-signup: token_len=${#AT} =="
  if [ -z "$AT" ]; then
    echo "LOGIN_POS_SIGNUP_FALHOU: $(printf '%s' "$RAW" | head -c 300)"
    exit 0
  fi
fi

AUTH=(-H "apikey: $SB_ANON" -H "Authorization: Bearer $AT")

probe() {
  local fn="$1" payload="$2" code
  echo "===== $fn (authenticated) ====="
  code=$(curl -s -o /tmp/b.txt -w '%{http_code}' -X POST "$SB_URL/rest/v1/rpc/$fn" \
    "${AUTH[@]}" -H "Content-Type: application/json" -d "$payload")
  echo "HTTP=$code"
  echo "BODY=$(head -c 400 /tmp/b.txt)"
}

probe iniciar_tarefa_picking '{"p_tarefa_id":"00000000-0000-0000-0000-000000000001"}'
probe concluir_tarefa_picking '{"p_tarefa_id":"00000000-0000-0000-0000-000000000001","p_quantidade":1,"p_codigo_lido":null}'

echo "===== system_settings (authenticated, sem tenant) ====="
code=$(curl -s -o /tmp/s.txt -w '%{http_code}' "$SB_URL/rest/v1/system_settings?select=key&limit=3" "${AUTH[@]}")
echo "HTTP=$code"; echo "BODY=$(head -c 300 /tmp/s.txt)"

echo "===== user_roles (authenticated) ====="
code=$(curl -s -o /tmp/r.txt -w '%{http_code}' "$SB_URL/rest/v1/user_roles?select=role&limit=5" "${AUTH[@]}")
echo "HTTP=$code"; echo "BODY=$(head -c 300 /tmp/r.txt)"

echo "===== limpeza: o usuario $EMAIL precisa ser removido de auth.users ====="
