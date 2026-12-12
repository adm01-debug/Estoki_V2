-- Achado F559 (drift de nomes entre producao e repo): tres tabelas nasceram no repo com a
-- coluna errada ou com uma coluna obrigatoria que o app nunca envia.
--
-- 1) clientes: src/pages/customers/CustomersPage.tsx:55-64 monta o formulario com
--    { nome, cpf_cnpj, email, ... } -- nao existe campo `codigo`. O repo cria `codigo text
--    NOT NULL` + UNIQUE (20260520120000) e a producao nao tem essa coluna (types.ts:979 tem
--    cpf_cnpj). Resultado medido no ensaio: cadastrar cliente pela tela falha com
--      null value in column "codigo" of relation "clientes" violates not-null constraint
--    ou seja, o cadastro de cliente simplesmente nao funciona em banco criado pelo repo.
--    Correcao: backfill de cpf_cnpj a partir de cnpj_cpf (nome que o repo usou) e `codigo`
--    deixa de ser obrigatorio -- a coluna fica, os dados ficam, nada e apagado.
--
-- 2) serial_numbers: src/pages/serials/SerialsPage.tsx:10-11 documenta "coluna real:
--    numero_serial, nao existe codigo" e ordena por numero_serial; o repo cria apenas `codigo
--    text NOT NULL`. Backfill numero_serial <- codigo e `codigo` deixa de ser obrigatorio.
--
-- 3) armazens: src/lib/validations/cadastros.ts:109 usa `capacidade_total`, mas o repo criou
--    `capacidade_total_kg` e `capacidade_total_m3`. Backfill da capacidade a partir do kg.
--
-- Tudo aditivo e idempotente; em producao (onde as colunas de negocio ja existem) e no-op.

do $mig$
begin
  if to_regclass('public.clientes') is not null then
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'clientes' and column_name = 'cnpj_cpf'
    ) then
      execute $b$
        update public.clientes
           set cpf_cnpj = cnpj_cpf
         where cpf_cnpj is null and cnpj_cpf is not null
      $b$;
    end if;

    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'clientes'
        and column_name = 'codigo' and is_nullable = 'NO'
    ) then
      execute 'alter table public.clientes alter column codigo drop not null';
    end if;
  end if;

  if to_regclass('public.serial_numbers') is not null then
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'serial_numbers' and column_name = 'codigo'
    ) then
      execute $b$
        update public.serial_numbers
           set numero_serial = codigo
         where numero_serial is null and codigo is not null
      $b$;
    end if;

    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'serial_numbers'
        and column_name = 'codigo' and is_nullable = 'NO'
    ) then
      execute 'alter table public.serial_numbers alter column codigo drop not null';
    end if;
  end if;

  if to_regclass('public.armazens') is not null then
    if exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'armazens' and column_name = 'capacidade_total_kg'
    ) then
      execute $b$
        update public.armazens
           set capacidade_total = capacidade_total_kg
         where capacidade_total is null and capacidade_total_kg is not null
      $b$;
    end if;
  end if;
end
$mig$;
