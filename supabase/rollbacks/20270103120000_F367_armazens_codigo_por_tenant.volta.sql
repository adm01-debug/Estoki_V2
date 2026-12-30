-- VOLTA da 20270103120000 (F367 - codigo do armazem unico por tenant).
--
-- Devolve o estado do baseline: `armazens_codigo_key UNIQUE (codigo)` e o indice
-- `armazens_pkey_codigo UNIQUE (codigo)` -- codigo unico globalmente de novo.
--
-- Recusa com erro se dois tenants ja usarem o mesmo codigo de armazem: nesse caso recriar o UNIQUE
-- global quebraria, e o certo e decidir o dado antes, nao apagar armazem.
--
-- Nenhum dado e apagado. Idempotente: pode rodar quantas vezes quiser.

\set ON_ERROR_STOP on

begin;

do $guarda_codigo$
begin
  if exists (
    select 1
      from public.armazens
     group by codigo
    having count(distinct tenant_id) > 1
  ) then
    raise exception 'volta recusada: ha codigo de armazem repetido em mais de um tenant';
  end if;
end
$guarda_codigo$;

alter table public.armazens drop constraint if exists armazens_tenant_codigo_key;

do $volta_indices$
begin
  if not exists (
    select 1 from pg_constraint
     where conrelid = 'public.armazens'::regclass
       and conname = 'armazens_codigo_key'
  ) then
    alter table public.armazens add constraint armazens_codigo_key unique (codigo);
  end if;

  if not exists (
    select 1 from pg_class
     where relname = 'armazens_pkey_codigo'
       and relnamespace = 'public'::regnamespace
  ) then
    create unique index armazens_pkey_codigo on public.armazens using btree (codigo);
  end if;
end
$volta_indices$;

commit;
