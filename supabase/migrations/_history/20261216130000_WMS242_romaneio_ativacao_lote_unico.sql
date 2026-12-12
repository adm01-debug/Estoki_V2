-- Etapa 242 (achado F106) — complemento da 20261214032000_INTEG234: cobre o caminho de
-- ATIVACAO do romaneio, que o trigger de romaneio_itens nao alcanca.
--
-- A 20261214032000 barra colocar um lote em dois romaneios ATIVOS no momento de inserir o
-- item. Mas o item pode entrar enquanto o romaneio esta inativo (finalizado, cancelado), caso
-- em que o trigger de item libera de proposito; ao REATIVAR esse romaneio (status volta para
-- rascunho/confirmado/em_transito), nenhum trigger conferia os lotes ja gravados e o lote
-- passava a sair em duas rotas — o conflito so aparecia no armazem na hora de carregar.
--
-- Origem: PR #927 (mesma etapa), bloco de ativacao. Nao havia divergencia de regra entre as
-- duas versoes da etapa; esta e a metade que faltava na main.
--
-- Idempotente: CREATE OR REPLACE da funcao, DROP TRIGGER IF EXISTS antes do CREATE.

CREATE OR REPLACE FUNCTION public.valida_lotes_romaneio_ativacao()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_catalog'
AS $function$
DECLARE
  v_lote record;
BEGIN
  IF NEW.status NOT IN ('rascunho', 'confirmado', 'em_transito') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.status IN ('rascunho', 'confirmado', 'em_transito') THEN
    RETURN NEW;
  END IF;

  FOR v_lote IN
    SELECT ri.lote_id
      FROM public.romaneio_itens ri
     WHERE ri.romaneio_id = NEW.id
       AND ri.lote_id IS NOT NULL
  LOOP
    IF EXISTS (
      SELECT 1
        FROM public.romaneio_itens ri2
        JOIN public.romaneios r2 ON r2.id = ri2.romaneio_id
       WHERE ri2.lote_id = v_lote.lote_id
         AND ri2.romaneio_id <> NEW.id
         AND r2.status IN ('rascunho', 'confirmado', 'em_transito')
    ) THEN
      RAISE EXCEPTION 'Lote % ja esta em outro romaneio ativo; nao e possivel ativar este romaneio', v_lote.lote_id
        USING ERRCODE = '23505';
    END IF;
  END LOOP;

  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION public.valida_lotes_romaneio_ativacao() IS
  'Etapa 242/F106: barra ativar romaneio cujos lotes ja estao em outro romaneio ativo.';

DROP TRIGGER IF EXISTS trg_valida_lotes_romaneio_ativacao ON public.romaneios;

CREATE TRIGGER trg_valida_lotes_romaneio_ativacao
  BEFORE INSERT OR UPDATE OF status ON public.romaneios
  FOR EACH ROW
  EXECUTE FUNCTION public.valida_lotes_romaneio_ativacao();

REVOKE EXECUTE ON FUNCTION public.valida_lotes_romaneio_ativacao() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.valida_lotes_romaneio_ativacao() FROM anon;
GRANT EXECUTE ON FUNCTION public.valida_lotes_romaneio_ativacao() TO authenticated;
GRANT EXECUTE ON FUNCTION public.valida_lotes_romaneio_ativacao() TO service_role;
