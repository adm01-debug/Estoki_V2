CREATE OR REPLACE FUNCTION public.a2_publica_ocorrencia_aberta()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- O recebimento nao pode depender do barramento: sem este bloco, uma falha nos
  -- registros de `evento_publicacao_falha` (ou em `eventos_publicar`) desfaz o
  -- update do lote e ele nunca chega a `divergencia`.
  begin
    if new.status = 'divergencia'
       and (old.status is distinct from new.status
            or old.quantidade_conferida is distinct from new.quantidade_conferida) then
      perform public.publicar_ocorrencia_aberta(new.id);
    elsif new.status = 'conferido' and old.status is distinct from new.status
       and exists (select 1 from public.outbox o
                    where o.tipo = 'ocorrencia.aberta' and o.dados ->> 'estoki_lote_id' = new.id::text) then
      perform public.publicar_ocorrencia_aberta(new.id);
    end if;
  exception when others then
    raise warning 'RN-34: falha ao publicar ocorrencia.aberta do lote % (sqlstate %, %); recebimento preservado',
      new.id, sqlstate, sqlerrm;
  end;
  return new;
end;
$function$
