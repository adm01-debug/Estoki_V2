-- E265 - [CAMINHO]: compra.emitida das sondas do Supply passa a virar lote previsto.
--
-- Medicao em producao (29/12/2026) antes da mudanca:
--   evento_inbox_erros  -> compra.emitida: 3 linhas, todas 'origem nao aceita',
--                          origem = supply-sonda (2) e supply-sonda-ensaio (1), de 24 e 25/12.
--   evento_inbox_sem_tratador -> vazio.
-- O ensaio de ponta a ponta do Supply manda a compra emitida com o sufixo de sonda e o
-- Estoque recusava, deixando o lote previsto de fora. As sondas sao o proprio Supply
-- testando o caminho real, entao o tratamento e o mesmo.
--
-- Mudanca: uma linha - a lista de origens aceitas ganha as duas sondas. Nada mais da
-- funcao muda, porque ela e a mesma que a #1516 tambem toca.

create or replace function public.eventos_tratador_do_sistema(p_evento_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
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
    if coalesce(e.origem, '') not in ('supply', 'promo_supply', 'supply-sonda', 'supply-sonda-ensaio') then
      raise exception 'compra.emitida de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    v_n := public.lote_previsto_de_compra_emitida(e.ids, e.dados);
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo, 'lotes_criados', v_n);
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
$$;
revoke all on function public.eventos_tratador_do_sistema(uuid) from public, anon, authenticated;
grant execute on function public.eventos_tratador_do_sistema(uuid) to service_role;
comment on function public.eventos_tratador_do_sistema(uuid) is
  'Tratador da inbox do Estoki, chamado pelo roteador do kit (evento_inbox_processar). compra.emitida do Supply vira lote previsto; o resto vai para tarefas_processar_evento, se existir. Falha lança exceção.';
