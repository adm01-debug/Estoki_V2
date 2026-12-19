CREATE OR REPLACE FUNCTION public.webhook_event_marcar_processado(p_id uuid, p_status text, p_erro text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_linha public.webhook_events;
begin
  update public.webhook_events
     set status = p_status,
         erro = p_erro,
         processado_em = now(),
         tentativas = tentativas + 1
   where id = p_id
  returning * into v_linha;

  if v_linha.id is null then
    return jsonb_build_object('encontrado', false);
  end if;

  return jsonb_build_object(
    'encontrado', true,
    'id', v_linha.id,
    'status', v_linha.status,
    'tentativas', v_linha.tentativas
  );
end $function$
