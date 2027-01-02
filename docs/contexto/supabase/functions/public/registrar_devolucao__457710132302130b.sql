CREATE OR REPLACE FUNCTION public.registrar_devolucao(p_tipo tipo_registro_td, p_pedido text, p_produto text, p_quantidade integer, p_motivo motivo_td, p_descricao text, p_sku text DEFAULT NULL::text, p_cliente text DEFAULT NULL::text, p_fornecedor text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_id UUID;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Nao autenticado';
    END IF;
    PERFORM public.devolucao_exige_papel(effective_tenant_id(), 'registrar');
    IF p_quantidade IS NULL OR p_quantidade <= 0 THEN
        RAISE EXCEPTION 'Quantidade invalida';
    END IF;
    IF p_pedido IS NULL OR length(trim(p_pedido)) = 0 THEN
        RAISE EXCEPTION 'Pedido obrigatorio';
    END IF;

    INSERT INTO public.trocas_devolucoes (
        tipo, pedido, cliente, fornecedor, produto, sku, quantidade,
        motivo, descricao_problema, status, data_abertura, aberto_por, tenant_id
    ) VALUES (
        p_tipo, trim(p_pedido), p_cliente, p_fornecedor, p_produto, p_sku, p_quantidade,
        p_motivo, p_descricao, 'aberto', now(), auth.uid(), effective_tenant_id()
    )
    RETURNING id INTO v_id;

    RETURN v_id;
END;
$function$
