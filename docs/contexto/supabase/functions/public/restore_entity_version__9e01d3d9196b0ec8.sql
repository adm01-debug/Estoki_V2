CREATE OR REPLACE FUNCTION public.restore_entity_version(p_entity_type text, p_entity_id uuid, p_version_number integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  v_dados    jsonb;
  v_colunas  text;
  v_afetadas integer;
  v_allow    text[] := array['produtos'];
begin
  if auth.uid() is null then
    raise exception 'sessao obrigatoria' using errcode = '42501';
  end if;

  if not (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    or public.has_role(auth.uid(), 'supervisor'::public.app_role)
  ) then
    raise exception 'restaurar versao exige admin ou supervisor' using errcode = '42501';
  end if;

  if not (p_entity_type = any (v_allow)) then
    raise exception 'restauracao nao habilitada para %', p_entity_type using errcode = '22023';
  end if;

  select data
    into v_dados
    from public.entity_versions
   where entity_type = p_entity_type
     and entity_id = p_entity_id
     and version_number = p_version_number
     and tenant_id = public.effective_tenant_id();

  if v_dados is null then
    raise exception 'versao nao encontrada' using errcode = 'P0002';
  end if;

  select string_agg(quote_ident(c.column_name), ', ' order by c.ordinal_position)
    into v_colunas
    from information_schema.columns c
   where c.table_schema = 'public'
     and c.table_name = p_entity_type
     and c.column_name not in ('id', 'tenant_id', 'created_at')
     and v_dados ? c.column_name;

  if v_colunas is null then
    raise exception 'versao sem colunas restauraveis' using errcode = '22023';
  end if;

  -- Marca a transacao para o trigger classificar a versao gerada como 'restore'.
  perform set_config('app.versao_restaurada', 'true', true);

  execute format(
    'update public.%I t set (%s) = (select %s from jsonb_populate_record(null::public.%I, $1)) '
    'where t.id = $2 and t.tenant_id = public.effective_tenant_id()',
    p_entity_type, v_colunas, v_colunas, p_entity_type
  ) using v_dados, p_entity_id;

  get diagnostics v_afetadas = row_count;

  perform set_config('app.versao_restaurada', 'false', true);

  if v_afetadas = 0 then
    raise exception 'registro inexistente ou fora do seu tenant' using errcode = 'P0002';
  end if;

  return v_dados;
end
$function$
