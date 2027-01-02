CREATE OR REPLACE FUNCTION public.lotes_da_nota(p_nota text, p_produto_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(numero_lote text, fornecedor text, produto text, sku text, quantidade integer, situacao text, sem_nota boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select l.numero_lote, l.fornecedor, p.nome, p.sku,
         coalesce(nullif(l.quantidade_inicial, 0), l.quantidade_pedida, 0), l.status::text, l.nf_entrada is null
    from public.lotes l
    join public.produtos p on p.id = l.produto_id
   where l.tenant_id = public.effective_tenant_id()
     and l.status <> 'cancelado'
     and (p_produto_id is null or l.produto_id = p_produto_id)
     and public.numero_da_nota(p_nota) is not null
     and (public.numero_da_nota(l.nf_entrada) = public.numero_da_nota(p_nota)
          or (l.nf_entrada is null and l.recebido_em is not null))
     and (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'supervisor')
          or public.has_role(auth.uid(), 'operador'))
     -- Lote importado nasce sem filial e aparece para todas. Administrador ve todas.
     and (l.warehouse_id is null or l.warehouse_id is not distinct from public.user_warehouse_id()
          or public.has_role(auth.uid(), 'admin'))
   order by (l.nf_entrada is null), l.created_at desc
   limit 50
$function$
