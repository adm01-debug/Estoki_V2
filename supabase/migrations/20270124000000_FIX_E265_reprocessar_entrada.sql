-- E265: reprocessar a entrada volta a rodar de verdade.
--
-- Medido em produção (31/12): quatro eventos ficaram na caixa de entrada sem
-- `processado_em` (três `compra.emitida` de sonda e um `kit.rota.teste`) e
-- `eventos_reprocessar_entrada` NÃO os retomava: ela só faz
-- `UPDATE evento_inbox SET processado_em = null`, e o gatilho que chama o
-- tratador (`trg_evento_inbox_processar`) é `AFTER INSERT` apenas -- a função
-- `evento_inbox_ao_receber` nunca roda em UPDATE. Resultado: o evento apagava o
-- carimbo e continuava parado para sempre, com o erro aberto em
-- `evento_inbox_erros`.
--
-- Correção: o gatilho passa a valer também para a atualização da coluna
-- `processado_em`, que é exatamente o que a rotina de reprocessamento escreve.
-- A guarda de recursão é a mesma já existente em `evento_inbox_processar`
-- (`processado_em is not null` sai sem fazer nada), mas ela vem DEPOIS da
-- chamada, então a função do gatilho é trocada junto: ela confere o carimbo
-- antes de chamar o tratador. A inserção continua igual.

CREATE OR REPLACE FUNCTION public.evento_inbox_ao_receber()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $fn$
begin
  -- Reprocessamento: só retoma quem está sem carimbo. O carimbo que o próprio
  -- tratador escreve no fim volta por este gatilho e não deve rodar de novo.
  if tg_op = 'UPDATE' and new.processado_em is not null then
    return null;
  end if;
  begin
    perform public.evento_inbox_processar(new.evento_id, null);
  exception when others then
    null;                                     -- erro ja em evento_inbox_erros
  end;
  return null;
end;
$fn$;

COMMENT ON FUNCTION public.evento_inbox_ao_receber() IS
  'Gatilho da caixa de entrada: processa ao receber (INSERT) e ao reprocessar (UPDATE de processado_em).';

REVOKE ALL ON FUNCTION public.evento_inbox_ao_receber() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.evento_inbox_ao_receber() TO service_role;

DROP TRIGGER IF EXISTS trg_evento_inbox_processar ON public.evento_inbox;
CREATE TRIGGER trg_evento_inbox_processar
  AFTER INSERT OR UPDATE OF processado_em ON public.evento_inbox
  FOR EACH ROW EXECUTE FUNCTION public.evento_inbox_ao_receber();