-- F140: `trocas_devolucoes.quantidade` aceitava 0, negativo e fracao.
--
-- `src/components/trocas-page/NovoRegistroDialog.tsx` fazia `parseInt(quantidade)` num `type=number`
-- sem `min`/`step`: "0.4" virava 0, "-3" passava, "1e5" virava 1, e campo invalido virava NaN (que o
-- PostgREST recusa com erro generico em vez de mensagem de campo). O frontend foi corrigido no mesmo PR;
-- esta migration fecha a porta por baixo, que e o que impede outro caminho (importacao, edge, SQL manual)
-- de gravar a mesma inconsistencia.
--
-- A tabela nao tinha NENHUM check constraint (consultado em pg_constraint, 05/12/2026).
-- NAO usar `NOT VALID`: a tabela nao tem linha com quantidade invalida, e deixar a constraint
-- pendente faz o check valer so para INSERT novo sem o operador saber.
--
-- Reversao: ALTER TABLE public.trocas_devolucoes DROP CONSTRAINT IF EXISTS trocas_devolucoes_quantidade_positiva;

ALTER TABLE public.trocas_devolucoes
  DROP CONSTRAINT IF EXISTS trocas_devolucoes_quantidade_positiva;

ALTER TABLE public.trocas_devolucoes
  ADD CONSTRAINT trocas_devolucoes_quantidade_positiva
  CHECK (quantidade > 0);

COMMENT ON CONSTRAINT trocas_devolucoes_quantidade_positiva ON public.trocas_devolucoes IS
  'F140: quantidade e peca fisica, nunca zero, negativa ou fracionaria.';