-- Itens 069 / 266 / 274 do plano de 300 etapas — escalada de papel em `public.user_roles`.
--
-- Medido em producao (pg_policies, 16/12): as policies de escrita de `user_roles` nao tem
-- WITH CHECK nenhum:
--   * `Admins can insert roles`             INSERT, qual (WITH CHECK) = null
--   * `user_roles_tenant_isolation_insert`  INSERT, qual (WITH CHECK) = null
--   * `user_roles_tenant_isolation_update`  UPDATE, USING = (tenant_id = effective_tenant_id())
--   * `user_roles_tenant_isolation_delete`  DELETE, USING = (tenant_id = effective_tenant_id())
-- Como policies permissivas sao combinadas por OR, a policy de tenant sozinha autoriza: qualquer
-- usuario autenticado do tenant insere/edita/apaga papel — inclusive `admin` para si mesmo e
-- papel global (tenant_id nulo).
--
-- Correcao: escrita de papel exige admin E o mesmo tenant do alvo. Papel global (tenant_id nulo)
-- so pode ser criado por admin global (papel admin com tenant_id nulo), fechando a escalada a
-- admin global do item 069.

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can insert roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can update roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can delete roles" ON public.user_roles;
DROP POLICY IF EXISTS "Only admins can manage roles" ON public.user_roles;
DROP POLICY IF EXISTS user_roles_tenant_isolation_insert ON public.user_roles;
DROP POLICY IF EXISTS user_roles_tenant_isolation_update ON public.user_roles;
DROP POLICY IF EXISTS user_roles_tenant_isolation_delete ON public.user_roles;

CREATE POLICY user_roles_insert_admin_do_tenant
  ON public.user_roles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    AND (
      tenant_id = public.effective_tenant_id()
      OR (
        -- papel global: so admin global cria
        tenant_id IS NULL
        AND EXISTS (
          SELECT 1 FROM public.user_roles ur
          WHERE ur.user_id = auth.uid()
            AND ur.role = 'admin'::public.app_role
            AND ur.tenant_id IS NULL
        )
      )
    )
  );

CREATE POLICY user_roles_update_admin_do_tenant
  ON public.user_roles
  FOR UPDATE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    AND tenant_id = public.effective_tenant_id()
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    AND tenant_id = public.effective_tenant_id()
  );

CREATE POLICY user_roles_delete_admin_do_tenant
  ON public.user_roles
  FOR DELETE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    AND tenant_id = public.effective_tenant_id()
  );
