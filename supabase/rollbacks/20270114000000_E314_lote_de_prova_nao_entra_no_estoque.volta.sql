-- Volta da E314: o dashboard conta tudo de novo, o gatilho e a marca saem.
-- O numero do lote e o saldo nunca foram tocados, entao nao ha dado a restaurar.
begin;

-- 1. Devolve get_multi_warehouse_dashboard exatamente como estava em producao
CREATE OR REPLACE FUNCTION public.get_multi_warehouse_dashboard()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  RETURN v_result;
END;
$function$;

-- 2. Gatilho e funcao
drop trigger if exists lotes_marca_prova on public.lotes;
drop function if exists public.lotes_marca_prova();

-- 3. A coluna
alter table public.lotes drop column if exists eh_teste;

commit;
