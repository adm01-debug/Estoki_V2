-- volta da E150: devolve a exclusao herdada do tenant_isolation e remove arquivamento
drop trigger if exists e150_audit_delete on public.clientes;
drop trigger if exists e150_audit_delete on public.suppliers;
drop trigger if exists e150_audit_delete on public.produtos;
drop trigger if exists e150_audit_delete on public.categorias;
drop function if exists public.e150_registrar_exclusao();

drop policy if exists e150_sem_exclusao on public.lotes;
drop policy if exists e150_sem_exclusao on public.orders;
drop policy if exists e150_sem_exclusao on public.order_items;
drop policy if exists e150_sem_exclusao on public.estoque_posicao;
drop policy if exists e150_sem_exclusao on public.posicoes_estoque;
drop policy if exists e150_sem_exclusao on public.romaneios;
drop policy if exists e150_sem_exclusao on public.romaneio_itens;

drop index if exists public.clientes_arquivado_idx;
drop index if exists public.suppliers_arquivado_idx;
alter table public.clientes drop column if exists arquivado_em;
alter table public.suppliers drop column if exists arquivado_em;