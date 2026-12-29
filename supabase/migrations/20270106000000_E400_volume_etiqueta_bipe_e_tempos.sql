-- E400 - Volume com etiqueta QR, movimento so com bipe, perda por alcada e tempos de setor editaveis.
--
-- 1. `volumes`: cada volume fisico recebido tem codigo QR proprio. O codigo e a chave que o operador bipa; o
--    volume pertence a um lote e carrega a quantidade que ele representa.
-- 2. `volume_movimentos`: toda passagem de volume por setor. A gravação so e aceita com leitura (bipe) do codigo
--    do volume - e o que faz "nada muda de mao sem bipar" (R153) valer no banco, nao so na tela.
-- 3. `setores_tempos`: tempo alvo por setor (recebimento 4 h, triagem 8 h, expedicao 24 h, parado 30 dias - R160),
--    editavel pela Coordenacao de Logistica.
-- 4. `ocorrencias_perda` ganha `requer_diretor`, preenchido pela alcada de R157 (ate R$ 500 Coordenacao de
--    Logistica, acima disso diretor).
--
-- Nada e apagado. Idempotente.

set local lock_timeout = '5s';

-- 1. Volumes -----------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.volumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text NOT NULL,
  lote_id uuid NOT NULL REFERENCES public.lotes(id) ON DELETE RESTRICT,
  numero_interno integer NOT NULL,
  quantidade integer NOT NULL CHECK (quantidade >= 0),
  status text NOT NULL DEFAULT 'disponivel'
    CHECK (status IN ('disponivel', 'em_transito', 'entregue', 'perdido', 'consumido')),
  setor_atual text,
  criado_por uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  tenant_id uuid
);

CREATE UNIQUE INDEX IF NOT EXISTS volumes_codigo_uk ON public.volumes (codigo);
CREATE UNIQUE INDEX IF NOT EXISTS volumes_lote_numero_uk ON public.volumes (lote_id, numero_interno);
CREATE INDEX IF NOT EXISTS volumes_lote_idx ON public.volumes (lote_id);

