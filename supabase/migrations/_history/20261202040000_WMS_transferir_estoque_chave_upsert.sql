-- Corrige um comentário falso no repo e a função que dependia dele.
--
-- 1) O comentário falso. `20261128230000_WMS_move_stock_chave_upsert.sql:10-12` afirma que
--    "Postgres casa um indice unico com qualquer prefixo das suas colunas na ordem declarada —
--    por isso transferir_estoque, que usa (produto_id, posicao_id), nao quebra".
--    É FALSO. A inferência do `ON CONFLICT` casa pelo CONJUNTO de colunas do índice, não por
--    prefixo: a lista tem de nomear todas as colunas do índice único (a ordem entre elas é
--    irrelevante). Um subconjunto de 2 colunas de um índice de 3 não casa.
--    A medição já gravada neste repo concorda — `20261128100000_WMS_estoque_posicao_chave_upsert.sql:4-6`,
--    medido em produção em 26/11/2026:
--      ON CONFLICT (produto_id, posicao_id)          -> 42P10 there is no unique or exclusion
--                                                       constraint matching the ON CONFLICT specification
--      ON CONFLICT (posicao_id, produto_id, lote_id) -> ACEITO
--    O que de fato não quebrou em `move_stock` foi a chave de 3 colunas; `(posicao_id, lote_id)`
--    quebrava porque pulava `produto_id`, e não porque "não era prefixo".
--    Migration é append-only: o arquivo de 28/11 fica como está e esta nota é a correção.
--
-- 2) A função que dependia da premissa falsa. `transferir_estoque`, na última versão do repo
--    (`20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:78`), usa
--    `ON CONFLICT (produto_id, posicao_id)` — exatamente a lista que a medição acima mostra dando
--    42P10 contra a única UNIQUE da tabela, `(posicao_id, produto_id, lote_id) NULLS NOT DISTINCT`
--    (criada em `20261128100000`). Ou seja: toda transferência para uma posição que já tem saldo
--    aborta no upsert, e a transferência inteira volta atrás (a baixa na origem é desfeita pelo
--    rollback). Mesmo defeito, mesma causa e mesma correção que `move_stock` recebeu em
--    `20261128230000`: só a chave do ON CONFLICT muda.
--
-- Corpo idêntico ao da versão vigente (20260712221346). CREATE OR REPLACE preserva o ACL já
-- vigente (nada de EXECUTE para anon aqui), a assinatura é a mesma e nenhum GRANT é alterado.
-- NÃO VERIFICADO em produção nesta sessão: o MCP `supabase-estoki` respondeu
-- "Management API 401: Invalid access token" às duas tentativas de consulta (02/12/2026), então a
-- evidência acima é a medição de 26/11 já gravada no repo + o código do repo. Aplicar é manual.

CREATE OR REPLACE FUNCTION public.transferir_estoque(
    p_produto_id uuid,
    p_origem_id uuid,
    p_destino_id uuid,
    p_quantidade integer,
    p_lote_id uuid DEFAULT NULL::uuid
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_saldo_origem integer;
  v_auth_user uuid := auth.uid();
BEGIN
  IF v_auth_user IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  SELECT quantidade INTO v_saldo_origem
  FROM public.estoque_posicao
  WHERE produto_id = p_produto_id AND posicao_id = p_origem_id
  FOR UPDATE;

  IF v_saldo_origem IS NULL OR v_saldo_origem < p_quantidade THEN
    RETURN json_build_object('success', false, 'error', 'Saldo insuficiente na origem');
  END IF;

  UPDATE public.estoque_posicao
  SET quantidade = quantidade - p_quantidade,
      updated_at = now()
  WHERE produto_id = p_produto_id AND posicao_id = p_origem_id;

  INSERT INTO public.estoque_posicao (produto_id, posicao_id, quantidade, lote_id, updated_at)
  VALUES (p_produto_id, p_destino_id, p_quantidade, p_lote_id, now())
  ON CONFLICT (posicao_id, produto_id, lote_id)
  DO UPDATE SET
    quantidade = estoque_posicao.quantidade + p_quantidade,
    updated_at = now();

  INSERT INTO public.stock_movements (
    product_id,
    location_id,
    type,
    quantity,
    reference,
    reason,
    user_id
  ) VALUES (
    p_produto_id,
    p_destino_id,
    'TRANSFER',
    p_quantidade,
    p_origem_id::text || ' -> ' || p_destino_id::text,
    'Transferência entre posições',
    v_auth_user
  );

  RETURN json_build_object('success', true, 'message', 'Transferência realizada com sucesso');
END;
$function$;
