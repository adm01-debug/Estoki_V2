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
  v_novo := v_alvo || chr(10) || '           || public.ramo_ocorrencia_resolvida(e.ids, e.dados);';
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
  v_novo := v_alvo || chr(10) || '           || public.ramo_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados);';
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

-- Os dois ramos, cada um em bloco proprio: a checagem de nulo roda so quando chega a vez dela.
create or replace function public.ramo_ocorrencia_resolvida(p_ids jsonb, p_dados jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $fn$
declare
  v_res jsonb;
begin
  v_res := public.registrar_ocorrencia_resolvida(p_ids, p_dados);
  if v_res is null then
    perform public.exigir_ramo_do_tratador('ocorrencia resolvida');
  end if;
  return v_res;
end;
$fn$;

create or replace function public.ramo_pedido_formalizado(p_evento_id uuid, p_ocorrido_em timestamptz, p_ids jsonb, p_dados jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = pg_catalog, public
as $fn$
declare
  v_res jsonb;
begin
  v_res := public.registrar_pedido_formalizado(p_evento_id, p_ocorrido_em, p_ids, p_dados);
  if v_res is null then
    perform public.exigir_ramo_do_tratador('pedido formalizado');
  end if;
  return jsonb_build_object('pedido', v_res);
end;
$fn$;

revoke all on function public.ramo_ocorrencia_resolvida(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.ramo_pedido_formalizado(uuid, timestamptz, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.ramo_ocorrencia_resolvida(jsonb, jsonb) to service_role;
grant execute on function public.ramo_pedido_formalizado(uuid, timestamptz, jsonb, jsonb) to service_role;

comment on function public.ramo_ocorrencia_resolvida(jsonb, jsonb) is
  'Ramo ocorrencia.resolvida do tratador: falha em vez de devolver objeto sem o ramo.';
comment on function public.ramo_pedido_formalizado(uuid, timestamptz, jsonb, jsonb) is
  'Ramo pedido.formalizado do tratador: falha em vez de devolver {"pedido": null}.';
