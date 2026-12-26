CREATE OR REPLACE FUNCTION public.processar_evento_recebido(p_evento_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  e public.evento_inbox%ROWTYPE;
BEGIN
  -- Só service_role (sem usuário na sessão) ou o próprio gatilho; sem EXECUTE para
  -- anon/authenticated (seção 6).
  IF auth.uid() IS NOT NULL THEN
    RAISE EXCEPTION 'processar_evento_recebido é só do service_role' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO e FROM public.evento_inbox WHERE evento_id = p_evento_id;
  IF NOT FOUND OR e.processado_em IS NOT NULL THEN
    RETURN false;
  END IF;
  IF e.tipo <> 'compra.emitida' THEN
    RETURN false;                                     -- tipo que o Estoki ainda não trata
  END IF;

  BEGIN
    IF COALESCE(e.origem, '') NOT IN ('supply', 'promo_supply') THEN
      RAISE EXCEPTION 'compra.emitida de origem não aceita: %', COALESCE(e.origem, '(vazia)');
    END IF;
    PERFORM public.lote_previsto_de_compra_emitida(e.ids, e.dados);

    UPDATE public.evento_inbox SET processado_em = now() WHERE evento_id = e.evento_id;
    UPDATE public.evento_inbox_erros SET resolvido_em = now()
     WHERE evento_id = e.evento_id AND resolvido_em IS NULL;
    RETURN true;
  EXCEPTION WHEN others THEN
    -- Tudo do bloco foi desfeito; o evento fica guardado e a falha registrada.
    INSERT INTO public.evento_inbox_erros (evento_id, tipo, erro)
    VALUES (e.evento_id, e.tipo, left(SQLERRM, 2000))
    ON CONFLICT (evento_id) DO UPDATE
      SET erro = EXCLUDED.erro, tentativas = public.evento_inbox_erros.tentativas + 1,
          ultimo_em = now(), resolvido_em = NULL;
    RETURN false;
  END;
END
$function$
