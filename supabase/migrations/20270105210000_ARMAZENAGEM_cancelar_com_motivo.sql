-- ARMAZENAGEM: supervisor cancela tarefa com motivo, e a lista separa o que da para fazer.
--
-- Em 27/12/2026 as 18 tarefas abertas tem origem sem estoque: nao podem ser concluidas (20270105105000)
-- e nenhuma tela as tirava da lista.
--   * `cancelar_tarefa_armazenagem`: supervisor ou administrador, com motivo. Fica gravado quem, quando e
--     por que, na tarefa e em `audit_log`. A tarefa nao e apagada e o estoque nao muda;
--   * `armazenagem_saldo_na_origem`: quanto ha na origem de cada tarefa aberta. O operador nao le
--     `estoque_posicao`; sem isto a tela so descobriria na hora de concluir.
--
-- Nenhuma tarefa e cancelada aqui. Nenhuma linha muda. Idempotente.
-- Volta: estado-anterior-estoki/volta-cancelar-tarefa.sql (coordenacao).
set local lock_timeout = '5s';

alter table public.tarefas add column if not exists cancelado_em timestamptz;
alter table public.tarefas add column if not exists cancelado_por uuid references auth.users(id);
alter table public.tarefas add column if not exists motivo_cancelamento text;

comment on column public.tarefas.cancelado_em is 'Quando a tarefa foi cancelada por uma pessoa.';
comment on column public.tarefas.cancelado_por is 'Quem cancelou a tarefa.';
comment on column public.tarefas.motivo_cancelamento is 'Por que a tarefa foi cancelada.';

create index if not exists idx_tarefas_cancelado_por on public.tarefas (cancelado_por);

create or replace function public.cancelar_tarefa_armazenagem(p_tarefa_id uuid, p_motivo text)
returns void
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_user   uuid := auth.uid();
  v_tenant uuid := public.effective_tenant_id();
  v_motivo text := nullif(btrim(coalesce(p_motivo, '')), '');
  v_tarefa public.tarefas%rowtype;
begin
  -- SECURITY DEFINER nao passa por RLS: papel, unidade e filial sao conferidos aqui.
  if v_user is null or v_tenant is null
     or not (public.has_role(v_user, 'admin') or public.has_role(v_user, 'supervisor')) then
    raise exception 'Só supervisor ou administrador cancela tarefa de armazenagem' using errcode = '42501';
  end if;
  if v_motivo is null or length(v_motivo) < 5 then
    raise exception 'Escreva o motivo do cancelamento' using errcode = '22023';
  end if;

  select * into v_tarefa from public.tarefas
   where id = p_tarefa_id and tipo = 'armazenagem' and tenant_id = v_tenant
     for update;
  if not found then
    raise exception 'Tarefa de armazenagem não encontrada' using errcode = 'P0002';
  end if;
  if v_tarefa.warehouse_id is not null
     and v_tarefa.warehouse_id is distinct from public.user_warehouse_id()
     and not public.has_role(v_user, 'admin') then
    raise exception 'Esta tarefa é de outra filial' using errcode = '42501';
  end if;
  if v_tarefa.status in ('concluida', 'cancelada') then
    raise exception 'Esta tarefa já foi finalizada' using errcode = '23514';
  end if;

  update public.tarefas
     set status = 'cancelada',
         cancelado_em = now(),
         cancelado_por = v_user,
         motivo_cancelamento = left(v_motivo, 500),
         updated_at = now()
   where id = v_tarefa.id;

  insert into public.audit_log (user_id, action, entity_type, entity_id, old_values, new_values, tenant_id)
  values (v_user, 'cancel', 'tarefa', v_tarefa.id::text,
          jsonb_build_object('status', v_tarefa.status),
          jsonb_build_object('status', 'cancelada', 'motivo', left(v_motivo, 500)), v_tenant);
end;
$fn$;

comment on function public.cancelar_tarefa_armazenagem(uuid, text) is
  'Supervisor ou administrador cancela tarefa de armazenagem com motivo. Nao apaga a tarefa nem mexe em estoque.';

create or replace function public.armazenagem_saldo_na_origem()
returns table (tarefa_id uuid, disponivel integer)
language sql
stable
security definer
set search_path = ''
as $fn$
  -- A mesma linha de estoque que `concluir_tarefa_armazenagem` usa: o numero da tela e o da recusa.
  select t.id, coalesce((
           select ep.quantidade from public.estoque_posicao ep
            where ep.posicao_id = t.posicao_origem_id and ep.produto_id = t.produto_id
            order by (ep.lote_id is not null), ep.created_at
            limit 1), 0)::integer
    from public.tarefas t
   where t.tipo = 'armazenagem'
     and t.status in ('pendente', 'atribuida', 'em_andamento')
     and t.tenant_id = public.effective_tenant_id()
     and (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'supervisor')
          or public.has_role(auth.uid(), 'operador'))
$fn$;

comment on function public.armazenagem_saldo_na_origem() is
  'Pecas disponiveis na origem de cada tarefa de armazenagem aberta da unidade de quem pergunta.';

revoke all on function public.cancelar_tarefa_armazenagem(uuid, text) from public, anon;
revoke all on function public.armazenagem_saldo_na_origem() from public, anon;
grant execute on function public.cancelar_tarefa_armazenagem(uuid, text) to authenticated;
grant execute on function public.armazenagem_saldo_na_origem() to authenticated;
