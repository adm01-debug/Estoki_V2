-- Backfill do `tenant_id` nulo nas 4 tabelas que travavam o endurecimento do isolamento.
--
-- Medido em producao em 08/12/2026 (MODO=diagnostico de scripts/db-audit/aplicar-pendentes.mjs,
-- run 48192961230):
--   alertas_historico     4 de 652 linhas sem unidade (mais antiga 2026-12-07 12:00)
--   audit_log            16 de  83 linhas sem unidade (mais antiga 2026-08-12 06:30)
--   posicao_status_log   73 de 149 linhas sem unidade (mais antiga 2026-08-12 12:32)
--   reorder_suggestions   1 de   2 linhas sem unidade (mais antiga 2026-12-05 06:30)
--   total: 94 linhas
--
-- Producao tem UM tenant (`tenants` com 1 linha), criado em 2026-07-23 15:16. A linha orfa mais
-- antiga e de 2026-08-12, ou seja, todas nasceram DEPOIS de existir o tenant: nao ha como
-- pertencerem a uma unidade diferente. O backfill com `default_tenant_id()` e determinista.
--
-- Causa do nulo: essas tabelas nasceram sem `tenant_id` e o receberam por `ADD COLUMN`, sem
-- backfill nem default; as linhas anteriores ficaram com NULL e as policies com
-- `tenant_id is null or ...` escondiam o problema aceitando a linha para todo mundo.
--
-- Esta migration NAO cria object novo: ela preenche o dado que
-- 20261127090000_SEC_tenant_isolation_endurecer.sql exige (NOT NULL em toda coluna tenant_id).
-- Rodar antes dele destrava aquele apply, que hoje aborta em
-- "coluna tenant_id ainda nullable em 4 tabela(s)".
--
-- Se um dia o banco tiver mais de um tenant, a guarda abaixo aborta a transacao inteira em vez
-- de carimbar a unidade errada (o diagnostico tambem avisa nesse caso).
--
-- Reversao: nao ha. O nulo nao era informacao ("linha visivel para todos"), era defeito.

do $backfill$
declare
  n_tenants bigint;
  r record;
  n_afetadas bigint;
  total bigint := 0;
begin
  select count(*) into n_tenants from public.tenants;
  if n_tenants = 0 then
    raise exception 'nenhum tenant cadastrado: backfill sem destino, nada foi alterado';
  end if;
  if n_tenants > 1 then
    raise exception
      '% tenants cadastrados: backfill com default_tenant_id() carimbaria a unidade errada; '
      'decidir por tabela antes de rodar', n_tenants;
  end if;

  for r in
    select c.table_name
    from information_schema.columns c
    where c.table_schema = 'public'
      and c.column_name = 'tenant_id'
      and c.is_nullable = 'YES'
      and c.table_name in (
        'alertas_historico', 'audit_log', 'posicao_status_log', 'reorder_suggestions'
      )
    order by c.table_name
  loop
    execute format(
      'update public.%I set tenant_id = public.default_tenant_id() where tenant_id is null',
      r.table_name);
    get diagnostics n_afetadas = row_count;
    total := total + n_afetadas;
    raise notice 'backfill %: % linha(s)', r.table_name, n_afetadas;
  end loop;

  raise notice 'backfill tenant_id: % linha(s) no total', total;
end
$backfill$;

-- Prova: nenhuma das 4 tabelas pode continuar com linha sem unidade.
do $prova$
declare
  n bigint;
  lista text;
begin
  select count(*), coalesce(string_agg(t.tabela || '=' || t.nulos, ' '), '-')
    into n, lista
  from (
    select 'alertas_historico' as tabela,
           count(*) filter (where tenant_id is null) as nulos from public.alertas_historico
    union all
    select 'audit_log', count(*) filter (where tenant_id is null) from public.audit_log
    union all
    select 'posicao_status_log', count(*) filter (where tenant_id is null) from public.posicao_status_log
    union all
    select 'reorder_suggestions', count(*) filter (where tenant_id is null) from public.reorder_suggestions
  ) t
  where t.nulos > 0;

  if n > 0 then
    raise exception 'ainda ha linha sem tenant_id: %', lista;
  end if;
  raise notice 'PROVA OK: nenhuma linha das 4 tabelas esta sem tenant';
end
$prova$;
