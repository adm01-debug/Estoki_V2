-- Saldo de estoque pode ficar negativo: nenhuma das tabelas de quantidade tem CHECK.
--
-- Evidencia: 20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:101
-- (estoque_posicao.quantidade INTEGER NOT NULL DEFAULT 0), :84-85 (lotes.quantidade_inicial e
-- quantidade_atual) e :141-147 (inventario_contagens) seguem sem guarda.
-- grep -niE 'ADD CONSTRAINT.*CHECK|ADD CHECK' em supabase/migrations/*.sql devolve apenas
-- 20261130130000_UI_setor_conserto.sql:18,41,46, de outras tabelas; grep por ck_lotes_,
-- ck_estoque_posicao_ ou ck_inv_contagens_ nao retorna nada.
-- inventario/estado/banco.json tem constraints_nao_validadas = [].
--
-- ANTES DE APLICAR (passo do dono): contar as linhas que hoje violam. Se houver qualquer uma, o
-- VALIDATE abaixo falha e a migration para no meio — e linha negativa e divergencia real de
-- inventario, que se resolve por ajuste/estorno, NUNCA por UPDATE de limpeza:
--   SELECT count(*) FROM public.lotes WHERE quantidade_atual < 0 OR quantidade_inicial < 0;
--   SELECT count(*) FROM public.estoque_posicao WHERE quantidade < 0;
--   SELECT count(*) FROM public.inventario_contagens
--    WHERE quantidade_sistema < 0 OR quantidade_contada < 0 OR quantidade_recontada < 0;
--
-- Cada constraint entra NOT VALID primeiro e VALIDATE depois, em statements separados: o CHECK
-- validante direto pega ACCESS EXCLUSIVE e trava lotes e estoque_posicao durante a varredura.
-- As duas colunas nullable usam a forma tolerante (IS NULL OR >= 0).
-- Fora de escopo de proposito: produtos.estoque_minimo/maximo/ponto_pedido,
-- order_items, stock_movements, tarefas, eventos_picking, receiving_items, e a tabela orfa de
-- supabase/migrations/20240118_stock_reservations.sql.
-- NAO aplicada em producao nesta sessao. Aplicar e manual.

ALTER TABLE public.lotes
  ADD CONSTRAINT ck_lotes_qtd_atual_nao_negativa CHECK (quantidade_atual >= 0) NOT VALID;
ALTER TABLE public.lotes VALIDATE CONSTRAINT ck_lotes_qtd_atual_nao_negativa;

ALTER TABLE public.lotes
  ADD CONSTRAINT ck_lotes_qtd_inicial_nao_negativa CHECK (quantidade_inicial >= 0) NOT VALID;
ALTER TABLE public.lotes VALIDATE CONSTRAINT ck_lotes_qtd_inicial_nao_negativa;

ALTER TABLE public.estoque_posicao
  ADD CONSTRAINT ck_estoque_posicao_qtd_nao_negativa CHECK (quantidade >= 0) NOT VALID;
ALTER TABLE public.estoque_posicao VALIDATE CONSTRAINT ck_estoque_posicao_qtd_nao_negativa;

ALTER TABLE public.inventario_contagens
  ADD CONSTRAINT ck_inv_contagens_qtd_sistema CHECK (quantidade_sistema >= 0) NOT VALID;
ALTER TABLE public.inventario_contagens VALIDATE CONSTRAINT ck_inv_contagens_qtd_sistema;

ALTER TABLE public.inventario_contagens
  ADD CONSTRAINT ck_inv_contagens_qtd_contada
  CHECK (quantidade_contada IS NULL OR quantidade_contada >= 0) NOT VALID;
ALTER TABLE public.inventario_contagens VALIDATE CONSTRAINT ck_inv_contagens_qtd_contada;

ALTER TABLE public.inventario_contagens
  ADD CONSTRAINT ck_inv_contagens_qtd_recontada
  CHECK (quantidade_recontada IS NULL OR quantidade_recontada >= 0) NOT VALID;
ALTER TABLE public.inventario_contagens VALIDATE CONSTRAINT ck_inv_contagens_qtd_recontada;
