-- O pedido formalizado do Champions deixa de levar o retorno embrulhado em
-- jsonb_build_object('pedido', ...). O operador || nao propaga NULL: quando
-- registrar_pedido_formalizado devolvesse NULL, o evento sairia como processado com
-- "pedido": null e o pedido sumiria sem erro. Agora o retorno entra em v_ret e, se
-- vier nulo, exigir_ramo_do_tratador faz o evento falhar e reprocessar.
--
-- A 20270125000000 pode ter passado antes e ja ter aplicado este mesmo texto;
-- CREATE OR REPLACE repete o corpo final, sem depender do formato anterior.
-- Base: corpo de eventos_tratador_do_sistema lido da producao em 30/12/2026, com o
-- ramo do pedido corrigido. Idempotente: CREATE OR REPLACE.
-- Volta: supabase/rollbacks/20270201000000_FIX_eventos_tratador_pedido_null.volta.sql
set local lock_timeout = '5s';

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

  -- SONDA: aviso com dados.sonda = true nao e pedido de verdade. Responde "sonda recebida" e nao cria lote,
  -- nao mexe em estoque e nao grava nada. Vale para TODOS os tipos (decisao do dono via coordenacao, 30/12/2026).
  -- Vem antes de qualquer ramo para que a sonda nunca caia em validacao de payload, origem ou pre-requisito.
  if coalesce((e.dados ->> 'sonda')::boolean, false) then
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo, 'resultado', 'sonda_recebida');
  end if;

  if e.tipo = 'compra.emitida' then
    if coalesce(e.origem, '') not in ('supply', 'promo_supply', 'supply-sonda', 'supply-sonda-ensaio') then
      raise exception 'compra.emitida de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    v_n := public.lote_previsto_de_compra_emitida(e.ids, e.dados);
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo, 'lotes_criados', v_n);
  end if;

  if e.tipo = 'ocorrencia.resolvida' then
    if coalesce(e.origem, '') not in ('supply', 'promo_supply') then
      raise exception 'ocorrencia.resolvida de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    v_ret := public.registrar_ocorrencia_resolvida(e.ids, e.dados);
    if v_ret is null or jsonb_typeof(v_ret) <> 'object' then
      perform public.exigir_ramo_do_tratador('ocorrencia resolvida');
    end if;
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo)
           || v_ret;
  end if;

  if e.tipo = 'pedido.formalizado' then
    if coalesce(e.origem, '') not in ('champions', 'promo_champions') then
      raise exception 'pedido.formalizado de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    v_ret := public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados);
    if v_ret is null or jsonb_typeof(v_ret) <> 'object' then
      perform public.exigir_ramo_do_tratador('pedido formalizado');
    end if;
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo)
           || jsonb_build_object('pedido', v_ret);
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
$function$

