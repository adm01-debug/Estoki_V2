-- VOLTA da 20270105290000 (produto_situacao_no_catalogo): a `produtos-sync` deixa de informar
-- `ativo_origem` e o codigo anterior volta ao ar.
--
-- A COLUNA NAO E APAGADA. `public.produtos.ativo_origem` e so informacao e nasceu anulavel; nada no
-- Estoki decide por ela (`ativo` continua sendo a unica regra). Apagar a coluna de uma tabela de
-- 21 mil linhas nao devolve nada e trava a escrita; se um dia for preciso, apague a mao, sabendo disso.
--
-- Os dois passos:
--   1) apagar os valores gravados pela rotina (a coluna fica vazia, "nao veio do catalogo");
--   2) publicar de novo a `produtos-sync` anterior. O codigo anterior esta na main antes do commit
--      64f307679: publicar por
--      gh workflow run deploy-functions.yml --ref main -f slugs=produtos-sync -f confirmacao=IMPLANTAR
--
-- Idempotente. Ensaiada no pg-descartavel junto da ida.

begin;

update public.produtos set ativo_origem = null where ativo_origem is not null;

commit;

-- Passo 2, para o registro (nao e SQL): depois de publicar a funcao anterior, a prova e
--   select count(*) from public.produtos where ativo_origem is not null;   -- 0
-- e a tabela `produtos` continua com as mesmas 21 mil linhas.
