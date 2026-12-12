-- Etapa 118 / achado F553: public.produtos nasceu sem ciclo de vida (sem `ativo`, sem
-- `deleted_at`), entao a unica forma de tirar um SKU do catalogo era DELETE fisico — que apaga
-- junto o historico de lotes, movimentos e rastreamento apontando para o produto.
-- O DELETE ja e exclusivo de admin pela policy `produtos_delete_admin` (verificado em pg_policies:
-- cmd DELETE, permissiva, has_role(auth.uid(),'admin')), e a escrita segue com admin/supervisor
-- (`Admins and supervisors can insert/update products`). Nada disso muda aqui.
--
-- O que faltava era o estado `ativo`. Com ele, src/services/productService.ts passa a inativar em
-- vez de excluir (etapa 119) e o catalogo lista so os ativos.

alter table public.produtos
  add column if not exists ativo boolean not null default true;

-- Indice parcial: as consultas do catalogo filtram ativo = true, e o indice so carrega os ativos.
create index if not exists idx_produtos_ativo on public.produtos (ativo) where ativo;
