-- Volta da 20270126000000_FIX_aviso_de_lote_chega_ao_operador.
-- Devolve o trigger_notificacao_recebimento exatamente como esta NO AR (producao),
-- sem destinatario dirigido, e remove o helper notificar_destinatarios_do_lote.
-- O corpo fica congelado aqui de proposito: a volta nao depende de tabela de backup.
begin;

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
BEGIN
  -- Only trigger on status change
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    -- Get product name
    SELECT nome INTO v_produto_nome FROM public.produtos WHERE id = NEW.produto_id;
    
    -- Check for 'recebido' status
    IF NEW.status = 'recebido' THEN
      v_tipo := 'recebimento_chegou';
      v_titulo := 'Recebimento Chegou';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') chegou e está pronto para conferência.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
    
    -- Check for 'divergencia' status
    IF NEW.status = 'divergencia' THEN
      v_tipo := 'recebimento_divergencia';
      v_titulo := '⚠️ Divergência no Recebimento';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') tem divergência: ' ||
                   'Pedido ' || COALESCE(NEW.quantidade_pedida::TEXT, NEW.quantidade_inicial::TEXT) || ' un, ' ||
                   'Recebido ' || COALESCE(NEW.quantidade_conferida, NEW.quantidade_atual)::TEXT || ' un.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
    
    -- Check for 'conferido' status
    IF NEW.status = 'conferido' THEN
      v_tipo := 'recebimento_conferido';
      v_titulo := '✓ Recebimento Conferido';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') foi conferido com sucesso.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
  END IF;
  
  RETURN NEW;
END;
$function$;

DROP FUNCTION IF EXISTS public.notificar_destinatarios_do_lote(uuid, uuid, public.app_role[]);

commit;
