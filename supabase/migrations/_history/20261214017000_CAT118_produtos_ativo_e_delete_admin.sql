-- CAT118 / achado F553: public.produtos nasceu sem coluna de inativacao (sku ... updated_at,
-- 20251216155903:56-73), entao a unica forma de tirar um SKU do catalogo era DELETE fisico.
-- O caminho fisico ja foi removido do codigo (productService nao tem mais delete, E-160) mas
-- nada o substituiu: o catalogo ficou sem estado "descontinuado" e sem forma de remover.
--
-- Parte 1: coluna `ativo`, o estado que faltava.
-- Parte 2: indice parcial para a listagem do catalogo, que passa a filtrar por ativo.
-- Parte 3: as policies ja estao separadas por verbo no repo (INSERT/UPDATE supervisor+admin,
-- DELETE admin em produtos_delete_admin); o bloco abaixo so garante o DELETE de admin em
-- banco onde ele nao exista, para a regra nao depender do historico de migrations.
-- A policy de SELECT existente nao e tocada.

do $mig$
begin
  if to_regclass('public.produtos') is null then
    raise notice 'public.produtos inexistente: nada a fazer';
    return;
  end if;

  execute 'alter table public.produtos add column if not exists ativo boolean not null default true';

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'produtos' and policyname = 'produtos_delete_admin'
  ) then
    execute $p$
      create policy produtos_delete_admin on public.produtos
        for delete to authenticated
        using (public.has_role(auth.uid(), 'admin'))
    $p$;
  end if;
end
$mig$;

create index if not exists idx_produtos_ativo on public.produtos (ativo) where ativo;
