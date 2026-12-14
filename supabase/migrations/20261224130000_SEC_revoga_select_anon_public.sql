-- Etapa 262: `anon` nao alcanca nenhuma linha de `public` e continua com SELECT em 88 tabelas.
--
-- Medido em 16/12/2026 (projeto ookjbflsnoefnsixrspc, via Management API):
--   * `anon` tem SELECT em 88 tabelas de `public`; INSERT/UPDATE/DELETE = false.
--   * So 6 policies citam `anon`, e todas negam (`qual = false`: `login_attempts_sem_*`,
--     `lot_movements_sem_delete`, `stock_movements_sem_delete`).
--   * As policies que alcancam `anon` por omissao (sem clausula `TO`, item 116) filtram por
--     `effective_tenant_id()`/`current_tenant_id()`, que devolvem NULL sem sessao: `NULL = uuid`
--     nega. Resultado: zero linhas, em toda tabela.
--
-- Ou seja: o privilegio de tabela e o unico resto. Nao ha vazamento hoje, mas basta uma policy
-- nova com `USING (true)` (ou um `GRANT` esquecido numa migration) para a chave publica passar a
-- ler dado de negocio pela API REST. Este arquivo remove o privilegio e o padrao que o recria.
--
-- Nada no sistema usa `anon` para ler tabela: o front so consulta com sessao (o simulador passou a
-- exigir sessao na PR #1142) e as edges usam `service_role`. As telas publicas (login, recuperar
-- senha) nao leem tabela.

REVOKE SELECT ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE USAGE ON ALL SEQUENCES IN SCHEMA public FROM anon;

-- Defesa contra a recaida: o template inicial do Supabase concede SELECT a `anon` em toda tabela
-- nova criada pelo role `postgres`. Sem isso, a proxima migration de tabela reabre o buraco.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE SELECT ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE USAGE ON SEQUENCES FROM anon;
