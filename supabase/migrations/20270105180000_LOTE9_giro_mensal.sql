-- LOTE 9 - GIRO MENSAL DO PRODUTO (ABC-1, que nunca foi ao banco)
--
-- Substitui 20261230100000_ABC1, arquivada em _archived/2026-12-27-nunca-aplicadas (o numero dela
-- e do barramento, ja aplicado).
-- Soma a saida dos ultimos 30 dias de `stock_movements` e grava em `produtos.giro_mensal`, que a
-- curva ABC e os alertas de estoque leem. Uma vez por dia.
--
-- O que muda em relacao a original:
--   * unidade sem saida registrada nao e recalculada. Em 27/12/2026 `stock_movements` esta vazia: a
--     original zeraria os 15 produtos que tem giro no cadastro;
--   * so o servidor executa. A original deixava qualquer pessoa logada recalcular qualquer unidade.
--
-- Nada e apagado. Idempotente. Volta: estado-anterior-estoki/volta-lote9.sql (coordenacao).
set local lock_timeout = '5s';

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
  -- Unidade sem nenhuma saida registrada no periodo: nao ha o que calcular. Sem esta trava, a
  -- primeira rodada zeraria o giro que ja esta no cadastro.
  IF NOT EXISTS (SELECT 1 FROM public.calcular_giro_mensal(p_tenant_id)) THEN
    RETURN 0;
  END IF;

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

-- So a rotina agendada e o servidor chamam: recebem a unidade como parametro e gravam em produtos
-- sem passar pelas regras de acesso. Nenhuma tela usa.
REVOKE ALL ON FUNCTION public.calcular_giro_mensal(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.recalcular_giro_mensal(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.calcular_giro_mensal(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.recalcular_giro_mensal(uuid) TO service_role;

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
