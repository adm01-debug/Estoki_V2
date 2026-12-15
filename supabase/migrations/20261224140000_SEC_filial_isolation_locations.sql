-- Etapa 128: `locations` tem `warehouse_id` e nenhuma policy de filial.
--
-- Medido em 16/12/2026 (producao ookjbflsnoefnsixrspc, `pg_policies`):
--   * `lotes`, `orders`, `posicoes_estoque` e `tarefas` tem `filial_isolation` RESTRICTIVE com
--     `warehouse_id IS NULL OR warehouse_id = user_warehouse_id() OR has_role(uid,'admin')`.
--   * `locations` tem so `tenant_isolation` (RESTRICTIVE) — dentro do mesmo tenant, qualquer
--     autenticado enxerga os enderecos de todas as filiais.
--
-- A copia e literal: mesma expressao, mesmo `TO authenticated`, RESTRICTIVE para somar (AND) com
-- `tenant_isolation` em vez de reabrir por OR. `warehouse_id IS NULL` cobre os enderecos legados
-- sem filial, que o `FilialSwitcher` nao filtra.
--
-- `profiles` fica de fora de proposito: a lista de colegas e cross-filial por desenho (telas de
-- admin atribuem papel e filial a qualquer pessoa do tenant); uma policy de filial ali quebraria
-- `UsersPage` sem ganho de isolamento — o dado sensivel de `profiles` e o papel, e esse ja vem de
-- `user_roles`, que tem policy propria (itens 069/266/274).

DROP POLICY IF EXISTS filial_isolation ON public.locations;

CREATE POLICY filial_isolation ON public.locations
  FOR ALL
  TO authenticated
  USING (
    (warehouse_id IS NULL)
    OR (warehouse_id = user_warehouse_id())
    OR has_role((SELECT auth.uid()), 'admin'::app_role)
  )
  WITH CHECK (
    (warehouse_id IS NULL)
    OR (warehouse_id = user_warehouse_id())
    OR has_role((SELECT auth.uid()), 'admin'::app_role)
  );
