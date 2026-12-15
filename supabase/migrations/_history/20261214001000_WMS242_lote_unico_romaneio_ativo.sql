-- Etapa 242 (achado F106): o mesmo lote fisico pode ser prometido em duas rotas ao mesmo tempo.
-- romaneio_itens nasceu sem nenhuma exclusividade (20251216162229:65-81: so PK e FKs) e a
-- migration mais recente que toca a tabela (20260712221844:42-44) criou apenas indices comuns.
-- Com o cadastro de itens ligado (shippingService.adicionarItemRomaneio), nada no banco impede
-- o lote X sair no romaneio A e no romaneio B; o conflito so aparece no armazem na hora de carregar.
--
-- Solucao: trigger BEFORE INSERT/UPDATE. O predicado depende do status do romaneio (outra tabela),
-- o que um indice unico parcial nao consegue expressar.
--
-- Antes do apply em producao, conferir com consulta so-leitura:
--   select ri.lote_id, count(*) from public.romaneio_itens ri
--     join public.romaneios r on r.id = ri.romaneio_id
--    where ri.lote_id is not null
--      and r.status in ('rascunho','confirmado','em_transito')
--    group by 1 having count(*) > 1;
-- Se voltar linha, a limpeza e decisao do dono: o trigger nao corrige dado existente.
--
-- Reverter = nova migration com DROP TRIGGER + DROP FUNCTION (append-only).

CREATE OR REPLACE FUNCTION public.valida_lote_unico_romaneio_ativo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_catalog'
AS $function$
DECLARE
  v_status public.status_romaneio;
BEGIN
  IF NEW.lote_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT r.status INTO v_status
    FROM public.romaneios r
   WHERE r.id = NEW.romaneio_id;

  -- Romaneio entregue, parcial ou cancelado libera o lote para outra rota.
  IF v_status IS NULL OR v_status NOT IN ('rascunho', 'confirmado', 'em_transito') THEN
    RETURN NEW;
  END IF;

  IF EXISTS (
    SELECT 1
      FROM public.romaneio_itens ri
      JOIN public.romaneios r ON r.id = ri.romaneio_id
     WHERE ri.lote_id = NEW.lote_id
       AND ri.id <> NEW.id
       AND ri.romaneio_id <> NEW.romaneio_id
       AND r.status IN ('rascunho', 'confirmado', 'em_transito')
  ) THEN
    RAISE EXCEPTION 'Lote ja esta em outro romaneio ativo (lote_id %)', NEW.lote_id
      USING ERRCODE = '23505';
  END IF;

  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION public.valida_lote_unico_romaneio_ativo() IS
  'Etapa 242/F106: impede o mesmo lote em dois romaneios ativos (rascunho, confirmado, em_transito).';

DROP TRIGGER IF EXISTS trg_valida_lote_unico_romaneio ON public.romaneio_itens;

CREATE TRIGGER trg_valida_lote_unico_romaneio
  BEFORE INSERT OR UPDATE OF lote_id, romaneio_id ON public.romaneio_itens
  FOR EACH ROW
  EXECUTE FUNCTION public.valida_lote_unico_romaneio_ativo();

-- A funcao e SECURITY DEFINER: sem isto o papel anonimo poderia chamar a validacao direto.
REVOKE EXECUTE ON FUNCTION public.valida_lote_unico_romaneio_ativo() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.valida_lote_unico_romaneio_ativo() FROM anon;
GRANT EXECUTE ON FUNCTION public.valida_lote_unico_romaneio_ativo() TO authenticated;
GRANT EXECUTE ON FUNCTION public.valida_lote_unico_romaneio_ativo() TO service_role;
-- A cobertura acima so olha romaneio_itens; ela nao ve a mudanca de status do romaneio.
-- Um romaneio entregue/cancelado guarda seus itens (hist?rico) e deixa de reservar o lote.
-- Se esse romaneio for reativado (volta para confirmado/em_transito) com um lote que ja
-- esta em outro romaneio ativo, o conflito nasceria sem passar pelo trigger anterior.
-- Este segundo trigger fecha a transicao de status.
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