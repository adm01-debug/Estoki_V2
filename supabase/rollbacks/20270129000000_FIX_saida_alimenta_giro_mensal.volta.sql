-- Volta da 20270129000000_FIX_saida_alimenta_giro_mensal.
-- Remove o gatilho e a funcao que gravavam a saida do rastreamento em `stock_movements`.
-- Nenhum movimento ja gravado e apagado: eles sao historico de negocio.
-- Roda quantas vezes quiser.
begin;

DROP TRIGGER IF EXISTS trg_rastreamento_registrar_movimento ON public.rastreamento_historico;

DROP FUNCTION IF EXISTS public.rastreamento_registrar_movimento();

-- A funcao do giro volta a versao da main: so os rotulos que o banco grava.
CREATE OR REPLACE FUNCTION public.calcular_giro_mensal(p_tenant_id uuid DEFAULT public.effective_tenant_id())
RETURNS TABLE (produto_id uuid, giro integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT sm.product_id,
         sum(sm.quantity)::integer AS giro
    FROM public.stock_movements sm
   WHERE sm.tenant_id = p_tenant_id
     AND sm.product_id IS NOT NULL
     AND sm.type IN ('saida', 'saída', 'exit', 'out', 'venda', 'consumo', 'perda', 'transferencia_saida')
     AND sm.created_at >= (now() - interval '30 days')
   GROUP BY sm.product_id
$$;

commit;