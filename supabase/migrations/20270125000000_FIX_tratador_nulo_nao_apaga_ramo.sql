-- 20270125000000_FIX_tratador_nulo_nao_apaga_ramo
--
-- Defeito: em public.eventos_tratador_do_sistema(uuid), um ramo do tratador que devolve NULL
-- NAO some do objeto (o || de jsonb ignora nulo), ele fica como "ramo": null. O evento sai
-- como processado e o pedido/ocorrencia nunca e aplicado: perda silenciosa.
--   pedido.formalizado    -> jsonb_build_object('pedido', NULL)                 => {"pedido": null}
--   ocorrencia.resolvida  -> NULL || ... (o || ignora)                          => ramo ausente
--
-- Por que coalesce(..., '{}'::jsonb) NAO conserta: o objeto continua valido (so deixa de ter o
-- ramo) e o evento segue como processado. Medido: {"pedido": null, "tratador": "estoki"}.
--
-- Correcao: o tratador passa a FALHAR (raise) quando o ramo nao devolve objeto, pelo helper
-- public.exigir_ramo_do_tratador(text). A falha e aberta: o evento nao e marcado como processado
-- e volta para reprocessar (evento_inbox.motivo).
--
-- NAO se pode embrulhar em coalesce nem em CASE: jsonb_build_object avalia todos os argumentos e o
-- planejador avalia subexpressoes sempre. Por isso a migracao troca o ramo por uma chamada em bloco
-- proprio, que so executa o raise quando o resultado e realmente nulo.

create or replace function public.exigir_ramo_do_tratador(p_ramo text)
returns jsonb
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
  v_alvo  text := 'jsonb_build_object(''tratador'', ''estoki'', ''tipo'', e.tipo)';
  v_ocorr text[] := array[
    v_alvo || chr(10) || '           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);',
    v_alvo || chr(10) || '           || coalesce(public.registrar_ocorrencia_resolvida(e.ids, e.dados), ''{}''::jsonb);',
    -- forma intermediaria (remendo anterior, que so trocava o coalesce pelo CASE):
    v_alvo || chr(10) || '           || case when public.registrar_ocorrencia_resolvida(e.ids, e.dados) is null' || chr(10)
           || '                   then public.exigir_ramo_do_tratador(''ocorrencia resolvida'')' || chr(10)
           || '                   else public.registrar_ocorrencia_resolvida(e.ids, e.dados) end;'
  ];
  v_ped   text[] := array[
    v_alvo || chr(10) || '           || jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados));',
    v_alvo || chr(10) || '           || coalesce(jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)), ''{}''::jsonb);',
    -- forma intermediaria:
    v_alvo || chr(10) || '           || case when public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados) is null' || chr(10)
           || '                   then public.exigir_ramo_do_tratador(''pedido formalizado'')' || chr(10)
           || '                   else jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)) end;'
  ];
  v_f    text;
BEGIN
  v_def := pg_get_functiondef('public.eventos_tratador_do_sistema(uuid)'::regprocedure);

  -- Ramo da ocorrencia: o resultado e o proprio objeto a concatenar; nulo nao conta como resolvido.
  v_novo := v_alvo || chr(10) || '           || public.exigir_ramo_resolvido(public.registrar_ocorrencia_resolvida(e.ids, e.dados), ''ocorrencia resolvida'');';
  v_f := '';
  FOREACH v_velho IN ARRAY v_ocorr LOOP
    IF strpos(v_def, v_velho) > 0 THEN
      v_def := replace(v_def, v_velho, v_novo);
      v_f := v_f || 'x';
    END IF;
  END LOOP;
  IF v_f = '' AND strpos(v_def, 'public.ramo_ocorrencia_resolvida(') = 0 THEN
    RAISE EXCEPTION 'tratador: ramo da ocorrencia nao encontrado no corpo no ar';
  END IF;

  -- Ramo do pedido.
  v_novo := v_alvo || chr(10) || '           || jsonb_build_object(''pedido'', public.exigir_ramo_resolvido(public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados), ''pedido formalizado''));';
  v_f := '';
  FOREACH v_velho IN ARRAY v_ped LOOP
    IF strpos(v_def, v_velho) > 0 THEN
      v_def := replace(v_def, v_velho, v_novo);
      v_f := v_f || 'x';
    END IF;
  END LOOP;
  IF v_f = '' AND strpos(v_def, 'public.ramo_pedido_formalizado(') = 0 THEN
    RAISE EXCEPTION 'tratador: ramo do pedido nao encontrado no corpo no ar';
  END IF;

  EXECUTE v_def;
END;
$mig$;
