CREATE OR REPLACE FUNCTION public.registrar_pedido_formalizado(p_evento_id uuid, p_ocorrido_em timestamp with time zone, p_ids jsonb, p_dados jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_pedido text := nullif(btrim(p_ids ->> 'champions_pedido_id'), '');
  v_numero text := nullif(btrim(p_dados ->> 'numero'), '');
  v_prazo  text := p_dados #>> '{prazo,entrega_prometida_ate}';
  v_ate    date;
  v_itens  jsonb := p_dados -> 'itens';
  v_tenant uuid := public.default_tenant_id();
  v_ruim   bigint;
  v_id     uuid;
  v_nova   boolean;
  v_evento uuid;
  v_result text;
begin
  if v_pedido is null then
    raise exception 'pedido.formalizado sem champions_pedido_id';
  end if;
  if v_numero is null then
    raise exception 'pedido.formalizado do pedido % sem número', v_pedido;
  end if;
  begin
    v_ate := case when v_prazo ~ '^\d{4}-\d{2}-\d{2}$' then v_prazo::date end;
  exception when datetime_field_overflow or invalid_datetime_format then
    v_ate := null;
  end;
  if v_ate is null then
    raise exception 'pedido.formalizado %: prazo de entrega inválido: %', v_numero, coalesce(v_prazo, '(vazio)');
  end if;
  if jsonb_typeof(v_itens) is distinct from 'array' or jsonb_array_length(v_itens) = 0 then
    raise exception 'pedido.formalizado %: sem itens', v_numero;
  end if;
  select min(i.ord) into v_ruim
    from jsonb_array_elements(v_itens) with ordinality as i(item, ord)
   where jsonb_typeof(i.item) <> 'object'
      or nullif(btrim(i.item ->> 'champions_item_id'), '') is null
      or case when jsonb_typeof(i.item -> 'quantidade') = 'number' then (i.item ->> 'quantidade')::numeric <= 0 else true end;
  if v_ruim is not null then
    raise exception 'pedido.formalizado %: item % sem champions_item_id ou com quantidade inválida', v_numero, v_ruim;
  end if;
  if v_tenant is null then
    raise exception 'pedido.formalizado %: empresa padrão não encontrada', v_numero;
  end if;

  -- So o que o Estoque usa: sem valor unitario nem total.
  select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'champions_item_id', i.item -> 'champions_item_id', 'gifts_produto_id', i.item -> 'gifts_produto_id',
           'gifts_variante_id', i.item -> 'gifts_variante_id', 'nome', i.item -> 'nome', 'sku', i.item -> 'sku',
           'cor', i.item -> 'cor', 'tamanho', i.item -> 'tamanho', 'fornecimento', i.item -> 'fornecimento',
           'gravacao_externa', i.item -> 'gravacao_externa', 'quantidade', i.item -> 'quantidade')) order by i.ord)
    into v_itens
    from jsonb_array_elements(v_itens) with ordinality as i(item, ord);

  insert into public.pedidos_esperados as p
    (tenant_id, champions_pedido_id, numero, entrega_prometida_ate, itens, evento_id, ocorrido_em)
  values (v_tenant, v_pedido, v_numero, v_ate, v_itens, p_evento_id, p_ocorrido_em)
  on conflict (tenant_id, champions_pedido_id) do update
    set numero = excluded.numero, entrega_prometida_ate = excluded.entrega_prometida_ate, itens = excluded.itens,
        evento_id = excluded.evento_id, ocorrido_em = excluded.ocorrido_em, atualizado_em = now()
    where p.evento_id <> excluded.evento_id and p.ocorrido_em <= excluded.ocorrido_em
  returning p.id, p.xmax = 0 into v_id, v_nova;

  if v_id is null then
    select p.id, p.evento_id into v_id, v_evento from public.pedidos_esperados p
     where p.tenant_id = v_tenant and p.champions_pedido_id = v_pedido;
    v_result := case when v_evento = p_evento_id then 'repetido' else 'aviso_antigo' end;
  else
    v_result := case when v_nova then 'registrado' else 'atualizado' end;
  end if;
  return jsonb_build_object('pedido_esperado_id', v_id, 'itens', jsonb_array_length(v_itens),
                            'eh_teste', v_numero like 'TESTE-%', 'resultado', v_result);
end;
$function$
