CREATE OR REPLACE FUNCTION public.webhook_event_registrar(p_source text, p_external_id text, p_event_type text, p_version text, p_payload jsonb, p_signature_valid boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_id uuid;
  v_duplicado boolean := false;
begin
  insert into public.webhook_events
    (source, external_id, event_type, version, payload, signature_valid)
  values
    (p_source, p_external_id, p_event_type, coalesce(p_version, 'v1'), p_payload, p_signature_valid)
  on conflict (source, external_id) do nothing
  returning id into v_id;

  -- v_id nulo significa conflito, e conflito so acontece com external_id NAO nulo (nulos sao
  -- distintos no indice unico), logo este select nunca precisa tratar `external_id is null`.
  if v_id is null then
    select id into v_id
      from public.webhook_events
     where source = p_source and external_id = p_external_id;
    v_duplicado := true;
  end if;

  return jsonb_build_object('id', v_id, 'duplicado', v_duplicado);
end $function$
