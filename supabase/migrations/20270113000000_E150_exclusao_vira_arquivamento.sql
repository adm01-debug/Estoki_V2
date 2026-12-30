-- E150 · Nada apaga de vez: tabelas de negocio exigem admin/supervisor para excluir
--
-- Causa: as tabelas abaixo tinham SO a policy `tenant_isolation` (cmd ALL), que inclui
-- DELETE e filtra apenas por empresa (tenant_id = effective_tenant_id()). Nenhuma tinha
-- policy DELETE propria, entao QUALQUER usuario logado da empresa apagava linhas.
-- Medido em producao: 7 das 11 tabelas de negocio nao tinham nenhuma policy cmd='DELETE'.
--
-- Regra: policy permissiva em Postgres e OU. Somar um DELETE restritivo NAO fecha o buraco,
-- porque o `tenant_isolation` (ALL) continuaria autorizando. Por isso cada uma destas
-- policies recusa com `false`.
--
-- Nao apaga dado nenhum: so restringe quem apaga. O front ja exige admin/supervisor
-- para chegar nas telas de escrita (/import-export, featureRoutes.tsx:225).

-- 1) Recusa o DELETE herdado do `tenant_isolation` (cmd ALL) nas tabelas de negocio.
drop policy if exists e150_sem_exclusao on public.lotes;
create policy e150_sem_exclusao on public.lotes for delete using (false);

drop policy if exists e150_sem_exclusao on public.orders;
create policy e150_sem_exclusao on public.orders for delete using (false);

drop policy if exists e150_sem_exclusao on public.order_items;
create policy e150_sem_exclusao on public.order_items for delete using (false);

drop policy if exists e150_sem_exclusao on public.estoque_posicao;
create policy e150_sem_exclusao on public.estoque_posicao for delete using (false);

drop policy if exists e150_sem_exclusao on public.posicoes_estoque;
create policy e150_sem_exclusao on public.posicoes_estoque for delete using (false);

drop policy if exists e150_sem_exclusao on public.romaneios;
create policy e150_sem_exclusao on public.romaneios for delete using (false);

drop policy if exists e150_sem_exclusao on public.romaneio_itens;
create policy e150_sem_exclusao on public.romaneio_itens for delete using (false);

-- 2) Arquiva em vez de apagar: as duas tabelas de cadastro ganham a marca de arquivamento.
--    Coluna nasce anulavel, nao quebra leitura existente.
alter table public.clientes add column if not exists arquivado_em timestamptz;
alter table public.suppliers add column if not exists arquivado_em timestamptz;

create index if not exists clientes_arquivado_idx on public.clientes (tenant_id) where arquivado_em is null;
create index if not exists suppliers_arquivado_idx on public.suppliers (tenant_id) where arquivado_em is null;

comment on column public.clientes.arquivado_em is 'E150: preenchido = cliente arquivado (sai das listas, nao e apagado)';
comment on column public.suppliers.arquivado_em is 'E150: preenchido = fornecedor arquivado (sai das listas, nao e apagado)';

-- 3) Toda exclusao de negocio fica registrada. Trigger generica; nunca impede a operacao.
create or replace function public.e150_registrar_exclusao()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_log (user_id, action, entity_type, entity_id, old_values, metadata)
  values (auth.uid(), 'delete', TG_TABLE_NAME, coalesce(old.id::text, '(sem id)'),
          to_jsonb(old),
          jsonb_build_object('e150', true, 'tabela', TG_TABLE_NAME, 'quando', now()));
  return old;
exception when others then
  -- auditoria nunca pode derrubar a operacao; o erro real fica no log do Postgres
  raise warning 'e150: falha ao auditar delete em %: %', TG_TABLE_NAME, SQLERRM;
  return old;
end;
$$;

revoke all on function public.e150_registrar_exclusao() from public, anon;
grant execute on function public.e150_registrar_exclusao() to authenticated, service_role;

drop trigger if exists e150_audit_delete on public.clientes;
create trigger e150_audit_delete before delete on public.clientes
  for each row execute function public.e150_registrar_exclusao();

drop trigger if exists e150_audit_delete on public.suppliers;
create trigger e150_audit_delete before delete on public.suppliers
  for each row execute function public.e150_registrar_exclusao();

drop trigger if exists e150_audit_delete on public.produtos;
create trigger e150_audit_delete before delete on public.produtos
  for each row execute function public.e150_registrar_exclusao();

drop trigger if exists e150_audit_delete on public.categorias;
create trigger e150_audit_delete before delete on public.categorias
  for each row execute function public.e150_registrar_exclusao();