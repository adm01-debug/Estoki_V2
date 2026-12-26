CREATE OR REPLACE FUNCTION public.sync_posicao_status_por_saldo()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_pos uuid;
  v_novo public.status_posicao;
begin
  for v_pos in
    select distinct x
      from unnest(array[
        case when tg_op <> 'INSERT' then old.posicao_id end,
        case when tg_op <> 'DELETE' then new.posicao_id end
      ]) as x
     where x is not null
  loop
    v_novo := case
      when exists (
        select 1 from public.estoque_posicao e
         where e.posicao_id = v_pos and e.quantidade > 0
      ) then 'ocupado'::public.status_posicao
      else 'livre'::public.status_posicao
    end;

    update public.posicoes_estoque p
       set status = v_novo
     where p.id = v_pos
       and p.status in ('livre', 'ocupado')
       and p.status is distinct from v_novo;
  end loop;
  return null;
end;
$function$
