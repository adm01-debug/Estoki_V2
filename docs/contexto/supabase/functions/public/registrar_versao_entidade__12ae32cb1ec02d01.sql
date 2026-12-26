CREATE OR REPLACE FUNCTION public.registrar_versao_entidade()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
  v_numero    integer;
  v_diff      jsonb;
  v_tentativa integer := 0;
  v_autor     uuid := auth.uid();
  v_tenant    uuid;
  v_tipo      text;
begin
  -- Replicacao do catalogo (service_role) e migrations rodam sem auth.uid(): nao versionam.
  if v_autor is null then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    select jsonb_object_agg(o.key, jsonb_build_object('old', o.value, 'new', n.value))
      into v_diff
      from jsonb_each(to_jsonb(old)) o
      join jsonb_each(to_jsonb(new)) n on n.key = o.key
     where o.value is distinct from n.value
       and o.key not in ('updated_at', 'created_at');

    -- UPDATE que nao mudou nada nao gera versao (evita ruido de save sem edicao).
    if v_diff is null then
      return new;
    end if;
  end if;

  v_tenant := coalesce(
    nullif(to_jsonb(new) ->> 'tenant_id', '')::uuid,
    public.effective_tenant_id(),
    public.default_tenant_id()
  );

  if v_tenant is null then
    return new;
  end if;

  if coalesce(current_setting('app.versao_restaurada', true), '') = 'true' then
    v_tipo := 'restore';
  elsif tg_op = 'INSERT' then
    v_tipo := 'create';
  else
    v_tipo := 'update';
  end if;

  -- unique (entity_type, entity_id, version_number) pode colidir com outra sessao editando
  -- o mesmo registro; recalcula e tenta de novo.
  loop
    v_tentativa := v_tentativa + 1;

    select coalesce(max(version_number), 0) + 1
      into v_numero
      from public.entity_versions
     where entity_type = tg_table_name
       and entity_id = new.id;

    begin
      insert into public.entity_versions (
        tenant_id, entity_type, entity_id, version_number,
        data, diff, changed_by, change_type, change_summary
      ) values (
        v_tenant, tg_table_name, new.id, v_numero,
        to_jsonb(new), v_diff, v_autor, v_tipo,
        case v_tipo
          when 'create'  then 'Registro criado'
          when 'restore' then 'Versao restaurada'
          else 'Registro atualizado'
        end
      );
      exit;
    exception when unique_violation then
      if v_tentativa >= 5 then
        raise;
      end if;
    end;
  end loop;

  return new;
end
$function$
