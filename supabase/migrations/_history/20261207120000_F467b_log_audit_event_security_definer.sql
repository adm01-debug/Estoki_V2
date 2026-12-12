-- F467b — a trilha de auditoria do navegador voltou a gravar.
--
-- Causa medida em producao (07/12/2026): `log_audit_event` era SECURITY INVOKER e
-- `authenticated` nao tem INSERT em `public.audit_log` (so SELECT), nem ha policy de
-- INSERT para esse papel. Toda chamada do navegador abortava com
-- `42501: permission denied for table audit_log` na linha do INSERT, entao
-- auditService.log(), useTelemetry e monitoring nao gravavam nada desde 22/11/2026
-- (ultima linha da tabela: 2026-11-22 12:56:08+00, 66 registros).
--
-- Correcao: a funcao passa a SECURITY DEFINER (roda como owner, atravessa a RLS sem
-- precisar de GRANT de INSERT no cliente, que permitiria forjar linha arbitraria),
-- mantendo `SET search_path` e a guarda de autorizacao na 1a linha do corpo.
-- Aproveita para preencher `user_email` e `user_nome`, hoje NULL em 66/66 linhas, que
-- e o campo pelo qual a tela /admin/auditoria filtra.

CREATE OR REPLACE FUNCTION public.log_audit_event(
  p_action text,
  p_entity_type text,
  p_entity_id text DEFAULT NULL::text,
  p_entity_label text DEFAULT NULL::text,
  p_old_values jsonb DEFAULT NULL::jsonb,
  p_new_values jsonb DEFAULT NULL::jsonb,
  p_metadata jsonb DEFAULT NULL::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_email TEXT;
  v_nome TEXT;
  v_log_id UUID;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  SELECT u.email, pr.nome
    INTO v_email, v_nome
    FROM auth.users u
    LEFT JOIN public.profiles pr ON pr.id = u.id
   WHERE u.id = v_user_id;

  INSERT INTO public.audit_log (
    user_id,
    user_email,
    user_nome,
    action,
    entity_type,
    entity_id,
    entity_label,
    old_values,
    new_values,
    metadata
  ) VALUES (
    v_user_id,
    v_email,
    v_nome,
    p_action,
    p_entity_type,
    p_entity_id,
    p_entity_label,
    p_old_values,
    p_new_values,
    p_metadata
  ) RETURNING id INTO v_log_id;

  RETURN v_log_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) FROM anon;
GRANT EXECUTE ON FUNCTION public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) TO authenticated, service_role;
