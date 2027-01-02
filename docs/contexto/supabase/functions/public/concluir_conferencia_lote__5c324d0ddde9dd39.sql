CREATE OR REPLACE FUNCTION public.concluir_conferencia_lote(p_lote_id uuid, p_quantidade integer, p_posicao_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user     uuid := auth.uid();
  v_tenant   uuid := public.effective_tenant_id();
  v_lote     public.lotes%rowtype;
  v_saldo    integer;
  v_lancada  integer;
  v_delta    integer;
  v_falta    integer;
  v_posicao  uuid;
  v_presumida boolean := false;
  v_status   public.status_recebimento;
  r          record;
begin
  -- SECURITY DEFINER nao passa por RLS: papel, unidade e filial sao conferidos aqui.
  if v_user is null or v_tenant is null
     or not (public.has_role(v_user, 'admin')
             or public.has_role(v_user, 'supervisor')
             or public.has_role(v_user, 'operador')) then
    raise exception 'nao autorizado a conferir recebimento' using errcode = '42501';
  end if;
  if p_quantidade is null or p_quantidade < 0 then
    raise exception 'quantidade conferida invalida: %', p_quantidade using errcode = '22023';
  end if;

  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found or v_lote.tenant_id is distinct from v_tenant then
    raise exception 'lote nao encontrado' using errcode = 'P0002';
  end if;
  if v_lote.warehouse_id is not null
     and v_lote.warehouse_id is distinct from public.user_warehouse_id()
     and not public.has_role(v_user, 'admin') then
    raise exception 'lote de outra filial' using errcode = '42501';
  end if;
  if v_lote.status in ('cancelado', 'quarentena') then
    raise exception 'lote % esta em % e nao aceita conferencia', v_lote.numero_lote, v_lote.status
      using errcode = '23514';
  end if;
  -- E356: o que nao chegou nao se conta. A chegada e que leva o lote a `recebido`.
  if v_lote.status in ('aguardando', 'em_transito') then
    raise exception 'O lote % ainda não chegou. Registre a chegada antes de conferir', v_lote.numero_lote
      using errcode = '23514';
  end if;

  perform 1 from public.estoque_posicao ep where ep.lote_id = v_lote.id for update;
  select coalesce(sum(ep.quantidade), 0) into v_saldo
    from public.estoque_posicao ep where ep.lote_id = v_lote.id;

  -- Primeira conferencia: o que ja esta nas posicoes conta como lancado (recebimento antigo que
  -- entrou no estoque sem passar por aqui). Da segunda em diante vale o que esta funcao lancou.
  v_lancada := coalesce(v_lote.quantidade_lancada, v_saldo);
  v_delta   := p_quantidade - v_lancada;

  if v_delta > 0 then
    if p_posicao_id is not null then
      select pe.id into v_posicao from public.posicoes_estoque pe
       where pe.id = p_posicao_id and pe.tenant_id = v_tenant and pe.status in ('livre', 'ocupado');
      if v_posicao is null then
        raise exception 'posicao de destino indisponivel ou inexistente' using errcode = '22023';
      end if;
      -- Material de uma filial guardado na posicao de outra sumiria da busca das duas.
      if exists (select 1 from public.posicoes_estoque pe
                  where pe.id = v_posicao and pe.warehouse_id <> v_lote.warehouse_id) then
        raise exception 'A posição lida é de outra filial. Leia uma posição da filial do lote %', v_lote.numero_lote
          using errcode = '22023';
      end if;
    else
      -- Sem leitura da posicao: a do proprio lote, depois a ultima do produto, depois a primeira
      -- livre (o que a tela ja fazia). O retorno avisa que a posicao foi presumida.
      v_presumida := true;
      select ep.posicao_id into v_posicao
        from public.estoque_posicao ep
        join public.posicoes_estoque pe on pe.id = ep.posicao_id
       where ep.produto_id = v_lote.produto_id and ep.tenant_id = v_tenant
         and pe.status in ('livre', 'ocupado')
         and (v_lote.warehouse_id is null or pe.warehouse_id is not distinct from v_lote.warehouse_id)
       order by (ep.lote_id is not distinct from v_lote.id) desc, ep.updated_at desc
       limit 1;
      if v_posicao is null then
        select pe.id into v_posicao from public.posicoes_estoque pe
         where pe.tenant_id = v_tenant and pe.status = 'livre'
           and (v_lote.warehouse_id is null or pe.warehouse_id is not distinct from v_lote.warehouse_id)
         order by pe.codigo limit 1;
      end if;
      if v_posicao is null then
        raise exception 'lote %: sem posicao de estoque para receber a conferencia. Leia a etiqueta da posicao.',
          v_lote.numero_lote using errcode = '22023';
      end if;
    end if;

    insert into public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade, data_entrada, tenant_id)
    values (v_lote.produto_id, v_posicao, v_lote.id, v_delta, now(), v_tenant)
    on conflict (posicao_id, produto_id, lote_id)
    do update set quantidade = public.estoque_posicao.quantidade + excluded.quantidade,
                  updated_at = now();
    update public.posicoes_estoque set status = 'ocupado', updated_at = now()
     where id = v_posicao and status = 'livre';

  elsif v_delta < 0 then
    v_falta := -v_delta;
    if v_falta > v_saldo then
      raise exception 'lote %: nao e possivel baixar % un, so ha % un no estoque deste lote',
        v_lote.numero_lote, v_falta, v_saldo using errcode = '23514';
    end if;
    -- A falta e do lote, nao de uma posicao: baixa comecando pela maior ate completar. A posicao
    -- fica com zero, nao e apagada.
    for r in select ep.id, ep.quantidade from public.estoque_posicao ep
              where ep.lote_id = v_lote.id and ep.quantidade > 0
              order by ep.quantidade desc, ep.id loop
      exit when v_falta = 0;
      update public.estoque_posicao
         set quantidade = r.quantidade - least(r.quantidade, v_falta), updated_at = now()
       where id = r.id;
      v_falta := v_falta - least(r.quantidade, v_falta);
    end loop;
    update public.posicoes_estoque pe set status = 'livre', updated_at = now()
     where pe.status = 'ocupado'
       and pe.id in (select ep.posicao_id from public.estoque_posicao ep
                      where ep.lote_id = v_lote.id and ep.quantidade = 0)
       and not exists (select 1 from public.estoque_posicao ep
                        where ep.posicao_id = pe.id and ep.quantidade > 0);
  end if;

  v_status := case when p_quantidade = coalesce(v_lote.quantidade_pedida, v_lote.quantidade_inicial)
                   then 'conferido' else 'divergencia' end;

  update public.lotes
     set quantidade_conferida = p_quantidade,
         quantidade_lancada   = p_quantidade,
         quantidade_atual     = v_saldo + v_delta,
         status               = v_status,
         conferido_por        = coalesce(conferido_por, v_user),
         data_conferencia     = coalesce(data_conferencia, now())
   where id = p_lote_id
     and (quantidade_conferida, quantidade_lancada, quantidade_atual, status)
         is distinct from (p_quantidade, p_quantidade, v_saldo + v_delta, v_status);

  return jsonb_build_object(
    'lote_id', p_lote_id,
    'status', v_status,
    'quantidade_conferida', p_quantidade,
    'delta_estoque', v_delta,
    'posicao_id', v_posicao,
    'posicao_presumida', v_presumida,
    'inalterado', v_delta = 0
  );
end;
$function$
