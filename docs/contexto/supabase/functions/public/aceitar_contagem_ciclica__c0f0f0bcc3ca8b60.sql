CREATE OR REPLACE FUNCTION public.aceitar_contagem_ciclica(p_contagem_id uuid, p_justificativa text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_c public.inventario_contagens%rowtype;
  v_final integer;
  v_linhas integer;
  v_anterior integer := 0;
  v_ajuste uuid;
begin
  if v_uid is null
     or not (has_role(v_uid, 'admin'::app_role) or has_role(v_uid, 'supervisor'::app_role)) then
    raise exception 'aceitar contagem exige admin ou supervisor' using errcode = '42501';
  end if;

  if p_justificativa is null or length(btrim(p_justificativa)) < 5 then
    raise exception 'justificativa obrigatoria (minimo 5 caracteres)' using errcode = '22023';
  end if;

  select * into v_c from public.inventario_contagens where id = p_contagem_id for update;
  if not found then
    raise exception 'contagem nao encontrada' using errcode = 'P0002';
  end if;
  if v_c.status <> 'divergencia' then
    raise exception 'so contagem em divergencia pode ser aceita' using errcode = '22023';
  end if;
  if coalesce(v_c.ajuste_realizado, false) then
    raise exception 'contagem ja ajustada' using errcode = '22023';
  end if;
  if v_c.produto_id is null then
    raise exception 'contagem sem produto: nao ha saldo a ajustar' using errcode = '22023';
  end if;

  v_final := coalesce(v_c.quantidade_recontada, v_c.quantidade_contada);
  if v_final is null or v_final < 0 then
    raise exception 'contagem sem quantidade valida' using errcode = '22023';
  end if;

  select count(*), coalesce(sum(quantidade), 0)::integer
    into v_linhas, v_anterior
    from public.estoque_posicao
   where posicao_id = v_c.posicao_id and produto_id = v_c.produto_id;

  if v_linhas > 1 then
    raise exception 'posicao tem mais de uma linha de saldo deste produto: ajuste manual'
      using errcode = '22023';
  end if;

  if v_linhas = 0 and v_final > 0 then
    insert into public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade)
    values (v_c.posicao_id, v_c.produto_id, v_c.lote_id, 0);
    v_linhas := 1;
  end if;

  if v_linhas = 1 and v_final is distinct from v_anterior then
    insert into public.ajustes_estoque
      (produto_id, posicao_id, quantidade_anterior, quantidade_nova, motivo, observacoes,
       status, operador_id)
    values
      (v_c.produto_id, v_c.posicao_id, v_anterior, v_final,
       'inventario', btrim(p_justificativa), 'pendente', v_uid)
    returning id into v_ajuste;

    update public.ajustes_estoque
       set status = 'aprovado', aprovado_por = v_uid, data_aprovacao = now()
     where id = v_ajuste;
  end if;

  update public.inventario_contagens
     set ajuste_realizado = true,
         justificativa_ajuste = btrim(p_justificativa),
         ajustado_por = v_uid,
         data_ajuste = now()
   where id = p_contagem_id;

  return jsonb_build_object(
    'contagem_id', p_contagem_id,
    'ajuste_id', v_ajuste,
    'quantidade_anterior', v_anterior,
    'quantidade_nova', v_final
  );
end;
$function$
