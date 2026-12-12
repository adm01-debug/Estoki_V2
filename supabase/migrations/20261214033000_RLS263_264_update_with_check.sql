-- Etapas 263 e 264 (achado F547) — fecha o UPDATE aberto das policies de 18/12/2025.
--
-- Defeito: as migrations de 18/12/2025 criaram policies de UPDATE com `USING (true)` e sem
-- WITH CHECK. Sem WITH CHECK o Postgres reaproveita o USING tambem para a linha nova, entao o
-- predicado amplo vale nas duas pontas:
--   * 20251220120926_create_trocas_devolucoes.sql:84-87 — "Supervisores podem atualizar trocas":
--     o nome promete supervisor, o predicado aceita qualquer usuario logado. Como policies
--     PERMISSIVE somam por OR, a policy em ingles de 20260317222353:124-126 (admin/supervisor)
--     nao cancela esta; medido no replay, so a de USING (true) aparecia para trocas_devolucoes,
--     porque a rodada de 20260317222353 dropou a de INSERT, mas a de UPDATE aberta nao saiu
--     do replay por outro caminho — resultado final: qualquer logado altera qualquer troca,
--     inclusive aprovando credito ao cliente e devolucao ao estoque.
--   * 20251220114459_create_recebimentos_table.sql:80-83 — "Operadores podem atualizar recebimentos";
--   * 20251220114813_create_triagens_table.sql:99-102 — "Operadores podem atualizar triagens".
--
-- Medido no replay (ensaio23), antes desta migration:
--   trocas_devolucoes  | "Supervisores podem atualizar trocas"          | UPDATE | qual = true | wc = -
--   trocas_devolucoes  | "Admins and supervisors can update trocas_*"    | UPDATE | qual = has_role(...) | wc = -
--   recebimentos       | "Operadores podem atualizar recebimentos"       | UPDATE | qual = true | wc = -
--   triagens           | "Operadores podem atualizar triagens"           | UPDATE | qual = true | wc = -
--
-- O que esta migration faz:
--   1. troca_devolucoes: dropa a policy aberta em portugues e recria a de admin/supervisor com
--      WITH CHECK explicito (o USING fica, porque o autor nao edita o que ja aprovou: quem abre
--      a troca continua podendo ler pelo predicado de SELECT, mas so admin/supervisor grava).
--   2. recebimentos e triagens: mesma forma, com guarda de existencia da tabela — as duas nao
--      existem no banco de producao e sem a guarda a migration aborta.
--
-- Nao tocar (de proposito): policies de SELECT e INSERT dessas tabelas; a RESTRICTIVE
-- tenant_isolation (20261122134000).

do $mig$
begin
  if to_regclass('public.trocas_devolucoes') is not null then
    drop policy if exists "Supervisores podem atualizar trocas" on public.trocas_devolucoes;
    drop policy if exists "Admins and supervisors can update trocas_devolucoes" on public.trocas_devolucoes;

    create policy "Admins and supervisors can update trocas_devolucoes"
      on public.trocas_devolucoes
      for update
      to authenticated
      using (
        public.has_role(auth.uid(), 'admin')
        or public.has_role(auth.uid(), 'supervisor')
      )
      with check (
        public.has_role(auth.uid(), 'admin')
        or public.has_role(auth.uid(), 'supervisor')
      );
  else
    raise notice 'etapa 263: public.trocas_devolucoes ausente, nada a fazer';
  end if;
end
$mig$;

do $mig$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'recebimentos') then
    drop policy if exists "Operadores podem atualizar recebimentos" on public.recebimentos;

    create policy "Operadores podem atualizar recebimentos"
      on public.recebimentos
      for update
      to authenticated
      using (
        public.has_role(auth.uid(), 'operador')
        or public.has_role(auth.uid(), 'supervisor')
        or public.has_role(auth.uid(), 'admin')
      )
      with check (
        public.has_role(auth.uid(), 'operador')
        or public.has_role(auth.uid(), 'supervisor')
        or public.has_role(auth.uid(), 'admin')
      );
  else
    raise notice 'etapa 264: public.recebimentos ausente, nada a fazer';
  end if;
end
$mig$;

do $mig$
begin
  if exists (select 1 from pg_tables where schemaname = 'public' and tablename = 'triagens') then
    drop policy if exists "Operadores podem atualizar triagens" on public.triagens;

    create policy "Operadores podem atualizar triagens"
      on public.triagens
      for update
      to authenticated
      using (
        public.has_role(auth.uid(), 'operador')
        or public.has_role(auth.uid(), 'supervisor')
        or public.has_role(auth.uid(), 'admin')
      )
      with check (
        public.has_role(auth.uid(), 'operador')
        or public.has_role(auth.uid(), 'supervisor')
        or public.has_role(auth.uid(), 'admin')
      );
  else
    raise notice 'etapa 264: public.triagens ausente, nada a fazer';
  end if;
end
$mig$;