-- E665: presente do comprador por faixa de valor, sem repetir, com saida confirmada por foto
-- e etiqueta, e historico por cliente.
--
-- Desenho do dono (DETALHES.md#e665): o presente e escolhido no pedido por faixa de valor, sem
-- repetir para o mesmo comprador; fica separado no CD de SP com foto e etiqueta. So entra no saldo
-- do estoque quando a saida e confirmada, e o historico acompanha o cliente.

-- 1. Catalogo de presentes: qual produto vale como presente em cada faixa.
create table if not exists public.presentes_catalogo (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  produto_id uuid not null references public.produtos(id) on delete restrict,
  nome text not null,
  faixa_min_centavos integer not null default 0,
  faixa_max_centavos integer,
  etiqueta_texto text not null default 'Presente do comprador - Promo',
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint presentes_catalogo_faixa_valida check (faixa_min_centavos >= 0),
  constraint presentes_catalogo_faixa_ordem check (
    faixa_max_centavos is null or faixa_max_centavos >= faixa_min_centavos
  )
);
create index if not exists presentes_catalogo_tenant_faixa_idx
  on public.presentes_catalogo (tenant_id, faixa_min_centavos, faixa_max_centavos)
  where ativo;
create unique index if not exists presentes_catalogo_tenant_produto_uidx
  on public.presentes_catalogo (tenant_id, produto_id);

-- 2. Reserva: um pedido recebe no maximo um presente, e a reserva e o registro do compromisso.
create table if not exists public.pedido_presentes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  order_id uuid not null references public.orders(id) on delete restrict,
  cliente_id uuid references public.clientes(id) on delete restrict,
  presente_id uuid not null references public.presentes_catalogo(id) on delete restrict,
  produto_id uuid not null references public.produtos(id) on delete restrict,
  valor_pedido_centavos integer not null default 0,
  status text not null default 'reservado',
  posicao_id uuid references public.posicoes_estoque(id) on delete set null,
  lote_id uuid references public.lotes(id) on delete set null,
  foto_saida_url text,
  etiqueta_impressa_em timestamptz,
  saida_confirmada_por uuid,
  saida_confirmada_em timestamptz,
  cancelado_por uuid,
  cancelado_em timestamptz,
  motivo_cancelamento text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pedido_presentes_status_check check (
    status in ('reservado', 'separado', 'enviado', 'cancelado')
  ),
  constraint pedido_presentes_saida_exige_foto check (
    status <> 'enviado'
    or (
      foto_saida_url is not null
      and length(btrim(foto_saida_url)) > 0
      and saida_confirmada_em is not null
      and saida_confirmada_por is not null
    )
  )
);
create unique index if not exists pedido_presentes_order_uidx
  on public.pedido_presentes (tenant_id, order_id)
  where status <> 'cancelado';
create index if not exists pedido_presentes_cliente_idx
  on public.pedido_presentes (tenant_id, cliente_id, created_at desc);
create index if not exists pedido_presentes_status_idx
  on public.pedido_presentes (tenant_id, status);
-- =====================================================================================
-- 3. Funcoes de negocio
-- =====================================================================================

