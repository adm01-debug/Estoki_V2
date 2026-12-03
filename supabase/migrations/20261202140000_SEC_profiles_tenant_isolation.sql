-- SEC (etapa 050): isola public.profiles por tenant.
--
-- Causa raiz medida no repo: a Fase 2 do multi-tenant deixou `profiles` FORA de proposito
-- (supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:16 lista a tabela entre as
-- exclusoes e a ARRAY de 72 tabelas de :54 nao a inclui), e a unica policy de SELECT vigente e
-- GLOBAL: supabase/migrations/20260712222818_625661f5-6323-4a17-936b-8ac9a64ddb27.sql:42-48
--   USING ((select auth.uid()) = id OR has_role(...,'admin') OR has_role(...,'supervisor'))
-- Nenhuma migration posterior a 20260713 cria policy em profiles. Resultado: admin/supervisor de
-- QUALQUER tenant le o profile (nome, email, telefone, avatar) de usuario de outro tenant.
--
-- Por que RESTRICTIVE e nao reescrever a policy existente: PERMISSIVE combina por OR, logo
-- qualquer policy nova permissiva seria inutil; RESTRICTIVE combina por AND com as 3 policies
-- vigentes, que ficam intactas. Mesmo padrao de
-- supabase/migrations/20261122150000_WMS9_fase3b_isola_user_roles.sql:24-37.
--
-- Nenhuma coluna nova: `profiles` NAO ganha tenant_id. O vinculo e lido de tenant_members pela
-- mesma funcao que o resto da RLS usa (`is_tenant_member`, SECURITY DEFINER, EXECUTE concedido a
-- authenticated em 20260726161907_d9e2dad7-6254-4fc2-a1ec-3490475ef55d.sql:12-13).
--
-- As tres pernas do predicado, e por que cada uma existe:
--   1. `id = auth.uid()`      -> o usuario nunca perde o PROPRIO profile. Sem isso
--      src/services/authService.ts getProfile devolve null e o app cai em papel nulo em TODA tela.
--   2. `is_tenant_member(effective_tenant_id(), id)` -> ve quem e do mesmo tenant efetivo.
--   3. `NOT EXISTS (... tenant_members ...)` -> usuario SEM nenhum vinculo continua visivel, em vez
--      de desaparecer calado da tela de usuarios (mesma tolerancia do item 3 da fase 3b).
--
-- Efeito pratico hoje: NENHUM. Producao tem 1 tenant e 15 linhas em tenant_members, todos no mesmo
-- tenant. A policy so passa a valer quando existir o 2o tenant.
--
-- NAO APLICADA por esta PR: migration entra na fila de apply manual (AGENTS.md: nenhum workflow
-- aplica DDL). Antes do apply, provar em Postgres descartavel com 2 tenants: admin do tenant B nao
-- le profile exclusivo do tenant A, le o proprio, e usuario sem vinculo continua visivel.
--
-- Reversao: DROP POLICY profiles_tenant_isolation ON public.profiles;

DROP POLICY IF EXISTS profiles_tenant_isolation ON public.profiles;

CREATE POLICY profiles_tenant_isolation ON public.profiles
  AS RESTRICTIVE
  FOR ALL
  TO authenticated
  USING (
    profiles.id = auth.uid()
    OR public.is_tenant_member(public.effective_tenant_id(), profiles.id)
    OR NOT EXISTS (
      SELECT 1 FROM public.tenant_members tm WHERE tm.user_id = profiles.id
    )
  )
  WITH CHECK (
    profiles.id = auth.uid()
    OR public.is_tenant_member(public.effective_tenant_id(), profiles.id)
    OR NOT EXISTS (
      SELECT 1 FROM public.tenant_members tm WHERE tm.user_id = profiles.id
    )
  );

COMMENT ON POLICY profiles_tenant_isolation ON public.profiles IS
  'RESTRICTIVE (etapa 050): admin/supervisor de outro tenant deixa de ler o profile. Proprio profile e usuario sem vinculo continuam visiveis.';
