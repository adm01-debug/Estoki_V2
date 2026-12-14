-- Etapa 262 (onda privilegios) — medido em producao em 14/12/2026.
--
-- Defeito: o role `anon` mantem GRANT SELECT em clientes, suppliers, reorder_suggestions,
-- stock_alerts, shipments e trocas_devolucoes. As policies dessas tabelas sao `TO public`
-- (`tenant_isolation`) ou `TO authenticated`, e `effective_tenant_id()` de anon resolve nulo —
-- por isso a leitura anonima devolve 0 linhas hoje (medido com `set local role anon` +
-- rollback: 0 em todas as 5 tabelas testadas). O GRANT e portanto exposition latente: basta uma
-- policy futura mais frouxa para a tabela virar publica sem ninguem notar.
--
-- O app nao faz leitura anonima dessas tabelas: todo acesso e pos-login (`authenticated`) ou por
-- edge function (`service_role`). Revogar SELECT de anon nao muda comportamento observavel.

REVOKE SELECT ON TABLE
  public.clientes,
  public.suppliers,
  public.reorder_suggestions,
  public.stock_alerts,
  public.shipments,
  public.trocas_devolucoes
FROM anon;
