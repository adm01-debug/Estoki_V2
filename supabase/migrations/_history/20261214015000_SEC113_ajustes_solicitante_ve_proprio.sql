-- SEC113 / achado F248: quem cria o pedido de ajuste de estoque nao consegue ver o pedido.
--
-- O INSERT de ajustes_estoque e liberado ao operador com WITH CHECK (auth.uid() =
-- operador_id), mas a unica policy de SELECT e "Ajustes sao visiveis para admins e
-- supervisores" (admin/supervisor via user_roles). Medido no replay: 4 policies, e o
-- operador so tem INSERT. Resultado: src/hooks/useAdjustments.ts:32-41 devolve lista
-- vazia para operador e ele nunca confere se o pedido chegou ao supervisor.
--
-- Policy adicional, PERMISSIVE (soma por OR): amplia a visao do solicitante SEM reduzir a
-- de ninguem. A RESTRICTIVE tenant_isolation continua combinando por AND, entao o operador
-- ve apenas os proprios pedidos dentro do proprio tenant. Nao usa USING (true) de proposito:
-- ajuste pendente e informacao de controle interno.
--
-- A policy de UPDATE (admin/supervisor) nao muda: e ela que impede o operador de aprovar o
-- proprio ajuste.

do $mig$
begin
  if to_regclass('public.ajustes_estoque') is null then
    raise notice 'ajustes_estoque inexistente: nada a fazer';
    return;
  end if;

  execute 'drop policy if exists "Solicitante ve o proprio ajuste" on public.ajustes_estoque';
  execute 'create policy "Solicitante ve o proprio ajuste" on public.ajustes_estoque for select to authenticated using (auth.uid() = operador_id)';
end
$mig$;
