-- Etapa 260 (F545) — declara a camada canonica de acesso das tres tabelas do EST01.
-- Regra do repositorio: quem controla o papel e a POLICY (has_role por tenant); o GRANT
-- existe so para o verbo chegar a policy. Sem este GRANT, a policy de escrita nao e alcancavel.
-- Reversao: REVOKE INSERT, UPDATE, DELETE ON public.<tabela> FROM authenticated; (migration nova)
-- ATENCAO: DDL — nenhum workflow aplica DDL; o apply em producao e manual (Regra 8).

GRANT SELECT, INSERT, UPDATE, DELETE ON public.suppliers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reorder_suggestions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_alerts TO authenticated;

-- Tabelas de operacao: nada para anon, mesmo que o default privilege do projeto conceda.
REVOKE ALL ON public.suppliers FROM anon;
REVOKE ALL ON public.reorder_suggestions FROM anon;
REVOKE ALL ON public.stock_alerts FROM anon;