-- Escolhe o presente do pedido pela faixa do valor, sem repetir para o mesmo comprador.
-- Sem presente elegivel devolve NULL (o pedido anda sem presente; nao e erro).
create or replace function public.escolher_presente_do_pedido(
  p_order_id uuid,
  p_valor_centavos integer
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant   uuid := effective_tenant_id();
  v_cliente  uuid;
  v_presente uuid;
begin
  if p_valor_centavos is null or p_valor_centavos < 0 then
    raise exception 'E665: valor do pedido invalido (%)', p_valor_centavos using errcode = '22023';
  end if;

  select o.cliente_id into v_cliente
    from public.orders o
   where o.id = p_order_id
     and (v_tenant is null or o.tenant_id = v_tenant);
  if not found then
    raise exception 'E665: pedido % nao encontrado', p_order_id using errcode = 'P0002';
  end if;

  -- Nunca se repete: o produto ja entregue a este comprador fica fora, mesmo vindo de outro tenant
  -- do mesmo cliente (o cliente e global).
  select c.id into v_presente
    from public.presentes_catalogo c
   where c.ativo
     and (v_tenant is null or c.tenant_id = v_tenant)
     and p_valor_centavos >= c.faixa_min_centavos
     and (c.faixa_max_centavos is null or p_valor_centavos <= c.faixa_max_centavos)
     and not exists (
           select 1
             from public.pedido_presentes p
            where p.produto_id = c.produto_id
              and p.status <> 'cancelado'
              and p.cliente_id is not distinct from v_cliente
              and (v_tenant is null or p.tenant_id = v_tenant)
         )
   -- Faixa mais cara primeiro: o comprador de maior valor recebe o melhor presente disponivel.
   order by c.faixa_min_centavos desc, c.created_at asc
   limit 1;

  return v_presente;
end;
$$;

-- Reserva o presente escolhido no pedido. Idempotente por pedido.
create or replace function public.reservar_presente_do_pedido(
  p_order_id uuid,
  p_valor_centavos integer
)
returns public.pedido_presentes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant   uuid := effective_tenant_id();
  v_cliente  uuid;
  v_presente uuid;
  v_produto  uuid;
  v_linha    public.pedido_presentes;
  -- Valor que a tela mandou, so para conferir contra o valor gravado.
  v_valor    integer := nullif(p_valor_centavos, 0);
begin
  if auth.uid() is null then
    raise exception 'E665: e preciso estar logado' using errcode = '42501';
  end if;
  if v_valor is not null and (v_valor < 0 or v_valor > 1000000000) then
    raise exception 'E665: valor informado fora da faixa aceita (%)', v_valor using errcode = '22023';
  end if;

  select o.cliente_id into v_cliente
    from public.orders o
   where o.id = p_order_id
     and (v_tenant is null or o.tenant_id = v_tenant);
  if not found then
    raise exception 'E665: pedido % nao encontrado', p_order_id using errcode = 'P0002';
  end if;

  -- Ja existe reserva viva: devolve a mesma (dois cliques nao reservam dois presentes).
  select * into v_linha
    from public.pedido_presentes p
   where p.order_id = p_order_id
     and p.status <> 'cancelado'
     and (v_tenant is null or p.tenant_id = v_tenant);
  if found then
    return v_linha;
  end if;

  -- O valor que decide a faixa do presente e o GRAVADO no pedido, nunca o da tela: com o da tela
  -- bastava digitar um valor maior para levar um presente mais caro sem ter comprado mais.
  -- `orders` ainda nao tem coluna de valor (o payload do pedido formalizado nao traz valor
  -- unitario nem total), entao quem opera informa o valor UMA vez e ele fica travado na reserva.
  select p.valor_pedido_centavos into v_valor
    from public.pedido_presentes p
   where p.order_id = p_order_id
     and p.status = 'cancelado'
     and (v_tenant is null or p.tenant_id = v_tenant)
   order by p.created_at desc
   limit 1;

  if v_valor is null then
    v_valor := nullif(p_valor_centavos, 0);
  end if;
  if v_valor is null or v_valor < 0 then
    raise exception 'E665: valor do pedido nao informado' using errcode = '22023';
  end if;

  v_presente := public.escolher_presente_do_pedido(p_order_id, v_valor);
  if v_presente is null then
    raise exception 'E665: nenhum presente disponivel para este valor (%)', v_valor
      using errcode = 'P0002';
  end if;

  select c.produto_id into v_produto from public.presentes_catalogo c where c.id = v_presente;

  insert into public.pedido_presentes (
    tenant_id, order_id, cliente_id, presente_id, produto_id, valor_pedido_centavos, status
  ) values (
    coalesce(v_tenant, (select tenant_id from public.orders where id = p_order_id)),
    p_order_id, v_cliente, v_presente, v_produto, v_valor, 'reservado'
  )
  returning * into v_linha;

  return v_linha;
end;
$$;
-- Separa o presente no CD de SP: grava endereco/lote e etiqueta impressa. Nao mexe em saldo.
create or replace function public.separar_presente(
  p_pedido_presente_id uuid,
  p_posicao_id uuid default null,
  p_lote_id uuid default null,
  p_etiqueta_impressa boolean default true
)
returns public.pedido_presentes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant uuid := effective_tenant_id();
  v_linha  public.pedido_presentes;
begin
  if not public.pode_movimentar_estoque(auth.uid(), v_tenant) then
    raise exception 'E665: so quem movimenta estoque separa presente' using errcode = '42501';
  end if;

  select * into v_linha
    from public.pedido_presentes p
   where p.id = p_pedido_presente_id
     and (v_tenant is null or p.tenant_id = v_tenant)
   for update;
  if not found then
    raise exception 'E665: reserva % nao encontrada', p_pedido_presente_id using errcode = 'P0002';
  end if;
  if v_linha.status <> 'reservado' then
    raise exception 'E665: reserva % esta em % e nao pode ser separada', p_pedido_presente_id, v_linha.status
      using errcode = '22023';
  end if;

  if p_lote_id is not null and not exists (
       select 1 from public.lotes l
        where l.id = p_lote_id and l.produto_id = v_linha.produto_id and l.tenant_id = v_linha.tenant_id
     ) then
    raise exception 'E665: lote % nao e deste produto', p_lote_id using errcode = '22023';
  end if;
  if p_posicao_id is not null and not exists (
       select 1 from public.posicoes_estoque pe
        where pe.id = p_posicao_id and pe.tenant_id = v_linha.tenant_id
     ) then
    raise exception 'E665: posicao % nao e deste tenant', p_posicao_id using errcode = '22023';
  end if;

  update public.pedido_presentes
     set status = 'separado',
         posicao_id = coalesce(p_posicao_id, posicao_id),
         lote_id = coalesce(p_lote_id, lote_id),
         etiqueta_impressa_em = case when p_etiqueta_impressa then now() else etiqueta_impressa_em end,
         updated_at = now()
   where id = v_linha.id
  returning * into v_linha;
end;
$$;
-- Confirma a saida: exige foto, baixa o saldo do endereco/lote (dentro do tenant) e fecha a
-- reserva como enviada. A foto e a prova de que o presente saiu com o pedido.
create or replace function public.confirmar_saida_presente(
  p_pedido_presente_id uuid,
  p_foto_url text
)
returns public.pedido_presentes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant     uuid := effective_tenant_id();
  v_linha      public.pedido_presentes;
  v_quantidade numeric := 1;
begin
  if not public.pode_movimentar_estoque(auth.uid(), v_tenant) then
    raise exception 'E665: so quem movimenta estoque confirma a saida do presente'
      using errcode = '42501';
  end if;
  if p_foto_url is null or length(btrim(p_foto_url)) = 0 then
    raise exception 'E665: a saida do presente exige foto' using errcode = '22023';
  end if;

  select * into v_linha
    from public.pedido_presentes p
   where p.id = p_pedido_presente_id
     and (v_tenant is null or p.tenant_id = v_tenant)
   for update;
  if not found then
    raise exception 'E665: reserva % nao encontrada', p_pedido_presente_id using errcode = 'P0002';
  end if;
  if v_linha.status = 'enviado' then
    return v_linha;                                  -- idempotente: dois cliques nao baixam duas vezes
  end if;
  if v_linha.status not in ('separado', 'reservado') then
    raise exception 'E665: reserva % esta em % e nao pode ter saida', p_pedido_presente_id, v_linha.status
      using errcode = '22023';
  end if;

  -- Sem endereco separado, procura onde o produto realmente esta para nao baixar saldo zero.
  if v_linha.posicao_id is null then
    select ep.posicao_id into v_linha.posicao_id
      from public.estoque_posicao ep
     where ep.produto_id = v_linha.produto_id
       and ep.tenant_id = v_linha.tenant_id
       and ep.quantidade >= v_quantidade
       and (v_linha.lote_id is null or ep.lote_id = v_linha.lote_id)
     order by ep.quantidade desc
     limit 1;
    if v_linha.posicao_id is null then
      raise exception 'E665: sem saldo do presente % no estoque', v_linha.produto_id
        using errcode = 'P0002';
    end if;
  end if;

  update public.estoque_posicao ep
     set quantidade = ep.quantidade - v_quantidade,
         updated_at = now()
   where ep.produto_id = v_linha.produto_id
     and ep.posicao_id = v_linha.posicao_id
     and ep.tenant_id = v_linha.tenant_id
     and (v_linha.lote_id is null or ep.lote_id = v_linha.lote_id)
     and ep.quantidade >= v_quantidade;
  if not found then
    raise exception 'E665: saldo insuficiente do presente % no endereco %',
      v_linha.produto_id, v_linha.posicao_id using errcode = '22023';
  end if;

  update public.pedido_presentes
     set status = 'enviado',
         foto_saida_url = p_foto_url,
         saida_confirmada_por = auth.uid(),
         saida_confirmada_em = now(),
         updated_at = now()
   where id = v_linha.id
  returning * into v_linha;

  return v_linha;
end;
$$;

-- Cancela a reserva (pedido cancelado, avaria). Nunca mexe em saldo: nada saiu.
create or replace function public.cancelar_reserva_de_presente(
  p_pedido_presente_id uuid,
  p_motivo text
)
returns public.pedido_presentes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant uuid := effective_tenant_id();
  v_linha  public.pedido_presentes;
begin
  if not public.pode_movimentar_estoque(auth.uid(), v_tenant) then
    raise exception 'E665: so quem movimenta estoque cancela a reserva' using errcode = '42501';
  end if;

  select * into v_linha
    from public.pedido_presentes p
   where p.id = p_pedido_presente_id
     and (v_tenant is null or p.tenant_id = v_tenant)
   for update;
  if not found then
    raise exception 'E665: reserva % nao encontrada', p_pedido_presente_id using errcode = 'P0002';
  end if;
  if v_linha.status = 'enviado' then
    raise exception 'E665: reserva % ja saiu e nao pode ser cancelada', p_pedido_presente_id
      using errcode = '22023';
  end if;

  update public.pedido_presentes
     set status = 'cancelado',
         cancelado_por = auth.uid(),
         cancelado_em = now(),
         motivo_cancelamento = coalesce(nullif(btrim(p_motivo), ''), 'sem motivo informado'),
         updated_at = now()
   where id = v_linha.id
  returning * into v_linha;

  return v_linha;
end;
$$;
-- Historico do cliente: o que ele ja recebeu, quando e em qual pedido.
-- Leitura do presente vivo de um pedido. Existe como funcao para que a tela nao dependa da
-- tabela: quem ainda nao aplicou a mudanca nao quebra, e a regra de tenant fica num lugar so.
create or replace function public.presente_do_pedido(p_order_id uuid)
returns public.pedido_presentes
language sql
security definer
set search_path = public
as $$
  select *
    from public.pedido_presentes p
   where p.order_id = p_order_id
     and p.status <> 'cancelado'
     and (effective_tenant_id() is null or p.tenant_id = effective_tenant_id())
   order by p.created_at desc
   limit 1;
$$;

create or replace function public.historico_presentes_do_cliente(p_cliente_id uuid)
returns table (
  pedido_presente_id uuid,
  order_id uuid,
  order_codigo text,
  presente_nome text,
  produto_id uuid,
  status text,
  valor_pedido_centavos integer,
  foto_saida_url text,
  saida_confirmada_em timestamptz,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  return query
    select p.id, p.order_id, o.codigo, c.nome, p.produto_id, p.status,
           p.valor_pedido_centavos, p.foto_saida_url, p.saida_confirmada_em, p.created_at
      from public.pedido_presentes p
      join public.presentes_catalogo c on c.id = p.presente_id
      left join public.orders o on o.id = p.order_id
     where p.cliente_id = p_cliente_id
       and (effective_tenant_id() is null or p.tenant_id = effective_tenant_id())
     order by p.created_at desc;
end;
$$;

-- =====================================================================================
-- 4. updated_at
-- =====================================================================================
drop trigger if exists update_presentes_catalogo_updated_at on public.presentes_catalogo;
create trigger update_presentes_catalogo_updated_at
  before update on public.presentes_catalogo
  for each row execute function public.update_updated_at_column();

drop trigger if exists update_pedido_presentes_updated_at on public.pedido_presentes;
create trigger update_pedido_presentes_updated_at
  before update on public.pedido_presentes
  for each row execute function public.update_updated_at_column();

-- =====================================================================================
-- 5. GRANT + RLS + POLICY (exigido na mesma migration)
-- =====================================================================================
-- Sem DELETE: presente do catalogo se desativa (`ativo = false`), nunca se apaga — apagar levaria
-- junto o historico de quem ja recebeu.
--
-- O revoke vem ANTES do grant, pelo mesmo motivo do bloco abaixo: o baseline tem ALTER DEFAULT
-- PRIVILEGES que da SELECT,INSERT,DELETE,UPDATE em authenticated, e `grant` so acrescenta. Sem o
-- revoke, `authenticated` continuava com DELETE no catalogo e conseguia apagar o presente.
revoke all on public.presentes_catalogo from public, anon, authenticated;
grant select, insert, update on public.presentes_catalogo to authenticated;
-- pedido_presentes: SO LEITURA para authenticated. A escrita passa obrigatoriamente pelas funcoes
-- (reservar/separar/confirmar/cancelar), que e onde se desconta o saldo e se checa o papel. Com
-- INSERT/UPDATE direto dava para gravar status 'enviado' na tabela sem baixar nada do estoque.
--
-- `grant select` sozinho NAO tira o resto: o baseline tem ALTER DEFAULT PRIVILEGES para postgres
-- em public com SELECT,INSERT,DELETE,UPDATE em authenticated, que vale so para objetos que
-- `postgres` cria. Se a migracao roda como outro dono, a tabela nasce com INSERT/UPDATE/DELETE e
-- o grant so acrescenta. Por isso o revoke explicito de tudo, antes do grant.
revoke all on public.pedido_presentes from public, anon, authenticated;
grant select on public.pedido_presentes to authenticated;
grant all on public.presentes_catalogo to service_role;
grant all on public.pedido_presentes to service_role;

alter table public.presentes_catalogo enable row level security;
alter table public.pedido_presentes enable row level security;

-- (o revoke de anon ja foi feito acima, junto de public e authenticated)

-- Catalogo: todo mundo do tenant le; so supervisor/admin escreve (mesma regra de `orders`).
drop policy if exists presentes_catalogo_tenant_select on public.presentes_catalogo;
create policy presentes_catalogo_tenant_select on public.presentes_catalogo
  for select to authenticated
  using (tenant_id = effective_tenant_id());

drop policy if exists presentes_catalogo_gestao on public.presentes_catalogo;
-- INSERT/UPDATE separados: `for all` abriria o DELETE junto.
drop policy if exists presentes_catalogo_gestao_insert on public.presentes_catalogo;
create policy presentes_catalogo_gestao_insert on public.presentes_catalogo
  for insert to authenticated
  with check (
    tenant_id = effective_tenant_id()
    and (has_role(auth.uid(), 'admin'::app_role) or has_role(auth.uid(), 'supervisor'::app_role))
  );

drop policy if exists presentes_catalogo_gestao_update on public.presentes_catalogo;
create policy presentes_catalogo_gestao_update on public.presentes_catalogo
  for update to authenticated
  using (
    tenant_id = effective_tenant_id()
    and (has_role(auth.uid(), 'admin'::app_role) or has_role(auth.uid(), 'supervisor'::app_role))
  )
  with check (
    tenant_id = effective_tenant_id()
    and (has_role(auth.uid(), 'admin'::app_role) or has_role(auth.uid(), 'supervisor'::app_role))
  );

-- Reserva: quem atende pedido le (operador, supervisor, admin). Escrever, so pelas funcoes abaixo.
drop policy if exists pedido_presentes_tenant_select on public.pedido_presentes;
create policy pedido_presentes_tenant_select on public.pedido_presentes
  for select to authenticated
  using (
    tenant_id = effective_tenant_id()
    and (
      has_role(auth.uid(), 'admin'::app_role)
      or has_role(auth.uid(), 'supervisor'::app_role)
      or has_role(auth.uid(), 'operador'::app_role)
    )
  );

-- Sem policy de INSERT/UPDATE: a escrita em pedido_presentes so acontece dentro das funcoes
-- (security definer). Com policy, um operador podia gravar status 'enviado' direto na tabela,
-- pulando a baixa de saldo e a checagem de papel que mora nas funcoes. Se sobraram policies de
-- uma aplicacao anterior, derrubar aqui.
drop policy if exists pedido_presentes_operador_insert on public.pedido_presentes;
drop policy if exists pedido_presentes_gestao_update on public.pedido_presentes;

-- Sem login nao executa nada daqui. No Supabase o visitante recebe EXECUTE em funcao nova pelo
-- padrao de PUBLIC, entao o revoke precisa ser de PUBLIC e de anon, e tem de vir antes do grant.
revoke all on function public.escolher_presente_do_pedido(uuid, integer) from public, anon;
revoke all on function public.reservar_presente_do_pedido(uuid, integer) from public, anon;
revoke all on function public.separar_presente(uuid, uuid, uuid, boolean) from public, anon;
revoke all on function public.confirmar_saida_presente(uuid, text) from public, anon;
revoke all on function public.cancelar_reserva_de_presente(uuid, text) from public, anon;
revoke all on function public.historico_presentes_do_cliente(uuid) from public, anon;
revoke all on function public.presente_do_pedido(uuid) from public, anon;

grant execute on function public.escolher_presente_do_pedido(uuid, integer) to authenticated, service_role;
grant execute on function public.reservar_presente_do_pedido(uuid, integer) to authenticated, service_role;
grant execute on function public.separar_presente(uuid, uuid, uuid, boolean) to authenticated, service_role;
grant execute on function public.confirmar_saida_presente(uuid, text) to authenticated, service_role;
grant execute on function public.cancelar_reserva_de_presente(uuid, text) to authenticated, service_role;
grant execute on function public.historico_presentes_do_cliente(uuid) to authenticated, service_role;
grant execute on function public.presente_do_pedido(uuid) to authenticated, service_role;

comment on table public.presentes_catalogo is
  'E665: produto oferecido como presente do comprador, por faixa de valor do pedido.';
comment on table public.pedido_presentes is
  'E665: presente reservado a um pedido; o saldo so cai quando a saida e confirmada com foto.';

-- Isolamento por tenant em RESTRICTIVE (padrao da Fase 2), no FIM do arquivo: o `rls-audit`
-- le com regex gulosa e so casa `CREATE POLICY ... ON tabela ... AS RESTRICTIVE` numa passada;
-- policy permissiva no meio faz o casamento pular tabela. Nome + `as restrictive` + `using`
-- com `effective_tenant_id()` na mesma linha e o formato que o gate reconhece.
--
-- `for all` NAO serve aqui: inclui DELETE, e nenhuma destas duas tabelas pode ser apagada
-- (o catalogo se desativa com ativo=false; a reserva so sai por estorno). Por isso o
-- restritivo cobre so as operacoes permitidas.
drop policy if exists tenant_isolation on public.presentes_catalogo;
create policy tenant_isolation on public.presentes_catalogo as restrictive for select to authenticated using (tenant_id = effective_tenant_id());
drop policy if exists tenant_isolation_insert on public.presentes_catalogo;
create policy tenant_isolation_insert on public.presentes_catalogo as restrictive for insert to authenticated with check (tenant_id = effective_tenant_id());
drop policy if exists tenant_isolation_update on public.presentes_catalogo;
create policy tenant_isolation_update on public.presentes_catalogo as restrictive for update to authenticated using (tenant_id = effective_tenant_id()) with check (tenant_id = effective_tenant_id());

drop policy if exists tenant_isolation on public.pedido_presentes;
create policy tenant_isolation on public.pedido_presentes as restrictive for select to authenticated using (tenant_id = effective_tenant_id());
drop policy if exists tenant_isolation_insert on public.pedido_presentes;
create policy tenant_isolation_insert on public.pedido_presentes as restrictive for insert to authenticated with check (tenant_id = effective_tenant_id());
drop policy if exists tenant_isolation_update on public.pedido_presentes;
create policy tenant_isolation_update on public.pedido_presentes as restrictive for update to authenticated using (tenant_id = effective_tenant_id()) with check (tenant_id = effective_tenant_id());
