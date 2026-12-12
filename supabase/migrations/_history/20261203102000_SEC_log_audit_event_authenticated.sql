-- ADM - etapa 049: devolve o EXECUTE de log_audit_event ao papel chamador legitimo.
-- A 20260712232041 revogou de authenticated tratando a funcao como de uso interno,
-- mas ela e SECURITY INVOKER, preenche user_id = auth.uid() e a policy de INSERT
-- em audit_log ja exige auth.uid() IS NOT NULL AND user_id = auth.uid().
-- src/services/auditService.ts:83 chama via supabase.rpc como authenticated.
GRANT EXECUTE ON FUNCTION public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb)
  TO authenticated;

-- Reversao: REVOKE EXECUTE ON FUNCTION public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) FROM authenticated;