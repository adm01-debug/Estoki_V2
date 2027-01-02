CREATE OR REPLACE FUNCTION public.fn_romaneio_item_lote_exclusivo()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_catalog'
AS $function$
  declare
    v_status text;
    v_outro  uuid;
  begin
    if new.lote_id is null then
      return new;
    end if;

    select r.status::text into v_status
      from public.romaneios r
     where r.id = new.romaneio_id;

    if v_status is null or v_status not in ('rascunho', 'confirmado', 'em_transito') then
      return new;
    end if;

    perform pg_advisory_xact_lock(hashtext('romaneio_itens_lote:' || new.lote_id::text));

    select ri.romaneio_id into v_outro
      from public.romaneio_itens ri
      join public.romaneios r on r.id = ri.romaneio_id
     where ri.lote_id = new.lote_id
       and ri.romaneio_id <> new.romaneio_id
       and r.status::text in ('rascunho', 'confirmado', 'em_transito')
     limit 1;

    if v_outro is not null then
      raise exception 'lote % ja esta em outro romaneio ativo (%). Remova do romaneio anterior antes de adicionar aqui.',
        new.lote_id, v_outro
        using errcode = '23505';
    end if;

    return new;
  end
  $function$
