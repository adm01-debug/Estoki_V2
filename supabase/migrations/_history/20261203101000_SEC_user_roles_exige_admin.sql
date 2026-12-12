-- ADM - etapa 048: o tenant nunca fica sem nenhum admin.
-- Dispara so em DELETE/UPDATE (o INSERT da tela nao e afetado) e conta depois da
-- operacao: em BEFORE a linha ainda existe e a contagem mente.
-- tenant_id NULL significa papel global/legado e conta junto com o tenant da linha.
CREATE OR REPLACE FUNCTION public.tg_user_roles_exige_admin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_tenant UUID := OLD.tenant_id;
  v_restam INTEGER;
BEGIN
  IF OLD.role <> 'admin' THEN
    RETURN NULL;
  END IF;

  SELECT count(*) INTO v_restam
  FROM public.user_roles
  WHERE role = 'admin'
    AND (tenant_id IS NULL OR tenant_id = v_tenant);

  IF v_restam = 0 THEN
    RAISE EXCEPTION
      'Operacao recusada: este e o ultimo administrador do tenant. Promova outro usuario a admin antes de remover ou rebaixar este.'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.tg_user_roles_exige_admin() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS user_roles_exige_admin ON public.user_roles;
CREATE TRIGGER user_roles_exige_admin
  AFTER DELETE OR UPDATE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.tg_user_roles_exige_admin();

-- Reversao: DROP TRIGGER IF EXISTS user_roles_exige_admin ON public.user_roles;