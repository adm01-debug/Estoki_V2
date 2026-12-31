-- PEDIDO FORMALIZADO: o Estoki passa a guardar o pedido fechado no Champions.
--
-- O Champions avisa `pedido.formalizado` (versao 2) uma vez por pedido. Aqui o aviso virava erro "tipo_nao_tratado".
-- Agora vira uma linha em `pedidos_esperados`: numero, prazo prometido e itens. So isso.
--
-- Nao cria lote, movimento, separacao nem tela: o Estoque ve a chegada quando Compras emite a compra, com a previsao
-- (decisao do dono, 27/12/2026). A ligacao com o lote e `champions_pedido_id`, que ja existe em `lotes`.
--
-- Preco, dados do cliente e endereco NAO sao guardados: o Estoque nao precisa deles.
--
-- Repetir o aviso nao duplica. Aviso novo do mesmo pedido atualiza a linha; aviso mais antigo que chega atrasado nao
-- desfaz o mais novo. `eh_teste` marca o pedido cujo numero comeca por "TESTE-".
--
-- Quem ve: o mesmo de `lotes`, quem esta logado na propria empresa. Ninguem grava pela API, so o tratador do evento.
--
-- Idempotente. Volta: supabase/rollbacks/20270105310000_INTEG_pedido_formalizado.volta.sql; a volta nao apaga a tabela.
set local lock_timeout = '5s';

create table if not exists public.pedidos_esperados (
  id                    uuid primary key default gen_random_uuid(),
  tenant_id             uuid not null references public.tenants (id) on delete restrict,
  champions_pedido_id   text not null check (btrim(champions_pedido_id) <> ''),
  numero                text not null check (btrim(numero) <> ''),
  entrega_prometida_ate date not null,
  itens                 jsonb not null check (jsonb_typeof(itens) = 'array'),
  eh_teste              boolean not null generated always as (numero like 'TESTE-%') stored,
  evento_id             uuid not null,
  ocorrido_em           timestamptz not null,
  recebido_em           timestamptz not null default now(),
  atualizado_em         timestamptz not null default now(),
  constraint pedidos_esperados_pedido_key unique (tenant_id, champions_pedido_id)
);
comment on table public.pedidos_esperados is
  'Pedido fechado no Champions (pedido.formalizado v2): o que o Estoque pode esperar. Nao e lote nem saldo.';
comment on column public.pedidos_esperados.itens is
  'Um objeto por item do pedido: champions_item_id, produto, sku, cor, tamanho, fornecimento e quantidade. Sem preco.';
comment on column public.pedidos_esperados.eh_teste is 'Pedido de teste: o numero comeca por TESTE-.';

alter table public.pedidos_esperados enable row level security;
drop policy if exists pedidos_esperados_leitura on public.pedidos_esperados;
create policy pedidos_esperados_leitura on public.pedidos_esperados
  for select to authenticated using (true);
drop policy if exists tenant_isolation on public.pedidos_esperados;
create policy tenant_isolation on public.pedidos_esperados as restrictive
  for all to public using (tenant_id = public.effective_tenant_id()) with check (tenant_id = public.effective_tenant_id());
revoke all on table public.pedidos_esperados from public, anon, authenticated, service_role;
grant select on table public.pedidos_esperados to authenticated, service_role;

