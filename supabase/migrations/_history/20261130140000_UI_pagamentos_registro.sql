-- Pagamentos: as 5 edges financeiras (pix-generate, boleto-generate, payment-create,
-- invoice-generate, nfe-process) gravavam em tabelas que nao existem (`pix_payments`,
-- `boletos`, `payments`, `invoices`, `nfe`), entao todo retorno era 2xx com erro de
-- insert e nenhum pagamento ficava registrado.
--
-- Em vez de criar 5 tabelas com o mesmo conteudo (cobranca + chave de pagamento), criei
-- UMA tabela de registro com `metodo` e a carga especifica do metodo em `dados`. As edges
-- e o painel leem o mesmo lugar, e o fluxo pix -> boleto -> cartao fica auditavel junto.

CREATE TABLE IF NOT EXISTS public.pagamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metodo text NOT NULL CHECK (metodo IN ('pix', 'boleto', 'cartao', 'transferencia')),
  origem text NOT NULL DEFAULT 'edge',
  referencia_externa text,
  valor numeric(14, 2) NOT NULL CHECK (valor > 0),
  descricao text,
  pagador_nome text,
  pagador_documento text,
  pagador_email text,
  status text NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('pendente', 'processando', 'pago', 'expirado', 'cancelado', 'falhou')),
  vencimento timestamptz,
  codigo_pagamento text,
  linha_digitavel text,
  dados jsonb NOT NULL DEFAULT '{}'::jsonb,
  pedido_id uuid,
  tenant_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_pagamentos_referencia_externa
  ON public.pagamentos (referencia_externa) WHERE referencia_externa IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pagamentos_status_created
  ON public.pagamentos (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pagamentos_pedido ON public.pagamentos (pedido_id);

ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pagamentos_leitura_autenticada" ON public.pagamentos;
CREATE POLICY "pagamentos_leitura_autenticada" ON public.pagamentos
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "pagamentos_escrita_gestor" ON public.pagamentos;
CREATE POLICY "pagamentos_escrita_gestor" ON public.pagamentos
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

GRANT SELECT ON public.pagamentos TO authenticated;
GRANT ALL ON public.pagamentos TO service_role;

CREATE OR REPLACE FUNCTION public.touch_pagamentos_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_touch_pagamentos ON public.pagamentos;
CREATE TRIGGER trigger_touch_pagamentos
  BEFORE UPDATE ON public.pagamentos
  FOR EACH ROW EXECUTE FUNCTION public.touch_pagamentos_updated_at();

-- Prova: a tabela, o RLS e o trigger precisam existir ao fim da migration.
DO $prova$
DECLARE faltam text[] := ARRAY[]::text[];
BEGIN
  IF to_regclass('public.pagamentos') IS NULL THEN faltam := faltam || 'tabela pagamentos'; END IF;
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.pagamentos'::regclass) THEN
    faltam := faltam || 'RLS desligado';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'pagamentos') THEN
    faltam := faltam || 'policy';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_touch_pagamentos') THEN
    faltam := faltam || 'trigger updated_at';
  END IF;
  IF array_length(faltam, 1) > 0 THEN
    RAISE EXCEPTION 'migration incompleta: %', array_to_string(faltam, ', ');
  END IF;
END $prova$;

COMMENT ON TABLE public.pagamentos IS
  'Registro unico de cobrancas geradas pelas edges pix-generate, boleto-generate, payment-create, invoice-generate e nfe-process.';
