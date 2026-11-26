-- diagnostico temporario: quantas passkeys existem em producao (= risco de fixar WEBAUTHN_RP_ID)
do $diag$
declare
  v_qtd bigint;
  v_users bigint;
begin
  select count(*) into v_qtd from public.passkey_credentials;
  select count(distinct user_id) into v_users from public.passkey_credentials;
  raise exception 'PASSKEY credenciais=% usuarios=%', v_qtd, v_users;
end
$diag$;
