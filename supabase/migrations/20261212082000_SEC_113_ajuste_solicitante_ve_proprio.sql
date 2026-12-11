-- Etapa 113 (F705): o operador que pediu o ajuste precisa ver o proprio pedido.
-- Estado anterior: supabase/migrations/20260512184350_7521ec5d-dede-4abe-af59-a1a559379106.sql:24-32
-- criou "Ajustes sao visiveis para admins e supervisores" (SELECT) com EXISTS em user_roles.
-- Nao existe nenhuma policy que deixe o solicitante ver o proprio pedido: quem cria pelo
-- INSERT de :34-37 (auth.uid() = operador_id) fica sem conseguir acompanhar a aprovacao.
-- Correcao minima e aditiva: policy permissiva de SELECT por operador_id. Policies
-- permissivas sao combinadas com OR, logo nao altera o acesso de admin/supervisor nem a
-- RESTRICTIVE de tenant (20261122134000_WMS9_fase2_tenant_isolation.sql:54).

do $mig$
begin
  if to_regclass('public.ajustes_estoque') is null then
    raise notice 'Etapa 113: public.ajustes_estoque ausente; nada a fazer';
    return;
  end if;

  if not exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'ajustes_estoque' and column_name = 'operador_id'
  ) then
    raise notice 'Etapa 113: ajustes_estoque.operador_id ausente; nada a fazer';
    return;
  end if;

  drop policy if exists ajustes_estoque_select_operador_proprio on public.ajustes_estoque;
  create policy ajustes_estoque_select_operador_proprio on public.ajustes_estoque
    for select to authenticated
    using (operador_id = auth.uid());

  raise notice 'Etapa 113: OK - solicitante ve o proprio pedido de ajuste';
end
$mig$;