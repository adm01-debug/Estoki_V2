-- SEC113: a unica policy de SELECT de ajustes_estoque e de admin/supervisor
-- (20260512184350:24-33), mas o INSERT e liberado ao operador com operador_id = auth.uid()
-- (20260512184350:35-38). Resultado: o operador solicita o ajuste e nunca mais ve o pedido
-- nem o desfecho — src/hooks/useAdjustments.ts:39 lista a tabela e vinha vazia para ele.
--
-- Policy adicional (PERMISSIVE, soma por OR): o solicitante ve a propria linha. A policy de
-- admin/supervisor fica intacta. A RESTRICTIVE tenant_isolation continua valendo.

do $mig$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'ajustes_estoque' and policyname = 'Solicitante ve o proprio ajuste'
  ) then
    create policy "Solicitante ve o proprio ajuste" on public.ajustes_estoque
      for select to authenticated
      using (auth.uid() = operador_id);
  end if;
end
$mig$;
