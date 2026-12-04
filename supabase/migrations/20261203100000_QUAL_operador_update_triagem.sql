-- QUAL - etapa 043: devolve ao operador o UPDATE da propria triagem em aberto.
-- A 20260317222353 restringiu a escrita a admin/supervisor e sobrou so INSERT
-- ao operador; qualityService.update/finalize e useTriagemFotos:139 nao fecham.
DROP POLICY IF EXISTS "Operators can update own open triage" ON public.eventos_triagem;
CREATE POLICY "Operators can update own open triage"
  ON public.eventos_triagem FOR UPDATE TO authenticated
  USING (operador_id = auth.uid() AND data_fim IS NULL)
  WITH CHECK (operador_id = auth.uid());

COMMENT ON POLICY "Operators can update own open triage" ON public.eventos_triagem IS
  'Etapa 043: operador conclui a propria triagem enquanto ela estiver em aberto.';
