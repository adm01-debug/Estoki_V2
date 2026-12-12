-- SEC259 (achado F545): 20261121210700 abriu as tres tabelas do EST01 com policy FOR ALL USING (true).
-- O F711 depois trocou o predicado por tenant, mas continuou FOR ALL: qualquer usuario logado
-- ainda inseria, alterava e apagava sugestao de reposicao e alerta de ruptura dentro do tenant,
-- sem papel nenhum. suppliers ja foi separado por verbo (Staff insert/update/delete).
-- Aqui as duas restantes recebem o mesmo tratamento: leitura continua aberta a authenticated
-- (policy *_view), escrita passa a exigir admin ou supervisor. A RESTRICTIVE tenant_isolation
-- das tres tabelas nao e tocada, nem os GRANT (etapa 260 cuida disso).

do $mig$
declare
  v_tabela text;
  v_policy text;
  v_nome_novo text;
begin
  foreach v_tabela in array array['reorder_suggestions', 'stock_alerts'] loop
    if to_regclass(format('public.%I', v_tabela)) is null then
      raise notice 'tabela % ausente: pulando', v_tabela;
      continue;
    end if;
    v_policy := v_tabela || '_tenant';
    v_nome_novo := v_tabela || '_escrita_por_papel';

    if exists (select 1 from pg_policies where schemaname = 'public' and tablename = v_tabela and policyname = v_policy) then
      execute format('drop policy %I on public.%I', v_policy, v_tabela);
      raise notice 'policy % removida de %', v_policy, v_tabela;
    end if;

    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = v_tabela and policyname = v_nome_novo) then
      execute format($pol$
        create policy %I on public.%I
          for all to authenticated
          using (
            tenant_id = public.effective_tenant_id()
            and (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'supervisor'))
          )
          with check (
            tenant_id = public.effective_tenant_id()
            and (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'supervisor'))
          )
      $pol$, v_nome_novo, v_tabela);
      raise notice 'policy % criada em %', v_nome_novo, v_tabela;
    end if;
  end loop;
end
$mig$;
