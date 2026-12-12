-- SEC260 (achado F545): 20261121090000:96-101 concedeu so SELECT a authenticated nessas tres
-- tabelas, sob o rotulo de "grants conservadores", enquanto 20261121210700 criava policies de
-- escrita. As duas camadas diziam coisas diferentes e nenhuma declarava qual manda.
--
-- Camada canonica escolhida: POLICY. O GRANT existe apenas para o verbo chegar a policy, que e
-- quem decide linha e papel (has_role). O privilegio efetivo ja era este em ensaio, porque
-- ALTER DEFAULT PRIVILEGES do Supabase concede os quatro verbos a authenticated ao criar a
-- tabela; aqui ele fica declarado, em vez de implicito, e anon nao recebe nada.
--
-- O controle de papel destas tabelas e a etapa 259 (escrita so para admin/supervisor).
-- Nao usar GRANT ALL: ele inclui TRUNCATE e REFERENCES. Nao tocar em service_role
-- (reorder-check e batch-import dependem dele) nem nos GRANT EXECUTE das funcoes auxiliares.

GRANT SELECT, INSERT, UPDATE, DELETE ON public.suppliers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reorder_suggestions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.stock_alerts TO authenticated;
