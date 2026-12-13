-- RB-008 (parte 2 do barramento): o Estoki passa a receber os eventos assinados da malha.
--
-- Causa: o Supply ja publica `compra.emitida` v1 na `integration_outbox` dele com destino
-- literal `https://ookjbflsnoefnsixrspc.supabase.co/functions/v1/eventos-inbox`
-- (migration 20261213180000 do Supply). O Estoki nao tinha a edge nem a tabela, entao o
-- worker do Supply caia em `sem_segredo`/404 e o evento ficava na fila para sempre: o
-- Estoki nunca sabia da OC emitida.
--
-- Contrato: o mesmo do kit promo-tarefas (RB-004) que Supply e Finance ja usam — envelope
-- `{ evento_id, tipo, versao, origem, ocorrido_em, ids, dados }` e
-- `x-webhook-signature: sha256=<HMAC de "${x-timestamp}.${corpo}">`. Segredo: PROMO_EVENTOS_ESTOKI.
--
-- Sem poltica para anon/authenticated: so `service_role` (a edge) toca nesta tabela.
-- Reversao: drop function public.eventos_receber(uuid, text, text, timestamptz, jsonb, jsonb);
--            drop table public.evento_inbox;

create table if not exists public.evento_inbox (
  evento_id     uuid primary key,                    -- trava contra duplicata
  tipo          text not null,
  origem        text,
  ocorrido_em   timestamptz,
  ids           jsonb not null default '{}'::jsonb,
  dados         jsonb not null default '{}'::jsonb,
  recebido_em   timestamptz not null default now(),
  processado_em timestamptz
);

create index if not exists evento_inbox_tipo_idx on public.evento_inbox (tipo, recebido_em);
create index if not exists evento_inbox_pendente_idx on public.evento_inbox (recebido_em)
  where processado_em is null;

comment on table public.evento_inbox is
  'RB-004/RB-008: eventos assinados recebidos da malha Promo (hoje `compra.emitida` do Supply). '
  'Só `service_role` escreve; `processado_em` marca quando algum consumidor tratou o evento.';

-- Receber (edge `eventos-inbox`, depois de conferir a assinatura): true = novo, false = repetido.
create or replace function public.eventos_receber(
  p_evento_id uuid,
  p_tipo text,
  p_origem text,
  p_ocorrido_em timestamptz,
  p_ids jsonb,
  p_dados jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.evento_inbox (evento_id, tipo, origem, ocorrido_em, ids, dados)
  values (
    p_evento_id, p_tipo, p_origem, p_ocorrido_em,
    coalesce(p_ids, '{}'::jsonb), coalesce(p_dados, '{}'::jsonb)
  )
  on conflict (evento_id) do nothing;
  return found;
end;
$$;

revoke all on function public.eventos_receber(uuid, text, text, timestamptz, jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.eventos_receber(uuid, text, text, timestamptz, jsonb, jsonb)
  to service_role;

alter table public.evento_inbox enable row level security;
revoke all on public.evento_inbox from public, anon, authenticated;
grant all on public.evento_inbox to service_role;
