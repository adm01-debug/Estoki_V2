-- E467: giro, ocupacao e estoque parado por filial.
--
-- A funcao somava todas as filiais. Para quem opera uma filial, o dashboard mostrava o
-- estoque das outras. `posicoes_estoque` tem `warehouse_id`; `estoque_posicao` nao tem, entao
-- o estoque parado dela passa a ser ligado a filial pela posicao onde o saldo esta.
--
-- `p_filial` NULL = todas (o comportamento antigo), para nao quebrar chamada existente. Quando
-- quem chama e uma pessoa logada de filial (`user_warehouse_id()` preenchido) e nao e admin, a
-- filial dela manda: o parametro nao serve para ver a filial do vizinho. A regra `filial_isolation`
-- de `posicoes_estoque` ja recusava a leitura (NULL nao casa com igual), mas `estoque_posicao`
-- nao tem essa regra, e o resumo sairia com o dado da outra filial.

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
  v_filial uuid := p_filial;
  -- Claim de papel igual ao resto do banco: `request.jwt.claims ->> 'role'`.
  v_papel text := COALESCE(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '');
BEGIN
  -- Chamada de servidor (service_role) e rotina sem sessao: o parametro vale como veio.
  -- Pessoa logada de filial: so a propria. Sem isso, `p_filial` de outra filial devolveria o
  -- resumo de estoque parado dela, porque `estoque_posicao` nao tem regra por filial.
  IF v_papel IN ('authenticated', 'anon')
     AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    v_filial := COALESCE(public.user_warehouse_id(), v_filial);
  END IF;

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
       WHERE v_filial IS NULL OR warehouse_id = v_filial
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
       WHERE v_filial IS NULL OR warehouse_id = v_filial
       GROUP BY 1
    ) st;

  SELECT count(*),
         COALESCE(sum(ep.quantidade * COALESCE(pr.peso_unitario, 0)), 0)
    INTO v_itens_parados_total, v_valor_parado
    FROM public.estoque_posicao ep
    LEFT JOIN public.produtos pr ON pr.id = ep.produto_id
   WHERE ep.data_entrada < now() - interval '30 days'
     -- estoque_posicao nao tem filial; ela vem da posicao onde o saldo esta.
     AND (v_filial IS NULL
          OR ep.posicao_id IN (SELECT pe2.id FROM public.posicoes_estoque pe2
                                WHERE pe2.warehouse_id = v_filial));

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
         AND (v_filial IS NULL
              OR pe.warehouse_id = v_filial)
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
