-- transferir_estoque falha em 100% das chamadas por dois defeitos no mesmo corpo.
-- Ultima definicao vigente no repo: 20260712221346_18c4c09b-cff2-4e08-9ad2-1305266cddc8.sql:42-103.
--
-- Defeito 1 — chave do upsert (linha 78 daquele arquivo):
--   ON CONFLICT (produto_id, posicao_id) contra a unica UNIQUE de estoque_posicao, que e
--   (posicao_id, produto_id, lote_id) — criada em 20251216155903:105 e refeita como
--   NULLS NOT DISTINCT em 20261128100000:24-26. Reproduzido em Postgres 16.15 descartavel:
--   ERROR 42P10 "there is no unique or exclusion constraint matching the ON CONFLICT
--   specification". A mesma medicao, feita em producao em 26/11/2026, esta registrada em
--   20261128100000_WMS_estoque_posicao_chave_upsert.sql:4-6.
--   Aqui a correcao NAO usa ON CONFLICT: usa UPDATE + IF NOT FOUND INSERT com
--   lote_id IS NOT DISTINCT FROM p_lote_id. Isso funciona esteja ou nao 20261128100000
--   aplicada em producao (NAO VERIFICADO nesta sessao) e nao depende de NULLS NOT DISTINCT.
--
-- Defeito 2 — colunas inexistentes no INSERT de stock_movements (linhas 83-99):
--   grava location_id, reference e reason, que a tabela nao tem. stock_movements foi criada em
--   20260522135907_d6535911-4dd9-4eed-9112-efc0ed8e5940.sql:83-92 com exatamente
--   id, product_id, quantity, type, from_location, to_location, user_id, created_at.
--   Reproduzido em Postgres 16.15 descartavel: 42703 column "location_id" does not exist.
--   Tambem gravava type = 'TRANSFER'; o vocabulario do repo e minusculo
--   (enum tipo_evento_rastreamento), por isso 'transferencia'.
--
-- Sem impacto em producao hoje: a unica chamadora e supabase/functions/inventory-transfer/index.ts
-- e ela nao esta publicada; authenticated perdeu EXECUTE em 20260715150859:2.
--
-- ATENCAO (conflito de agente): a PR #513, aberta, traz
-- supabase/migrations/20261202040000_WMS_transferir_estoque_chave_upsert.sql, que corrige SO o
-- defeito 1 (troca a lista do ON CONFLICT) e mantem o INSERT com location_id/reference/reason.
-- Este arquivo tem carimbo maior, logo e aplicado depois e o estado final e este — correto nos
-- dois defeitos — independentemente da ordem de merge. Decisao de merge e do dono.
--
-- Defeito 3 — origem ignora o lote (linhas 62-74 daquele arquivo):
--   o SELECT da origem e o UPDATE que debita filtram so por (produto_id, posicao_id). Com mais de
--   um lote do mesmo produto na posicao de origem, o UPDATE debita TODAS as linhas, uma vez cada:
--   medido por mim em Postgres 16.15 descartavel nesta sessao, com a origem tendo 30 (lote NULL)
--   e 40 (lote X), duas transferencias de 5 do lote X deixaram a origem em 20 e 30 — saiu 20,
--   entrou 10. Encontrado ao provar os defeitos 1 e 2; corrigido aqui porque e a mesma causa
--   (o lote fora do predicado) nas mesmas linhas, e a funcao hoje falha em 100% das chamadas,
--   logo nao ha comportamento bom a perder. Origem e destino passam a usar o mesmo predicado.
--
-- Corpo partindo do vigente: guarda de auth.uid(), SELECT ... FOR UPDATE da origem, recusa de
-- saldo e json_build_object preservados. Assinatura inalterada.
-- NAO aplicada em producao nesta sessao. Aplicar e manual.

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

-- Estado de ACL vigente depois de 20260715150837:30-31 e 20260715150859:2: nem PUBLIC nem anon
-- nem authenticated executam; so a edge function (service_role).
REVOKE ALL ON FUNCTION public.transferir_estoque(uuid, uuid, uuid, integer, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.transferir_estoque(uuid, uuid, uuid, integer, uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.transferir_estoque(uuid, uuid, uuid, integer, uuid) TO service_role;
