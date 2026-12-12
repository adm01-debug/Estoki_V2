-- CAT118 / 119: o catalogo de produtos nasceu sem estado de inativacao
-- (src/integrations/supabase/types.ts: tabela produtos sem coluna `ativo`), entao a unica forma
-- de tirar um SKU da lista era DELETE fisico — que apaga historico de movimentacao e quebra
-- referencias. O DELETE ja e exclusivo de admin (policy `produtos_delete_admin`), mas continuava
-- sem alternativa: descontinuar um SKU devia preservar tudo o que aponta para ele.
--
-- Parte 1: coluna `ativo` (default true) — o estado que faltava.
-- Parte 2: indice parcial para a listagem do catalogo, que passa a filtrar por ativo
--          (src/services/productService.ts `getAll` e `contarPorCurva`).
-- Parte 3: garante a policy de DELETE de admin em banco onde ela nao exista, para a regra nao
--          depender do historico de migrations. As policies de SELECT/INSERT/UPDATE nao sao
--          tocadas (INSERT/UPDATE ja sao supervisor+admin no banco medido).
--
-- Em producao a coluna pode ja existir: `add column if not exists` e `create index if not exists`
-- sao no-op. Medido no ensaio: existe `produtos_delete_admin`, `tenant_isolation` (RESTRICTIVE)
-- e `Admins and supervisors can insert/update products`.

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
