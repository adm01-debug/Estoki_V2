-- Etapa 207 (F028): a importacao de NF-e passa a ser UMA chamada transacional e idempotente.
--
-- Desenho (o porque esta no corpo para sobreviver a mudancas):
--   * Antes: o cliente fazia N+2 escritas independentes (nfe_documents, N nfe_items, N lotes).
--     Falha no meio deixava cabecalho + parte dos itens + parte dos lotes; a retentativa batia em
--     access_key UNIQUE (23505) e a limpeza era manual.
--   * Agora: uma funcao plpgsql faz tudo na mesma transacao. Erro no meio desfaz o lote inteiro.
--   * Idempotencia: `on conflict (access_key)` reaproveita o documento e apaga os itens dele antes
--     de reinserir, para reimportar o MESMO XML nao duplicar linha. Lote ja e unico por
--     (produto_id, numero_lote) Ã¢â‚¬â€ o numero do lote e `${numero_nf}-${codigo}`, o mesmo do cliente Ã¢â‚¬â€
--     entao reimportar tambem nao duplica lote (checado na mao: veja o comentario no INSERT).
--   * Guarda de papel na primeira linha: SECURITY DEFINER sem checagem interna e porta aberta.
--
-- Contrato do payload (montado em ImportarNFDialog.tsx):
--   { chave_acesso, numero, serie, data_emissao, emitente: {cnpj, razao_social},
--     valor_total, itens: [{ codigo, ean, descricao, quantidade, valor_unitario, valor_total }] }
--
-- Reversao: DROP FUNCTION IF EXISTS public.import_nfe(jsonb);
-- ATENCAO: DDL Ã¢â‚¬â€ nenhum workflow aplica DDL; o apply em producao e manual (Regra 8).

