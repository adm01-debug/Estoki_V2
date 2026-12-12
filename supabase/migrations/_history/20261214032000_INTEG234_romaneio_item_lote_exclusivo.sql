-- Etapa 234 (achado F106) — impede o mesmo lote em dois romaneios ainda ativos.
--
-- Defeito: `romaneio_itens` so tem a PK e as FKs (20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql:65-81).
-- Nada impede o mesmo `lote_id` ser prometido em duas rotas ao mesmo tempo; o conflito aparece
-- no armazem, na hora de carregar.
--
-- Predicado: indice parcial nao consegue consultar `romaneios.status`, por isso a regra vive em
-- trigger. O status sai do enum real medido no replay (status_romaneio):
--   rascunho, confirmado, em_transito, entregue, parcial, cancelado.
-- "Ativo" = rascunho | confirmado | em_transito (o lote ainda vai sair). `parcial` NAO entra:
-- a entrega ja aconteceu e o restante pode legitimamente seguir em outro romaneio.
--
-- Escopo: um lote repetido dentro do MESMO romaneio continua permitido (agrupar volumes numa
-- linha e caso de layout, nao de conflito de rota).
--
-- O trigger e BEFORE INSERT OR UPDATE, sempre reavalia o par (romaneio_id, lote_id) da linha nova
-- e usa advisory lock por lote para que dois inserts concorrentes nao passem juntos.
--
-- Idempotente: create or replace function + drop trigger if exists.
do $mig$
begin
  if to_regclass('public.romaneio_itens') is null or to_regclass('public.romaneios') is null then
    raise notice 'etapa 234: romaneio_itens/romaneios ausente, nada a fazer';
    return;
  end if;

  create or replace function public.fn_romaneio_item_lote_exclusivo()
  returns trigger
  language plpgsql
  security definer
  set search_path to 'public', 'pg_catalog'
  as $fn$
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
  $fn$;

  revoke all on function public.fn_romaneio_item_lote_exclusivo() from public, anon;

  drop trigger if exists trg_romaneio_item_lote_exclusivo on public.romaneio_itens;
  create trigger trg_romaneio_item_lote_exclusivo
    before insert or update of romaneio_id, lote_id on public.romaneio_itens
    for each row execute function public.fn_romaneio_item_lote_exclusivo();
end
$mig$;