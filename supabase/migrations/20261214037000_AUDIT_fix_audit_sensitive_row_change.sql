-- Correcao de bug encontrado ao provar a etapa 113.
--
-- audit_sensitive_row_change() (criada em 20260715174907) foi escrita contra a tabela
-- public.audit_logs (20260512174934), que tem user_email, user_nome e entity_label, mas foi ligada aos
-- triggers de public.audit_log (20251230000001:4-14), que nao tem essas tres colunas.
--
-- Efeito medido no replay: TODO INSERT/UPDATE/DELETE em public.ajustes_estoque e public.orders aborta com
--   ERROR: column "user_email" of relation "audit_log" does not exist
-- ou
--   ERROR: cannot cast type ajustes_estoque to jsonb   (20260715174907:43, cast de registro)
-- ou seja, nao se cria pedido nem se solicita ajuste de estoque, e a auditoria nunca grava.
--
-- Correcoes (apenas esta funcao; nenhuma coluna nova, nenhum trigger alterado):
--   1. usar as variaveis jsonb v_new/v_old (to_jsonb) no lugar do cast direto do registro;
--   2. gravar o rotulo descritivo e os dados do autor dentro de public.audit_log.metadata, que ja existe,
--      em vez de colunas inexistentes.

CREATE OR REPLACE FUNCTION public.audit_sensitive_row_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'create';
    v_new := to_jsonb(NEW);
    v_entity_id := (NEW).id::text;
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'update';
    v_old := to_jsonb(OLD);
    v_new := to_jsonb(NEW);
    v_entity_id := (NEW).id::text;
  ELSIF TG_OP = 'DELETE' THEN
    v_action := 'delete';
    v_old := to_jsonb(OLD);
    v_entity_id := (OLD).id::text;
  END IF;

  IF v_user_id IS NOT NULL THEN
    SELECT email, nome INTO v_user_email, v_user_nome
    FROM public.profiles WHERE id = v_user_id;
  END IF;

  v_entity_label := TG_TABLE_NAME || ' ' || v_action;
  IF TG_TABLE_NAME = 'ajustes_estoque' THEN
    v_entity_label := 'Ajuste: ' || COALESCE((COALESCE(v_new, v_old) ->> 'motivo'), '-');
  ELSIF TG_TABLE_NAME = 'orders' THEN
    v_entity_label := 'Pedido ' || COALESCE((COALESCE(v_new, v_old) ->> 'codigo'), v_entity_id);
  ELSIF TG_TABLE_NAME = 'gamificacao_transacoes' THEN
    v_entity_label := 'Transação gamificação (' || v_action || ')';
  END IF;

  INSERT INTO public.audit_log (
    user_id, action, entity_type, entity_id,
    old_values, new_values, metadata
  ) VALUES (
    v_user_id, v_action, TG_TABLE_NAME, v_entity_id,
    v_old, v_new,
    jsonb_build_object(
      'trigger_op', TG_OP,
      'schema', TG_TABLE_SCHEMA,
      'entity_label', v_entity_label,
      'user_email', v_user_email,
      'user_nome', v_user_nome
    )
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;