-- F343: os graficos do dashboard eram montados no navegador em cima de uma pagina de dados
-- (`.limit(2000)` sem ORDER BY em posicoes_estoque e `.limit(50)` em estoque_posicao). Acima
-- desses limites o grafico descrevia um subconjunto arbitrario e discordava do KPI, que usa
-- COUNT exato; e "Itens Parados (+30d)" saturava em 50 por construcao, tornando inalcancavel o
-- gatilho `itensParados30dias > 50` de DynamicAIInsights.tsx:61.
--
-- Esta funcao agrega no banco e devolve so o resultado: porta-palete e status fecham com o
-- total de posicoes, as contagens de itens parados sao exatas e as listas vem limitadas por
-- parametro (a lista e amostra declarada; o numero e total).

CREATE OR REPLACE FUNCTION public.dashboard_agregados(
  p_limite_porta_palete integer DEFAULT 50,
  p_limite_itens_parados integer DEFAULT 500
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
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
      -- `status` e NOT NULL (enum status_posicao), entao o COALESCE antigo era codigo morto
      -- e ainda assim quebrava: 'indefinido' nao existe no enum, e o Postgres resolve o
      -- literal ANTES de avaliar o COALESCE -- a funcao inteira dava 22P02 e o dashboard
      -- nao carregava. Medido em 07/12/2026 ao aplicar a F343 em producao.
      SELECT status::text AS status, count(*) AS total
        FROM public.posicoes_estoque
       GROUP BY 1
    ) st;

  SELECT count(*),
         COALESCE(sum(ep.quantidade * COALESCE(pr.peso_unitario, 0)), 0)
    INTO v_itens_parados_total, v_valor_parado
    FROM public.estoque_posicao ep
    LEFT JOIN public.produtos pr ON pr.id = ep.produto_id
   WHERE ep.data_entrada < now() - interval '30 days';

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

REVOKE ALL ON FUNCTION public.dashboard_agregados(integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.dashboard_agregados(integer, integer) TO authenticated, service_role;