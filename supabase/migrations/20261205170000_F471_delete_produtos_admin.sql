-- F471: `produtos` ficou sem NENHUMA policy de DELETE.
--
-- A unica policy que dava DELETE era `"Produtos: Escrita para Supervisores"` (FOR ALL, criada em
-- 20260522150305_c91848b9-ad97-4820-ad38-dfdd040be84a.sql:55). Foi dropada em
-- 20260619151639_16c56f29-0f9d-46ca-8897-dbbb2a087fc2.sql:5, e nenhuma migration posterior recriou
-- FOR ALL nem FOR DELETE -- so SELECT, INSERT e UPDATE sobreviveram.
--
-- Efeito: com RLS habilitada e sem policy de DELETE, o PostgREST responde 204 e `error` nulo
-- apagando 0 linha. Toda exclusao de produto "funciona" na tela e o registro reaparece no reload.
--
-- Regra escolhida: excluir cadastro e acao de admin, igual ao padrao do repo em
-- 20260619145956_5d74c594-96c1-4e81-848b-52808469f596.sql (quality_inspections).
-- NAO recriar o FOR ALL antigo: ele dava INSERT/UPDATE em OR com as policies atuais e afrouxaria
-- o que 20260516140930_*.sql restringiu.
--
-- Reversao: DROP POLICY IF EXISTS produtos_delete_admin ON public.produtos;

DROP POLICY IF EXISTS produtos_delete_admin ON public.produtos;

CREATE POLICY produtos_delete_admin
  ON public.produtos
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

COMMENT ON POLICY produtos_delete_admin ON public.produtos IS
  'F471: exclusao de produto restrita a admin. Sem policy de DELETE o PostgREST devolve 204 apagando 0 linha.';