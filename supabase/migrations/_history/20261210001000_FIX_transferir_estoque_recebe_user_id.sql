-- transferir_estoque(uuid,uuid,uuid,integer,uuid) hoje so pode ser executada por service_role
-- (20261202133000:119-121, ja aplicada em producao — confirmado via
-- scripts/db-audit/aplicar-pendentes.mjs MODO=ler em 10/12/2026, "nada pendente"). A unica
-- chamadora, supabase/functions/inventory-transfer/index.ts, monta o client com
-- SUPABASE_ANON_KEY e repassa o Authorization do usuario: isso faz o PostgREST executar a RPC
-- como role authenticated, nao service_role, e authenticated perdeu EXECUTE na mesma migration.
-- Resultado: todo POST em /inventory-transfer falha com permission denied desde que
-- 20261202133000 foi aplicada (endpoint publicado, sem chamador no frontend hoje — ver
-- src/: nenhum functions.invoke("inventory-transfer") — mas exposto a quem tiver sessao valida).
--
-- A funcao usa auth.uid() para o guard de autenticacao e para stock_movements.user_id. Sob
-- service_role nao ha JWT de usuario (auth.uid() = NULL), entao so trocar o client da edge
-- function nao bastava: seria sempre 'Usuário autenticado obrigatório'. Daqui o parametro
-- p_user_id explicito, preenchido pela edge function a partir da sessao ja validada por
-- usuarioDaSessao() (_shared/auth.ts) — mesmo padrao de supabase/functions/transfer-stock/index.ts,
-- que ja chama move_stock assim.
--
-- Corpo mantido identico ao de 20261202133000, so troca v_auth_user := auth.uid() por
-- COALESCE(p_user_id, auth.uid()) — chamada direta via SQL/outra sessao continua funcionando
-- sem passar p_user_id. Assinatura muda (6o parametro), por isso DROP + CREATE, nao
-- CREATE OR REPLACE (overload indesejado).
DROP FUNCTION IF EXISTS public.transferir_estoque(uuid, uuid, uuid, integer, uuid);

CREATE FUNCTION public.transferir_estoque(
    p_produto_id uuid,
    p_origem_id uuid,
    p_destino_id uuid,
    p_quantidade integer,
    p_lote_id uuid DEFAULT NULL::uuid,
    p_user_id uuid DEFAULT NULL::uuid
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_saldo_origem integer;
  v_auth_user uuid := COALESCE(p_user_id, auth.uid());
BEGIN
  IF v_auth_user IS NULL THEN
    RAISE EXCEPTION 'Usuário autenticado obrigatório';
  END IF;

  SELECT quantidade INTO v_saldo_origem
  FROM public.estoque_posicao
  WHERE produto_id = p_produto_id
    AND posicao_id = p_origem_id
    AND lote_id IS NOT DISTINCT FROM p_lote_id
  FOR UPDATE;

  IF v_saldo_origem IS NULL OR v_saldo_origem < p_quantidade THEN
    RETURN json_build_object('success', false, 'error', 'Saldo insuficiente na origem');
  END IF;

  UPDATE public.estoque_posicao
  SET quantidade = quantidade - p_quantidade,
      updated_at = now()
  WHERE produto_id = p_produto_id
    AND posicao_id = p_origem_id
    AND lote_id IS NOT DISTINCT FROM p_lote_id;

  -- O UPDATE abaixo trava a linha de destino (row lock implicito), como o SELECT ... FOR UPDATE
  -- da origem acima; se nao houver linha, o INSERT do IF NOT FOUND cria.
  UPDATE public.estoque_posicao
  SET quantidade = quantidade + p_quantidade,
      updated_at = now()
  WHERE posicao_id = p_destino_id
    AND produto_id = p_produto_id
    AND lote_id IS NOT DISTINCT FROM p_lote_id;

  IF NOT FOUND THEN
    INSERT INTO public.estoque_posicao (posicao_id, produto_id, lote_id, quantidade, data_entrada)
    VALUES (p_destino_id, p_produto_id, p_lote_id, p_quantidade, now());
  END IF;

  INSERT INTO public.stock_movements (
    product_id,
    type,
    quantity,
    from_location,
    to_location,
    user_id
  ) VALUES (
    p_produto_id,
    'transferencia',
    p_quantidade,
    p_origem_id,
    p_destino_id,
    v_auth_user
  );

  RETURN json_build_object('success', true, 'message', 'Transferência realizada com sucesso');
END;
$function$;

-- Mesma ACL de 20261202133000: nem PUBLIC nem anon nem authenticated executam, so a edge
-- function (service_role).
REVOKE ALL ON FUNCTION public.transferir_estoque(uuid, uuid, uuid, integer, uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.transferir_estoque(uuid, uuid, uuid, integer, uuid, uuid) FROM anon;
REVOKE ALL ON FUNCTION public.transferir_estoque(uuid, uuid, uuid, integer, uuid, uuid) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.transferir_estoque(uuid, uuid, uuid, integer, uuid, uuid) TO service_role;
