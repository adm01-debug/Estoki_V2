CREATE OR REPLACE FUNCTION public.guarda_reconferencia_do_lote()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- Ajuste estornado soma zero e nao impede.
  if (select coalesce(sum((h.detalhes ->> 'diferenca')::integer), 0) from public.rastreamento_historico h
       where h.lote_id = new.id and h.tipo_evento = 'ajuste_estoque' and h.detalhes ? 'ajuste_id') <> 0 then
    raise exception 'O lote % já teve ajuste de estoque. Corrija com outro ajuste, sem conferir de novo', new.numero_lote
      using errcode = '23514';
  end if;
  insert into public.rastreamento_historico
    (tipo_evento, produto_id, lote_id, quantidade, descricao, operador_id, tenant_id, detalhes)
  values ('conferencia', new.produto_id, new.id, new.quantidade_lancada,
          format('Conferência corrigida: de %s para %s un', old.quantidade_lancada, new.quantidade_lancada),
          auth.uid(), new.tenant_id,
          jsonb_build_object('reconferencia', true, 'antes', old.quantidade_lancada, 'agora', new.quantidade_lancada));
  return new;
end;
$function$
