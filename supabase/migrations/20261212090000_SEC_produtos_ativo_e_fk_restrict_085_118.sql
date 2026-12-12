-- Etapas 085 + 118: ciclo de vida do catalogo sem apagar historico e DELETE de produto so para admin.
--
-- Desenho (o porque esta no corpo para sobreviver a mudancas):
--   * produtos nao tinha coluna de inativacao: a unica forma de tirar um SKU do catalogo era
--     DELETE fisico, e a FK de estoque_posicao e regras_ponto_pedido apagava o saldo/regra em
--     cascata junto. Agora o catalogo tem estado "descontinuado" (ativo = false) e o DELETE fica
--     reservado a admin.
--   * a policy "Produtos: Escrita para Supervisores" era FOR ALL (20260522150305:55) e ja havia
--     sido dropada em 20260619151639:5, com INSERT/UPDATE por papel em 20260317222353:102-107 e
--     DELETE de admin em 20261205170000 (F471). Esta migration nao recria o FOR ALL: ele somaria
--     por OR e devolveria DELETE ao supervisor.
--   * CASCADE -> RESTRICT (etapa 085): estoque_posicao guarda saldo fisico por posicao e
--     regras_ponto_pedido guarda a politica de reposicao; nenhum dos dois e detalhe descartavel do
--     cadastro. lotes ja foi tratado em 20261204090100.
--   * DROP e ADD da FK na mesma migration: entre um e outro a tabela fica sem FK e uma escrita
--     concorrente passaria sem validacao.
--
-- Reversao: DROP INDEX idx_produtos_ativo; ALTER TABLE public.produtos DROP COLUMN ativo; e as FKs
-- de volta com ON DELETE CASCADE (nao recomendado).

ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS ativo boolean NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_produtos_ativo ON public.produtos (ativo) WHERE ativo;

ALTER TABLE public.estoque_posicao DROP CONSTRAINT IF EXISTS estoque_posicao_produto_id_fkey;
ALTER TABLE public.estoque_posicao
    ADD CONSTRAINT estoque_posicao_produto_id_fkey
    FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;

ALTER TABLE public.regras_ponto_pedido DROP CONSTRAINT IF EXISTS regras_ponto_pedido_produto_id_fkey;
ALTER TABLE public.regras_ponto_pedido
    ADD CONSTRAINT regras_ponto_pedido_produto_id_fkey
    FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;