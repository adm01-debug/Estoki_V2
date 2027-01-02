CREATE OR REPLACE FUNCTION public.import_nfe(p_payload jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  -- Uma entrada por produto da nota: {produto_id: {numero, qtd}}.
  v_lotes       jsonb := '{}'::jsonb;
  v_mesma       boolean := (p_payload->>'mesma_nota')::boolean;
  v_ja_entrou   boolean;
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

  PERFORM public.travar_nota(v_tenant, v_numero);
  v_ja_entrou := EXISTS (SELECT 1 FROM public.nfe_documents d WHERE d.access_key = v_access_key);
  IF v_mesma IS NOT NULL AND v_ja_entrou THEN
    v_mesma := true;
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

    -- F291: fracao nao cabe em lotes.quantidade_* (INTEGER). Arredondar 0,4 para 0 criava lote vazio;
    -- arredondar 1,5 para 2 inflaria o saldo conferido. Recusa o item com o numero da nota na mensagem.
    IF v_qtd <> trunc(v_qtd) THEN
      RAISE EXCEPTION
        'NF-e %: o item "%" tem quantidade fracionada (%) e o controle de lote deste sistema aceita apenas unidade inteira. Ajuste a quantidade na nota ou cadastre o produto em unidade inteira.',
        v_numero, coalesce(v_item->>'descricao', v_item->>'codigo'), v_qtd
        USING ERRCODE = '22023';
    END IF;

    -- A mesma mercadoria pode vir em duas linhas da nota: a quantidade do lote e a soma delas. Antes o
    -- lote nascia da primeira linha e as outras se perdiam.
    v_lotes := jsonb_set(v_lotes, ARRAY[v_produto_id::text], jsonb_build_object(
      'numero', coalesce(v_lotes -> v_produto_id::text ->> 'numero', v_numero_lote),
      'qtd', coalesce((v_lotes -> v_produto_id::text ->> 'qtd')::integer, 0) + v_qtd::integer));
  END LOOP;

  -- Regra de lote preservada do cliente: numero `${numero_nf}-${codigo}`, status 'recebido'. Reimportar
  -- a nota nao cria lote de novo. F291: quantidade_atual nasce 0, a conferencia e que da entrada.
  INSERT INTO public.lotes (
    produto_id, numero_lote, quantidade_inicial, quantidade_atual, quantidade_pedida,
    fornecedor, nf_entrada, status
  )
  -- O que ja tem lote com esta nota nao entra de novo: importa so o que sobra.
  SELECT e.produto_id::uuid, num.numero, n.qtd, 0, n.qtd,
         v_emitente, v_numero, 'recebido'::public.status_recebimento
    FROM jsonb_each(v_lotes) AS e(produto_id, lote)
   CROSS JOIN LATERAL (
     SELECT (e.lote ->> 'qtd')::integer - coalesce(sum(
              CASE WHEN r.recebido_em IS NULL
                   THEN coalesce(nullif(r.quantidade_inicial, 0), r.quantidade_pedida, 0)
                   ELSE r.quantidade_inicial END), 0)::integer AS qtd
       FROM public.lotes r
      WHERE r.produto_id = e.produto_id::uuid AND r.status <> 'cancelado'
        AND CASE WHEN v_mesma IS NULL THEN r.recebido_em IS NOT NULL ELSE v_mesma END
        AND public.numero_da_nota(r.nf_entrada) = public.numero_da_nota(v_numero)
        AND (v_tenant IS NULL OR r.tenant_id = v_tenant)
   ) n
   -- O numero do lote ja existe e ainda ha o que criar (outra nota de mesmo numero, ou a sobra desta): o
   -- lote ganha /2, /3. Reenviar a mesma chave de acesso nao cria outro.
   CROSS JOIN LATERAL (
     SELECT (e.lote ->> 'numero')
            || CASE WHEN v_mesma IS NOT NULL AND NOT v_ja_entrou AND count(*) > 0 THEN '/' || (count(*) + 1)::text ELSE '' END AS numero
       FROM public.lotes o
      WHERE o.produto_id = e.produto_id::uuid
        AND (o.numero_lote = e.lote ->> 'numero' OR starts_with(o.numero_lote, (e.lote ->> 'numero') || '/'))
        AND (v_tenant IS NULL OR o.tenant_id IS NULL OR o.tenant_id = v_tenant)
   ) num
   WHERE n.qtd > 0 AND NOT EXISTS (
     SELECT 1 FROM public.lotes l
      WHERE l.produto_id = e.produto_id::uuid
        AND l.numero_lote = num.numero
        AND (v_tenant IS NULL OR l.tenant_id IS NULL OR l.tenant_id = v_tenant)
   );

  RETURN v_nfe_id;
END;
$function$
