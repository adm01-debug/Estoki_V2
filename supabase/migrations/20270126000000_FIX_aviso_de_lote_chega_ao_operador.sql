-- Item "avisos em /notificacoes" da auditoria de 31/12 (docs/auditoria-branches-261231-parte-2.md:77).
--
-- Causa: `trigger_notificacao_recebimento` grava o aviso de lote (recebido, divergencia,
-- conferido) em `notificacoes` SEM `user_id`. `user_id` nulo e "aviso geral", e a policy
-- "Users can read own notifications" so entrega aviso geral a admin/supervisor. Resultado: o
-- operador de recebimento, que e quem confere o lote, nunca via o aviso na tela /notificacoes.
--
-- Correcao: o aviso passa a ser dirigido a quem precisa agir. Lote recebido/divergente vai para
-- os operadores ativos da mesma filial; conferido vai para quem conferiu (ou, se o campo nao
-- estiver preenchido, para os supervisores da filial). Sem destinatario aplicavel, cai no
-- aviso geral de antes (admin/supervisor) - nenhum aviso se perde.

CREATE OR REPLACE FUNCTION public.notificar_destinatarios_do_lote(
  p_tenant_id uuid,
  p_warehouse_id uuid,
  p_papeis public.app_role[]
)
RETURNS uuid[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT coalesce(array_agg(DISTINCT ur.user_id), ARRAY[]::uuid[])
  FROM public.user_roles ur
  WHERE ur.role = ANY (p_papeis)
    AND (ur.tenant_id IS NULL OR ur.tenant_id = p_tenant_id)
    -- Vinculo com a filial: quando o usuario tem filial definida, vale a do lote.
    AND (
      NOT EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = ur.user_id AND p.warehouse_id IS NOT NULL
      )
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = ur.user_id AND p.warehouse_id = p_warehouse_id
      )
    );
$function$;

REVOKE ALL ON FUNCTION public.notificar_destinatarios_do_lote(uuid, uuid, public.app_role[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.notificar_destinatarios_do_lote(uuid, uuid, public.app_role[]) FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.trigger_notificacao_recebimento()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_produto_nome TEXT;
  v_titulo TEXT;
  v_mensagem TEXT;
  v_tipo TEXT;
  v_destinatarios UUID[];
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    SELECT nome INTO v_produto_nome FROM public.produtos WHERE id = NEW.produto_id;

    IF NEW.status = 'recebido' THEN
      v_tipo := 'recebimento_chegou';
      v_titulo := 'Recebimento Chegou';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') chegou e esta pronto para conferencia.';
      v_destinatarios := public.notificar_destinatarios_do_lote(
        NEW.tenant_id, NEW.warehouse_id, ARRAY['operador', 'supervisor', 'admin']::public.app_role[]);

    ELSIF NEW.status = 'divergencia' THEN
      v_tipo := 'recebimento_divergencia';
      v_titulo := 'Divergencia no Recebimento';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') tem divergencia: ' ||
                   'Pedido ' || COALESCE(NEW.quantidade_pedida::TEXT, NEW.quantidade_inicial::TEXT) || ' un, ' ||
                   'Recebido ' || COALESCE(NEW.quantidade_conferida, NEW.quantidade_atual)::TEXT || ' un.';
      v_destinatarios := public.notificar_destinatarios_do_lote(
        NEW.tenant_id, NEW.warehouse_id, ARRAY['operador', 'supervisor', 'admin']::public.app_role[]);

    ELSIF NEW.status = 'conferido' THEN
      v_tipo := 'recebimento_conferido';
      v_titulo := 'Recebimento Conferido';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') foi conferido com sucesso.';
      IF NEW.conferido_por IS NOT NULL THEN
        v_destinatarios := ARRAY[NEW.conferido_por];
      ELSE
        v_destinatarios := public.notificar_destinatarios_do_lote(
          NEW.tenant_id, NEW.warehouse_id, ARRAY['supervisor', 'admin']::public.app_role[]);
      END IF;
    ELSE
      RETURN NEW;
    END IF;

    -- Sem destinatario: aviso geral (user_id nulo), que a policy entrega a admin/supervisor.
    IF v_destinatarios IS NULL OR cardinality(v_destinatarios) = 0 THEN
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id, tenant_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id, NEW.tenant_id);
    ELSE
      INSERT INTO public.notificacoes (user_id, tipo, titulo, mensagem, referencia_tipo, referencia_id, tenant_id)
      SELECT d.user_id, v_tipo, v_titulo, v_mensagem, 'lote', NEW.id, NEW.tenant_id
      FROM unnest(v_destinatarios) AS d(user_id);
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.trigger_notificacao_recebimento() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.trigger_notificacao_recebimento() FROM anon, authenticated;
