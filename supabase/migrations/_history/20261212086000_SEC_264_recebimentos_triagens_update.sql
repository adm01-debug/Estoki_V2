-- Etapa 264 (F547): WITH CHECK e papel nas policies de UPDATE de recebimentos e triagens.
-- Estado anterior lido:
--  * 20251220114459_create_recebimentos_table.sql:80-83
--    "Operadores podem atualizar recebimentos" FOR UPDATE TO authenticated USING (true) - sem WITH CHECK.
--  * 20251220114813_create_triagens_table.sql:99-102, identico em triagens.
-- As duas tabelas NAO existem no banco de producao, por isso o bloco inteiro fica dentro de
-- guarda em pg_tables: sem ela a migration aborta no apply (e no replay de CI).
-- Nao criar as tabelas aqui: criar tabela em producao e outra decisao.
-- Policies de SELECT e INSERT nao tem o defeito e ficam como estao.

do $mig$
declare
  par record;
  pred text := '(public.has_role(auth.uid(), ''operador'') or public.has_role(auth.uid(), ''supervisor'') or public.has_role(auth.uid(), ''admin''))';
begin
  for par in
    select * from (values
      ('recebimentos', 'Operadores podem atualizar recebimentos'),
      ('triagens',     'Operadores podem atualizar triagens')
    ) as v(tabela, policy)
  loop
    if not exists (
      select 1 from pg_tables where schemaname = 'public' and tablename = par.tabela
    ) then
      raise notice 'Etapa 264: % ausente em producao; % ignorada', par.tabela, par.policy;
      continue;
    end if;

    execute format('drop policy if exists %I on public.%I', par.policy, par.tabela);
    execute format(
      'create policy %I on public.%I for update to authenticated using %s with check %s',
      par.policy, par.tabela, pred, pred
    );
    raise notice 'Etapa 264: % - UPDATE por papel com WITH CHECK', par.tabela;
  end loop;
end
$mig$;