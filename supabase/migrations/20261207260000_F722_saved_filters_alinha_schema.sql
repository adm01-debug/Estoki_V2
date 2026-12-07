-- F722: filtros salvos — alinha a tabela de producao ao que o app usa.
--
-- Tres migrations antigas criaram `saved_filters` com formatos diferentes; em producao ficou a
-- de `nome/modulo/filtros` (20260317184851), mas `src/hooks/useSavedFilters.ts` (6 telas:
-- Produtos, Lotes, Romaneios, Movimentacao, GestaoTarefas, AlertasInteligentes) le e grava
-- `entity_type/name/filters/is_default/is_shared/description/icon/color/usage_count/last_used_at`
-- e chama `increment_filter_usage`. Resultado: "Salvar Filtro Atual" dava erro 42703 e a
-- lista vinha sempre vazia. A tabela tem 0 linhas (medido em 07/12/2026); mesmo assim as
-- colunas antigas sao copiadas antes de sairem, para a migration ser segura se houver dado.

ALTER TABLE public.saved_filters
  ADD COLUMN IF NOT EXISTS entity_type  text,
  ADD COLUMN IF NOT EXISTS name         text,
  ADD COLUMN IF NOT EXISTS filters      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS is_default   boolean     NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_shared    boolean     NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS description  text,
  ADD COLUMN IF NOT EXISTS icon         text        NOT NULL DEFAULT 'filter',
  ADD COLUMN IF NOT EXISTS color        text        NOT NULL DEFAULT 'blue',
  ADD COLUMN IF NOT EXISTS usage_count  integer     NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_used_at timestamptz;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'saved_filters' AND column_name = 'nome'
  ) THEN
    UPDATE public.saved_filters
       SET name        = COALESCE(name, nome),
           entity_type = COALESCE(entity_type, modulo),
           filters     = CASE WHEN filters = '{}'::jsonb THEN COALESCE(filtros, '{}'::jsonb) ELSE filters END;
    ALTER TABLE public.saved_filters
      DROP COLUMN nome,
      DROP COLUMN modulo,
      DROP COLUMN filtros;
  END IF;
END $$;

ALTER TABLE public.saved_filters
  ALTER COLUMN entity_type SET NOT NULL,
  ALTER COLUMN name        SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_saved_filters_user_entity_name
  ON public.saved_filters (user_id, entity_type, name);
CREATE INDEX IF NOT EXISTS idx_saved_filters_user_entity
  ON public.saved_filters (user_id, entity_type);

-- Filtro compartilhado: os colegas do tenant leem (a RESTRICTIVE tenant_isolation continua valendo);
-- escrever segue sendo so do dono (policy "Users can manage own saved filters").
DROP POLICY IF EXISTS "Users can read shared saved filters" ON public.saved_filters;
CREATE POLICY "Users can read shared saved filters" ON public.saved_filters
  FOR SELECT TO authenticated
  USING (is_shared = true);

DROP TRIGGER IF EXISTS trg_saved_filters_updated_at ON public.saved_filters;
CREATE TRIGGER trg_saved_filters_updated_at
  BEFORE UPDATE ON public.saved_filters
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- SECURITY INVOKER: a RLS decide; quem nao e dono do filtro nao incrementa nada.
CREATE OR REPLACE FUNCTION public.increment_filter_usage(filter_id uuid)
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
  UPDATE public.saved_filters
     SET usage_count = usage_count + 1,
         last_used_at = now()
   WHERE id = filter_id;
$$;
REVOKE ALL ON FUNCTION public.increment_filter_usage(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.increment_filter_usage(uuid) TO authenticated;

REVOKE ALL ON public.saved_filters FROM anon;
