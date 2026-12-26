-- F132: `lotes.quantidade_atual` carregava dois conceitos ao mesmo tempo.
--
--   1. quantas unidades o fornecedor entregou e o conferente contou   (recebimento)
--   2. quanto ainda resta no lote depois das saidas do picking         (saldo)
--
-- A tela de conferencia gravava `quantidade_atual = quantidadeConferida`. Num lote ja
-- consumido pelo picking isso devolvia ao saldo a quantidade inteira da nota: o estoque
-- do produto subia sem movimento, e o `LoteCard` marcava o lote como "divergente" porque
-- comparava `quantidade_atual` com `quantidade_inicial`.
--
-- Aqui o numero da conferencia ganha coluna propria. `quantidade_atual` fica sendo so o
-- saldo, e continua sendo o unico campo que o picking debita.

ALTER TABLE public.lotes
  ADD COLUMN IF NOT EXISTS quantidade_conferida integer;

COMMENT ON COLUMN public.lotes.quantidade_conferida IS
  'F132: unidades contadas pelo conferente no recebimento. Separado de quantidade_atual, que e o saldo remanescente do lote.';

ALTER TABLE public.lotes
  DROP CONSTRAINT IF EXISTS ck_lotes_qtd_conferida_nao_negativa;
ALTER TABLE public.lotes
  ADD CONSTRAINT ck_lotes_qtd_conferida_nao_negativa
  CHECK (quantidade_conferida IS NULL OR quantidade_conferida >= 0);

-- Preenche o historico: lotes ja conferidos tem o numero correto em `conferencia_contexto`
-- (gravado desde a F136). Sem isso o painel de recebimento mostraria conferencia vazia
-- para tudo que ja foi conferido antes desta migration.
UPDATE public.lotes l
   SET quantidade_conferida = (
         CASE
           WHEN (l.conferencia_contexto ->> 'quantidade_conferida') ~ '^[0-9]+$'
             THEN (l.conferencia_contexto ->> 'quantidade_conferida')::integer
         END
       )
 WHERE l.quantidade_conferida IS NULL
   AND l.conferencia_contexto ? 'quantidade_conferida'
   AND (l.conferencia_contexto ->> 'quantidade_conferida') ~ '^[0-9]+$';

-- Lote conferido antes da F136 (sem conferencia_contexto) nao tem o numero em lugar nenhum:
-- fica NULL de proposito em vez de chutar `quantidade_atual`, que pode ja ter sido debitado.

CREATE INDEX IF NOT EXISTS idx_lotes_quantidade_conferida_nula
  ON public.lotes (tenant_id)
  WHERE quantidade_conferida IS NULL AND status = 'conferido';
