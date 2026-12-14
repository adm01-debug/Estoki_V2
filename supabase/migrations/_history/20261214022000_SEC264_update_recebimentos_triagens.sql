-- SEC264: 20251220114459:80-83 e 20251220114813:99-102 criaram policies de UPDATE com
-- USING (true) e sem WITH CHECK — o Postgres reusa USING como checagem da linha nova, entao
-- qualquer usuario logado alterava qualquer recebimento ou triagem. As tabelas existem no
-- repo mas nao em producao, por isso as guardas: sem elas a migration aborta. Quando forem
-- criadas em producao, ja nascem com escrita por papel.
--
-- Nao toca nas policies de SELECT/INSERT dessas tabelas nem cria isolamento por tenant
-- (etapa propria). Sem has_role aqui, o predicado se repetiria inline — has_role ja filtra tenant.

do $mig$
declare
  v_tabela text;
  v_policy text;
begin
  foreach v_tabela in array array['recebimentos', 'triagens'] loop
    if to_regclass(format('public.%I', v_tabela)) is null then
      raise notice 'tabela % ausente: pulando', v_tabela;
      continue;
    end if;

    v_policy := case v_tabela
      when 'recebimentos' then 'Operadores podem atualizar recebimentos'
      else 'Operadores podem atualizar triagens'
    end;

    if exists (select 1 from pg_policies where schemaname = 'public' and tablename = v_tabela and policyname = v_policy) then
      execute format('drop policy %I on public.%I', v_policy, v_tabela);
    end if;

    execute format($pol$
      create policy %I on public.%I
        for update to authenticated
        using (
          public.has_role(auth.uid(), 'operador')
          or public.has_role(auth.uid(), 'supervisor')
          or public.has_role(auth.uid(), 'admin')
        )
        with check (
          public.has_role(auth.uid(), 'operador')
          or public.has_role(auth.uid(), 'supervisor')
          or public.has_role(auth.uid(), 'admin')
        )
    $pol$, v_policy, v_tabela);
    raise notice 'policy de UPDATE por papel aplicada em %', v_tabela;
  end loop;
end
$mig$;
