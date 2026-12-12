-- Etapa 217: eventos_triagem.resultado e TEXT livre desde 20251216161833_fa29eba2-ada4-4094-bacd-
-- 834357f7de93.sql:69, sem CHECK e sem enum, apesar de ser filtro de producao (indice em
-- 20260713105810_26be9f48-73b8-468f-8ce2-afe952a40ae5.sql:4). Um valor fora do vocabulario devolve
-- zero no filtro sem erro e o indicador de qualidade sai menor que o real.
--
-- A lista abaixo cobre todos os valores que o repositorio escreve hoje, levantado por leitura de codigo:
--   aprovado, reprovado, aprovado_parcial
--     src/features/quality/services/triagemConclusao.ts:46 (ResultadoConclusao) e :66-70
--     (derivarResultado devolve aprovado | reprovado | aprovado_parcial)
--   ressalva   src/services/qualityService.ts:8 (z.enum aprovado|reprovado|ressalva)
--   rejeitado, condicional   src/pages/quality/QualityPage.tsx:53
--   parcial    comentario do DDL original em 20251216161833_*.sql:69
--
-- NOT VALID de proposito: sem acesso ao banco de producao nesta sessao (MCP Supabase sem
-- autenticacao), nao da para inventariar o historico. NOT VALID aplica o CHECK a qualquer escrita nova e
-- deixa as linhas antigas sem varredura — o VALIDATE entra numa etapa posterior, depois do inventario:
--   SELECT resultado, count(*) FROM public.eventos_triagem GROUP BY 1 ORDER BY 2 DESC;
-- Se aparecer valor fora desta lista, padronizar historico e decisao de negocio: nao rode UPDATE em massa.
--
-- A coluna continua nullable: triagem em andamento nao tem resultado.

ALTER TABLE public.eventos_triagem
  DROP CONSTRAINT IF EXISTS ck_eventos_triagem_resultado;

ALTER TABLE public.eventos_triagem
  ADD CONSTRAINT ck_eventos_triagem_resultado
  CHECK (
    resultado IS NULL
    OR resultado IN (
      'aprovado', 'reprovado', 'aprovado_parcial',
      'ressalva', 'rejeitado', 'condicional', 'parcial'
    )
  ) NOT VALID;
