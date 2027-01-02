-- E265 (2a parte, depois da 20270111000000): 2 dos 4 eventos presos de 24-25/12 nao eram sonda=true.
--   (1) supply-sonda com dados.sonda = "loggi" (TEXTO) estourava no cast ::boolean;
--   (2) supply-sonda-ensaio com numero ENSAIO-001 vinha sem champions_item_id e sem quantidade, e a
--       previsao de compra recusava.
-- Agora sonda e reconhecida por texto (qualquer valor que nao seja ''/false/f/0/null) e compra com
-- numero ENSAIO* responde "ensaio_recebido". Nenhum dos 2 grava estoque, lote ou pedido.
-- SONDA DE INTEGRACAO: aviso com dados.sonda = true e aceito e NAO cria lote.
--
-- Sintoma que trouxe esta migration (30/12/2026): os 3 erros abertos de origem supply-sonda
-- (a3f1e232, 29971641, 75aa8747) voltavam com "compra.emitida sem ids.supply_pedido_compra_id".
-- Nao era a origem (ja aceita desde a E265): o payload da sonda e {sonda:true, pedido_id:...} e nao tem
-- supply_pedido_compra_id, numero nem singu_fornecedor_id, que lote_previsto_de_compra_emitida exige.
-- Reenfileirar so trocava a mensagem do erro.
--
-- Contrato definido pelo dono via coordenacao (mural, linha 6305): aviso com dados.sonda = true e aceito,
-- responde "sonda recebida", e NAO cria lote nem mexe em estoque. Vale para todos os tipos.
--
-- O ramo vem ANTES de todos os outros: sonda nunca passa por validacao de payload, origem ou pre-requisito.
--
-- Base: corpo de eventos_tratador_do_sistema lido da producao em 30/12/2026 (unico arquivo dono, regra do 6109).
-- Idempotente: CREATE OR REPLACE. Repetir nao muda nada. Volta: supabase/rollbacks/<esta versao>.volta.sql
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
  -- Sonda tambem em TEXTO: o Supply manda dados.sonda = "loggi" (nome do ensaio) e o cast direto
  -- ::boolean estourava com 'invalid input syntax for type boolean', prendendo o evento na inbox.
  -- So '', false, f, 0 e null querem dizer "nao e sonda".
  if lower(btrim(coalesce(e.dados ->> 'sonda', ''))) not in ('', 'false', 'f', '0', 'null') then
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo, 'resultado', 'sonda_recebida');
  end if;

  if e.tipo = 'compra.emitida' then
    if coalesce(e.origem, '') not in ('supply', 'promo_supply', 'supply-sonda', 'supply-sonda-ensaio') then
      raise exception 'compra.emitida de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    -- Compra de ENSAIO (numero ENSAIO-*) e teste de integracao: responde sem criar lote. O item vem
    -- sem champions_item_id e sem quantidade, e a previsao de compra recusaria o evento para sempre.
    if upper(coalesce(e.dados ->> 'numero', e.ids ->> 'numero', '')) like 'ENSAIO%' then
      return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo, 'resultado', 'ensaio_recebido');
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
$function$

