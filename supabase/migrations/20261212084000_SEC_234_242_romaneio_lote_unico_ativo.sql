-- Etapas 234 e 242 (F106): o mesmo lote fisico nao pode estar em dois romaneios ativos.
-- Estado anterior lido:
--  * romaneio_itens (20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql:65-81) so tem PK e FKs.
--  * 20260712221844_1c79c221-9294-4335-8f50-b4681a2570d2.sql:42-44 so cria indices nao unicos.
--  * Nenhum UNIQUE/EXCLUDE de lote_id em nenhuma migration.
-- Nao cabe indice parcial: o predicado depende de romaneios.status (outra tabela). A forma
-- correta e trigger BEFORE INSERT/UPDATE, seguindo a convencao de funcao protegida do repo
-- (SECURITY DEFINER + search_path fixo + guarda).
-- Status ativo considerado: rascunho, confirmado, em_transito (enum status_romaneio, lido no
-- CREATE TYPE). Reaproveitar o lote depois de entregue/cancelado continua permitido.
-- O mesmo lote repetido dentro do mesmo romaneio tambem e recusado (indice por lote, nao por item).

do $mig$
begin
  if to_regclass('public.romaneio_itens') is null or to_regclass('public.romaneios') is null then
    raise notice 'Etapas 234/242: romaneio_itens/romaneios ausentes; nada a fazer';
    return;
  end if;

  create or replace function public.romaneio_item_lote_em_romaneio_ativo()
  returns trigger
  language plpgsql
  security definer
  set search_path to 'public', 'pg_catalog'
  as $fn$
  declare
    v_conflito uuid;
  begin
    if to_regclass('public.romaneio_itens') is null then
      return new;
    end if;

    if new.lote_id is null then
      return new;
    end if;

    select ri.romaneio_id
      into v_conflito
      from public.romaneio_itens ri
      join public.romaneios r on r.id = ri.romaneio_id
     where ri.lote_id = new.lote_id
       and (new.id is null or ri.id <> new.id)
       and r.status in ('rascunho', 'confirmado', 'em_transito')
     limit 1;

    if v_conflito is not null then
      raise exception 'Lote % ja esta em outro romaneio ativo (%).', new.lote_id, v_conflito
        using errcode = '23514',
              hint = 'Retire o lote do romaneio atual ou aguarde o encerramento da rota antes de incluir em outro.';
    end if;

    return new;
  end;
  $fn$;

  drop trigger if exists trg_romaneio_itens_lote_unico_ativo on public.romaneio_itens;
  create trigger trg_romaneio_itens_lote_unico_ativo
    before insert or update of lote_id, romaneio_id on public.romaneio_itens
    for each row execute function public.romaneio_item_lote_em_romaneio_ativo();

  if not exists (
    select 1 from pg_trigger
     where tgname = 'trg_romaneio_itens_lote_unico_ativo'
       and tgrelid = 'public.romaneio_itens'::regclass
  ) then
    raise exception 'Etapas 234/242: trigger nao foi criado';
  end if;

  raise notice 'Etapas 234/242: OK - lote unico em romaneio ativo';
end
$mig$;