CREATE OR REPLACE FUNCTION public.import_nfe(p_payload jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_user        uuid := auth.uid();
  v_tenant      uuid := public.effective_tenant_id();
  v_nfe_id      uuid;
  v_access_key  text := nullif(p_payload->>'chave_acesso', '');
  v_numero      text := coalesce(nullif(p_payload->>'numero', ''), '');
  v_emitente    text := coalesce(p_payload->'emitente'->>'razao_social', '');
  v_item        jsonb;
  v_produto_id  uuid;
  v_qtd         numeric;
  v_numero_lote text;
  v_conhecidos  text[];
  v_skus_faltando text;
BEGIN
  IF NOT (public.has_role(v_user, 'admin') OR public.has_role(v_user, 'supervisor')) THEN
    RAISE EXCEPTION 'nao autorizado a importar NF-e'
      USING ERRCODE = '42501';
  END IF;

  IF v_access_key IS NULL THEN
    RAISE EXCEPTION 'chave de acesso obrigatoria' USING ERRCODE = '22023';
  END IF;

  IF jsonb_typeof(p_payload->'itens') IS DISTINCT FROM 'array'
     OR jsonb_array_length(p_payload->'itens') = 0 THEN
    RAISE EXCEPTION 'NF-e sem itens' USING ERRCODE = '22023';
  END IF;

  -- SECURITY DEFINER roda como o dono e portanto NAO passa por RLS: todo SELECT aqui e escopado
  -- por tenant na mao. Sem isso a busca por SKU poderia achar o produto de outro tenant (o SKU
  -- e unico por tenant desde a etapa 206, nao global).
  --
  -- Pre-validacao de SKU: fora da transacao o cliente checava item a item e quebrava no meio.
  SELECT array_agg(p.sku) INTO v_conhecidos
    FROM public.produtos p
   WHERE v_tenant IS NULL OR p.tenant_id = v_tenant;
  -- Aceita o codigo OU o EAN (o cliente ja casava os dois contra produtos.sku; sem isso um
  -- item cujo codigo do fornecedor e o EAN passaria na pre-checagem e quebraria aqui).
  SELECT string_agg(i->>'codigo', ', ')
    INTO v_skus_faltando
    FROM jsonb_array_elements(p_payload->'itens') AS i
   WHERE NOT ((i->>'codigo') = ANY (coalesce(v_conhecidos, ARRAY[]::text[])))
     AND NOT (nullif(i->>'ean', '') = ANY (coalesce(v_conhecidos, ARRAY[]::text[])));
  IF v_skus_faltando IS NOT NULL THEN
    RAISE EXCEPTION 'produtos sem cadastro: %', v_skus_faltando USING ERRCODE = '23503';
  END IF;

  INSERT INTO public.nfe_documents (
    access_key, number, series, issue_date, emitter_cnpj, emitter_name, total_nfe,
    xml_content, status
  )
  VALUES (
    v_access_key,
    nullif(v_numero, '')::integer,
    nullif(p_payload->>'serie', '')::integer,
    nullif(p_payload->>'data_emissao', '')::timestamptz,
    p_payload->'emitente'->>'cnpj',
    v_emitente,
    coalesce((p_payload->>'valor_total')::numeric, 0),
    coalesce(p_payload->>'xml_content', ''),
    'imported'
  )
  ON CONFLICT (access_key) DO UPDATE
    SET number     = excluded.number,
        series     = excluded.series,
        issue_date = excluded.issue_date,
        emitter_cnpj = excluded.emitter_cnpj,
        emitter_name = excluded.emitter_name,
        total_nfe  = excluded.total_nfe,
        status     = excluded.status,
        updated_at = now()
  RETURNING id INTO v_nfe_id;

  DELETE FROM public.nfe_items WHERE nfe_id = v_nfe_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload->'itens')
  LOOP
    v_qtd := coalesce((v_item->>'quantidade')::numeric, 0);
    IF v_qtd <= 0 THEN
      RAISE EXCEPTION 'quantidade invalida no item %', v_item->>'codigo' USING ERRCODE = '22023';
    END IF;

    INSERT INTO public.nfe_items (
      nfe_id, product_code, description, quantity, unit_price, total
    )
    VALUES (
      v_nfe_id,
      v_item->>'codigo',
      v_item->>'descricao',
      v_qtd,
      coalesce((v_item->>'valor_unitario')::numeric, 0),
      coalesce((v_item->>'valor_total')::numeric, 0)
    );

    SELECT p.id INTO v_produto_id
      FROM public.produtos p
     WHERE p.sku IN (v_item->>'codigo', nullif(v_item->>'ean', ''))
       AND (v_tenant IS NULL OR p.tenant_id = v_tenant)
     ORDER BY (p.sku = v_item->>'codigo') DESC
     LIMIT 1;
    IF v_produto_id IS NULL THEN
      CONTINUE;
    END IF;

    v_numero_lote := v_numero || '-' || (v_item->>'codigo');

    -- Regra de lote preservada do cliente: numero `${numero_nf}-${codigo}`, status 'recebido'.
    -- A existencia e checada na mao em vez de `on conflict`: a etapa 206 reescopa a unique de
    -- (produto_id, numero_lote) para (tenant_id, produto_id, numero_lote), e um `on conflict`
    -- fixo quebra ("no unique or exclusion constraint matching") conforme qual das duas valeu.
    INSERT INTO public.lotes (
      produto_id, numero_lote, quantidade_inicial, quantidade_atual, quantidade_pedida,
      fornecedor, nf_entrada, status
    )
    SELECT
      v_produto_id,
      v_numero_lote,
      round(v_qtd)::integer,
      round(v_qtd)::integer,
      round(v_qtd)::integer,
      v_emitente,
      v_numero,
      'recebido'::public.status_recebimento
    WHERE NOT EXISTS (
      SELECT 1 FROM public.lotes l
       WHERE l.produto_id = v_produto_id
         AND l.numero_lote = v_numero_lote
         AND (v_tenant IS NULL OR l.tenant_id IS NULL OR l.tenant_id = v_tenant)
    );
  END LOOP;

  RETURN v_nfe_id;
END;
$fn$;

COMMENT ON FUNCTION public.import_nfe(jsonb) IS
  'Etapa 207/F028: importacao transacional e idempotente de NF-e (documento + itens + lotes). Reimportar a mesma chave de acesso atualiza o documento e recria os itens.';

REVOKE ALL ON FUNCTION public.import_nfe(jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.import_nfe(jsonb) FROM anon;
GRANT EXECUTE ON FUNCTION public.import_nfe(jsonb) TO authenticated;