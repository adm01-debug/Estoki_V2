-- F091: deduplicacao sem unicidade no banco. `stock-alert` decidia por read-then-insert:
-- duas rodadas concorrentes viam "nenhum alerta aberto" e inseriam o mesmo alerta
-- (mesmo tenant, produto e tipo) duas vezes.
--
-- O indice unico parcial fecha a corrida no banco, sem depender do codigo: no maximo
-- um alerta ABERTO ('ativo' ou 'reconhecido') por (tenant_id, produto_id, tipo).

-- 1) Fecha as duplicatas que ja existem: mantem a mais recente aberta e as antigas ficam
--    'ignorado' com data_resolucao. Nada e apagado — historico e auditoria preservados.
WITH duplicatas AS (
  SELECT id,
         row_number() OVER (
           PARTITION BY tenant_id, produto_id, tipo
           ORDER BY created_at DESC, id DESC
         ) AS ordem
  FROM public.alertas_historico
  WHERE produto_id IS NOT NULL
    AND status IN ('ativo', 'reconhecido')
)
UPDATE public.alertas_historico alvo
   SET status = 'ignorado',
       data_resolucao = COALESCE(alvo.data_resolucao, now()),
       updated_at = now()
  FROM duplicatas d
 WHERE alvo.id = d.id
   AND d.ordem > 1;

-- 2) Sem duplicata aberta, o indice pode nascer.
CREATE UNIQUE INDEX IF NOT EXISTS uq_alertas_aberto_produto_tipo
  ON public.alertas_historico (tenant_id, produto_id, tipo)
  WHERE produto_id IS NOT NULL
    AND status IN ('ativo', 'reconhecido');

COMMENT ON INDEX public.uq_alertas_aberto_produto_tipo IS
  'F091: no maximo um alerta aberto por (tenant, produto, tipo). Fecha a corrida entre rodadas do stock-alert.';
