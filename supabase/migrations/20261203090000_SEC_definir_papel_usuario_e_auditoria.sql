-- 016 + 017: troca de papel via RPC auditada.
--
-- Antes: a tela "Alterar Cargo" apagava e reinseria linhas em user_roles direto
-- pelo cliente. Isso gerava dois problemas: (a) o UNIQUE (user_id, role) fazia a
-- insercao falhar silenciosamente quando o papel ja existia, deixando o usuario
-- com dois papeis; (b) nenhuma trilha de auditoria ficava registrada — nao dava
-- para saber quem promoveu quem e quando.
--
-- Depois: definir_papel_usuario troca o papel em uma unica transacao, valida que
-- o chamador e admin ativo e grava role_grant / role_revoke em audit_log por
-- trigger, para que nenhum caminho de escrita escape da auditoria.

-- 017a: trigger de auditoria em user_roles
CREATE OR REPLACE FUNCTION public.tg_user_roles_auditoria()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ator UUID := auth.uid();
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_log (user_id, action, entity_type, entity_id, new_values)
    VALUES (
      v_ator,
      'role_grant',
      'user_roles',
      NEW.user_id::text,
      jsonb_build_object('role', NEW.role, 'alvo', NEW.user_id)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.audit_log (user_id, action, entity_type, entity_id, old_values)
    VALUES (
      v_ator,
      'role_revoke',
      'user_roles',
      OLD.user_id::text,
      jsonb_build_object('role', OLD.role, 'alvo', OLD.user_id)
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS user_roles_auditoria ON public.user_roles;
CREATE TRIGGER user_roles_auditoria
  AFTER INSERT OR DELETE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.tg_user_roles_auditoria();

-- 016: RPC de troca de papel
CREATE OR REPLACE FUNCTION public.definir_papel_usuario(_user_id UUID, _role public.app_role)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ator UUID := auth.uid();
  v_papel_anterior public.app_role;
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  IF NOT public.has_role(v_ator, 'admin') THEN
    RAISE EXCEPTION 'apenas admin pode trocar papel' USING ERRCODE = '42501';
  END IF;

  IF _user_id = v_ator AND _role <> 'admin' THEN
    RAISE EXCEPTION 'admin nao pode remover o proprio papel de admin' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = _user_id) THEN
    RAISE EXCEPTION 'usuario inexistente' USING ERRCODE = '23503';
  END IF;

  SELECT ur.role INTO v_papel_anterior
  FROM public.user_roles ur
  WHERE ur.user_id = _user_id
  ORDER BY (ur.role = 'admin') DESC, (ur.role = 'supervisor') DESC
  LIMIT 1;

  -- Troca real: remove os papeis antigos e grava o novo. O trigger registra
  -- role_revoke e role_grant, entao a trilha fica completa.
  DELETE FROM public.user_roles WHERE user_id = _user_id;
  INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, _role);

  RETURN jsonb_build_object(
    'user_id', _user_id,
    'anterior', v_papel_anterior,
    'atual', _role
  );
END;
$$;

REVOKE ALL ON FUNCTION public.definir_papel_usuario(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.definir_papel_usuario(UUID, public.app_role) TO authenticated;

COMMENT ON FUNCTION public.definir_papel_usuario(UUID, public.app_role) IS
  'Troca o papel do usuario em uma transacao, so para admin, com trilha em audit_log.';