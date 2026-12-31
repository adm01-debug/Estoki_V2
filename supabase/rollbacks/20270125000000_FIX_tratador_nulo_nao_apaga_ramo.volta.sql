-- Volta de 20270125000000_FIX_tratador_nulo_nao_apaga_ramo
--
-- Devolve public.eventos_tratador_do_sistema(uuid) ao corpo que estava no ar antes desta
-- migration. O corpo foi guardado por ela em public._corpo_tratador_antes_20270125.
-- Rode com: psql -v ON_ERROR_STOP=1 --single-transaction -f <este arquivo>

begin;

DO $volta$
DECLARE
  v_corpo text;
BEGIN
  select corpo into v_corpo from public._corpo_tratador_antes_20270125 limit 1;
  IF v_corpo IS NULL THEN
    RAISE EXCEPTION 'volta: corpo anterior nao guardado em public._corpo_tratador_antes_20270125';
  END IF;
  EXECUTE v_corpo;
END;
$volta$;

drop table if exists public._corpo_tratador_antes_20270125;
drop function if exists public.exigir_ramo_do_tratador(text);

commit;
