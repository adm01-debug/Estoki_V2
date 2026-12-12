-- triagem_reprovacoes (criada em 20261206235000_RB100_triagem_quantidades_e_grupos.sql, DEPOIS do
-- endurecimento em bloco de 20261127090000_SEC_tenant_isolation_endurecer.sql) escapou do fechamento
-- geral: sua policy `tenant_isolation` nasceu com o predicado antigo
-- `tenant_id IS NULL OR tenant_id = effective_tenant_id()`, que o endurecimento já tinha eliminado de
-- todas as tabelas existentes na época. Achado na remedição das 300 etapas (etapa 271,
-- docs/qa/07-PLANO-300-ETAPAS.md).
--
-- Medido em produção em 10/12/2026 (Management API /database/query/read-only): tabela com 0 linhas,
-- 0 tenant_id nulo, coluna já tem DEFAULT public.effective_tenant_id() — mesmo cenário de TEN 9/TEN 10
-- da migration de referência, por isso aplica o mesmo tratamento (NOT NULL na coluna + predicado sem
-- "is null"), sem necessidade de UPDATE de backfill.
alter table public.triagem_reprovacoes
  alter column tenant_id set not null;

alter policy tenant_isolation on public.triagem_reprovacoes
  using (tenant_id = public.effective_tenant_id())
  with check (tenant_id = public.effective_tenant_id());
