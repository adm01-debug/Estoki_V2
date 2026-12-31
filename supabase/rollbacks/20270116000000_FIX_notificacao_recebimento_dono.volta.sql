-- Volta da 20270116000000_FIX_notificacao_recebimento_dono.sql (Estoki_V2).
--
-- Devolve o gatilho ao corpo de producao de 30/12/2026 (INSERT direto sem tenant_id), devolve as
-- permissoes do gatilho e apaga as duas funcoes auxiliares criadas pela migration. Efeito de voltar: lote que muda para recebido,
-- divergencia ou conferido volta a estourar 'null value in column "tenant_id"' quando nao ha sessao.
-- Nenhuma notificacao, lote ou linha existente e apagada ou alterada.
-- Repetivel: rodar duas vezes seguidas nao quebra nada.

-- Rodar solto NAO serve: sem transacao, um erro no meio deixa metade aplicada.
-- Usar: psql -v ON_ERROR_STOP=1 -f <este arquivo>   (o BEGIN/COMMIT esta aqui).
BEGIN;

CREATE OR REPLACE FUNCTION public.trigger_notificacao_recebimento()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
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
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') chegou e est? pronto para confer?ncia.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
    
    -- Check for 'divergencia' status
    IF NEW.status = 'divergencia' THEN
      v_tipo := 'recebimento_divergencia';
      v_titulo := '?? Diverg?ncia no Recebimento';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') tem diverg?ncia: ' ||
                   'Pedido ' || COALESCE(NEW.quantidade_pedida::TEXT, NEW.quantidade_inicial::TEXT) || ' un, ' ||
                   'Recebido ' || COALESCE(NEW.quantidade_conferida, NEW.quantidade_atual)::TEXT || ' un.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
    
    -- Check for 'conferido' status
    IF NEW.status = 'conferido' THEN
      v_tipo := 'recebimento_conferido';
      v_titulo := '? Recebimento Conferido';
      v_mensagem := 'Lote ' || NEW.numero_lote || ' (' || COALESCE(v_produto_nome, 'Produto') || ') foi conferido com sucesso.';
      
      INSERT INTO public.notificacoes (tipo, titulo, mensagem, referencia_tipo, referencia_id)
      VALUES (v_tipo, v_titulo, v_mensagem, 'lote', NEW.id);
    END IF;
  END IF;
  
  RETURN NEW;
END;

$function$;


-- As duas funcoes auxiliares nao existem na producao de 30/12: nada as chama depois do gatilho voltar.
-- O REVOKE antes do DROP e proposital: se alguem recriar a funcao com outro corpo entre a ida e a volta,
-- ela ainda assim perde o direito de visitante executar. Depois apaga (nao havia dado em cima dela).
do $$
declare v_oid oid;
begin
  foreach v_oid in array array[
    to_regprocedure('public.notificar_recebimento_lote(uuid, text, text, text)'),
    to_regprocedure('public.criar_notificacao(text, text, text, text, uuid, uuid)'),
    to_regprocedure('public.criar_notificacao(text, text, text, text, uuid)')
  ] loop
    if v_oid is not null then
      execute format('revoke all on function %s from public, anon, authenticated', v_oid::regprocedure);
    end if;
  end loop;
end $$;
DROP FUNCTION IF EXISTS public.notificar_recebimento_lote(uuid, text, text, text);
DROP FUNCTION IF EXISTS public.criar_notificacao(text, text, text, text, uuid, uuid);
DROP FUNCTION IF EXISTS public.criar_notificacao(text, text, text, text, uuid);

-- Permissoes do gatilho devolvidas ao estado medido em producao (30/12): so o dono e o service_role executam.
REVOKE ALL ON FUNCTION public.trigger_notificacao_recebimento() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.trigger_notificacao_recebimento() TO service_role;

COMMIT;
