-- 20270125000000_FIX_tratador_nulo_nao_apaga_ramo
--
-- Defeito: em public.eventos_tratador_do_sistema(uuid) um ramo do tratador que devolve NULL NAO
-- some do objeto -- o || de jsonb ignora nulo, mas jsonb_build_object nao: ele grava a chave com
-- null. O evento sai como processado sem efeito (perda silenciosa):
--   pedido.formalizado    -> {"pedido": null, "tratador": "estoki"}
--   ocorrencia.resolvida  -> ramo ausente do objeto
--
-- Por que coalesce(..., '{}'::jsonb) NAO conserta: o objeto continua valido e o evento segue
-- processado. Medido: {"pedido": null, "tratador": "estoki"}.
--
-- Correcao: o tratador passa a FALHAR quando o ramo nao devolve objeto. A falha e aberta: o evento
-- nao e marcado como processado e volta para reprocessar.
--
-- NAO da para checar dentro da expressao: jsonb_build_object avalia TODOS os argumentos e o
-- planejador antecipa subexpressoes (medido: CASE ... then raise disparava sempre, mesmo com a
-- condicao falsa). A checagem tem de ser um IF em bloco plpgsql. Por isso esta migration reescreve
-- o corpo inteiro da funcao, preservando todo o resto. O rollback (supabase/rollbacks/...volta.sql)
-- devolve o corpo anterior byte a byte, congelado em arquivo.

create or replace function public.exigir_ramo_do_tratador(p_ramo text)
returns void
language plpgsql
-- VOLATILE de proposito: immutable deixaria o planejador dobrar/antecipar a chamada, e o efeito
-- dela e levantar erro, nao calcular valor.
volatile
security invoker
set search_path = pg_catalog, public
as $fn$
begin
  raise exception 'ramo_sem_resultado: % nao devolveu objeto; o evento NAO foi processado', p_ramo
    using errcode = '22023';
end;
$fn$;

revoke all on function public.exigir_ramo_do_tratador(text) from public, anon, authenticated;
grant execute on function public.exigir_ramo_do_tratador(text) to service_role;

DO $mig$
DECLARE
  v_def   text;
  v_velho text;
  v_novo  text;
  v_alvo  text := 'return jsonb_build_object(''tratador'', ''estoki'', ''tipo'', e.tipo)';
  v_ocorr text[] := array[
    v_alvo || chr(10) || '           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);',
    v_alvo || chr(10) || '           || coalesce(public.registrar_ocorrencia_resolvida(e.ids, e.dados), ''{}''::jsonb);',
    v_alvo || chr(10) || '           || case when public.registrar_ocorrencia_resolvida(e.ids, e.dados) is null' || chr(10)
           || '                   then public.exigir_ramo_do_tratador(''ocorrencia resolvida'')' || chr(10)
           || '                   else public.registrar_ocorrencia_resolvida(e.ids, e.dados) end;'
  ];
  v_ped   text[] := array[
    v_alvo || chr(10) || '           || jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados));',
    -- Corpo que chega a esta migration depois da 20270121000000 (que troca o embrulho pelo || direto):
    -- o ramo ja vem sem jsonb_build_object e o v_ret do pedido e o retorno inteiro da chamada.
    v_alvo || chr(10) || '           || public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados);',
    v_alvo || chr(10) || '           || coalesce(jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)), ''{}''::jsonb);',
    v_alvo || chr(10) || '           || case when public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados) is null' || chr(10)
           || '                   then public.exigir_ramo_do_tratador(''pedido formalizado'')' || chr(10)
           || '                   else jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)) end;'
  ];
  v_f text;
BEGIN
  v_def := pg_get_functiondef('public.eventos_tratador_do_sistema(uuid)'::regprocedure);

  -- Ramo da ocorrencia: checagem em IF, antes do return.
  v_novo := chr(10) || '    v_ret := public.registrar_ocorrencia_resolvida(e.ids, e.dados);' || chr(10)
         || '    if v_ret is null then' || chr(10)
         || '      perform public.exigir_ramo_do_tratador(''ocorrencia resolvida'');' || chr(10)
         || '    end if;' || chr(10)
         || '    ' || v_alvo || chr(10) || '           || v_ret;';
  v_f := '';
  FOREACH v_velho IN ARRAY v_ocorr LOOP
    IF strpos(v_def, v_velho) > 0 THEN
      v_def := replace(v_def, v_velho, v_novo);
      v_f := v_f || 'x';
    END IF;
  END LOOP;
  IF v_f = '' AND strpos(v_def, 'exigir_ramo_do_tratador(''ocorrencia resolvida'')') = 0 THEN
    RAISE EXCEPTION 'tratador: ramo da ocorrencia nao encontrado no corpo no ar';
  END IF;

  -- Ramo do pedido.
  v_novo := chr(10) || '    v_ret := public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados);' || chr(10)
         || '    if v_ret is null then' || chr(10)
         || '      perform public.exigir_ramo_do_tratador(''pedido formalizado'');' || chr(10)
         || '    end if;' || chr(10)
         || '    ' || v_alvo || chr(10) || '           || jsonb_build_object(''pedido'', v_ret);';
  v_f := '';
  FOREACH v_velho IN ARRAY v_ped LOOP
    IF strpos(v_def, v_velho) > 0 THEN
      v_def := replace(v_def, v_velho, v_novo);
      v_f := v_f || 'x';
    END IF;
  END LOOP;
  IF v_f = '' AND strpos(v_def, 'exigir_ramo_do_tratador(''pedido formalizado'')') = 0 THEN
    RAISE EXCEPTION 'tratador: ramo do pedido nao encontrado no corpo no ar';
  END IF;

  EXECUTE v_def;
END;
$mig$;

