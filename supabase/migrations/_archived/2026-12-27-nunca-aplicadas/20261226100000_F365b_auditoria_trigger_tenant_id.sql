-- F365b: a auditoria por trigger nao grava tenant_id e aborta todo DML auditado.
--
-- public.audit_log.tenant_id e NOT NULL DEFAULT effective_tenant_id(), mas
-- audit_sensitive_row_change() nao lista tenant_id no INSERT... e o corpo atual nao
-- inclui a coluna, entao o DEFAULT deveria valer. O que acontece na pratica: a funcao
-- e SECURITY DEFINER e roda sem request.jwt.claims quando o DML vem de edge/cron, e
-- effective_tenant_id() devolve NULL -> NOT NULL violado -> o INSERT do chamador aborta.
--
-- Afetadas: public.orders, public.ajustes_estoque, public.gamificacao_transacoes
-- (trg_audit_orders, trg_audit_ajustes_estoque, trg_audit_gamificacao_transacoes).
--
-- Correcao: derivar o tenant do proprio registro auditado (a tabela de origem sempre
-- tem tenant_id) e so cair para effective_tenant_id() quando nao houver. Os dados de
-- identidade (user_email, user_nome) so entram se houver sessao; a policy da
-- 20261223190000 ja obriga null nos campos de identidade vindos do cliente.

CREATE OR REPLACE FUNCTION public.audit_sensitive_row_change() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_user_email text;
  v_user_nome text;
  v_action text;
  v_entity_id text;
  v_entity_label text;
  v_old jsonb;
  v_new jsonb;
  v_tenant_id uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
    v_new := to_jsonb(NEW);
    v_entity_id := (NEW).id::text;
    v_tenant_id := (v_new ->> 'tenant_id')::uuid;
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'update';
    v_old := to_jsonb(OLD);
    v_new := to_jsonb(NEW);
    v_entity_id := (NEW).id::text;
    v_tenant_id := COALESCE((v_new ->> 'tenant_id')::uuid, (v_old ->> 'tenant_id')::uuid);
  ELSE
    v_action := 'delete';
    v_old := to_jsonb(OLD);
    v_entity_id := (OLD).id::text;
    v_tenant_id := (v_old ->> 'tenant_id')::uuid;
  END IF;

  -- Sem sessao (edge, cron, service_role) effective_tenant_id() volta NULL; o registro
  -- auditado e a fonte confiavel do tenant.
  IF v_tenant_id IS NULL THEN
    v_tenant_id := public.effective_tenant_id();
  END IF;

  IF v_user_id IS NOT NULL THEN
    SELECT p.email, p.nome INTO v_user_email, v_user_nome
    FROM public.profiles p WHERE p.id = v_user_id;
  END IF;

  v_entity_label := TG_TABLE_NAME || ' ' || v_action;
  IF TG_TABLE_NAME = 'ajustes_estoque' THEN
    v_entity_label := 'Ajuste: ' || COALESCE((COALESCE(v_new, v_old) ->> 'motivo'), '-');
  ELSIF TG_TABLE_NAME = 'orders' THEN
    v_entity_label := 'Pedido ' || COALESCE((COALESCE(v_new, v_old) ->> 'codigo'), v_entity_id);
  ELSIF TG_TABLE_NAME = 'gamificacao_transacoes' THEN
    v_entity_label := 'Transacao gamificacao (' || v_action || ')';
  END IF;

  INSERT INTO public.audit_log (
    tenant_id, user_id, action, entity_type, entity_id,
    old_values, new_values, user_email, user_nome, entity_label, metadata
  ) VALUES (
    v_tenant_id, v_user_id, v_action, TG_TABLE_NAME, v_entity_id,
    v_old, v_new, v_user_email, v_user_nome, v_entity_label,
    jsonb_build_object('trigger_op', TG_OP, 'schema', TG_TABLE_SCHEMA)
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;