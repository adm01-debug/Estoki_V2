-- F291 (2/2): o lote importado de NF-e entra em conferencia com saldo zero e nunca recebia o
-- saldo conferido; o recebimento manual entrava ja com saldo e a conferencia nao acertava nada.
--
-- Diagnostico (o que existia antes desta migration):
--
--   1. `import_nfe` (20261229190000_F291_nfe_item_fracionado_e_conferencia.sql:136-152) grava o
--      lote com `quantidade_atual = 0` e `status = 'recebido'`, de proposito: o saldo so pode ser
--      liberado depois da conferencia. Mas a conferencia (`ConferenciaRecebimento.handleSalvar`,
--      src/features/receiving/pages/ConferenciaRecebimento.tsx) so grava `quantidade_atual` e
--      `status` no lote. Nenhuma funcao, trigger ou edge soma esse saldo em `estoque_posicao`
--      (`move_stock` so entra por evento de rastreamento). Resultado: lote importado por NF-e
--      ficava com saldo no papel e invisivel para separacao/FEFO/expedicao (que somam
--      `estoque_posicao`). O estoque fisico existia e o sistema nao o via.
--   2. O recebimento manual (`useRecebimentos` -> `receivingService.createRecebimento`) grava
--      `quantidade_atual = quantidade` ja na abertura. Nesse caso a conferencia nunca acerta o
--      saldo, e uma falta de 20 pecas conferida e registrada no lote mas continua disponivel para
--      venda: divergencia silenciosa entre fisico e sistema.
--
-- Correcao (aditiva; nenhuma coluna e alterada ou removida):
--   * `lotes.quantidade_conferida`: saldo ja transferido para `estoque_posicao` na conferencia.
--     E o denominador do delta, entao conferir duas vezes (ou corrigir a contagem) move so a
--     diferenca, nunca soma o total de novo.
--   * `public.concluir_conferencia_lote(p_lote_id, p_quantidade, p_posicao_id)`: grava a
--     conferencia no lote e move o delta para a posicao, numa unica transacao. O saldo do lote
--     passa a ser `quantidade_conferida` (o que foi contado), nao o valor que o chamador mandou.
--     Idempotente por delta: reenviar a mesma contagem nao move nada.
--
-- Ordem de deploy: esta migration precisa estar aplicada ANTES do front que chama a RPC. A tela
-- mantem o caminho antigo (UPDATE direto em `lotes`) quando a RPC nao existe, entao versao
-- anterior da tela continua funcionando durante a janela de deploy.


alter table public.lotes
  add column if not exists quantidade_conferida integer;

comment on column public.lotes.quantidade_conferida is
  'F291: unidades efetivamente conferidas e ja transferidas para estoque_posicao na conferencia. NULL = lote nao passou pela RPC de conferencia (todos os lotes criados antes desta migration).';

-- Lote que ja nasceu com saldo no estoque (recebimento manual anterior, ou importantepath de
-- `create-lot`) nunca fez conferencia: marca o saldo atual como ja transferido. Sem isso a
-- primeira conferencia pos-deploy contaria o lote inteiro como excedente e duplicaria o estoque.
-- So toca lote fora dos estados de conferencia, para nao mascarar um lote em aberto.
update public.lotes
   set quantidade_conferida = quantidade_atual
 where quantidade_conferida is null
   and quantidade_atual > 0
   and status in ('aguardando', 'em_transito', 'recebido', 'em_conferencia');


