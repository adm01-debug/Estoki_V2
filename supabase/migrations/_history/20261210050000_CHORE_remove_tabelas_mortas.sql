-- 3 tabelas confirmadas mortas na auditoria pedida pelo dono (completude banco->UI, 10/12/2026):
-- 0 linhas, nenhuma FK de outra tabela apontando para elas, nenhuma view dependente (conferido
-- em produção antes desta migration), e cada uma com motivo específico de obsolescência:
--
-- pick_orders (id, order_id, status, created_at) e putaway_orders (id, receiving_id, status,
-- created_at) nasceram juntas em 20260522135907 como scaffold generico de um WMS de primeira
-- geracao. O sistema de picking real hoje e tarefas/eventos_picking (src/features/picking/);
-- putaway_orders so e citada por supabase/functions/generate-putaway-list/index.ts, que ja foi
-- removida de producao em 25/11/2026 (scripts/edge-functions/decisao-edges.json, decisao
-- "removido") -- a fonte dessa edge function continua no repo de proposito, como rollback
-- documentado; dropar a tabela nao afeta esse rollback (o arquivo .ts nao depende da tabela
-- existir para ficar no repo, so para RODAR, e ja nao roda).
--
-- produtividade_operador (operador_id, data, tarefas_concluidas/atribuidas, tempo_total_minutos,
-- itens_movimentados, taxa_acerto) foi substituida: a tela /produtividade
-- (src/hooks/useProdutividade.ts) calcula tudo em tempo real a partir de
-- eventos_triagem/tarefas/gamificacao_usuarios, nunca leu desta tabela.
DROP TABLE IF EXISTS public.pick_orders;
DROP TABLE IF EXISTS public.putaway_orders;
DROP TABLE IF EXISTS public.produtividade_operador;
