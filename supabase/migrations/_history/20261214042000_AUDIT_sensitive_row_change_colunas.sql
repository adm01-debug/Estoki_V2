-- Correcao da funcao de auditoria achada ao provar a etapa 113.
--
-- public.audit_sensitive_row_change() (20260715174907, redefinida em 20260715174925) tem dois
-- defeitos que abortam TODO INSERT/UPDATE/DELETE nas tabelas auditadas:
--
--   1. grava user_email/user_nome/entity_label em public.audit_log, colunas que a tabela nao
--      tinha (o replay devolvia `column "user_email" of relation "audit_log" does not exist`);
--      as colunas passam a existir em 20261214041000 -- por isso esta funcao continua usando-as,
--      em vez de esconder o dado dentro de metadata, porque tela e filtros reais
--      (AuditoriaCriticaPage.tsx:127, auditService.ts:65) leem as colunas;
--   2. usa `COALESCE(NEW, OLD)::jsonb` -- o Postgres nao converte registro para jsonb por cast:
--      `cannot cast type ajustes_estoque to jsonb` (20260715174907:43).
--
-- Medido no replay: `insert into public.ajustes_estoque` -> `cannot cast type ajustes_estoque to jsonb`
-- depois das colunas; com esta funcao o insert passa e a linha de audit_log aparece com
-- entity_label preenchido.
--
-- Substitui a funcao inteira (nao ha patch de string): nenhuma outra migration depende do corpo
-- antigo e o CREATE OR REPLACE preserva triggers e permissoes.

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
  ELSE
    v_action := 'delete';
    v_old := to_jsonb(OLD);
    v_entity_id := (OLD).id::text;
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
    user_id, action, entity_type, entity_id,
    old_values, new_values, user_email, user_nome, entity_label, metadata
  ) VALUES (
    v_user_id, v_action, TG_TABLE_NAME, v_entity_id,
    v_old, v_new, v_user_email, v_user_nome, v_entity_label,
    jsonb_build_object('trigger_op', TG_OP, 'schema', TG_TABLE_SCHEMA)
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;
