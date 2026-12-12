-- SEC266: 12 policies de escrita de categorias, armazens, clientes e serial_numbers
-- (20260520120000_create_cadastros_tables.sql:16-22,45-51,79-85,106-112) mais a
-- clientes_select_staff (20261202142000:36-44) checam papel com EXISTS em user_roles e sem
-- filtro de tenant. Consequencia: quem e admin no tenant A tambem passa como admin no tenant B
-- — o EXISTS acha a linha de user_roles de A independentemente do tenant da requisicao. A
-- funcao public.has_role(uid, role) existe no repo e filtra
-- (tenant_id IS NULL OR tenant_id = effective_tenant_id()), e o predicado fica o mesmo.
--
-- clientes_select_staff entra aqui porque e leitura de dado pessoal (cpf_cnpj, email,
-- telefone, endereco) e nasceu com o mesmo EXISTS sem tenant: sem ela na matriz, o
-- vazamento de leitura entre tenants continuaria de pe.
--
-- Escopo: so troca o predicado de papel, mantendo tabela, nome, comando e o conjunto de
-- papeis de cada policy. WITH CHECK explicito em UPDATE (antes o Postgres reusava USING).
-- Nao mexe nas policies de SELECT all (true), na tenant_isolation nem nos GRANT.

do $mig$
declare
  r record;
  v_pred text;
  v_sql text;
begin
  for r in
    select * from (values
      ('armazens',       'armazens_delete_admin',                  'DELETE', array['admin']),
      ('armazens',       'armazens_insert_admin',                  'INSERT', array['admin']),
      ('armazens',       'armazens_update_admin',                  'UPDATE', array['admin']),
      ('categorias',     'categorias_delete_admin',                'DELETE', array['admin']),
      ('categorias',     'categorias_insert_supervisor_admin',     'INSERT', array['admin','supervisor']),
      ('categorias',     'categorias_update_supervisor_admin',     'UPDATE', array['admin','supervisor']),
      ('clientes',       'clientes_delete_admin',                  'DELETE', array['admin']),
      ('clientes',       'clientes_insert_supervisor_admin',       'INSERT', array['admin','supervisor']),
      ('clientes',       'clientes_select_staff',                  'SELECT', array['admin','supervisor']),
      ('clientes',       'clientes_update_supervisor_admin',       'UPDATE', array['admin','supervisor']),
      ('serial_numbers', 'serial_numbers_delete_admin_supervisor', 'DELETE', array['admin','supervisor']),
      ('serial_numbers', 'serial_numbers_insert_operador_supervisor_admin', 'INSERT', array['admin','supervisor','operador']),
      ('serial_numbers', 'serial_numbers_update_admin_supervisor', 'UPDATE', array['admin','supervisor'])
    ) as t(tabela, policy, cmd, papeis)
  loop
    if to_regclass(format('public.%I', r.tabela)) is null then
      raise notice 'tabela % ausente: pulando', r.tabela;
      continue;
    end if;

    select string_agg(format('public.has_role(auth.uid(), %L)', papel), ' or ') into v_pred
      from unnest(r.papeis) as papel;
    v_pred := '(' || v_pred || ')';

    execute format('drop policy if exists %I on public.%I', r.policy, r.tabela);

    v_sql := format('create policy %I on public.%I for %s to authenticated ', r.policy, r.tabela, r.cmd);
    if r.cmd in ('UPDATE', 'DELETE', 'SELECT') then
      v_sql := v_sql || format('using %s ', v_pred);
    end if;
    if r.cmd in ('UPDATE', 'INSERT') then
      v_sql := v_sql || format('with check %s ', v_pred);
    end if;
    execute v_sql;
    raise notice 'policy % em %: papel por has_role', r.policy, r.tabela;
  end loop;
end
$mig$;
