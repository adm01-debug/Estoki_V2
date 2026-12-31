-- Desfaz 20270124000000_FIX_E265_reprocessar_entrada.sql.
--
-- Volta ao gatilho de INSERT apenas (como estava em produção e como está em
-- 20261230100000_INTEG_promo_eventos_0207.sql). O efeito é conhecido: o
-- reprocessamento volta a só apagar o carimbo sem rodar o tratador.
--
-- Rodar com: psql -v ON_ERROR_STOP=1 -f <este arquivo>
-- (o BEGIN/COMMIT está no arquivo; NÃO usar --single-transaction junto).
BEGIN;

CREATE OR REPLACE FUNCTION public.evento_inbox_ao_receber()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $fn$
begin
  begin
    perform public.evento_inbox_processar(new.evento_id, null);
  exception when others then
    null;                                     -- erro ja em evento_inbox_erros
  end;
  return null;
end;
$fn$;

REVOKE ALL ON FUNCTION public.evento_inbox_ao_receber() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.evento_inbox_ao_receber() TO service_role;

DROP TRIGGER IF EXISTS trg_evento_inbox_processar ON public.evento_inbox;
CREATE TRIGGER trg_evento_inbox_processar
  AFTER INSERT ON public.evento_inbox
  FOR EACH ROW EXECUTE FUNCTION public.evento_inbox_ao_receber();

COMMIT;