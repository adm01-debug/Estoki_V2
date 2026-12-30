-- SITUACAO DO PRODUTO NO CATALOGO: informacao, nao regra.
--
-- A rotina produtos-sync passa a dizer se o item esta ativo no catalogo (Promo Gifts). Nada no Estoki e desativado por
-- isso: quem decide aqui continua sendo `ativo`. Vazio = item que nao veio do catalogo.
--
-- Volta: publicar a produtos-sync anterior. A coluna pode ficar: ninguem depende dela.
alter table public.produtos
  add column if not exists ativo_origem boolean;

comment on column public.produtos.ativo_origem is
  'Situacao no catalogo mestre (Promo Gifts), gravada pela produtos-sync. So informa: nao desativa o produto aqui. Vazio = nao veio do catalogo.';
