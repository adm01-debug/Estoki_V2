-- Sentinela (recado 9649): o `||` do jsonb nao propaga NULL â€” um ramo que devolvesse NULL
-- apagava o objeto inteiro ({tratador, tipo} inclusive) e o evento sairia como processado
-- sem nada registrado. Estava igual em 20270109000000:57 e 20270111000000:62.
--
-- Correcao: cada ramo encadeado passa por coalesce(..., '{}'::jsonb). O resultado do ramo
-- nao some mais; se vier NULL, o objeto-base sobrevive e o ramo aparece vazio.
--
-- Troca por trecho exato sobre o corpo que esta no ar (pg_get_functiondef), e para se o
-- trecho nao for encontrado â€” nunca devolve corpo velho.
--
-- Rodar com: psql -v ON_ERROR_STOP=1 -f <este arquivo>   (BEGIN/COMMIT no arquivo)

BEGIN;

DO $mig$
DECLARE
  v_def   text;
  v_velho text;
  v_novo  text;
  v_alvo  text := 'jsonb_build_object(''tratador'', ''estoki'', ''tipo'', e.tipo)';
BEGIN
  v_def := pg_get_functiondef('public.eventos_tratador_do_sistema(uuid)'::regprocedure);

  -- Ramo da ocorrencia: o objeto-base || o retorno direto da funcao.
  v_velho := v_alvo || E'\n           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);';
  v_novo  := v_alvo || E'\n           || coalesce(public.registrar_ocorrencia_resolvida(e.ids, e.dados), ''{}''::jsonb);';
  IF strpos(v_def, v_velho) > 0 THEN
    v_def := replace(v_def, v_velho, v_novo);
  ELSIF strpos(v_def, v_novo) = 0 THEN
    RAISE EXCEPTION 'tratador: ramo da ocorrencia nao encontrado no corpo no ar';
  END IF;

  -- Ramo do pedido: o objeto-base || jsonb_build_object('pedido', <funcao>).
  v_velho := v_alvo || E'\n           || jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados));';
  v_novo  := v_alvo || E'\n           || coalesce(jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)), ''{}''::jsonb);';
  IF strpos(v_def, v_velho) > 0 THEN
    v_def := replace(v_def, v_velho, v_novo);
  ELSIF strpos(v_def, v_novo) = 0 THEN
    RAISE EXCEPTION 'tratador: ramo do pedido nao encontrado no corpo no ar';
  END IF;

  EXECUTE v_def;
END;
$mig$;

COMMIT;