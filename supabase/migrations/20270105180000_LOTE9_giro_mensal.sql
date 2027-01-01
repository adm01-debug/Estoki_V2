-- LOTE 9 - GIRO MENSAL DO PRODUTO (ABC-1, que nunca foi ao banco)
--
-- Substitui 20261230100000_ABC1, arquivada em _archived/2026-12-27-nunca-aplicadas (o numero dela
-- e do barramento, ja aplicado).
-- Soma a saida dos ultimos 30 dias de `stock_movements` e grava em `produtos.giro_mensal`, que a
-- curva ABC e os alertas de estoque leem. Uma vez por dia.
--
-- O que muda em relacao a original:
--   * so o produto que teve saida no periodo e recalculado. Em 27/12/2026 `stock_movements` esta vazia
--     e 15 produtos tem giro digitado no cadastro: a original zeraria os 15, e bastaria uma saida de
--     um produto para zerar o giro de todos os outros;
--   * o valor anterior fica em `audit_log` (antes, depois e origem) a cada troca;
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
     -- Os codigos gravados no banco sao os do rastreamento (`separacao`, `saida_transporte`), os mesmos
     -- que o gatilho trg_rastreamento_registrar_movimento (20270128000000) escreve em `stock_movements`.
     -- A versao anterior filtrava por rotulos em ingles e por um 'saida' que o banco nunca gravou.
     AND sm.type IN ('separacao', 'saida_transporte')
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
  -- So entra quem aparece em calcular_giro_mensal, ou seja, quem teve saida. Produto sem saida
  -- registrada fica com o giro que tem: ausencia de registro nao prova que ele parou de sair.
  WITH novo AS (
    SELECT p.id, p.sku, p.giro_mensal AS anterior, c.giro
      FROM public.calcular_giro_mensal(p_tenant_id) c
      JOIN public.produtos p ON p.id = c.produto_id AND p.tenant_id = p_tenant_id
     WHERE p.giro_mensal IS DISTINCT FROM c.giro
       FOR UPDATE OF p
  ), trocado AS (
    UPDATE public.produtos p
       SET giro_mensal = n.giro
      FROM novo n
     WHERE p.id = n.id
    RETURNING p.id
  )
  INSERT INTO public.audit_log (action, entity_type, entity_id, entity_label, old_values, new_values, metadata, tenant_id)
  SELECT 'update', 'produto', n.id::text, n.sku,
         jsonb_build_object('giro_mensal', n.anterior),
         jsonb_build_object('giro_mensal', n.giro),
         jsonb_build_object('origem', 'recalcular_giro_mensal', 'periodo_dias', 30),
         p_tenant_id
    FROM novo n
    JOIN trocado t ON t.id = n.id;

  GET DIAGNOSTICS v_linhas = ROW_COUNT;
  RETURN v_linhas;
END;
$$;

COMMENT ON FUNCTION public.recalcular_giro_mensal(uuid) IS
  'ABC-1: grava em produtos.giro_mensal o giro dos ultimos 30 dias de quem teve saida, com o valor anterior em audit_log. Devolve quantos mudaram.';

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
