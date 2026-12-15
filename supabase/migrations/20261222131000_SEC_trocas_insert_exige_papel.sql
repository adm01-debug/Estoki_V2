-- =============================================================================
-- Item 077 da triagem de 10/12 — última policy permissiva em português de
-- `trocas_devolucoes`. Medido em produção (14/12/2026) em `pg_policies`:
--
--   INSERT | Admins and supervisors can insert trocas_devolucoes | PERMISSIVE
--          | authenticated | has_role(admin) OR has_role(supervisor)
--   INSERT | Operadores podem inserir trocas                      | PERMISSIVE
--          | authenticated | auth.uid() IS NOT NULL
--
-- Policies PERMISSIVE somam por OR: com o CHECK `auth.uid() IS NOT NULL`, a
-- segunda linha libera INSERT para **qualquer** sessão, com papel ou sem papel.
-- A tela `trocas` é usada por operador (o hook `useTrocasDevolucoes.criarRegistro`
-- insere direto na tabela), então a policy dos operadores é necessária — o
-- defeito é ela não exigir papel.
--
-- Correção: mesma policy (`Operadores podem inserir trocas`) passa a exigir um
-- dos três papéis de `app_role` (operador, supervisor, admin) — o enum só tem
-- esses três. Medido: 7 usuários com papel, 2 contas sem papel (não usam a
-- aplicação; toda policy do banco é `has_role`). Nenhum fluxo legítimo de
-- operador perde acesso.
--
-- `tenant_isolation` (RESTRICTIVE) continua filtrando o tenant por AND.
-- Idempotente (drop + create), seguro em replay.
-- =============================================================================

DROP POLICY IF EXISTS "Operadores podem inserir trocas" ON public.trocas_devolucoes;

CREATE POLICY "Operadores podem inserir trocas"
  ON public.trocas_devolucoes
  AS PERMISSIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND (
      public.has_role(auth.uid(), 'operador'::public.app_role)
      OR public.has_role(auth.uid(), 'supervisor'::public.app_role)
      OR public.has_role(auth.uid(), 'admin'::public.app_role)
    )
  );

COMMENT ON POLICY "Operadores podem inserir trocas" ON public.trocas_devolucoes IS
  'Item 077: antes só exigia sessão (auth.uid() not null) e liberava INSERT para qualquer conta; agora exige papel operador, supervisor ou admin.';