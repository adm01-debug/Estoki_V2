-- Etapa 111 (fechamento): o cadastro tinha DOIS triggers AFTER INSERT em auth.users.
--
-- Medido em produção (`pg_trigger` em auth.users):
--   on_auth_user_created        -> public.handle_new_user()
--   trg_attach_user_default_tenant -> public.attach_user_to_default_tenant()
--
-- handle_new_user() sempre vincula o usuário a `default_tenant_id()`; o segundo trigger tentava
-- `raw_user_meta_data->>'tenant_slug'`. Resultado: quando o slug resolvia, o usuário ficava com
-- DUAS linhas em tenant_members e o vínculo da escolha do cliente podia ser descartado por ordem de
-- execução (não há ORDER em trigger). Além disso, `tenant_slug` não tem nenhum produtor no sistema
-- (`grep -rn tenant_slug src supabase/functions` = 0 linhas) — o cliente podia escolher o tenant
-- mandando metadado no signUp, o que é vínculo a tenant por conta do próprio usuário.
--
-- Caminho oficial de vínculo passa a ser um só: convite (`admin-convidar-usuario`) ou admin.
-- O trigger parametrizado (20261202144000) sai; o vínculo default continua em handle_new_user().
--
-- Idempotente: DROP TRIGGER IF EXISTS + DROP FUNCTION IF EXISTS.
-- Não apaga nenhuma linha de tenant_members nem de user_roles: o backfill existente fica como está.

DROP TRIGGER IF EXISTS trg_attach_user_default_tenant ON auth.users;
DROP FUNCTION IF EXISTS public.attach_user_to_default_tenant();

-- Rede de segurança para o passado: nenhum usuário pode ter dois vínculos no MESMO tenant.
-- `tenant_members` já tem UNIQUE (tenant_id, user_id); este índice confirma a regra para o caminho
-- handle_new_user + convite, que agora escrevem com ON CONFLICT DO NOTHING.
CREATE UNIQUE INDEX IF NOT EXISTS tenant_members_tenant_user_uidx
  ON public.tenant_members (tenant_id, user_id);

-- `handle_new_user()` grava `user_roles` mesmo quando `default_tenant_id()` é NULL. Como
-- `has_role()` aceita `tenant_id IS NULL` em qualquer tenant, um cadastro sem tenant default virava
-- `operador` global. O corpo abaixo é o mesmo já medido em produção, com a única mudança de escopar
-- o papel ao tenant resolvido. Preservados: nome, assinatura, SECURITY DEFINER, search_path,
-- profiles ON CONFLICT, tenant_members ON CONFLICT e RETURN NEW.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tenant uuid;
BEGIN
  v_tenant := public.default_tenant_id();

  INSERT INTO public.profiles (id, nome, email)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'nome', NEW.email)
  ON CONFLICT (id) DO NOTHING;

  IF v_tenant IS NOT NULL THEN
    INSERT INTO public.tenant_members (tenant_id, user_id, papel)
    VALUES (v_tenant, NEW.id, 'member')
    ON CONFLICT (tenant_id, user_id) DO NOTHING;

    INSERT INTO public.user_roles (user_id, role, tenant_id)
    VALUES (NEW.id, 'operador', v_tenant)
    ON CONFLICT (user_id, role, tenant_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;
