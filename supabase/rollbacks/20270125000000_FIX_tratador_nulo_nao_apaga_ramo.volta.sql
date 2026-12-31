-- Volta de 20270125000000_FIX_tratador_nulo_nao_apaga_ramo
--
-- Devolve public.eventos_tratador_do_sistema(uuid) as duas formas que existiam antes desta
-- migracao (original da main e a forma intermediaria com CASE) e remove os auxiliares.
-- Rode com: psql -v ON_ERROR_STOP=1 --single-transaction -f <este arquivo>

begin;

DO $volta$
DECLARE
  v_def   text;
  v_novo  text;
  v_velho text;
  v_alvo  text := 'jsonb_build_object(''tratador'', ''estoki'', ''tipo'', e.tipo)';
  v_ocorr text[] := array[
    v_alvo || chr(10) || '           || public.ramo_ocorrencia_resolvida(e.ids, e.dados);',
    v_alvo || chr(10) || '           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);',
    v_alvo || chr(10) || '           || coalesce(public.registrar_ocorrencia_resolvida(e.ids, e.dados), ''{}''::jsonb);',
    v_alvo || chr(10) || '           || case when public.registrar_ocorrencia_resolvida(e.ids, e.dados) is null' || chr(10)
           || '                   then public.exigir_ramo_do_tratador(''ocorrencia resolvida'')' || chr(10)
           || '                   else public.registrar_ocorrencia_resolvida(e.ids, e.dados) end;'
  ];
  v_ped   text[] := array[
    v_alvo || chr(10) || '           || public.ramo_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados);',
    v_alvo || chr(10) || '           || jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados));',
    v_alvo || chr(10) || '           || coalesce(jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)), ''{}''::jsonb);',
    v_alvo || chr(10) || '           || case when public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados) is null' || chr(10)
           || '                   then public.exigir_ramo_do_tratador(''pedido formalizado'')' || chr(10)
           || '                   else jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)) end;'
  ];
  v_f text;
BEGIN
  v_def := pg_get_functiondef('public.eventos_tratador_do_sistema(uuid)'::regprocedure);

  v_novo := v_alvo || chr(10) || '           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);';
  v_f := '';
  FOREACH v_velho IN ARRAY v_ocorr LOOP
    IF strpos(v_def, v_velho) > 0 THEN
      v_def := replace(v_def, v_velho, v_novo);
      v_f := v_f || 'x';
    END IF;
  END LOOP;
  IF v_f = '' THEN
    RAISE EXCEPTION 'volta: ramo da ocorrencia nao reconhecido';
  END IF;

  v_novo := v_alvo || chr(10) || '           || jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados));';
  v_f := '';
  FOREACH v_velho IN ARRAY v_ped LOOP
    IF strpos(v_def, v_velho) > 0 THEN
      v_def := replace(v_def, v_velho, v_novo);
      v_f := v_f || 'x';
    END IF;
  END LOOP;
  IF v_f = '' THEN
    RAISE EXCEPTION 'volta: ramo do pedido nao reconhecido';
  END IF;

  EXECUTE v_def;
END;
$volta$;

drop function if exists public.ramo_ocorrencia_resolvida(jsonb, jsonb);
drop function if exists public.ramo_pedido_formalizado(uuid, timestamptz, jsonb, jsonb);
drop function if exists public.exigir_ramo_do_tratador(text);

commit;
