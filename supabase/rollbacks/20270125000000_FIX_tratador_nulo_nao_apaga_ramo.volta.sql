-- Desfaz 20270125000000_FIX_tratador_nulo_nao_apaga_ramo.sql.
--
-- Volta ao encadeamento sem coalesce: o resultado NULL de um ramo volta a apagar o
-- objeto inteiro. E o comportamento de 20270109000000:57 / 20270111000000:62.
--
-- Rodar com: psql -v ON_ERROR_STOP=1 -f <este arquivo>
-- (o BEGIN/COMMIT esta no arquivo; NAO usar --single-transaction junto).

BEGIN;

DO $volta$
DECLARE
  v_def   text;
  v_novo  text;
  v_novo2 text;
  v_velho text;
BEGIN
  v_def := pg_get_functiondef('public.eventos_tratador_do_sistema(uuid)'::regprocedure);

  -- Ramo da ocorrencia.
  v_novo  := 'jsonb_build_object(''tratador'', ''estoki'', ''tipo'', e.tipo)' || chr(10) || '           || case when public.registrar_ocorrencia_resolvida(e.ids, e.dados) is null'
             || chr(10) || '                   then public.exigir_ramo_do_tratador(''ocorrencia resolvida'')'
             || chr(10) || '                   else public.registrar_ocorrencia_resolvida(e.ids, e.dados) end;';
  v_velho := 'jsonb_build_object(''tratador'', ''estoki'', ''tipo'', e.tipo)' || chr(10) || '           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);';
  IF strpos(v_def, v_novo) > 0 THEN
    v_def := replace(v_def, v_novo, v_velho);
  END IF;

  -- Ramo do pedido.
  v_novo  := '|| case when public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados) is null'
             || chr(10) || '                   then public.exigir_ramo_do_tratador(''pedido formalizado'')'
             || chr(10) || '                   else jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)) end;';
  -- Forma da primeira versao desta migracao (coalesce sobre o objeto inteiro).
  v_novo2 := '|| coalesce(jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)), ''{}''::jsonb);';
  v_velho := '|| jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados));';
  IF strpos(v_def, v_novo) > 0 THEN
    v_def := replace(v_def, v_novo, v_velho);
  ELSIF strpos(v_def, v_novo2) > 0 THEN
    v_def := replace(v_def, v_novo2, v_velho);
  END IF;

  IF strpos(v_def, 'exigir_ramo_do_tratador') > 0
     OR strpos(v_def, 'coalesce(jsonb_build_object(''pedido''') > 0 THEN
    RAISE EXCEPTION 'desfazer: ainda ha coalesce no corpo, a troca nao fechou';
  END IF;

  EXECUTE v_def;
END;
$volta$;

drop function if exists public.exigir_ramo_do_tratador(text);

COMMIT;