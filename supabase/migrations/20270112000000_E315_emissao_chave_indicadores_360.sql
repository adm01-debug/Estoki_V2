-- E315 — emissao da chave de leitura da porta indicadores-360.
--
-- A tabela public.indicadores_360_chaves guarda so o hash sha256 (20270108000000). Nao existia
-- como emitir a chave: em 31/12/2026 a tabela tinha 0 linhas, entao o Promo 360 nao conseguia
-- entrar na porta e os indicadores nunca saiam do Estoki.
--
-- Esta funcao e o unico caminho de emissao. Ela GERA a chave, grava o HASH e devolve a chave em
-- texto UMA UNICA VEZ, na resposta da chamada. Depois disso a chave nao pode ser lida por
-- ninguem: nem admin, nem service_role (na tabela so existe o hash, sem versao reversivel).
--
-- Quem pode emitir: admin do tenant (has_role admin) ou service_role. Sessao comum nao passa.
-- Revogar: ativo = false. A chave deixa de valer na hora, sem apagar o registro.
--
-- Idempotente: pode aplicar de novo.

create or replace function public.indicadores_360_chave_emitir(
  p_nome       text,
  p_empresa_id text default null,
  p_expira_em  timestamptz default null,
  p_tenant_id  uuid default null
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_chave  text;
  v_tenant uuid;
  v_id     uuid;
begin
  -- Quem emite: service_role (integracao) ou admin do tenant.
  if coalesce(auth.role(), '') <> 'service_role'
     and not public.has_role(auth.uid(), 'admin'::public.app_role) then
    raise exception 'so_admin_emite_chave_indicadores_360' using errcode = '42501';
  end if;

  if p_nome is null or btrim(p_nome) = '' then
    raise exception 'nome_da_chave_vazio' using errcode = '22023';
  end if;

  v_tenant := coalesce(p_tenant_id, public.effective_tenant_id());

  -- 32 bytes de entropia, em hexadecimal: 64 caracteres. Quem consome guarda como segredo.
  v_chave := encode(extensions.gen_random_bytes(32), 'hex');

  insert into public.indicadores_360_chaves (nome, empresa_id, chave_hash, expira_em, tenant_id)
  values (btrim(p_nome), nullif(btrim(coalesce(p_empresa_id, '')), ''),
          encode(extensions.digest(v_chave, 'sha256'), 'hex'), p_expira_em, v_tenant)
  returning id into v_id;

  -- Aviso no proprio log do banco: a chave circulou e precisa ser entregue por canal seguro.
  raise log 'indicadores_360: chave % emitida para % (tenant %)', v_id, btrim(p_nome), v_tenant;

  return jsonb_build_object(
    'id', v_id,
    'nome', btrim(p_nome),
    'empresa_id', nullif(btrim(coalesce(p_empresa_id, '')), ''),
    'tenant_id', v_tenant,
    'expira_em', p_expira_em,
    -- Unica vez que este valor aparece. Nao fica gravado em lugar nenhum.
    'chave', v_chave,
    'aviso', 'guarde agora: esta chave nao pode ser lida de novo'
  );
end $fn$;

comment on function public.indicadores_360_chave_emitir(text, text, timestamptz, uuid) is
  'Emite uma chave de leitura da porta indicadores-360. Grava so o hash e devolve a chave uma vez. Admin do tenant ou service_role.';

revoke all on function public.indicadores_360_chave_emitir(text, text, timestamptz, uuid) from public, anon;
grant execute on function public.indicadores_360_chave_emitir(text, text, timestamptz, uuid) to authenticated, service_role;

-- Revogar sem apagar: mantem o historico de quem teve acesso.
create or replace function public.indicadores_360_chave_revogar(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_nome text;
begin
  if coalesce(auth.role(), '') <> 'service_role'
     and not public.has_role(auth.uid(), 'admin'::public.app_role) then
    raise exception 'so_admin_revoga_chave_indicadores_360' using errcode = '42501';
  end if;

  update public.indicadores_360_chaves
     set ativo = false
   where id = p_id
  returning nome into v_nome;

  if v_nome is null then
    raise exception 'chave_nao_encontrada' using errcode = 'P0002';
  end if;

  return jsonb_build_object('id', p_id, 'nome', v_nome, 'ativo', false);
end $fn$;

comment on function public.indicadores_360_chave_revogar(uuid) is
  'Desliga uma chave da porta indicadores-360 sem apagar o registro. Admin do tenant ou service_role.';

revoke all on function public.indicadores_360_chave_revogar(uuid) from public, anon;
grant execute on function public.indicadores_360_chave_revogar(uuid) to authenticated, service_role;