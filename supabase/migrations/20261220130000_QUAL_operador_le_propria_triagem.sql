-- QUAL - operador volta a LER a propria triagem (complemento da etapa 043).
-- A 20260315152726 removeu "Authenticated users can view triage events" e nenhuma
-- policy de SELECT para operador voltou: so admin/supervisor leem eventos_triagem.
-- Efeito medido em producao (13/12/2026, 3 usuarios 'operador'):
--   * concluir_triagem (SECURITY INVOKER) faz SELECT na triagem e responde
--     'triagem ... nao encontrada' para o proprio operador;
--   * a policy "Operators can add rejections to own open triage" consulta
--     eventos_triagem e tambem falha;
--   * DashboardTriador.tsx:95/109 (historico e contagem do dia) volta vazio.
-- Escopo minimo: so a linha em que ele e o operador. tenant_isolation (RESTRICTIVE)
-- continua valendo por cima.
DROP POLICY IF EXISTS "Operators can view own triage" ON public.eventos_triagem;
CREATE POLICY "Operators can view own triage"
  ON public.eventos_triagem FOR SELECT TO authenticated
  USING (operador_id = (SELECT auth.uid()));

COMMENT ON POLICY "Operators can view own triage" ON public.eventos_triagem IS
  'Operador le a propria triagem (necessario para concluir_triagem e para o painel do triador).';
