-- OCORRENCIA RESOLVIDA: o Estoki registra o que Compras decidiu.
--
-- O Estoki avisa a ocorrencia (`ocorrencia.aberta`), Compras resolve com o fornecedor, e o resultado nao voltava
-- para quem abriu. O Supply passa a mandar `ocorrencia.resolvida` v1, com o mesmo `ocorrencia_id`.
--
-- So registra: fica no historico do lote, e a ocorrencia que ainda estava "aberto" passa a encerrada. Ocorrencia em
-- investigacao ou com parecer nao muda de situacao: a investigacao e de quem a abriu; so ganha a anotacao.
-- Nao mexe em saldo, triagem nem repescagem, seja qual for o desfecho. O valor de abatimento nao e guardado aqui: e
-- assunto do Finance.
--
-- O `ocorrencia_id` pode ser de um registro de `ocorrencias_perda` ou de um lote com falta no recebimento: o Estoki
-- usa os dois. Id que nao existe aqui, ou de outra compra, vira erro no painel de eventos, com o aviso guardado.
-- O mesmo desfecho reenviado nao registra duas vezes.
--
-- Idempotente. Volta: estado-anterior-estoki/volta-ocorrencia-resolvida.sql (coordenacao).
set local lock_timeout = '5s';

create or replace function public.registrar_ocorrencia_resolvida(p_ids jsonb, p_dados jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_txt      text := nullif(btrim(p_dados ->> 'ocorrencia_id'), '');
  v_id       uuid;
  v_desfecho text := p_dados ->> 'desfecho';
  v_frase    text;
  v_registro public.ocorrencias_perda%rowtype;
  v_lote     public.lotes%rowtype;
begin
  if v_txt is null or v_txt !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
    raise exception 'ocorrencia.resolvida com ocorrencia_id inválido: %', coalesce(v_txt, '(vazio)');
  end if;
  v_id := v_txt::uuid;
  v_frase := case v_desfecho
    when 'reposicao'         then 'o fornecedor vai repor'
    when 'abatimento'        then 'a empresa fica com a peça, com desconto do fornecedor'
    when 'conserto_cobrado'  then 'a empresa conserta e cobra do fornecedor'
    when 'devolucao'         then 'a peça volta ao fornecedor'
    when 'aceito_sem_ajuste' then 'aceita como veio, sem desconto'
  end;
  if v_frase is null then
    raise exception 'ocorrencia.resolvida % com desfecho desconhecido: %', v_id, coalesce(v_desfecho, '(vazio)');
  end if;

  select * into v_registro from public.ocorrencias_perda o where o.id = v_id for update;
  select * into v_lote from public.lotes l where l.id = coalesce(v_registro.lote_id, case when v_registro.id is null then v_id end);
  if v_registro.id is null and v_lote.id is null then
    raise exception 'ocorrencia.resolvida: a ocorrência % não existe no Estoki', v_id;
  end if;
  if v_lote.supply_pedido_compra_id is distinct from nullif(btrim(p_ids ->> 'supply_pedido_compra_id'), '')
     and v_lote.supply_pedido_compra_id is not null then
    raise exception 'ocorrencia.resolvida: a ocorrência % é de outra compra', v_id;
  end if;

  if exists (select 1 from public.rastreamento_historico h
              where h.lote_id is not distinct from v_lote.id and h.detalhes ->> 'ocorrencia_id' = v_txt
                and h.detalhes ->> 'desfecho' = v_desfecho
                and h.detalhes ->> 'resolvida_em' is not distinct from p_dados ->> 'resolvida_em') then
    return jsonb_build_object('ocorrencia_id', v_id, 'resultado', 'repetida');
  end if;

  insert into public.rastreamento_historico
    (tipo_evento, produto_id, lote_id, quantidade, descricao, tenant_id, detalhes)
  values ('conferencia', coalesce(v_lote.produto_id, v_registro.produto_id), v_lote.id, v_registro.quantidade,
          'Compras resolveu a ocorrência: ' || v_frase, coalesce(v_lote.tenant_id, v_registro.tenant_id),
          jsonb_build_object('ocorrencia_id', v_txt, 'desfecho', v_desfecho, 'resolvida_em', p_dados ->> 'resolvida_em'));

  if v_registro.id is not null then
    update public.ocorrencias_perda
       set acao_corretiva = concat_ws(' | ', nullif(acao_corretiva, ''), 'Compras: ' || v_frase),
           status = case when status = 'aberto' then 'encerrado' else status end,
           data_encerramento = case when status = 'aberto' then coalesce(data_encerramento, now()) else data_encerramento end
     where id = v_id;
  end if;
  return jsonb_build_object('ocorrencia_id', v_id, 'resultado', 'registrada');
end;
$fn$;
comment on function public.registrar_ocorrencia_resolvida(jsonb, jsonb) is
  'ocorrencia.resolvida v1 do Supply: historico do lote e encerramento da ocorrencia aberta. Nao mexe em saldo.';
revoke all on function public.registrar_ocorrencia_resolvida(jsonb, jsonb) from public, anon, authenticated, service_role;

-- Corpo que esta em producao em 27/12/2026, com o tipo novo.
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
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo)
           || public.registrar_ocorrencia_resolvida(e.ids, e.dados);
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
grant execute on function public.eventos_tratador_do_sistema(uuid) to service_role;
