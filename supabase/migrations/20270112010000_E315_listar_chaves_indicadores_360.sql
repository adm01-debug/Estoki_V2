-- E315 — listar as chaves da porta indicadores-360 sem expor o segredo.
--
-- A tabela public.indicadores_360_chaves guarda so o hash (20270108000000) e nao tem leitura por
-- PostgREST. A 20270112000000 criou emitir e revogar; faltava a tela conseguir LISTAR o que ja foi
-- emitido, para o admin revogar sem adivinhar o id. Esta funcao devolve nome, empresa, se esta ativa
-- e as datas — nunca chave_hash.
--
-- Quem pode listar: admin do tenant ou service_role, igual a emissao.
-- Idempotente: pode aplicar de novo.

create or replace function public.indicadores_360_chaves_listar(p_tenant_id uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_tenant uuid;
  v_itens  jsonb;
begin
  if coalesce(auth.role(), '') <> 'service_role'
     and not public.has_role(auth.uid(), 'admin'::public.app_role) then
    raise exception 'so_admin_lista_chaves_indicadores_360' using errcode = '42501';
  end if;

  v_tenant := coalesce(p_tenant_id, public.effective_tenant_id());

  select coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id,
           'nome', c.nome,
           'empresa_id', c.empresa_id,
           'ativo', c.ativo,
           'expira_em', c.expira_em,
           'criado_em', c.criado_em
         ) order by c.criado_em desc), '[]'::jsonb)
    into v_itens
    from public.indicadores_360_chaves c
   where c.tenant_id = v_tenant;

  return jsonb_build_object('itens', v_itens);
end $fn$;

comment on function public.indicadores_360_chaves_listar(uuid) is
  'Lista as chaves da porta indicadores-360 do tenant sem expor o segredo. Admin do tenant ou service_role.';

revoke all on function public.indicadores_360_chaves_listar(uuid) from public, anon;
grant execute on function public.indicadores_360_chaves_listar(uuid) to authenticated, service_role;