ALTER TABLE public.volumes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS volumes_select ON public.volumes;
CREATE POLICY volumes_select ON public.volumes FOR SELECT TO authenticated
  USING (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

DROP POLICY IF EXISTS volumes_write ON public.volumes;
CREATE POLICY volumes_write ON public.volumes FOR ALL TO authenticated
  USING (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

-- Isolamento por tenant na forma que o gate de RLS reconhece (RESTRICTIVE + effective_tenant_id).
DROP POLICY IF EXISTS tenant_isolation ON public.volumes;
CREATE POLICY tenant_isolation ON public.volumes AS RESTRICTIVE FOR ALL TO authenticated
  USING (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

GRANT SELECT, INSERT, UPDATE ON public.volumes TO authenticated;
GRANT ALL ON public.volumes TO service_role;

-- Volume sem empresa e legado anterior ao isolamento: authenticated le, mas nao cria nem altera. Sem isto
-- qualquer usuario autenticado, inclusive um sem empresa, criaria volume orfao e mexeria no orfao de outro.
DROP POLICY IF EXISTS volumes_sem_empresa ON public.volumes;
CREATE POLICY volumes_sem_empresa ON public.volumes FOR ALL TO authenticated
  USING (tenant_id IS NULL)
  WITH CHECK (false);

-- 2. Movimentos com bipe ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.volume_movimentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  volume_id uuid NOT NULL REFERENCES public.volumes(id) ON DELETE RESTRICT,
  lote_id uuid NOT NULL REFERENCES public.lotes(id) ON DELETE RESTRICT,
  setor_origem text,
  setor_destino text NOT NULL,
  codigo_bipado text NOT NULL,
  operador_id uuid,
  observacoes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  tenant_id uuid
);

CREATE INDEX IF NOT EXISTS volume_movimentos_volume_idx ON public.volume_movimentos (volume_id, created_at DESC);
CREATE INDEX IF NOT EXISTS volume_movimentos_setor_idx ON public.volume_movimentos (setor_destino, created_at DESC);

ALTER TABLE public.volume_movimentos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS volume_movimentos_select ON public.volume_movimentos;
CREATE POLICY volume_movimentos_select ON public.volume_movimentos FOR SELECT TO authenticated
  USING (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

DROP POLICY IF EXISTS volume_movimentos_insert ON public.volume_movimentos;
CREATE POLICY volume_movimentos_insert ON public.volume_movimentos FOR INSERT TO authenticated
  WITH CHECK (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

DROP POLICY IF EXISTS tenant_isolation ON public.volume_movimentos;
CREATE POLICY tenant_isolation ON public.volume_movimentos AS RESTRICTIVE FOR ALL TO authenticated
  USING (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

GRANT SELECT, INSERT ON public.volume_movimentos TO authenticated;
GRANT ALL ON public.volume_movimentos TO service_role;

-- Mesma regra do volume: movimento sem empresa e legado, leitura so.
DROP POLICY IF EXISTS volume_movimentos_sem_empresa ON public.volume_movimentos;
CREATE POLICY volume_movimentos_sem_empresa ON public.volume_movimentos FOR ALL TO authenticated
  USING (tenant_id IS NULL)
  WITH CHECK (false);

-- O bipe e obrigatorio e tem de ser do proprio volume: recusar no banco, nao so na tela (R153).
CREATE OR REPLACE FUNCTION public.volume_movimento_exige_bipe()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE
  v_codigo text;
BEGIN
  IF nullif(btrim(NEW.codigo_bipado), '') IS NULL THEN
    RAISE EXCEPTION 'movimento de volume sem bipe' USING ERRCODE = '23514';
  END IF;

  SELECT v.codigo INTO v_codigo FROM public.volumes v WHERE v.id = NEW.volume_id;

  IF v_codigo IS NULL THEN
    RAISE EXCEPTION 'volume inexistente' USING ERRCODE = '23503';
  END IF;

  IF upper(btrim(NEW.codigo_bipado)) <> upper(v_codigo) THEN
    RAISE EXCEPTION 'codigo bipado (%) nao e do volume %', NEW.codigo_bipado, NEW.volume_id
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS volume_movimentos_exige_bipe ON public.volume_movimentos;
CREATE TRIGGER volume_movimentos_exige_bipe
  BEFORE INSERT ON public.volume_movimentos
  FOR EACH ROW EXECUTE FUNCTION public.volume_movimento_exige_bipe();

-- 3. Tempos por setor editaveis (R160) ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.setores_tempos (
  setor text PRIMARY KEY,
  rotulo text NOT NULL,
  limite_minutos integer NOT NULL CHECK (limite_minutos > 0),
  ordem integer NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid,
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE
);

ALTER TABLE public.setores_tempos ADD COLUMN IF NOT EXISTS tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS setores_tempos_tenant_idx ON public.setores_tempos (tenant_id);

-- A chave era so `setor`: com duas empresas, a segunda nunca conseguiria cadastrar `expedicao` (a linha global
-- ja ocupa a chave). Passa a ser (empresa, setor). O global continua unico porque NULL nao se repete na chave.
DO $chave$
DECLARE v_def text;
BEGIN
  SELECT pg_get_constraintdef(oid) INTO v_def FROM pg_constraint
   WHERE conrelid = 'public.setores_tempos'::regclass AND contype = 'p';
  IF v_def IS NULL OR position('tenant_id' in v_def) = 0 THEN
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'setores_tempos_pkey'
                AND conrelid = 'public.setores_tempos'::regclass) THEN
      ALTER TABLE public.setores_tempos DROP CONSTRAINT setores_tempos_pkey;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'setores_tempos_tenant_setor_uk'
                    AND conrelid = 'public.setores_tempos'::regclass) THEN
      ALTER TABLE public.setores_tempos ADD CONSTRAINT setores_tempos_tenant_setor_uk UNIQUE NULLS NOT DISTINCT (tenant_id, setor);
    END IF;
  END IF;
END
$chave$;

-- O indice antigo so cobria `setor` e nao serve mais de alvo para ON CONFLICT depois da chave nova.
DROP INDEX IF EXISTS public.setores_tempos_setor_key;

INSERT INTO public.setores_tempos (setor, rotulo, limite_minutos, ordem) VALUES
  ('recebimento', 'Recebimento', 240, 1),
  ('triagem',     'Triagem',     480, 2),
  ('expedicao',   'Expedicao',  1440, 3),
  ('parado',      'Parado',    43200, 4)
ON CONFLICT (tenant_id, setor) DO NOTHING;

ALTER TABLE public.setores_tempos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation ON public.setores_tempos;

-- Sem `USING (true)` e sem a linha global (tenant_id NULL) escrita por authenticated: o tempo de setor e
-- da empresa. A linha sem empresa nasce da semeadura abaixo e so o service_role toca nela (GRANT), o que
-- impede o admin da empresa A de mudar o prazo que a empresa B le.
DROP POLICY IF EXISTS setores_tempos_select ON public.setores_tempos;
CREATE POLICY setores_tempos_select ON public.setores_tempos FOR SELECT TO authenticated
  USING (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

DROP POLICY IF EXISTS setores_tempos_update ON public.setores_tempos;
CREATE POLICY setores_tempos_update ON public.setores_tempos FOR UPDATE TO authenticated
  USING (
    tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()
    AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor'))
  )
  WITH CHECK (
    tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()
    AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor'))
  );

-- Sem INSERT, empresa nova nao teria como cadastrar os proprios setores. O tenant_id nao tem default: quem
-- insere manda o da propria empresa, e o WITH CHECK recusa qualquer outro.
DROP POLICY IF EXISTS setores_tempos_insert ON public.setores_tempos;
CREATE POLICY setores_tempos_insert ON public.setores_tempos FOR INSERT TO authenticated
  WITH CHECK (
    tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id()
    AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor'))
  );

CREATE POLICY tenant_isolation ON public.setores_tempos AS RESTRICTIVE FOR ALL TO authenticated
  USING (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

GRANT SELECT ON public.setores_tempos TO authenticated;
GRANT INSERT, UPDATE ON public.setores_tempos TO authenticated;
GRANT ALL ON public.setores_tempos TO service_role;

-- Historico do tempo: cada edicao fica registrada.
CREATE TABLE IF NOT EXISTS public.setores_tempos_historico (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setor text NOT NULL,
  limite_minutos_anterior integer,
  limite_minutos_novo integer NOT NULL,
  alterado_por uuid,
  alterado_em timestamptz NOT NULL DEFAULT now(),
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE
);

ALTER TABLE public.setores_tempos_historico ADD COLUMN IF NOT EXISTS tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS setores_tempos_historico_tenant_idx ON public.setores_tempos_historico (tenant_id);

ALTER TABLE public.setores_tempos_historico ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation ON public.setores_tempos_historico;

DROP POLICY IF EXISTS setores_tempos_hist_select ON public.setores_tempos_historico;
CREATE POLICY setores_tempos_hist_select ON public.setores_tempos_historico FOR SELECT TO authenticated
  USING (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

CREATE POLICY tenant_isolation ON public.setores_tempos_historico AS RESTRICTIVE FOR ALL TO authenticated
  USING (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id IS NOT NULL AND tenant_id = public.effective_tenant_id());

GRANT SELECT ON public.setores_tempos_historico TO authenticated;
GRANT ALL ON public.setores_tempos_historico TO service_role;

CREATE OR REPLACE FUNCTION public.setores_tempos_guarda_historico()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  IF NEW.limite_minutos IS DISTINCT FROM OLD.limite_minutos THEN
    -- tenant_id junto: o historico segue a empresa do setor, senao a linha nasce sem dono e some da leitura.
    INSERT INTO public.setores_tempos_historico (setor, limite_minutos_anterior, limite_minutos_novo, alterado_por, tenant_id)
    VALUES (NEW.setor, OLD.limite_minutos, NEW.limite_minutos, auth.uid(), NEW.tenant_id);
  END IF;
  NEW.updated_at := now();
  NEW.updated_by := coalesce(auth.uid(), NEW.updated_by);
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS setores_tempos_hist ON public.setores_tempos;
CREATE TRIGGER setores_tempos_hist
  BEFORE UPDATE ON public.setores_tempos
  FOR EACH ROW EXECUTE FUNCTION public.setores_tempos_guarda_historico();

-- 4. Alcada da perda (R157) --------------------------------------------------------------------------
ALTER TABLE public.ocorrencias_perda ADD COLUMN IF NOT EXISTS requer_diretor boolean;

-- Quem tem de aprovar a baixa por perda, conforme o valor. Nao decide por outro campo: usa o valor do prejuizo.
CREATE OR REPLACE FUNCTION public.alcada_baixa_perda(p_valor numeric)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  SELECT CASE
    WHEN p_valor IS NULL THEN 'coordenacao_logistica'
    WHEN p_valor <= 500 THEN 'coordenacao_logistica'
    ELSE 'diretor'
  END;
$function$;

-- Funcao nasce com EXECUTE para PUBLIC (padrao do Postgres), o que daria a visitante sem login o direito de
-- chamar direto pela API. Sai de PUBLIC e de anon; so quem tem sessao e o service_role executam.
REVOKE ALL ON FUNCTION public.alcada_baixa_perda(numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.alcada_baixa_perda(numeric) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.ocorrencias_perda_calcula_alcada()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  IF NEW.valor_prejuizo IS NOT NULL THEN
    NEW.requer_diretor := (public.alcada_baixa_perda(NEW.valor_prejuizo) = 'diretor');
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS ocorrencias_perda_alcada ON public.ocorrencias_perda;
CREATE TRIGGER ocorrencias_perda_alcada
  BEFORE INSERT OR UPDATE OF valor_prejuizo ON public.ocorrencias_perda
  FOR EACH ROW EXECUTE FUNCTION public.ocorrencias_perda_calcula_alcada();

-- As tres funcoes de gatilho nao sao para ser chamadas pela API: o gatilho chama como dono, e ninguem mais.
REVOKE ALL ON FUNCTION public.volume_movimento_exige_bipe() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.setores_tempos_guarda_historico() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ocorrencias_perda_calcula_alcada() FROM PUBLIC, anon, authenticated;

-- Preenche as ocorrencias ja existentes sem mexer no resto.
UPDATE public.ocorrencias_perda
   SET requer_diretor = (public.alcada_baixa_perda(valor_prejuizo) = 'diretor')
 WHERE valor_prejuizo IS NOT NULL
   AND requer_diretor IS NULL;

COMMENT ON TABLE public.volumes IS 'E400: volume fisico com QR proprio; o codigo e o que se bipa.';
COMMENT ON TABLE public.volume_movimentos IS 'E400: passagem de volume por setor; insert sem bipe do proprio codigo e recusado.';
COMMENT ON TABLE public.setores_tempos IS 'E400/R160: tempo alvo por setor, editavel pela Coordenacao de Logistica.';
COMMENT ON COLUMN public.ocorrencias_perda.requer_diretor IS 'E400/R157: acima de R$ 500 a baixa por perda exige o diretor.';