create or replace function public.concluir_conferencia_lote(
  p_lote_id uuid,
  p_quantidade integer,
  p_posicao_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_user     uuid := auth.uid();
  v_lote     public.lotes%rowtype;
  v_conferida integer;
  v_delta    integer;
  v_posicao  uuid;
  v_status   text;
  v_saldo    integer;
begin
  -- SECURITY DEFINER nao passa por RLS: a autorizacao e feita aqui na mao, com os mesmos papeis
  -- que a tela de conferencia ja exigia.
  if not (public.has_role(v_user, 'admin')
          or public.has_role(v_user, 'supervisor')
          or public.has_role(v_user, 'operador')) then
    raise exception 'nao autorizado a conferir recebimento' using errcode = '42501';
  end if;

  select * into v_lote from public.lotes where id = p_lote_id for update;
  if not found then
    raise exception 'lote % nao existe', p_lote_id using errcode = 'no_data_found';
  end if;

  -- Escopo de tenant na mao: sem isto um usuario de outro tenant conferiria o lote alheio.
  if public.effective_tenant_id() is not null
     and v_lote.tenant_id is not null
     and v_lote.tenant_id <> public.effective_tenant_id() then
    raise exception 'lote pertence a outro tenant' using errcode = '42501';
  end if;

  if v_lote.status not in ('aguardando', 'em_transito', 'recebido', 'em_conferencia', 'conferido')
     and v_lote.quantidade_conferida is null then
    raise exception 'lote % esta em % e nao aceita conferencia', v_lote.numero_lote, v_lote.status
      using errcode = 'check_violation';
  end if;

  if p_quantidade is null or p_quantidade < 0 then
    raise exception 'quantidade conferida invalida: %', p_quantidade using errcode = '22023';
  end if;

  -- Delta = contado agora menos o que ja foi transferido. Lote que veio do recebimento manual
  -- tem quantidade_conferida = quantidade_atual (ver o UPDATE acima) e portanto delta 0.
  v_conferida := coalesce(v_lote.quantidade_conferida, 0);
  v_delta     := p_quantidade - v_conferida;

  if v_delta <> 0 then
    v_posicao := p_posicao_id;
    -- Sem posicao informada pela tela, usa a ultima posicao conhecida do produto (a do proprio
    -- lote primeiro). Se nem isso existir, para com mensagem de negocio em vez de adivinhar.
    if v_posicao is null then
      select ep.posicao_id into v_posicao
        from public.estoque_posicao ep
       where ep.produto_id = v_lote.produto_id
       order by (ep.lote_id = v_lote.id) desc, ep.updated_at desc
       limit 1;
    end if;

    if v_posicao is null then
      raise exception
        'lote %: sem posicao de estoque para receber a conferencia. Escaneie a etiqueta da posicao.',
        v_lote.numero_lote using errcode = '22023';
    end if;

    if v_delta > 0 then
      -- (posicao_id, produto_id, lote_id) e a chave unica de estoque_posicao; o lote entra no
      -- saldo da posicao, e nao num saldo agregado sem lote, para FEFO/LIFO enxergarem validade.
      insert into public.estoque_posicao (produto_id, posicao_id, lote_id, quantidade, tenant_id)
      values (v_lote.produto_id, v_posicao, v_lote.id, v_delta,
              coalesce(v_lote.tenant_id, public.effective_tenant_id()))
      on conflict (posicao_id, produto_id, lote_id)
      do update set quantidade = public.estoque_posicao.quantidade + excluded.quantidade,
                    updated_at = now();
    else
      -- Baixa pelo lote inteiro (todas as posicoes), porque o material conferido a menos nao
      -- esta em lugar nenhum: a falta e fisica, nao uma transferencia. `for update` nao pode vir
      -- junto de agregacao; a trava e feita nas linhas antes de contar.
      perform 1 from public.estoque_posicao ep where ep.lote_id = v_lote.id for update;
      select coalesce(sum(ep.quantidade), 0) into v_saldo
        from public.estoque_posicao ep
       where ep.lote_id = v_lote.id;
      if v_saldo + v_delta < 0 then
        raise exception
          'lote %: nao e possivel baixar % un, so ha % un no estoque deste lote',
          v_lote.numero_lote, abs(v_delta), v_saldo using errcode = 'check_violation';
      end if;

      -- Baixa pelo lote inteiro (todas as posicoes), porque o material conferido a menos nao
      -- esta em lugar nenhum: a falta e fisica, nao uma transferencia.
      update public.estoque_posicao ep
         set quantidade   = greatest(ep.quantidade + v_delta, 0),
             updated_at   = now()
       where ep.id = (
         select ep2.id
           from public.estoque_posicao ep2
          where ep2.lote_id = v_lote.id
          order by ep2.quantidade desc, ep2.updated_at desc
          limit 1
       );
      delete from public.estoque_posicao ep
       where ep.lote_id = v_lote.id and ep.quantidade <= 0;
    end if;
  end if;

  v_status := case
                when p_quantidade = coalesce(v_lote.quantidade_pedida, v_lote.quantidade_inicial)
                  then 'conferido'
                else 'divergencia'
              end;

  -- Lote ja fechado (conferido/cancelado/bloqueado) so aceita conferencia quando a contagem muda
  -- de verdade: assim corrigir uma contagem errada funciona, mas reabrir lote fechado com o mesmo
  -- numero nao reescreve a trilha de quem conferiu.
  if v_lote.status in ('conferido', 'cancelado', 'quarentena') and v_delta = 0 then
    return jsonb_build_object(
      'lote_id', p_lote_id, 'status', v_lote.status,
      'quantidade_conferida', v_conferida, 'delta_estoque', 0, 'posicao_id', v_posicao,
      'inalterado', true
    );
  end if;

  update public.lotes
     set quantidade_atual     = p_quantidade,
         quantidade_conferida = p_quantidade,
         status               = v_status::public.status_recebimento,
         updated_at           = now()
   where id = p_lote_id;

  return jsonb_build_object(
    'lote_id', p_lote_id,
    'status', v_status,
    'quantidade_conferida', p_quantidade,
    'delta_estoque', v_delta,
    'posicao_id', v_posicao
  );
end;
$fn$;

comment on function public.concluir_conferencia_lote(uuid, integer, uuid) is
  'F291: grava a conferencia do lote e move o delta para estoque_posicao numa transacao. Idempotente por delta: reenviar a mesma contagem nao mexe no estoque.';

revoke all on function public.concluir_conferencia_lote(uuid, integer, uuid) from public, anon;
grant execute on function public.concluir_conferencia_lote(uuid, integer, uuid) to authenticated;
