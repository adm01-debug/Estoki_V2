-- Etapa 263 (F547): UPDATE em trocas_devolucoes deixa de ser "qualquer usuario
-- logado" e passa a exigir admin ou supervisor, com WITH CHECK declarado.
--
-- Duas policies PERMISSIVE de UPDATE vivem na tabela hoje e se somam por OR:
--   1. 20251220120926_create_trocas_devolucoes.sql:84-87
--      "Supervisores podem atualizar trocas" FOR UPDATE TO authenticated USING (true)
--      O nome promete supervisor; o predicado aceita qualquer usuario logado.
--   2. 20260317222353_2deb04fd-97c5-43ca-8528-ada5034faa67.sql:124-126
--      "Admins and supervisors can update trocas_devolucoes" ... USING (has_role...)
--      Sem WITH CHECK o Postgres reusa USING como checagem da linha nova.
--
-- Como PERMISSIVE soma por OR, a policy 1 anula a correcao da 2. Com isso qualquer
-- usuario logado muda qualquer troca, inclusive o status para aprovado - processo
-- que gera credito ao cliente e devolucao ao estoque.
--
-- Migrations sao append-only: as duas originais nao sao editadas, as policies sao
-- substituidas pelo mesmo nome aqui.
--
-- Fora do escopo desta etapa, de proposito: as policies de SELECT
-- (20251220120926:74-77, 20260317224322:14) ficam como estao - ler troca e de todo
-- operador. A policy de INSERT "Operadores podem inserir trocas"
-- (20251220120926:79-82, WITH CHECK (true)) tambem fica: o nome diz que operador
-- insere, e restringir ali quebraria o registro de troca feito no armazem.

DROP POLICY IF EXISTS "Supervisores podem atualizar trocas" ON public.trocas_devolucoes;
CREATE POLICY "Supervisores podem atualizar trocas"
  ON public.trocas_devolucoes
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'supervisor') OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins and supervisors can update trocas_devolucoes" ON public.trocas_devolucoes;
CREATE POLICY "Admins and supervisors can update trocas_devolucoes"
  ON public.trocas_devolucoes
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor'));

COMMENT ON POLICY "Supervisores podem atualizar trocas" ON public.trocas_devolucoes IS
  'Etapa 263 (F547): predicado alinhado ao nome. Antes era USING (true) sem WITH CHECK.';
COMMENT ON POLICY "Admins and supervisors can update trocas_devolucoes" ON public.trocas_devolucoes IS
  'Etapa 263 (F547): WITH CHECK declarado; antes o Postgres reusava USING como checagem da linha nova.';