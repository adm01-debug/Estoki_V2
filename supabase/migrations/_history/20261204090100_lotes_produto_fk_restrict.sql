-- Etapa 254: a FK lotes.produto_id deixa de apagar historico em cascata.
--
-- Desenho (o porque esta no corpo para sobreviver a mudancas):
--   * CASCADE foi escolhido no schema original por conveniencia: tratava lote como
--     detalhe descartavel do produto. Lote e registro de movimentacao fisica — nao pode
--     desaparecer junto com o cadastro.
--   * DROP e ADD vao na mesma migration, nunca separados: entre um e outro a tabela fica
--     sem FK e uma escrita concorrente passaria sem validacao.
--   * sem NOT VALID: a coluna e NOT NULL e a FK ja existia, entao todas as linhas satisfazem
--     e a validacao e barata. FK NOT VALID nao garante o comportamento de delete, que e o
--     objetivo desta etapa.
--   * efeito esperado: apagar produto que tem lote passa a devolver 23503 em vez de apagar
--     tudo em silencio. Isso e o objetivo, nao uma regressao.
ALTER TABLE public.lotes DROP CONSTRAINT IF EXISTS lotes_produto_id_fkey;
ALTER TABLE public.lotes
    ADD CONSTRAINT lotes_produto_id_fkey
    FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE RESTRICT;