-- Etapa 077 (F470): a tabela trocas_devolucoes foi criada duas vezes e o endurecimento
-- posterior dropou so um dos conjuntos de policy. As tres policies de
-- 20251220120926_create_trocas_devolucoes.sql:74-88 sao PERMISSIVE (combinam por OR com as
-- demais) e `true` anula toda a protecao de SELECT/INSERT/UPDATE.
--
-- O que muda em cada uma, depois de reler o consumidor:
--  * SELECT "Todos podem ver trocas" -> DROP, sem recriar. A leitura passa a ser a policy
--    escopada de 20260317224322_5c2deaa6:14-20 ("Users can view relevant trocas_devolucoes":
--    aberto_por = auth.uid() OR admin OR supervisor). Nao dropar essa.
--  * INSERT "Operadores podem inserir trocas" -> recriada com o mesmo nome e TO authenticated,
--    porque o operador registra a troca na tela (src/hooks/useTrocasDevolucoes.ts:110,
--    criarRegistro, usado em src/pages/TrocasDevolucoes.tsx:43). Dropar sem recriar tiraria do
--    operador a unica forma de abrir troca: a outra policy de INSERT da tabela
--    ("Admins and supervisors can insert trocas_devolucoes", 20260317222353:121-123) exige
--    admin ou supervisor. O buraco real aqui era `WITH CHECK (true)`, que aceita anon; o
--    escopo por tenant ja vem da RESTRICTIVE tenant_isolation (20261122134000).
--  * UPDATE "Supervisores podem atualizar trocas" -> recriada com o mesmo nome e predicado por
--    papel, em vez de apenas dropada. Recriar evita janela sem nenhuma policy de UPDATE caso a
--    20260317222353 nao esteja aplicada em producao, e e o mesmo predicado que a PR #908 usa
--    (etapa 263), entao as duas se sobrepoem sem conflito.
--
-- DROP IF EXISTS: se a migration duplicada nunca aplicou em producao, o comando e no-op.
-- Nao tocar "Users can view relevant trocas_devolucoes".

DROP POLICY IF EXISTS "Todos podem ver trocas" ON public.trocas_devolucoes;

DROP POLICY IF EXISTS "Operadores podem inserir trocas" ON public.trocas_devolucoes;
CREATE POLICY "Operadores podem inserir trocas"
  ON public.trocas_devolucoes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Supervisores podem atualizar trocas" ON public.trocas_devolucoes;
CREATE POLICY "Supervisores podem atualizar trocas"
  ON public.trocas_devolucoes FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor'));