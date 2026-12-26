-- ABC-1: `produtos.giro_mensal` existe desde o baseline e nenhum codigo escrevia nela.
-- A curva ABC rodava so por quantidade em estoque, entao produto que vende muito e
-- repoe rapido aparecia como classe C so porque o estoque momentaneo era baixo.
--
-- Aqui nasce o pipeline:
--   1. `calcular_giro_mensal()` soma a SAIDA dos ultimos 30 dias de `stock_movements`
--      por produto. So conta movimento de saida — entrada de compra inflaria o giro.
--   2. `recalcular_giro_mensal()` grava o resultado em `produtos.giro_mensal`.
--   3. Cron diario as 05:10 UTC (02:10 em Brasilia) roda a funcao.
--
-- O giro e por tenant: a funcao respeita `effective_tenant_id()` (a policy da tabela
-- ja corta por tenant), mas o `UPDATE` e filtrado por tenant explicitamente porque
-- `SECURITY DEFINER` ignora RLS.

CREATE OR REPLACE FUNCTION public.calcular_giro_mensal(p_tenant_id uuid DEFAULT public.effective_tenant_id())
RETURNS TABLE (produto_id uuid, giro integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT sm.product_id,
         sum(sm.quantity)::integer AS giro
    FROM public.stock_movements sm
   WHERE sm.tenant_id = p_tenant_id
     AND sm.product_id IS NOT NULL
     AND sm.type IN ('saida', 'saída', 'exit', 'out', 'venda', 'consumo', 'perda', 'transferencia_saida')
     AND sm.created_at >= (now() - interval '30 days')
   GROUP BY sm.product_id
$$;

COMMENT ON FUNCTION public.calcular_giro_mensal(uuid) IS
  'ABC-1: quantidade que saiu de cada produto nos ultimos 30 dias. Alimenta produtos.giro_mensal.';

CREATE OR REPLACE FUNCTION public.recalcular_giro_mensal(p_tenant_id uuid DEFAULT public.effective_tenant_id())
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_linhas integer;
BEGIN
  UPDATE public.produtos p
     SET giro_mensal = coalesce(g.giro, 0)
    FROM (
      SELECT pr.id AS produto_id, c.giro
        FROM public.produtos pr
        LEFT JOIN public.calcular_giro_mensal(p_tenant_id) c ON c.produto_id = pr.id
       WHERE pr.tenant_id = p_tenant_id
    ) g
   WHERE p.id = g.produto_id
     AND p.tenant_id = p_tenant_id
     AND p.giro_mensal IS DISTINCT FROM coalesce(g.giro, 0);

  GET DIAGNOSTICS v_linhas = ROW_COUNT;
  RETURN v_linhas;
END;
$$;

COMMENT ON FUNCTION public.recalcular_giro_mensal(uuid) IS
  'ABC-1: grava em produtos.giro_mensal o giro dos ultimos 30 dias. Devolve quantas linhas mudaram.';

-- Chamavel pelo cron (service_role) e pelo admin autenticado. Anon fica de fora: a
-- funcao escreve em produtos.
REVOKE ALL ON FUNCTION public.calcular_giro_mensal(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.recalcular_giro_mensal(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.calcular_giro_mensal(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.recalcular_giro_mensal(uuid) TO authenticated, service_role;

-- Cron diario as 05:10 UTC. Sao 02:10 em Brasilia: o dia UTC ja virou e o fechamento
-- do dia anterior esta completo.
DO $cron$
DECLARE
  v_jobid bigint;
BEGIN
  SELECT jobid INTO v_jobid FROM cron.job WHERE jobname = 'recalcular-giro-mensal-diario';
  IF v_jobid IS NOT NULL THEN
    PERFORM cron.unschedule(v_jobid);
  END IF;

  -- Roda para cada tenant ativo: a funcao depende de `effective_tenant_id()`, que fora
  -- de uma sessao devolve nulo, entao o job passa o tenant explicitamente.
  PERFORM cron.schedule(
    'recalcular-giro-mensal-diario', '10 5 * * *',
    $job$select public.recalcular_giro_mensal(t.id) from public.tenants t where t.ativo is true;$job$
  );
END;
$cron$;
