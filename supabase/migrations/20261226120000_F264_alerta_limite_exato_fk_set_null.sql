-- F264: alertas_historico.produto_id nao tinha politica de exclusao. Excluir um produto
-- (policy produtos_delete_admin) falhava com 23503 quando existia alerta apontando para ele.
-- ON DELETE SET NULL preserva o historico do alerta e libera a exclusao do produto.
ALTER TABLE public.alertas_historico
  DROP CONSTRAINT IF EXISTS alertas_historico_produto_id_fkey;

ALTER TABLE public.alertas_historico
  ADD CONSTRAINT alertas_historico_produto_id_fkey
  FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE SET NULL;
