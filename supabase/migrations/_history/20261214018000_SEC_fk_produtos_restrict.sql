-- SEC085 / achado F553: CASCADE foi usado como padrao de conveniencia no schema inicial de
-- dez/2025. Para tabela-mestre de catalogo o correto e RESTRICT: saldo de posicao e regra de
-- reposicao sao fato operacional e fiscal, nao detalhe do produto. Apagar um SKU nao pode
-- apagar o estoque nem a reposicao dele em silencio.
--
-- Medido em ensaio12 (pg_constraint): das FKs que apontam para public.produtos, restavam duas
-- com ON DELETE CASCADE — estoque_posicao_produto_id_fkey e regras_ponto_pedido_produto_id_fkey.
-- lotes_produto_id_fkey ja esta em RESTRICT (migration anterior) e nao e tocada.
--
-- Nao toca em FKs de item de documento (romaneio_itens, order_items), onde CASCADE e correto,
-- nem nas FKs de lote_id/posicao_id, nem nas policies de produtos.
--
-- Nome da constraint e resolvido pelo catalogo, nao chutado: ALTER CONSTRAINT nao muda acao de
-- ON DELETE no Postgres, entao a FK e dropada e recriada.

do $mig$
declare
  t text;
  v_conname text;
  v_col text;
begin
  foreach t in array array['lotes', 'estoque_posicao', 'regras_ponto_pedido'] loop
    if to_regclass(format('public.%I', t)) is null then
      raise notice 'tabela % ausente: pulando', t;
      continue;
    end if;

    for v_conname, v_col in
      select c.conname, a.attname
      from pg_constraint c
      join pg_class cl on cl.oid = c.conrelid
      join pg_namespace n on n.oid = cl.relnamespace
      join unnest(c.conkey) as k(attnum) on true
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.attnum
      where c.contype = 'f'
        and n.nspname = 'public'
        and cl.relname = t
        and c.confrelid = 'public.produtos'::regclass
        and a.attname = 'produto_id'
        and c.confdeltype <> 'r'
    loop
      execute format('alter table public.%I drop constraint %I', t, v_conname);
      execute format(
        'alter table public.%I add constraint %I foreign key (produto_id) references public.produtos(id) on delete restrict',
        t, v_conname
      );
      raise notice 'fk % em % passou para ON DELETE RESTRICT', v_conname, t;
    end loop;
  end loop;
end
$mig$;
