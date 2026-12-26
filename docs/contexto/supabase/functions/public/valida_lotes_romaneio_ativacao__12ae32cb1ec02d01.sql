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
$function$
