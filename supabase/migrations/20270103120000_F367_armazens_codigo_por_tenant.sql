-- F367: o codigo do armazem e unico GLOBALMENTE, nao por tenant.
--
-- `public.armazens` ja tem `tenant_id` (baseline, CREATE TABLE ~7580) e o codigo
-- (`baseline:7571`, `armazens_codigo_key UNIQUE (codigo)`) e unico em toda a tabela.
-- Entao o segundo cliente que tentar cadastrar um armazem "ARM-01" recebe 23505 --
-- dois tenants nunca podem usar o mesmo codigo, mesmo sendo bases totalmente separadas.
-- O indice `armazens_pkey_codigo` (baseline:8642) e um segundo UNIQUE global
-- byte-diferente por nome, que impede o mesmo conserto sozinho.
--
-- Todas as outras tabelas de cadastro ja sao por tenant: `produtos_tenant_sku_key`,
-- `posicoes_estoque_tenant_codigo_key`, `orders_tenant_codigo_key`,
-- `romaneios_tenant_codigo_key` -- todas com `UNIQUE NULLS NOT DISTINCT (tenant_id, codigo)`.
-- `armazens` ficou para tras.
--
-- Correcao: troca o UNIQUE global pelo composto com o mesmo padrao das outras tabelas.
-- Nenhum dado muda; o codigo continua unico dentro do tenant.

alter table public.armazens
  drop constraint if exists armazens_codigo_key;

drop index if exists public.armazens_pkey_codigo;

-- Idempotente: rodar de novo depois de aplicar nao pode estourar "already exists".
alter table public.armazens
  drop constraint if exists armazens_tenant_codigo_key;

alter table public.armazens
  add constraint armazens_tenant_codigo_key
  unique nulls not distinct (tenant_id, codigo);

-- Prova: o codigo deixou de ser unico globalmente e passou a ser unico por tenant.
do $prova$
declare
  v_global boolean;
  v_tenant boolean;
begin
  select exists (
    select 1 from pg_index i
      join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey)
     where i.indrelid = 'public.armazens'::regclass
       and i.indisunique
       and i.indnatts = 1
       and a.attname = 'codigo'
  ) into v_global;

  if v_global then
    raise exception 'armazens ainda tem UNIQUE global em (codigo)';
  end if;

  select exists (
    select 1 from pg_constraint
     where conrelid = 'public.armazens'::regclass
       and conname = 'armazens_tenant_codigo_key'
  ) into v_tenant;

  if not v_tenant then
    raise exception 'armazens_tenant_codigo_key nao foi criada';
  end if;
end;
$prova$;
