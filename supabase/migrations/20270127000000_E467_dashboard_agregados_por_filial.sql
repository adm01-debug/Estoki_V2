-- E467: giro, ocupacao e estoque parado por filial.
--
-- A funcao somava todas as filiais. Para quem opera uma filial, o dashboard mostrava o
-- estoque das outras. `posicoes_estoque` e `estoque_posicao` tem `warehouse_id`; o
-- parametro novo e opcional (NULL = todas, o comportamento antigo) para nao quebrar
-- nenhuma chamada existente.

CREATE OR REPLACE FUNCTION public.dashboard_agregados(
  p_limite_porta_palete integer DEFAULT 50,
  p_limite_itens_parados integer DEFAULT 500,
  p_filial uuid DEFAULT NULL
) RETURNS jsonb
    LANGUAGE plpgsql STABLE
    SET search_path TO 'public'
    AS $$
DECLARE
  v_pp jsonb;
  v_status jsonb;
  v_itens_parados jsonb;
  v_itens_parados_total bigint := 0;
  v_valor_parado numeric := 0;
BEGIN
  SELECT COALESCE(
           jsonb_agg(
             jsonb_build_object(
               'nome', pp.porta_palete,
               'total', pp.total,
               'ocupado', pp.ocupado,
               'percentual',
                 CASE WHEN pp.total > 0 THEN round((pp.ocupado::numeric / pp.total) * 100) ELSE 0 END
             )
             ORDER BY pp.total DESC, pp.porta_palete
           ),
           '[]'::jsonb
         )
    INTO v_pp
    FROM (
      SELECT COALESCE(porta_palete, 'Sem PP') AS porta_palete,
             count(*) AS total,
             count(*) FILTER (WHERE status = 'ocupado') AS ocupado
        FROM public.posicoes_estoque
       WHERE p_filial IS NULL OR warehouse_id = p_filial
       GROUP BY 1
       ORDER BY count(*) DESC, 1
       LIMIT p_limite_porta_palete
    ) pp;

  SELECT COALESCE(
           jsonb_agg(
             jsonb_build_object('name', st.status, 'value', st.total)
             ORDER BY st.total DESC
           ),
           '[]'::jsonb
         )
    INTO v_status
    FROM (
      -- `status` e NOT NULL (enum status_posicao): COALESCE com 'indefinido' quebrava a
      -- funcao inteira (literal inexistente no enum resolvido antes do COALESCE, 22P02).
      SELECT status::text AS status, count(*) AS total
        FROM public.posicoes_estoque
       WHERE p_filial IS NULL OR warehouse_id = p_filial
       GROUP BY 1
    ) st;

  SELECT count(*),
         COALESCE(sum(ep.quantidade * COALESCE(pr.peso_unitario, 0)), 0)
    INTO v_itens_parados_total, v_valor_parado
    FROM public.estoque_posicao ep
    LEFT JOIN public.produtos pr ON pr.id = ep.produto_id
   WHERE ep.data_entrada < now() - interval '30 days'
     -- estoque_posicao nao tem filial; ela vem da posicao onde o saldo esta.
     AND (p_filial IS NULL
          OR ep.posicao_id IN (SELECT pe2.id FROM public.posicoes_estoque pe2
                                WHERE pe2.warehouse_id = p_filial));

  SELECT COALESCE(
           jsonb_agg(
             jsonb_build_object(
               'id', ip.id,
               'sku', ip.sku,
               'descricao', ip.descricao,
               'posicao', ip.posicao,
               'diasParado', ip.dias_parado,
               'quantidade', ip.quantidade,
               'valor', ip.valor
             )
             ORDER BY ip.data_entrada
           ),
           '[]'::jsonb
         )
    INTO v_itens_parados
    FROM (
      SELECT ep.id,
             COALESCE(pr.sku, 'N/A') AS sku,
             COALESCE(pr.nome, 'Sem descricao') AS descricao,
             COALESCE(pe.codigo, 'N/A') AS posicao,
             floor(EXTRACT(EPOCH FROM (now() - ep.data_entrada)) / 86400)::integer AS dias_parado,
             ep.quantidade,
             ep.quantidade * COALESCE(pr.peso_unitario, 0) AS valor,
             ep.data_entrada
        FROM public.estoque_posicao ep
        LEFT JOIN public.produtos pr ON pr.id = ep.produto_id
        LEFT JOIN public.posicoes_estoque pe ON pe.id = ep.posicao_id
       WHERE ep.data_entrada < now() - interval '30 days'
         AND (p_filial IS NULL
              OR pe.warehouse_id = p_filial)
       ORDER BY ep.data_entrada
       LIMIT p_limite_itens_parados
    ) ip;

  RETURN jsonb_build_object(
    'ocupacao_porta_palete', v_pp,
    'distribuicao_status', v_status,
    'itens_parados_total', v_itens_parados_total,
    'valor_parado_total', v_valor_parado,
    'itens_parados', v_itens_parados
  );
END;
$$;

-- A versao de 2 argumentos ficaria como sobrecarga e `dashboard_agregados(50, 500)` passaria a
-- dar "function is not unique" (erro medido no banco de teste). Sai de cena: a de 3 argumentos
-- atende as mesmas chamadas, com o terceiro valor default.
DROP FUNCTION IF EXISTS public.dashboard_agregados(integer, integer);

-- Funcao nova nasce com EXECUTE para anon (default privileges do baseline, linha 17565).
-- A original nao tinha: `REVOKE ALL ... FROM PUBLIC` + GRANT so para authenticated e service_role
-- (baseline, linhas 16030-16032). Fecha o mesmo contrato.
REVOKE ALL ON FUNCTION public.dashboard_agregados(integer, integer, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.dashboard_agregados(integer, integer, uuid) TO authenticated, service_role;

COMMENT ON FUNCTION public.dashboard_agregados(integer, integer, uuid) IS
  'E467: ocupacao, distribuicao e estoque parado do dashboard, limitados a uma filial quando p_filial e informada.';
