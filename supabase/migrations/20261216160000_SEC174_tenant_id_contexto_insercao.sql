-- Etapa 174 (3/3) — preenchimento de `tenant_id` quando o INSERT nao vem do navegador.
--
-- `estoque_posicao.tenant_id` e `rastreamento_historico.tenant_id` sao NOT NULL com default
-- `effective_tenant_id()`. Sob service_role (todas as edges de estoque) esse default resolve
-- NULL e o INSERT estoura `23502` — foi o que apareceu no ensaio de `transferir_estoque` e de
-- `move_stock`, e e o que derruba tambem `stock-movement` (insert direto em
-- `rastreamento_historico` via `registrarTrilha`).
--
-- Em vez de repetir `tenant_id` em cada call site, o tenant passa a ser derivado da propria
-- linha referenciada: posicao para `estoque_posicao`, produto/lote/posicao para
-- `rastreamento_historico`. Quando o chamador manda `tenant_id` (RLS, RPC, navegador), nada muda.
CREATE OR REPLACE FUNCTION public.tg_estoque_posicao_fill_tenant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.tenant_id IS NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.posicoes_estoque WHERE id = NEW.posicao_id;
  END IF;
  IF NEW.tenant_id IS NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.produtos WHERE id = NEW.produto_id;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_estoque_posicao_fill_tenant ON public.estoque_posicao;
CREATE TRIGGER trg_estoque_posicao_fill_tenant
BEFORE INSERT ON public.estoque_posicao
FOR EACH ROW EXECUTE FUNCTION public.tg_estoque_posicao_fill_tenant();

CREATE OR REPLACE FUNCTION public.tg_rastreamento_fill_tenant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.tenant_id IS NULL AND NEW.produto_id IS NOT NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.produtos WHERE id = NEW.produto_id;
  END IF;
  IF NEW.tenant_id IS NULL AND NEW.lote_id IS NOT NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.lotes WHERE id = NEW.lote_id;
  END IF;
  IF NEW.tenant_id IS NULL AND NEW.posicao_id IS NOT NULL THEN
    SELECT tenant_id INTO NEW.tenant_id FROM public.posicoes_estoque WHERE id = NEW.posicao_id;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_rastreamento_fill_tenant ON public.rastreamento_historico;
CREATE TRIGGER trg_rastreamento_fill_tenant
BEFORE INSERT ON public.rastreamento_historico
FOR EACH ROW EXECUTE FUNCTION public.tg_rastreamento_fill_tenant();
