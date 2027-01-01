-- E119: isolar papel por empresa e exigir papel nas funcoes de escrita.
--
-- Medido em producao (31/12/2026): 68 funcoes SECURITY DEFINER estao abertas a
-- `authenticated`. Tres delas escrevem sem olhar papel nem empresa:
--
--   sincronizar_onda_separacao(p_onda_id)
--     SECURITY DEFINER roda por baixo da RLS. Qualquer pessoa logada passa um id
--     de onda de QUALQUER empresa, e a funcao trava a linha (FOR UPDATE), recalcula
--     tarefas_concluidas e muda o status da onda alheia.
--
--   log_audit_event(...)
--     A trilha de auditoria e prova, nao area de escrita livre. Qualquer pessoa
--     logada grava linha com a acao, o rotulo e os valores que quiser, e uma linha
--     forjada contamina a investigacao de um incidente real.
--
--   collect_challenge_reward(p_desafio_id)
--     Ja exige auth.uid() e so mexe no proprio desafio, mas nao exige pertencer a
--     empresa do desafio: id de desafio de outra empresa devolve "nao encontrado",
--     sem dizer se existe. Passa a exigir vinculo com a empresa do desafio.
--
-- As demais funcoes abertas a `authenticated` que nao citam um helper de papel ja
-- estao protegidas por dentro (revogar_sessoes_usuario exige admin em user_roles;
-- as mfa_* usam sempre auth.uid(); as de gatilho nao tem EXECUTE direto util).
--
-- Assinatura de todas preservada: nenhum chamador precisa mudar. Desfazer em
-- supabase/rollbacks/20270120000000_E119_papel_onda_auditoria_e_desafio.volta.sql

-- ---------------------------------------------------------------------------
-- 1. sincronizar_onda_separacao: papel de estoque e a mesma empresa da onda
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sincronizar_onda_separacao(p_onda_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_total INTEGER := 0;
    v_concluidas INTEGER := 0;
    v_status public.status_onda;
    v_tenant uuid;
    v_onda_tenant uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado' USING ERRCODE = '42501';
    END IF;

    v_tenant := public.effective_tenant_id();

    IF NOT public.pode_movimentar_estoque(auth.uid(), v_tenant) THEN
        RAISE EXCEPTION 'permissao insuficiente para mexer em onda de separacao'
            USING ERRCODE = '42501';
    END IF;

    SELECT status, tenant_id INTO v_status, v_onda_tenant
    FROM public.ondas_separacao
    WHERE id = p_onda_id
    FOR UPDATE;

    IF NOT FOUND OR v_onda_tenant IS DISTINCT FROM v_tenant THEN
        RAISE EXCEPTION 'Onda nao encontrada' USING ERRCODE = '42501';
    END IF;

    IF v_status = 'cancelada' THEN
        RETURN v_status::TEXT;
    END IF;

    SELECT count(*)::INTEGER,
           count(*) FILTER (WHERE status IN ('concluida', 'cancelada'))::INTEGER
    INTO v_total, v_concluidas
    FROM public.tarefas
    WHERE onda_id = p_onda_id;
    IF v_total = 0 THEN
        UPDATE public.ondas_separacao
        SET tarefas_concluidas = 0,
            updated_at = now()
        WHERE id = p_onda_id;
        RETURN v_status::TEXT;
    END IF;

    IF v_concluidas >= v_total THEN
        v_status := 'concluida';
        UPDATE public.ondas_separacao
        SET status = 'concluida',
            data_conclusao = coalesce(data_conclusao, now()),
            total_tarefas = v_total,
            tarefas_concluidas = v_concluidas,
            updated_at = now()
        WHERE id = p_onda_id;
    ELSE
        v_status := 'em_andamento';
        UPDATE public.ondas_separacao
        SET status = 'em_andamento',
            data_inicio = coalesce(data_inicio, now()),
            total_tarefas = v_total,
            tarefas_concluidas = v_concluidas,
            updated_at = now()
        WHERE id = p_onda_id;
    END IF;

    RETURN v_status::TEXT;
END;
$function$;

-- ---------------------------------------------------------------------------
-- 2. log_audit_event: so grava em nome de quem tem papel na empresa
-- ---------------------------------------------------------------------------
-- A trilha continua registrando o usuario real do token (auth.uid()), nunca um
-- informado pelo chamador: um log em que o autor se escolhe nao serve de prova.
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
  v_tenant UUID;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuario autenticado obrigatorio' USING ERRCODE = '42501';
  END IF;

  v_tenant := public.effective_tenant_id();

  IF v_tenant IS NULL OR NOT public.pode_movimentar_estoque(v_user_id, v_tenant) THEN
    RAISE EXCEPTION 'permissao insuficiente para escrever na trilha de auditoria'
      USING ERRCODE = '42501';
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
  ) RETURNING id
  INTO v_log_id;

  RETURN v_log_id;
END;
$function$;

-- ---------------------------------------------------------------------------
-- 3. collect_challenge_reward: o desafio tem de ser da empresa da pessoa
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.collect_challenge_reward(p_desafio_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_user_id UUID;
    v_xp_recompensa INTEGER;
    v_concluido BOOLEAN;
    v_xp_coletado BOOLEAN;
    v_tenant UUID;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuario autenticado obrigatorio' USING ERRCODE = '42501';
    END IF;

    v_tenant := public.effective_tenant_id();

    SELECT d.xp_recompensa, du.concluido, du.xp_coletado
    INTO v_xp_recompensa, v_concluido, v_xp_coletado
    FROM public.desafios_diarios d
    JOIN public.desafios_usuarios du ON du.desafio_id = d.id
    WHERE d.id = p_desafio_id
      AND du.user_id = v_user_id
      AND d.tenant_id IS NOT DISTINCT FROM v_tenant
    FOR UPDATE OF du;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Desafio nao encontrado ou nao vinculado ao usuario.');
    END IF;

    IF NOT v_concluido THEN
        RETURN jsonb_build_object('success', false, 'error', 'Desafio ainda nao concluido.');
    END IF;

    IF v_xp_coletado THEN
        RETURN jsonb_build_object('success', false, 'error', 'Recompensa ja coletada.');
    END IF;

    UPDATE public.desafios_usuarios
    SET xp_coletado = true, data_conclusao = now(), updated_at = now()
    WHERE desafio_id = p_desafio_id AND user_id = v_user_id;

    INSERT INTO public.gamificacao_usuarios (user_id, xp_total, nivel)
    VALUES (v_user_id, v_xp_recompensa, 1)
    ON CONFLICT (user_id)
    DO UPDATE SET
        xp_total = public.gamificacao_usuarios.xp_total + v_xp_recompensa,
        nivel = floor((public.gamificacao_usuarios.xp_total + v_xp_recompensa) / 1000) + 1,
        updated_at = now();

    RETURN jsonb_build_object('success', true, 'xp_ganho', v_xp_recompensa);
END;
$function$;

-- ---------------------------------------------------------------------------
-- 4. Permissoes: ninguem sem login, e fora o PUBLIC
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.sincronizar_onda_separacao(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sincronizar_onda_separacao(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.log_audit_event(text, text, text, text, jsonb, jsonb, jsonb) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.collect_challenge_reward(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.collect_challenge_reward(uuid) TO authenticated, service_role;