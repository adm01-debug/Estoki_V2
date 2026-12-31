-- O operador voltou a ver o proprio trabalho: tarefas, posicoes, saldo por posicao, historico do
-- produto e o setor de conserto.
--
-- Causa: a 20261127090000 (SEC_tenant_isolation_endurecer) apagou as leituras `USING (true)` por
-- julga-las redundantes, bastando existir outra policy que cobrisse SELECT. Nestas tabelas a outra
-- era "Admins and supervisors can manage ..." (ou so "Admins can manage ..." no conserto): a leitura
-- do operador foi junto. Mesma falha que a 20261220130000 corrigiu em eventos_triagem.
--
-- Efeito medido em banco de ensaio: operador com tarefa atribuida a ele le 0 linhas em tarefas,
-- posicoes_estoque e estoque_posicao. /picking, /putaway, /tarefas, /armazenamento, /estoque e
-- /setor-conserto abrem para ele (src/routes/wmsRoutes.tsx) e vem vazias. A policy "Operators can
-- update own tasks" tambem nao funciona, porque o UPDATE precisa enxergar a linha.
--
-- Escopo: so SELECT, so para quem tem papel. tenant_isolation e filial_isolation (RESTRICTIVE)
-- continuam valendo por cima. Ficam de fora as tabelas de telas que so admin e supervisor abrem
-- (ondas_separacao, inventario_contagens, eventos_picking, permissions).
do $$
declare
  v_tabela text;
begin
  foreach v_tabela in array array[
    'tarefas',
    'posicoes_estoque',
    'estoque_posicao',
    'rastreamento_historico',
    'recuperacao_materiais',
    'setores_checkpoint'
  ] loop
    execute format('drop policy if exists "Equipe do armazem le" on public.%I', v_tabela);
    execute format(
      'create policy "Equipe do armazem le" on public.%I for select to authenticated using ('
      '(select public.has_role((select auth.uid()), ''operador''::public.app_role))'
      ' or (select public.has_role((select auth.uid()), ''supervisor''::public.app_role)))',
      v_tabela
    );
  end loop;

  -- Mesma perda, um degrau acima: /kpis-operacionais e /alertas abrem para o supervisor, mas em
  -- metas e regras de alerta sobrou so "Admins can manage ...". Alterar continua sendo do admin.
  foreach v_tabela in array array['metas_kpi', 'alertas_config'] loop
    execute format('drop policy if exists "Supervisor le" on public.%I', v_tabela);
    execute format(
      'create policy "Supervisor le" on public.%I for select to authenticated using ('
      '(select public.has_role((select auth.uid()), ''supervisor''::public.app_role)))',
      v_tabela
    );
  end loop;
end
$$;
