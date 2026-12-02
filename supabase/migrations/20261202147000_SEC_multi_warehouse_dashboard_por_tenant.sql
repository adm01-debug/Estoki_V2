-- SEC (etapa 272): get_multi_warehouse_dashboard() passa a somar so as filiais do proprio tenant.
--
-- Causa raiz medida no repo: existe UMA unica definicao da RPC e nenhum CREATE OR REPLACE posterior
-- (`grep -rn get_multi_warehouse_dashboard supabase/migrations/*.sql` devolve so
-- 20261122100000_WMS38_multi_filial_dashboard.sql:44, :115 e :116). O corpo tem a guarda de papel
-- (:54-56) mas NENHUMA clausula WHERE: `FROM public.armazens a` (:80) e as 4 subqueries
-- (:81-87 posicoes_estoque, :88-94 lotes, :95-101 orders, :102-108 tarefas) so fazem
-- `GROUP BY warehouse_id`.
--
-- Como a funcao e SECURITY DEFINER, a RLS NAO se aplica dentro dela — o filtro TEM de estar no
-- corpo. Resultado hoje: admin/supervisor de qualquer tenant ve o comparativo de filiais, estoque,
-- pedidos e tarefas de TODOS os tenants.
--
-- Cinco insercoes, so isso, sobre a copia fiel de 20261122100000:44-116:
--   1. WHERE a.tenant_id = public.effective_tenant_id()  -- depois de FROM public.armazens a
--   2..5. WHERE tenant_id = public.effective_tenant_id() -- em cada subquery, antes do GROUP BY
--
-- Preservado: sem parametro, RETURNS jsonb, LANGUAGE plpgsql, STABLE, SECURITY DEFINER,
-- SET search_path = public, e a guarda de papel como PRIMEIRA instrucao do corpo. O shape do JSON
-- nao muda, logo src/features/multiWarehouse/hooks/useMultiWarehouseDashboard.ts:29 e a pagina que
-- o consome seguem intactos.
--
-- NAO troca SECURITY DEFINER por INVOKER (a funcao precisa agregar tabela que o operador nao le).
-- NAO acrescenta filtro de tenant dentro de has_role(): ela ja filtra
-- (20261122141000_WMS9_fase3_rbac_por_tenant.sql:54-60).
--
-- Efeito esperado apos o apply: producao tem 4 armazens e 1 tenant, entao o comparativo continua
-- com as 4 filiais. Tenant com 1 filial passa a ver 1 linha — isso e o correto, nao regressao.
-- Antes do apply conferir que nao ha linha orfa (tenant_id deveria ser NOT NULL por
-- 20261127090000, mas NAO esta verificado se aquela migration esta aplicada em producao):
--   select count(*) from public.armazens where tenant_id is null;   -- idem posicoes_estoque, lotes, orders, tarefas
-- Linha com tenant_id nulo faz a filial desaparecer da tela.
--
-- NAO APLICADA por esta PR (apply de DDL e manual neste repo).
-- Reversao: reaplicar o corpo de 20261122100000:44-116.

CREATE OR REPLACE FUNCTION public.get_multi_warehouse_dashboard()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')) THEN
    RAISE EXCEPTION 'Acesso restrito a administradores e supervisores';
  END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(t) ORDER BY t.codigo), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      a.id                AS armazem_id,
      a.codigo            AS codigo,
      a.nome              AS nome,
      a.cidade            AS cidade,
      a.estado            AS estado,
      a.ativo             AS ativo,
      a.capacidade_total  AS capacidade_total,
      COALESCE(p.total_posicoes, 0)   AS total_posicoes,
      COALESCE(p.posicoes_ocupadas, 0) AS posicoes_ocupadas,
      CASE WHEN COALESCE(p.total_posicoes,0) > 0
           THEN ROUND((p.posicoes_ocupadas::numeric * 100) / p.total_posicoes, 1)
           ELSE 0 END      AS taxa_ocupacao,
      COALESCE(l.total_lotes, 0)      AS total_lotes,
      COALESCE(l.quantidade_estoque, 0) AS quantidade_estoque,
      COALESCE(o.orders_pendentes, 0) AS orders_pendentes,
      COALESCE(o.orders_total, 0)     AS orders_total,
      COALESCE(t.tarefas_abertas, 0)  AS tarefas_abertas,
      COALESCE(t.tarefas_total, 0)    AS tarefas_total
    FROM public.armazens a
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS total_posicoes,
             count(*) FILTER (WHERE status = 'ocupado') AS posicoes_ocupadas
      FROM public.posicoes_estoque
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) p ON p.warehouse_id = a.id
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS total_lotes,
             COALESCE(sum(quantidade_atual), 0) AS quantidade_estoque
      FROM public.lotes
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) l ON l.warehouse_id = a.id
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS orders_total,
             count(*) FILTER (WHERE status IN ('pendente','em_separacao','embalagem')) AS orders_pendentes
      FROM public.orders
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) o ON o.warehouse_id = a.id
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS tarefas_total,
             count(*) FILTER (WHERE status NOT IN ('concluida','cancelada')) AS tarefas_abertas
      FROM public.tarefas
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) t ON t.warehouse_id = a.id
    -- O filtro da tabela de fora fica DEPOIS dos LEFT JOIN: em SQL a clausula WHERE vem no fim do
    -- FROM, nao colada no `FROM public.armazens a` (ali seria erro de sintaxe).
    WHERE a.tenant_id = public.effective_tenant_id()
  ) t;

  RETURN jsonb_build_object('filiais', v_result, 'generated_at', now());
END;
$fn$;

REVOKE ALL ON FUNCTION public.get_multi_warehouse_dashboard() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_multi_warehouse_dashboard() TO authenticated, service_role;
