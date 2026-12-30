-- E265b - a funcao do tratador voltou a perder os ramos de ocorrencia e pedido.
--
-- Medicao em producao (31/12/2026):
--   pg_proc.eventos_tratador_do_sistema -> prosrc sem 'pedido.formalizado' e sem
--   'ocorrencia.resolvida'. A versao em producao tem so compra.emitida,
--   kit.rota.teste e o caminho generico do modulo de tarefas.
--
-- Causa: a 20270107000000_E265 reescreveu a funcao inteira a partir da versao que
-- ela conhecia. Como o numero dela e o maior, foi aplicada depois da
-- 20270105250000_INTEG_ocorrencia_resolvida e da 20270105310000_INTEG_pedido_formalizado,
-- e a reescrita apagou os dois ramos que essas duas tinham posto.
--
-- Efeito real: `pedido.formalizado` do Champions foi recusado como tipo_nao_tratado
-- apos a E265. O Primeiro passo dos tres pedidos de teste depende dele.
--
-- Mudanca: a funcao volta com TODOS os ramos, e este arquivo passa a ser o unico
-- dono dela daqui para a frente. Quem precisar mudar um ramo muda aqui, nao
-- reescreve a funcao noutra migration.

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

  if e.tipo = 'ocorrencia.resolvida' then
    if coalesce(e.origem, '') not in ('supply', 'promo_supply') then
      raise exception 'ocorrencia.resolvida de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo)
           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);
  end if;

  if e.tipo = 'pedido.formalizado' then
    if coalesce(e.origem, '') not in ('champions', 'promo_champions') then
      raise exception 'pedido.formalizado de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo)
           || jsonb_build_object('pedido', public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados));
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

-- Os eventos que ficaram sem tratamento porque o ramo tinha sumido voltam para a fila.
update public.evento_inbox_erros
   set resolvido_em = now()
 where resolvido_em is null
   and tipo in ('pedido.formalizado', 'ocorrencia.resolvida');

update public.evento_inbox
   set processado_em = null
 where tipo in ('pedido.formalizado', 'ocorrencia.resolvida')
   and processado_em is null;