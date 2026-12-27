-- LOTE 2 - REPOSICAO COM HISTORICO DA DECISAO (F268, que nunca foi ao banco)
--
-- Substitui 20261228090000_F268_historico_reposicao.sql, arquivada em
-- _archived/2026-12-27-nunca-aplicadas (o numero dela tambem era de outra migration).
--
-- A tela Automacoes > Reposicao le `quantidade_ajustada`, `decidido_em`, `observacao` e a tabela
-- `historico_reposicao`: nada disso existe no banco, entao a lista de sugestoes nao abre. A rotina
-- `reorder-check` da main le tambem `preco_unitario`, que nenhuma migration criava.
--
-- O que muda em relacao a original:
--   * o historico passa a ser gravado DEPOIS da linha. No gatilho BEFORE, a rodada diaria (upsert)
--     de um produto ja decidido tentava gravar historico de uma sugestao que ainda nao existe, a
--     chave recusava e a rodada inteira caia: bastaria aprovar uma sugestao para parar a reposicao;
--   * a coluna `preco_unitario` entra;
--   * apagar uma sugestao nao apaga o historico dela;
--   * a regra de unidade nao aceita linha sem unidade.
--
-- Nada e apagado. Idempotente. Volta: estado-anterior-estoki/volta-lote2.sql (coordenacao).
set local lock_timeout = '5s';

alter table public.reorder_suggestions
  add column if not exists quantidade_ajustada integer,
  add column if not exists preco_unitario numeric(14, 4),
  add column if not exists decidido_por uuid,
  add column if not exists decidido_em timestamptz,
  add column if not exists observacao text;

comment on column public.reorder_suggestions.quantidade_ajustada is
  'Quantidade que o comprador pediu de fato (pode diferir do sugerido pelo sistema).';
comment on column public.reorder_suggestions.preco_unitario is
  'Preco unitario que o comprador digitou para a sugestao.';
comment on column public.reorder_suggestions.decidido_por is
  'Usuario que aprovou ou ignorou a sugestao. Nulo = decisao anterior a este controle ou feita por rotina.';
comment on column public.reorder_suggestions.decidido_em is
  'Momento da decisao. Nulo enquanto a sugestao estiver pendente.';

create table if not exists public.historico_reposicao (
  id uuid not null default gen_random_uuid() primary key,
  suggestion_id uuid not null references public.reorder_suggestions(id) on delete restrict,
  product_id uuid,
  tenant_id uuid not null default public.effective_tenant_id() references public.tenants(id) on delete restrict,
  status_anterior text,
  status_novo text not null,
  quantidade_sugerida integer,
  quantidade_ajustada integer,
  usuario_id uuid,
  criado_em timestamptz not null default now()
);

comment on table public.historico_reposicao is
  'F268: um registro por decisao tomada na tela de Reposicao (aprovada, ignorada, reaberta).';

create index if not exists idx_historico_reposicao_produto
  on public.historico_reposicao (product_id, criado_em desc);
create index if not exists idx_historico_reposicao_suggestion
  on public.historico_reposicao (suggestion_id, criado_em desc);
create index if not exists idx_historico_reposicao_tenant_id
  on public.historico_reposicao (tenant_id);

-- Carimbo de quem decidiu e quando. Rotina roda sem usuario e grava a decisao sem autor.
create or replace function public.reorder_registrar_decisao()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if tg_op = 'INSERT' then
    if new.status is distinct from 'pending' then
      new.decidido_por := coalesce(new.decidido_por, auth.uid());
      new.decidido_em := coalesce(new.decidido_em, now());
    end if;
  elsif new.status is distinct from old.status then
    if new.status = 'pending' then
      new.decidido_por := null;
      new.decidido_em := null;
    else
      new.decidido_por := auth.uid();
      new.decidido_em := now();
    end if;
  end if;
  return new;
end;
$fn$;

-- Historico: so da linha que de fato entrou ou mudou de situacao.
create or replace function public.reorder_gravar_historico()
returns trigger
language plpgsql
security definer
set search_path = ''
as $fn$
begin
  if tg_op = 'INSERT' and new.status is not distinct from 'pending' then
    return null;
  end if;
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then
    return null;
  end if;
  insert into public.historico_reposicao (
    suggestion_id, product_id, tenant_id, status_anterior, status_novo,
    quantidade_sugerida, quantidade_ajustada, usuario_id
  ) values (
    new.id, new.product_id, new.tenant_id, case when tg_op = 'UPDATE' then old.status end, new.status,
    new.suggested_quantity, new.quantidade_ajustada, coalesce(auth.uid(), new.decidido_por)
  );
  return null;
end;
$fn$;

revoke all on function public.reorder_registrar_decisao() from public, anon, authenticated;
revoke all on function public.reorder_gravar_historico() from public, anon, authenticated;

drop trigger if exists trg_reorder_registrar_decisao on public.reorder_suggestions;
create trigger trg_reorder_registrar_decisao
  before insert or update on public.reorder_suggestions
  for each row execute function public.reorder_registrar_decisao();
drop trigger if exists trg_reorder_gravar_historico on public.reorder_suggestions;
create trigger trg_reorder_gravar_historico
  after insert or update on public.reorder_suggestions
  for each row execute function public.reorder_gravar_historico();

-- Permissao: so leitura, para o mesmo publico da tela. Quem escreve e o gatilho.
revoke all on public.historico_reposicao from anon, authenticated;
grant select on public.historico_reposicao to authenticated;
grant all on public.historico_reposicao to service_role;

alter table public.historico_reposicao enable row level security;

drop policy if exists tenant_isolation on public.historico_reposicao;
create policy tenant_isolation on public.historico_reposicao
  as restrictive for all to authenticated
  using (tenant_id = public.effective_tenant_id())
  with check (tenant_id = public.effective_tenant_id());

drop policy if exists historico_reposicao_leitura_tenant on public.historico_reposicao;
create policy historico_reposicao_leitura_tenant on public.historico_reposicao
  for select to authenticated
  using (
    tenant_id = public.effective_tenant_id()
    and (
      public.has_role((select auth.uid()), 'admin'::public.app_role)
      or public.has_role((select auth.uid()), 'supervisor'::public.app_role)
    )
  );
