-- Etapa 266 do plano de 300 etapas (docs/qa/07-PLANO-300-ETAPAS.md).
--
-- Causa raiz: 20260520120000_create_cadastros_tables.sql:16-22, 45-51, 79-85 e 106-112 checam o papel
-- com EXISTS direto em user_roles. Esse predicado ignora o tenant_id da propria linha de papel. Com uma
-- sessao no tenant A, um usuario cujo papel pertence ao tenant B continua autorizado -- medido no replay:
-- admin do tenant B inseriu uma categoria do tenant A (INSERT 0 1). has_role() (20261122141000:48-56)
-- filtra `tenant_id IS NULL OR tenant_id = effective_tenant_id()`, entao a checagem passa a ser coerente
-- com a sessao. As 12 policies sao recriadas com os mesmos nomes, verbos e recortes de papel; as
-- *_select_all ficam intactas (leitura de cadastro e de todo usuario autenticado e nao usa EXISTS).

-- ---------------------------------------------------------------- categorias
drop policy if exists categorias_insert_supervisor_admin on public.categorias;
create policy categorias_insert_supervisor_admin on public.categorias
  for insert to authenticated
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

drop policy if exists categorias_update_supervisor_admin on public.categorias;
create policy categorias_update_supervisor_admin on public.categorias
  for update to authenticated
  using (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'))
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

drop policy if exists categorias_delete_admin on public.categorias;
create policy categorias_delete_admin on public.categorias
  for delete to authenticated
  using (has_role(auth.uid(), 'admin'));

-- ------------------------------------------------------------------ armazens
drop policy if exists armazens_insert_admin on public.armazens;
create policy armazens_insert_admin on public.armazens
  for insert to authenticated
  with check (has_role(auth.uid(), 'admin'));

drop policy if exists armazens_update_admin on public.armazens;
create policy armazens_update_admin on public.armazens
  for update to authenticated
  using (has_role(auth.uid(), 'admin'))
  with check (has_role(auth.uid(), 'admin'));

drop policy if exists armazens_delete_admin on public.armazens;
create policy armazens_delete_admin on public.armazens
  for delete to authenticated
  using (has_role(auth.uid(), 'admin'));

-- ------------------------------------------------------------------ clientes
drop policy if exists clientes_insert_supervisor_admin on public.clientes;
create policy clientes_insert_supervisor_admin on public.clientes
  for insert to authenticated
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

drop policy if exists clientes_update_supervisor_admin on public.clientes;
create policy clientes_update_supervisor_admin on public.clientes
  for update to authenticated
  using (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'))
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

drop policy if exists clientes_delete_admin on public.clientes;
create policy clientes_delete_admin on public.clientes
  for delete to authenticated
  using (has_role(auth.uid(), 'admin'));

-- ------------------------------------------------------------ serial_numbers
drop policy if exists serial_numbers_insert_operador_supervisor_admin on public.serial_numbers;
create policy serial_numbers_insert_operador_supervisor_admin on public.serial_numbers
  for insert to authenticated
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor') or has_role(auth.uid(), 'operador'));

drop policy if exists serial_numbers_update_admin_supervisor on public.serial_numbers;
create policy serial_numbers_update_admin_supervisor on public.serial_numbers
  for update to authenticated
  using (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'))
  with check (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));

drop policy if exists serial_numbers_delete_admin_supervisor on public.serial_numbers;
create policy serial_numbers_delete_admin_supervisor on public.serial_numbers
  for delete to authenticated
  using (has_role(auth.uid(), 'admin') or has_role(auth.uid(), 'supervisor'));