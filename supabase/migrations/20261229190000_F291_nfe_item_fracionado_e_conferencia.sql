-- F291: item fracionado de NF-e abortava a importacao inteira e o lote importado nascia 100% conferido.
--
-- `round(0.4)` = 0 e o lote entrava com quantidade_inicial 0; `quantidade_atual` nascia igual a
-- quantidade pedida e o status ja era 'recebido', de modo que a conferencia nunca detectava divergencia
-- de mercadoria vinda de NF-e. As colunas de lotes sao INTEGER (baseline:6272-6273) e nfe_items.quantity
-- e NUMERIC(15,4), entao a fracao precisa ser recusada com mensagem de negocio, nunca arredondada para 0.
--
-- Substitui a funcao inteira porque a regra e do corpo do laco de itens. Mesma assinatura e mesmas
-- permissoes de 20261212091000_F028_import_nfe_transacional_207.sql.

CREATE OR REPLACE FUNCTION public.import_nfe(p_payload jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  v_tenant      uuid;
  v_nfe_id      uuid;
  v_item        jsonb;
  v_qtd         numeric;
  v_produto_id  uuid;
  v_numero      text;
  v_emitente    text;
  v_numero_lote text;
BEGIN
  v_tenant := public.current_tenant_id();
  v_numero := p_payload->>'numero';
  v_emitente := p_payload->'emitente'->>'razao_social';

  INSERT INTO public.nfe_entradas (
    chave_acesso, numero, serie, data_emissao, emitente_cnpj, emitente_nome,
    valor_total, xml_content, status
  )
  VALUES (
    p_payload->>'chave_acesso',
    v_numero,
    p_payload->>'serie',
    (p_payload->>'data_emissao')::timestamptz,
    p_payload->'emitente'->>'cnpj',
    v_emitente,
    coalesce((p_payload->>'valor_total')::numeric, 0),
    p_payload->>'xml_content',
    'importada'::public.status_nfe
  )
  ON CONFLICT (chave_acesso) DO UPDATE SET
    numero       = excluded.numero,
    serie        = excluded.serie,
    data_emissao = excluded.data_emissao,
    emitente_cnpj = excluded.emitente_cnpj,
    emitente_nome = excluded.emitente_nome,
    valor_total  = excluded.valor_total,
    xml_content  = excluded.xml_content,
    status       = excluded.status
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

    -- F291: fracao nao cabe em lotes.quantidade_* (INTEGER). Arredondar 0,4 para 0 criava lote vazio;
    -- arredondar 1,5 para 2 inflaria o saldo. Recusa o item com o numero da nota na mensagem.
    IF v_qtd <> trunc(v_qtd) THEN
      RAISE EXCEPTION
        'NF-e %: o item "%" tem quantidade fracionada (%) e o controle de lote deste sistema aceita apenas unidade inteira. Ajuste a quantidade na nota ou cadastre o produto em unidade inteira.',
        v_numero, coalesce(v_item->>'descricao', v_item->>'codigo'), v_qtd
        USING ERRCODE = '22023';
    END IF;

    v_numero_lote := v_numero || '-' || (v_item->>'codigo');

    -- Regra de lote preservada do cliente: numero `${numero_nf}-${codigo}`, status 'recebido'.
    -- A existencia e checada na mao em vez de `on conflict`: a etapa 206 reescopa a unique de
    -- (produto_id, numero_lote) para (tenant_id, produto_id, numero_lote), e um `on conflict`
    -- fixo quebra ("no unique or exclusion constraint matching") conforme qual das duas valeu.
    -- F291: quantidade_atual nasce 0 — o lote chegou, ainda nao foi conferido. Antes nascia igual a
    -- quantidade pedida, entao toda NF-e aparecia 100% conferida e divergencia de quantidade era
    -- impossivel de detectar. A quantidade pedida continua registrada em quantidade_pedida.
    INSERT INTO public.lotes (
      produto_id, numero_lote, quantidade_inicial, quantidade_atual, quantidade_pedida,
      fornecedor, nf_entrada, status
    )
    SELECT
      v_produto_id,
      v_numero_lote,
      v_qtd::integer,
      0,
      v_qtd::integer,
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
  'Etapa 207/F028: importacao transacional e idempotente de NF-e (documento + itens + lotes). Reimportar a mesma chave de acesso atualiza o documento e recria os itens. F291: item fracionado e recusado com mensagem de negocio e o lote nasce com quantidade_atual 0 (conferencia pendente).';

REVOKE ALL ON FUNCTION public.import_nfe(jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.import_nfe(jsonb) FROM anon;
GRANT EXECUTE ON FUNCTION public.import_nfe(jsonb) TO authenticated;
