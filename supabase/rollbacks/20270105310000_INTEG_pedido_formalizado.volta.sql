-- Volta da 20270105310000_INTEG_pedido_formalizado.sql (Estoki_V2).
--
-- Registro, nao exclusao: a migration ja esta em producao desde 27/12/2026 e a tabela
-- public.pedidos_esperados tem dado real (pedidos do Champions). Desfazer NAO apaga a tabela.
--
-- O que volta: a funcao public.eventos_tratador_do_sistema ao corpo de antes da 310000,
-- que tratava pedido.formalizado como tipo_nao_tratado.
-- O que fica: public.pedidos_esperados, as policies dela e as linhas gravadas.
--
-- Origem do corpo: estado-anterior-estoki/volta-310000.sql da coordenacao, lido da producao em 29/12/2026.
-- Verificado pelo Sentinela (linha 6258 do mural) e pela conferencia de 30/12.

-- Rodar com: psql -v ON_ERROR_STOP=1 -f <este arquivo>
-- (o BEGIN/COMMIT esta no arquivo; NAO usar --single-transaction junto.)
BEGIN;

CREATE OR REPLACE FUNCTION public.eventos_tratador_do_sistema(p_evento_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  e     public.evento_inbox%rowtype;
  v_n   integer;
  v_ret jsonb;
begin
  select * into e from public.evento_inbox where evento_id = p_evento_id;
  if not found then
    raise exception 'evento % não está na caixa de entrada', p_evento_id using errcode = '22023';
  end if;

  if e.tipo = 'compra.emitida' then
    if coalesce(e.origem, '') not in ('supply', 'promo_supply') then
      raise exception 'compra.emitida de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    v_n := public.lote_previsto_de_compra_emitida(e.ids, e.dados);
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo, 'lotes_criados', v_n);
  end if;

  if e.tipo = 'ocorrencia.resolvida' then
    if coalesce(e.origem, '') not in ('supply', 'promo_supply') then
      raise exception 'ocorrencia.resolvida de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    -- O coalesce nao e enfeite: `x || NULL` em jsonb da NULL, e a linha inteira do tratador
    -- (inclusive 'tratador' e 'tipo') sumiria. Se a rotina devolver nulo, fica o objeto vazio.
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo)
           || coalesce(public.registrar_ocorrencia_resolvida(e.ids, e.dados), '{}'::jsonb);
  end if;

  if e.tipo = 'kit.rota.teste' then
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo, 'resultado', 'teste_de_rota');
  end if;

  if to_regprocedure('public.tarefas_processar_evento(uuid,text,text,jsonb)') is null then
    raise exception 'tipo_nao_tratado: %', e.tipo;
  end if;

  -- Mesma mescla do roteador do kit: os ids universais entram como campos de dados.
  -- Chamada dinâmica porque o módulo de tarefas pode não existir neste banco.
  execute 'select public.tarefas_processar_evento($1, $2, $3, $4)'
     into v_ret
    using e.evento_id, e.tipo, e.origem, coalesce(e.ids, '{}'::jsonb) || coalesce(e.dados, '{}'::jsonb);

  -- O módulo de tarefas devolve só {repetido, criadas, concluidas} vazios quando
  -- nenhuma regra, robô ou espelho usou o evento. Fora das famílias que ele espelha
  -- sem devolver nada (feriado e colaborador do DP, acesso, carteira do Singu,
  -- tarefa pedida por outro sistema), isso é tipo sem tratamento: a exceção faz o
  -- kit registrar o erro ABERTO e deixar `processado_em` nulo, para o evento ser
  -- reprocessado quando a regra existir.
  if not coalesce((v_ret ->> 'repetido')::boolean, false)
     and (v_ret - 'repetido' - 'criadas' - 'concluidas') = '{}'::jsonb
     and coalesce(jsonb_array_length(v_ret -> 'criadas'), 0) = 0
     and coalesce(jsonb_array_length(v_ret -> 'concluidas'), 0) = 0
     and e.tipo not like 'calendario.feriado.%'
     and e.tipo not like 'colaborador.%'
     and e.tipo not like 'acesso.%'
     and e.tipo not in ('singu.carteira.transferida', 'tarefa.solicitada') then
    raise exception 'tipo_nao_tratado: %', e.tipo;
  end if;
  return v_ret;
end;
$function$;
revoke all on function public.eventos_tratador_do_sistema(uuid) from public, anon, authenticated;
drop function if exists public.registrar_pedido_formalizado(uuid, timestamptz, jsonb, jsonb);

COMMIT;
