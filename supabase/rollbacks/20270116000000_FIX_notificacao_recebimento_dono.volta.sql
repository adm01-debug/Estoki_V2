-- Volta da 20270116000000_FIX_notificacao_recebimento_dono.sql (Estoki_V2).
--
-- Devolve o gatilho ao corpo de producao de 30/12/2026 (INSERT direto sem tenant_id) e apaga as duas
-- funcoes auxiliares criadas pela migration. Efeito de voltar: lote que muda para recebido,
-- divergencia ou conferido volta a estourar 'null value in column "tenant_id"' quando nao ha sessao.
-- Nenhuma notificacao, lote ou linha existente e apagada ou alterada.
-- Repetivel: rodar duas vezes seguidas nao quebra nada.

CREATE OR REPLACE FUNCTION public.trigger_notificacao_recebimento()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
  v_produto_nome TEXT;
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    SELECT nome INTO v_produto_nome FROM public.produtos WHERE id = NEW.produto_id;

    IF NEW.status = 'recebido' THEN
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES ('recebimento_chegou', 'Recebimento Chegou',
              'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') chegou e está pronto para conferência.',
              'lote', NEW.id);
    END IF;

    IF NEW.status = 'divergencia' THEN
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES ('recebimento_divergencia', 'Divergência no Recebimento',
              'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') tem divergência: ' ||
              'Pedido ' || COALESCE(NEW.quantidade_pedida::TEXT, NEW.quantidade_inicial::TEXT) || ' un, ' ||
              'Recebido ' || COALESCE(NEW.quantidade_conferida, NEW.quantidade_atual)::TEXT || ' un.',
              'lote', NEW.id);
    END IF;

    IF NEW.status = 'conferido' THEN
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES ('recebimento_conferido', 'Recebimento Conferido',
              'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') foi conferido com sucesso.',
              'lote', NEW.id);
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

DROP FUNCTION IF EXISTS public.notificar_recebimento_lote(uuid, text, text, text);
DROP FUNCTION IF EXISTS public.criar_notificacao(text, text, text, text, uuid, uuid);
DROP FUNCTION IF EXISTS public.criar_notificacao(text, text, text, text, uuid);
