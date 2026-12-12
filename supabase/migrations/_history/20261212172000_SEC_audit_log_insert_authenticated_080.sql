-- Etapa 080 (F472): toda gravacao de auditoria originada no navegador falha hoje.
-- (a) a policy de INSERT para authenticated nao existe mais em producao;
-- (b) 20260712232041 revogou EXECUTE de log_audit_event tratando-a como SECURITY DEFINER,
--     mas ela e SECURITY INVOKER e nenhuma migration posterior reconcedeu a authenticated.
-- A funcao nao muda: continua INVOKER com SET search_path = public e levanta excecao
-- quando auth.uid() e NULL, logo user_id = auth.uid() impede forjar autoria.
-- Nao dropar "Only service role can insert audit logs" (edge functions escrevem por ela),
-- nao mexer nas policies de SELECT e nao reconceder as outras funcoes revogadas em
-- 20260712232041 (adicionar_xp, descontar_pontos, reset_login_attempts, record_failed_login,
-- check_login_lockout) — essas sao SECURITY DEFINER de verdade.
DROP POLICY IF EXISTS "Authenticated users can create own audit logs" ON public.audit_log;
CREATE POLICY "Authenticated users can create own audit logs"
ON public.audit_log
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() IS NOT NULL
  AND user_id = auth.uid()
  AND user_email IS NULL
  AND user_nome IS NULL
  AND ip_address IS NULL
  AND user_agent IS NULL
);

GRANT EXECUTE ON FUNCTION public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) TO authenticated;
