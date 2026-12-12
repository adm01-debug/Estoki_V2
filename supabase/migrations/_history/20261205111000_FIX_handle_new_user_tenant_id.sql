-- handle_new_user grava em `user_roles` sem dizer o tenant.
--
-- `user_roles.tenant_id` e NOT NULL desde 20260723151620 (tenancy), mas a funcao
-- (20251216141003_be18c84e) faz apenas:
--   INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'operador');
-- Consequencia: qualquer cadastro novo morre com 23502 `null value in column "tenant_id"` e o
-- `auth.users` inteiro e desfeito (o trigger roda na mesma transacao). Em producao isso
-- nao apareceu porque os 15 usuarios existentes sao anteriores a migration de tenancy.
--
-- O mesmo vale para `profiles`: a coluna entrou depois e o INSERT nao a preenche. Aqui os
-- dois casos sao tratados do mesmo jeito -- o novo usuario entra no tenant default (o unico
-- que existe) como membro + operador, que e exatamente o que a tela de usuarios espera
-- depois ("convidar para o tenant").

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
  END IF;

  INSERT INTO public.user_roles (user_id, role, tenant_id)
  VALUES (NEW.id, 'operador', v_tenant)
  ON CONFLICT (user_id, role, tenant_id) DO NOTHING;

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;

COMMENT ON FUNCTION public.handle_new_user() IS
  'Cadastro: cria profile, vinculo em tenant_members e papel operador no tenant default (tenant_id NOT NULL em user_roles).';