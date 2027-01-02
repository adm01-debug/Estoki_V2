CREATE OR REPLACE FUNCTION public.ocorrencia_ja_resolvida(p_ocorrencia_id text)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.rastreamento_historico h
     where h.detalhes ->> 'ocorrencia_id' = p_ocorrencia_id and h.detalhes ? 'desfecho'
       and h.created_at >= coalesce((select max(o.ocorrido_em) from public.outbox o
                                      where o.tipo = 'ocorrencia.aberta'
                                        and o.dados ->> 'ocorrencia_id' = p_ocorrencia_id), '-infinity'));
$function$
