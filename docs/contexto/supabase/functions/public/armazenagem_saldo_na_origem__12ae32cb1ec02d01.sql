CREATE OR REPLACE FUNCTION public.armazenagem_saldo_na_origem()
 RETURNS TABLE(tarefa_id uuid, disponivel integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  -- A mesma linha de estoque que `concluir_tarefa_armazenagem` usa: o numero da tela e o da recusa.
  select t.id, coalesce((
           select ep.quantidade from public.estoque_posicao ep
            where ep.posicao_id = t.posicao_origem_id and ep.produto_id = t.produto_id
            order by (ep.lote_id is not null), ep.created_at
            limit 1), 0)::integer
    from public.tarefas t
   where t.tipo = 'armazenagem'
     and t.status in ('pendente', 'atribuida', 'em_andamento')
     and t.tenant_id = public.effective_tenant_id()
     and (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'supervisor')
          or public.has_role(auth.uid(), 'operador'))
$function$
