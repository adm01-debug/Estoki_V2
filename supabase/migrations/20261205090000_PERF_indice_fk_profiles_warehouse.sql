-- PERF: indice de suporte para a 8a FK de public sem indice na coluna filha.
--
-- Causa: profiles.warehouse_id aponta para public.armazens(id) e a coluna nao tem indice. Toda
-- exclusao ou troca de id em armazens faz o Postgres varrer profiles inteira, e profiles e lida em
-- toda requisicao autenticada (RLS + lookup de papel).
--
-- Medido em producao em 2026-12-04: profiles_warehouse_id_fkey sem indice de apoio.
-- 20261126150000 cobre as 7 FKs daquela epoca; esta fecha a lista.
--
-- Reversao: drop index if exists public.idx_profiles_warehouse_id;

create index if not exists idx_profiles_warehouse_id on public.profiles (warehouse_id);

do $prova$
begin
  if to_regclass('public.idx_profiles_warehouse_id') is null then
    raise exception 'idx_profiles_warehouse_id nao foi criado';
  end if;
  if not exists (
    select 1 from pg_index i
     where i.indexrelid = 'public.idx_profiles_warehouse_id'::regclass
       and i.indisvalid
  ) then
    raise exception 'idx_profiles_warehouse_id existe mas nao esta valido';
  end if;
end
$prova$;