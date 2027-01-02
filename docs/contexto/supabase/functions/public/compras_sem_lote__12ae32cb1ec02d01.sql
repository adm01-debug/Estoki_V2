CREATE OR REPLACE FUNCTION public.compras_sem_lote()
 RETURNS TABLE(evento_id uuid, numero text, fornecedor text, motivo text, recebido_em timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select i.evento_id,
         nullif(btrim(i.dados ->> 'numero'), ''),
         coalesce(case when jsonb_typeof(i.dados -> 'fornecedor_nome') = 'string' then i.dados ->> 'fornecedor_nome' end,
                  case when jsonb_typeof(i.dados -> 'fornecedor') = 'string' then i.dados ->> 'fornecedor' end),
         case when e.erro like 'OC %' or e.erro like 'compra.emitida %' then e.erro end,
         i.recebido_em
    from public.evento_inbox i
    join public.evento_inbox_erros e on e.evento_id = i.evento_id
   where i.tipo = 'compra.emitida'
     and i.processado_em is null
     and e.resolvido_em is null
     and i.origem in ('supply', 'promo_supply')
     -- Outro aviso da mesma compra ja virou lote: a mercadoria esta sendo esperada.
     and not exists (select 1 from public.lotes l where l.supply_pedido_compra_id = i.ids ->> 'supply_pedido_compra_id')
     and public.effective_tenant_id() = public.default_tenant_id()
     and (public.has_role((select auth.uid()), 'admin'::public.app_role)
          or public.has_role((select auth.uid()), 'supervisor'::public.app_role))
   order by i.recebido_em desc
   limit 100;
$function$
