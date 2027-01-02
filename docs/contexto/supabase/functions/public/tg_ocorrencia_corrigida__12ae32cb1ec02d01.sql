CREATE OR REPLACE FUNCTION public.tg_ocorrencia_corrigida()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_aberta  boolean := new.status not in ('encerrado', 'encerrada', 'descartada');
  v_reabriu boolean := v_aberta and old.status in ('encerrado', 'encerrada', 'descartada');
begin
  if v_reabriu then
    insert into public.rastreamento_historico
      (tipo_evento, produto_id, lote_id, quantidade, descricao, operador_id, tenant_id, detalhes)
    values ('conferencia', new.produto_id, new.lote_id, new.quantidade, format('Ocorrência %s reaberta', new.codigo),
            auth.uid(), new.tenant_id, jsonb_build_object('ocorrencia_reaberta', new.id));
  end if;
  -- Corrigir a quantidade do que Compras ja resolveu nao reabre: para isso existe reabrir.
  if v_reabriu
     or (v_aberta and (new.quantidade, new.quantidade_devolvida, new.quantidade_desconhecida_motivo)
                      is distinct from (old.quantidade, old.quantidade_devolvida, old.quantidade_desconhecida_motivo)
         and not public.ocorrencia_ja_resolvida(new.id::text)) then
    begin
      perform public.publicar_ocorrencia_aberta_da_ocorrencia(new.id);
    exception when others then
      raise warning 'falha ao publicar a correcao da ocorrencia % (sqlstate %, %); registro preservado',
        new.id, sqlstate, sqlerrm;
    end;
  end if;
  return null;
end;
$function$
