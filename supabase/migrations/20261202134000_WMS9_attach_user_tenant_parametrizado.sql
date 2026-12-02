-- WMS-9 (etapa 111): o cadastro novo passa a poder cair no tenant certo, nao sempre no 'default'.
--
-- Causa raiz medida no repo: supabase/migrations/20260723151620_f5a04e04-21b9-449f-858b-d364e3162e33.sql:146
--   SELECT id INTO v_tenant FROM public.tenants WHERE slug = 'default' LIMIT 1;
-- dentro de `attach_user_to_default_tenant()` (:137-155) — o slug e literal. O trigger foi
-- RE-CRIADO com o mesmo corpo em
-- supabase/migrations/20261122132000_WMS9_fix_tenant_trigger_e_backfill.sql:9-11.
-- `grep -rn tenant_slug supabase/migrations/*.sql src` = 0 linhas: nao havia como escolher o tenant.
--
-- Correcao: le `NEW.raw_user_meta_data->>'tenant_slug'` e, SO se o slug existir em public.tenants,
-- usa aquele tenant; caso contrario cai no 'default' como hoje.
--
-- A validacao fica NO BANCO de proposito: `raw_user_meta_data` e controlado pelo cliente (vem do
-- `options.data` do signUp), entao confiar no valor seria deixar o visitante escolher o tenant.
-- Como o SELECT so casa com slug realmente existente, slug inexistente ou lixo nao tem efeito.
--
-- Nenhum `RAISE EXCEPTION` em lugar nenhum do corpo: este trigger roda em AFTER INSERT em
-- auth.users, e erro aqui quebra qualquer cadastro novo, inclusive o do dono. Falhar fechado aqui
-- significaria nao conseguir criar usuario.
--
-- Preservado do original: nome, assinatura, SECURITY DEFINER, SET search_path = public,
-- o `ON CONFLICT (tenant_id, user_id) DO NOTHING` e o `RETURN NEW`.
-- NAO toca `handle_new_user()` nem o trigger `on_auth_user_created`.
-- NAO faz backfill: os 15 vinculos existentes em tenant_members ficam como estao.
--
-- O EXECUTE de anon/PUBLIC segue revogado (a funcao e nomeada em
-- 20261129100000_SEC_revoke_anon_todas_funcoes.sql como uma das 7 alcancaveis pela chave publica).
-- CREATE OR REPLACE preserva a ACL; o REVOKE abaixo e explicito para o caso de a funcao ter sido
-- recriada por outro caminho. Trigger nao checa EXECUTE.
--
-- NAO APLICADA por esta PR (apply de DDL e manual neste repo). Antes do apply, provar em Postgres
-- descartavel: cadastro sem metadado cai em 'default'; com tenant_slug valido cai no tenant certo;
-- com tenant_slug inexistente ou lixo cai em 'default' em vez de falhar o cadastro.

CREATE OR REPLACE FUNCTION public.attach_user_to_default_tenant()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tenant UUID;
BEGIN
  -- Slug pedido no cadastro. Casa so com tenant existente: o valor vem do cliente.
  SELECT id INTO v_tenant
    FROM public.tenants
   WHERE slug = NEW.raw_user_meta_data->>'tenant_slug'
   LIMIT 1;

  IF v_tenant IS NULL THEN
    SELECT id INTO v_tenant FROM public.tenants WHERE slug = 'default' LIMIT 1;
  END IF;

  IF v_tenant IS NOT NULL THEN
    INSERT INTO public.tenant_members (tenant_id, user_id, papel)
    VALUES (v_tenant, NEW.id, 'member')
    ON CONFLICT (tenant_id, user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.attach_user_to_default_tenant() FROM PUBLIC, anon;

-- Recria o trigger com os MESMOS nomes, como 20261122132000:9-11 faz (converge repo x banco).
DROP TRIGGER IF EXISTS trg_attach_user_default_tenant ON auth.users;
CREATE TRIGGER trg_attach_user_default_tenant
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.attach_user_to_default_tenant();
