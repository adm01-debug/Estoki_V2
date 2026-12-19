CREATE OR REPLACE FUNCTION public.get_automacoes_saude()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_http jsonb;
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'Acesso restrito a administradores';
  end if;

  with jobs_http as (
    select c.jobid
      from cron.job c
     where c.active
       and c.command ilike '%net.http_post%'
  ),
  execucoes as (
    select d.jobid, d.start_time
      from cron.job_run_details d
      join jobs_http j on j.jobid = d.jobid
     where d.start_time > now() - interval '6 hours'
  ),
  casadas as (
    select e.jobid, e.start_time, h.status_code, h.timed_out, h.error_msg, h.content
      from execucoes e
      cross join lateral (
        select r.status_code, r.timed_out, r.error_msg, r.content
          from net._http_response r
         where r.created >= e.start_time
           and r.created < e.start_time + interval '3 minutes'
         order by r.created
         limit 1
      ) h
     where not exists (
       select 1
         from execucoes o
        where o.jobid <> e.jobid
          and o.start_time > e.start_time - interval '3 minutes'
          and o.start_time < e.start_time + interval '3 minutes'
     )
  )
  select coalesce(jsonb_object_agg(s.jobid::text, s.info), '{}'::jsonb)
    into v_http
    from (
      select c.jobid,
             jsonb_build_object(
               'ultimo_status',
                 (array_agg(coalesce(c.status_code, 0) order by c.start_time desc))[1],
               'ultimo_em', max(c.start_time),
               'ultimo_erro',
                 (array_agg(
                    case
                      when c.status_code is null or c.status_code >= 400 or c.timed_out
                        then left(coalesce(c.error_msg, c.content, ''), 200)
                    end
                    order by c.start_time desc
                  ))[1],
               'falhas', count(*) filter (
                 where c.status_code is null or c.status_code >= 400 or c.timed_out
               ),
               'execucoes', count(*)
             ) as info
        from casadas c
       group by c.jobid
    ) s;

  return jsonb_build_object(
    'crons', coalesce((
      select jsonb_agg(j)
      from (
        select jsonb_build_object(
          'jobid', c.jobid,
          'jobname', c.jobname,
          'schedule', c.schedule,
          'ultima_execucao', (
            select max(d.start_time) from cron.job_run_details d where d.jobid = c.jobid
          ),
          'ultimo_status', (
            select d.status from cron.job_run_details d
            where d.jobid = c.jobid
            order by d.start_time desc
            limit 1
          ),
          'falhas_48h', (
            select count(*) from cron.job_run_details d
            where d.jobid = c.jobid
              and d.status = 'failed'
              and d.start_time > now() - interval '48 hours'
          ),
          'http', v_http -> c.jobid::text
        ) as j
        from cron.job c
        where c.active
        order by c.jobid
      ) s
    ), '[]'::jsonb),
    'catalogo', (
      select jsonb_build_object(
        'produtos', (select count(*) from public.produtos),
        'cursor_ate', e.origem_atualizada_ate,
        'cursor_sku', e.origem_sku,
        'ultima_execucao', e.ultima_execucao,
        'ultima_duracao_ms', e.ultima_duracao_ms,
        'ultimo_resultado', e.ultimo_resultado
      )
      from public.produtos_sync_estado e
      where e.id
    ),
    'gerado_em', now()
  );
end;
$function$
