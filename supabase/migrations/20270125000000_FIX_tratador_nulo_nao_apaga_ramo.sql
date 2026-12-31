-- Sentinela (recado 9649): o `||` do jsonb nao propaga NULL. O defeito aparece de dois jeitos,
-- e o segundo e o que se perdeu na primeira versao desta migracao:
--
--   1. o ramo devolve NULL cru     -> o objeto inteiro vira NULL e o evento sai como processado
--                                      sem nada registrado;
--   2. o ramo vira jsonb_build_object('pedido', <NULL>) -> o objeto SOBREVIVE com "pedido": null,
--      e o evento tambem sai como processado. Mesma perda, sem o objeto sumir.
--
-- coalesce(..., '{}'::jsonb) so conserta o caso 1. Medido no banco de ensaio: com o stub
-- devolvendo NULL o tratador respondia {"tipo": "pedido.formalizado", "pedido": null, ...}.
--
-- Correcao: o ramo que nao devolveu objeto FAZ O EVENTO FALHAR. A excecao e aberta pelo kit
-- (processado_em fica nulo) e o evento volta para a fila quando a falha for corrigida. Um
-- pedido que nao foi registrado nunca pode ser contado como processado.
--
-- Troca por trecho exato sobre o corpo que esta no ar (pg_get_functiondef), e para se o
-- trecho nao for encontrado - nunca devolve corpo velho.
--
-- Rodar com: psql -v ON_ERROR_STOP=1 -f <este arquivo>   (BEGIN/COMMIT no arquivo)

BEGIN;

-- O ramo que nao devolveu nada levanta excecao com o nome do ramo. SECURITY INVOKER (o tratador ja e
-- SECURITY DEFINER) e sem acesso publico: so o corpo do tratador chama.
create or replace function public.exigir_ramo_do_tratador(p_ramo text)
returns jsonb
language plpgsql
immutable
set search_path to ''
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
BEGIN
  v_def := pg_get_functiondef('public.eventos_tratador_do_sistema(uuid)'::regprocedure);

  -- Ramo da ocorrencia: um retorno nulo nao conta como resolvido.
  v_velho := v_alvo || chr(10) || '           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);';
  v_novo  := v_alvo || chr(10) || '           || case when public.registrar_ocorrencia_resolvida(e.ids, e.dados) is null'
             || chr(10) || '                   then public.exigir_ramo_do_tratador(''ocorrencia resolvida'')'
             || chr(10) || '                   else public.registrar_ocorrencia_resolvida(e.ids, e.dados) end;';
  IF strpos(v_def, v_velho) > 0 THEN
    v_def := replace(v_def, v_velho, v_novo);
  ELSE
    -- Forma intermediaria (coalesce para '{}'): o objeto sobrevive vazio e o evento passa como
    -- processado sem nada resolvido. Mesma perda, outro caminho.
    v_velho := v_alvo || chr(10) || '           || coalesce(public.registrar_ocorrencia_resolvida(e.ids, e.dados), ''{}''::jsonb);';
    IF strpos(v_def, v_velho) > 0 THEN
      v_def := replace(v_def, v_velho, v_novo);
    ELSIF strpos(v_def, 'exigir_ramo_do_tratador(''ocorrencia resolvida'')') = 0 THEN
      RAISE EXCEPTION 'tratador: ramo da ocorrencia nao encontrado no corpo no ar';
    END IF;
  END IF;

  -- Ramo do pedido: o objeto do pedido existe, mas com valor nulo? Tambem e perda.
  -- Forma original da main (sem coalesce nenhum): e por ela que o nulo escapa hoje.
  -- jsonb_build_object avalia TODOS os argumentos: coalesce/funcao ali dentro dispara sempre. Por isso o
  -- CASE, que so chama a excecao quando o pedido nao foi registrado.
  v_novo  := v_alvo || chr(10) || '           || case when public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados) is null'
             || chr(10) || '                   then public.exigir_ramo_do_tratador(''pedido formalizado'')'
             || chr(10) || '                   else jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)) end;';

  v_velho := v_alvo || chr(10) || '           || jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados));';
  IF strpos(v_def, v_velho) > 0 THEN
    v_def := replace(v_def, v_velho, v_novo);
  END IF;

  v_velho := v_alvo || chr(10) || '           || coalesce(jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)), ''{}''::jsonb);';
  IF strpos(v_def, v_velho) > 0 THEN
    v_def := replace(v_def, v_velho, v_novo);
  END IF;

  -- A versao anterior desta migracao (coalesce sobre o objeto inteiro) tambem precisa ser
  -- reconhecida: quem ja a aplicou nao pode ficar com "pedido": null no ar.
  v_velho := '|| coalesce(jsonb_build_object(''pedido'', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados)), ''{}''::jsonb);';
  IF strpos(v_def, v_velho) > 0 THEN
    v_def := replace(v_def, v_velho, v_novo);
  END IF;

  IF strpos(v_def, 'exigir_ramo_do_tratador(''pedido formalizado'')') = 0 THEN
    RAISE EXCEPTION 'tratador: ramo do pedido nao encontrado no corpo no ar';
  END IF;

  EXECUTE v_def;
END;
$mig$;

COMMIT;