create or replace function public.registrar_pedido_formalizado(
  p_evento_id uuid, p_ocorrido_em timestamptz, p_ids jsonb, p_dados jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_pedido text := nullif(btrim(p_ids ->> 'champions_pedido_id'), '');
  v_numero text := nullif(btrim(p_dados ->> 'numero'), '');
  v_prazo  text := p_dados #>> '{prazo,entrega_prometida_ate}';
  v_ate    date;
  v_itens  jsonb := p_dados -> 'itens';
  v_tenant uuid := public.default_tenant_id();
  v_ruim   bigint;
  v_id     uuid;
  v_nova   boolean;
  v_evento uuid;
  v_result text;
begin
  if v_pedido is null then
    raise exception 'pedido.formalizado sem champions_pedido_id';
  end if;
  if v_numero is null then
    raise exception 'pedido.formalizado do pedido % sem número', v_pedido;
  end if;
  begin
    v_ate := case when v_prazo ~ '^\d{4}-\d{2}-\d{2}$' then v_prazo::date end;
  exception when datetime_field_overflow or invalid_datetime_format then
    v_ate := null;
  end;
  if v_ate is null then
    raise exception 'pedido.formalizado %: prazo de entrega inválido: %', v_numero, coalesce(v_prazo, '(vazio)');
  end if;
  if jsonb_typeof(v_itens) is distinct from 'array' or jsonb_array_length(v_itens) = 0 then
    raise exception 'pedido.formalizado %: sem itens', v_numero;
  end if;
  select min(i.ord) into v_ruim
    from jsonb_array_elements(v_itens) with ordinality as i(item, ord)
   where jsonb_typeof(i.item) <> 'object'
      or nullif(btrim(i.item ->> 'champions_item_id'), '') is null
      or case when jsonb_typeof(i.item -> 'quantidade') = 'number' then (i.item ->> 'quantidade')::numeric <= 0 else true end;
  if v_ruim is not null then
    raise exception 'pedido.formalizado %: item % sem champions_item_id ou com quantidade inválida', v_numero, v_ruim;
  end if;
  if v_tenant is null then
    raise exception 'pedido.formalizado %: empresa padrão não encontrada', v_numero;
  end if;

  -- So o que o Estoque usa: sem valor unitario nem total.
  select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'champions_item_id', i.item -> 'champions_item_id', 'gifts_produto_id', i.item -> 'gifts_produto_id',
           'gifts_variante_id', i.item -> 'gifts_variante_id', 'nome', i.item -> 'nome', 'sku', i.item -> 'sku',
           'cor', i.item -> 'cor', 'tamanho', i.item -> 'tamanho', 'fornecimento', i.item -> 'fornecimento',
           'gravacao_externa', i.item -> 'gravacao_externa', 'quantidade', i.item -> 'quantidade')) order by i.ord)
    into v_itens
    from jsonb_array_elements(v_itens) with ordinality as i(item, ord);

  insert into public.pedidos_esperados as p
    (tenant_id, champions_pedido_id, numero, entrega_prometida_ate, itens, evento_id, ocorrido_em)
  values (v_tenant, v_pedido, v_numero, v_ate, v_itens, p_evento_id, p_ocorrido_em)
  on conflict (tenant_id, champions_pedido_id) do update
    set numero = excluded.numero, entrega_prometida_ate = excluded.entrega_prometida_ate, itens = excluded.itens,
        evento_id = excluded.evento_id, ocorrido_em = excluded.ocorrido_em, atualizado_em = now()
    where p.evento_id <> excluded.evento_id and p.ocorrido_em <= excluded.ocorrido_em
  returning p.id, p.xmax = 0 into v_id, v_nova;

  if v_id is null then
    select p.id, p.evento_id into v_id, v_evento from public.pedidos_esperados p
     where p.tenant_id = v_tenant and p.champions_pedido_id = v_pedido;
    v_result := case when v_evento = p_evento_id then 'repetido' else 'aviso_antigo' end;
  else
    v_result := case when v_nova then 'registrado' else 'atualizado' end;
  end if;
  return jsonb_build_object('pedido_esperado_id', v_id, 'itens', jsonb_array_length(v_itens),
                            'eh_teste', v_numero like 'TESTE-%', 'resultado', v_result);
end;
$fn$;
comment on function public.registrar_pedido_formalizado(uuid, timestamptz, jsonb, jsonb) is
  'pedido.formalizado v2 do Champions: guarda o pedido esperado. Nao cria lote nem movimento.';
revoke all on function public.registrar_pedido_formalizado(uuid, timestamptz, jsonb, jsonb) from public, anon, authenticated, service_role;

-- Corpo que esta em producao em 29/12/2026, com o tipo novo.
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

  -- Pedido fechado no Champions: so guarda o que vem por ai. Lote nasce com a compra emitida.
  if e.tipo = 'pedido.formalizado' then
    if coalesce(e.origem, '') not in ('promo_champions', 'champions') then
      raise exception 'pedido.formalizado de origem não aceita: %', coalesce(e.origem, '(vazia)');
    end if;
    return jsonb_build_object('tratador', 'estoki', 'tipo', e.tipo)
           || public.registrar_pedido_formalizado(e.evento_id, coalesce(e.ocorrido_em, e.recebido_em), e.ids, e.dados);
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
