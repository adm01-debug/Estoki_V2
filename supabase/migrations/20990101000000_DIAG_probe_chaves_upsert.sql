-- PROBE TEMPORARIO 3 (nao mergear): mede estoque_posicao antes de trocar a UNIQUE
-- para NULLS NOT DISTINCT, procurando duplicatas que impediriam o ALTER.
do $p$
declare
  msg text := '';
  v_total bigint;
  v_semlote bigint;
  v_dup2 bigint;
  v_dup3 bigint;
begin
  select count(*), count(*) filter (where lote_id is null) into v_total, v_semlote
    from public.estoque_posicao;

  select count(*) into v_dup2 from (
    select posicao_id, produto_id from public.estoque_posicao
    group by 1,2 having count(*) > 1) d;

  select count(*) into v_dup3 from (
    select posicao_id, produto_id, coalesce(lote_id, '00000000-0000-0000-0000-000000000000'::uuid) k
    from public.estoque_posicao group by 1,2,3 having count(*) > 1) d;

  msg := 'total=' || v_total || ' sem_lote=' || v_semlote
      || ' grupos_dup_2col=' || v_dup2 || ' grupos_dup_3col_nulleq=' || v_dup3;
  raise exception 'PROBE3 %', msg;
end $p$;