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
