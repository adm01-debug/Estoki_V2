-- Volta da 20270128000000_FIX_saida_alimenta_giro_mensal.
-- Remove o gatilho e a funcao que gravavam a saida do rastreamento em `stock_movements`.
-- Nenhum movimento ja gravado e apagado: eles sao historico de negocio.
-- Roda quantas vezes quiser.
begin;

DROP TRIGGER IF EXISTS trg_rastreamento_registrar_movimento ON public.rastreamento_historico;

DROP FUNCTION IF EXISTS public.rastreamento_registrar_movimento();

commit;