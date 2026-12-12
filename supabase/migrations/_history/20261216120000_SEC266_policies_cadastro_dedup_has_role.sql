-- SEC266: as 13 policies de cadastro que ainda checavam papel com
-- `EXISTS (SELECT 1 FROM user_roles ...)` sem filtro de tenant.
--
-- Medido em producao em 16/12/2026: cada uma dessas policies tem uma gemea que ja usa
-- `public.has_role()`, que filtra por `(tenant_id IS NULL OR tenant_id = effective_tenant_id())`.
-- Enquanto as duas existem, as policies do mesmo comando combinam por OR e o EXISTS vence:
-- quem e admin no tenant A passa como admin no tenant B, bastando apresentar o claim de B.
--
--   armazens        armazens_{delete,insert,update}_admin        gemea armazens_{delete,insert,update} — mesmos papeis
--   categorias      categorias_delete_admin                      gemea categorias_delete — admin
--                   categorias_{insert,update}_supervisor_admin  gemea categorias_{insert,update} — admin, supervisor
--   clientes        clientes_delete_admin                        gemea clientes_delete — admin
--                   clientes_{insert,update}_supervisor_admin    gemea clientes_{insert,update} — admin, supervisor
--   serial_numbers  serial_numbers_insert_all                    gemea serial_numbers_insert — admin, supervisor, operador
--                   serial_numbers_update_admin_supervisor       gemea serial_numbers_update — admin, supervisor
--
-- Essas 11 sao duplicatas puras: dropar nao tira poder de ninguem e fecha o caminho que ignorava o tenant.
--
-- Sobram duas que precisam ser reescritas em vez de dropadas:
--   clientes_select_staff                  — nao tem gemea e libera leitura de cpf_cnpj, email, telefone e endereco
--   serial_numbers_delete_admin_supervisor — a gemea serial_numbers_delete exige so admin; dropar tiraria
--                                            o DELETE de supervisor

do $mig$
declare
  r record;
  v_pred text;
  v_faltando text;
begin
  for r in
    select * from (values
      ('armazens',       'armazens_delete_admin'),
      ('armazens',       'armazens_insert_admin'),
      ('armazens',       'armazens_update_admin'),
      ('categorias',     'categorias_delete_admin'),
      ('categorias',     'categorias_insert_supervisor_admin'),
      ('categorias',     'categorias_update_supervisor_admin'),
      ('clientes',       'clientes_delete_admin'),
      ('clientes',       'clientes_insert_supervisor_admin'),
      ('clientes',       'clientes_update_supervisor_admin'),
      ('serial_numbers', 'serial_numbers_insert_all'),
      ('serial_numbers', 'serial_numbers_update_admin_supervisor')
    ) as t(tabela, policy)
  loop
    execute format('drop policy if exists %I on public.%I', r.policy, r.tabela);
    raise notice 'duplicata sem tenant dropada: %.%', r.tabela, r.policy;
  end loop;

  -- clientes_select_staff: mesma leitura de antes, agora com papel filtrado por tenant.
  execute 'drop policy if exists clientes_select_staff on public.clientes';
  execute 'create policy clientes_select_staff on public.clientes for select to authenticated '
       || 'using (public.has_role(auth.uid(), ''admin''::public.app_role) '
       || 'or public.has_role(auth.uid(), ''supervisor''::public.app_role))';
  raise notice 'reescrita: clientes.clientes_select_staff';

  -- serial_numbers_delete_admin_supervisor: mantem os dois papeis, agora filtrados por tenant.
  execute 'drop policy if exists serial_numbers_delete_admin_supervisor on public.serial_numbers';
  execute 'create policy serial_numbers_delete_admin_supervisor on public.serial_numbers '
       || 'for delete to authenticated '
       || 'using (public.has_role(auth.uid(), ''admin''::public.app_role) '
       || 'or public.has_role(auth.uid(), ''supervisor''::public.app_role))';
  raise notice 'reescrita: serial_numbers.serial_numbers_delete_admin_supervisor';

  -- Prova dentro da propria transacao: nenhuma policy das quatro tabelas pode continuar
  -- consultando user_roles inline, e toda gemea que absorveu uma duplicata tem de existir.
  select string_agg(tabela || '.' || policy, ', ')
    into v_faltando
    from (values
      ('armazens', 'armazens_delete'), ('armazens', 'armazens_insert'), ('armazens', 'armazens_update'),
      ('categorias', 'categorias_delete'), ('categorias', 'categorias_insert'), ('categorias', 'categorias_update'),
      ('clientes', 'clientes_delete'), ('clientes', 'clientes_insert'), ('clientes', 'clientes_update'),
      ('serial_numbers', 'serial_numbers_insert'), ('serial_numbers', 'serial_numbers_update')
    ) as t(tabela, policy)
    where not exists (
      select 1 from pg_policy p join pg_class c on c.oid = p.polrelid
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = t.tabela and p.polname = t.policy
    );
  if v_faltando is not null then
    raise exception 'gemea ausente depois do drop: %', v_faltando;
  end if;

  select string_agg(tablename || '.' || policyname, ', ')
    into v_faltando
    from pg_policies
    where schemaname = 'public'
      and tablename in ('armazens', 'categorias', 'clientes', 'serial_numbers')
      and (coalesce(qual, '') ilike '%from user_roles%' or coalesce(with_check, '') ilike '%from user_roles%');
  if v_faltando is not null then
    raise exception 'policy ainda com user_roles inline: %', v_faltando;
  end if;
end
$mig$;