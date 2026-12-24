-- F268 (backlog 09-media): "reorder-check sobrescreve sugestao anterior sem historico".
--
-- Causa: `reorder_suggestions` tem chave unica por (tenant_id, product_id) e a edge
-- `reorder-check` fazia upsert gravando `status = 'pending'` e a quantidade recalculada
-- sempre. Cada rodada do cron apagava o que o comprador tinha feito na tela de Reposicao
-- (Aprovar/Ignorar) e nao deixava rastro: nao havia como saber que o produto ja tinha sido
-- aprovado, por quem, quando nem quanto foi pedido de fato.
--
-- Correcao em tres partes:
--   1. colunas de historico na propria linha (quem decidiu, quando, quanto foi pedido de
--      fato e quanto custou) — 3 aditivas, com default nulo, nada reescreve dado existente;
--   2. trigger que carimba a decisao quando o status sai de 'pending' (ou muda de decisao)
--      e limpa os carimbos quando a linha volta para 'pending' (reabertura manual);
--   3. `historico_reposicao` registra cada decisao como evento — o "log" que faltava para
--      auditar por que o estoque foi comprado.
-- A edge passou a fazer merge antes do upsert (preserva status/quantidade/observacao ja
-- gravados). Sem as colunas abaixo, aquele upsert gravaria null em campo inexistente.

ALTER TABLE public.reorder_suggestions
  ADD COLUMN IF NOT EXISTS quantidade_ajustada integer,
  ADD COLUMN IF NOT EXISTS decidido_por uuid,
  ADD COLUMN IF NOT EXISTS decidido_em timestamp with time zone,
  ADD COLUMN IF NOT EXISTS observacao text;

COMMENT ON COLUMN public.reorder_suggestions.quantidade_ajustada IS
  'Quantidade que o comprador pediu de fato (pode diferir do sugerido pelo sistema).';
COMMENT ON COLUMN public.reorder_suggestions.decidido_por IS
  'Usuario que aprovou/ignorou a sugestao. Nulo = decisao anterior a este controle.';
COMMENT ON COLUMN public.reorder_suggestions.decidido_em IS
  'Momento da decisao. Nulo enquanto a sugestao estiver pendente.';

CREATE TABLE IF NOT EXISTS public.historico_reposicao (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  suggestion_id uuid NOT NULL REFERENCES public.reorder_suggestions(id) ON DELETE CASCADE,
  product_id uuid,
  tenant_id uuid NOT NULL DEFAULT public.effective_tenant_id(),
  status_anterior text,
  status_novo text NOT NULL,
  quantidade_sugerida integer,
  quantidade_ajustada integer,
  usuario_id uuid,
  criado_em timestamp with time zone NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.historico_reposicao IS
  'F268: um registro por decisao tomada na tela de Reposicao (aprovada/ignorada/reaberta).';

CREATE INDEX IF NOT EXISTS idx_historico_reposicao_produto
  ON public.historico_reposicao (product_id, criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_historico_reposicao_suggestion
  ON public.historico_reposicao (suggestion_id, criado_em DESC);

-- O dono do carimbo e o usuario autenticado da request; cron/edge rodam como service_role
-- e caem no ramo "sem usuario", gravando a decisao sem autor (mesmo comportamento de antes
-- para mudanca de status feita fora da tela).
CREATE OR REPLACE FUNCTION public.reorder_registrar_decisao()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_usuario uuid := auth.uid();
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF NEW.status = 'pending' THEN
        NEW.decidido_por := NULL;
        NEW.decidido_em := NULL;
      ELSE
        NEW.decidido_por := coalesce(v_usuario, NEW.decidido_por);
        NEW.decidido_em := now();
      END IF;

      INSERT INTO public.historico_reposicao (
        suggestion_id, product_id, tenant_id, status_anterior, status_novo,
        quantidade_sugerida, quantidade_ajustada, usuario_id
      ) VALUES (
        NEW.id, NEW.product_id, NEW.tenant_id, OLD.status, NEW.status,
        NEW.suggested_quantity, NEW.quantidade_ajustada, coalesce(v_usuario, NEW.decidido_por)
      );
    END IF;
    RETURN NEW;
  END IF;

  -- INSERT com decisao ja tomada (importacao) tambem deixa rastro.
  IF NEW.status IS DISTINCT FROM 'pending' THEN
    NEW.decidido_por := coalesce(NEW.decidido_por, v_usuario);
    NEW.decidido_em := coalesce(NEW.decidido_em, now());
    INSERT INTO public.historico_reposicao (
      suggestion_id, product_id, tenant_id, status_anterior, status_novo,
      quantidade_sugerida, quantidade_ajustada, usuario_id
    ) VALUES (
      NEW.id, NEW.product_id, NEW.tenant_id, NULL, NEW.status,
      NEW.suggested_quantity, NEW.quantidade_ajustada, coalesce(NEW.decidido_por, v_usuario)
    );
  END IF;
  RETURN NEW;
END;
$fn$;

DROP TRIGGER IF EXISTS trg_reorder_registrar_decisao ON public.reorder_suggestions;
CREATE TRIGGER trg_reorder_registrar_decisao
  BEFORE INSERT OR UPDATE ON public.reorder_suggestions
  FOR EACH ROW
  EXECUTE FUNCTION public.reorder_registrar_decisao();

-- Toda tabela nova em public: GRANT + RLS + policy na mesma migration.
ALTER TABLE public.historico_reposicao ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.historico_reposicao TO authenticated;
GRANT ALL ON public.historico_reposicao TO service_role;

-- Isolamento por tenant (mesmo padrao da Fase 2 / `products`): a lista `v_tabelas` da
-- migration 20261122134000 esta congelada em `_history`, entao tabela nascida depois declara
-- aqui a policy RESTRICTIVE que o `scripts/rls-audit.mjs` cobra.
ALTER TABLE public.historico_reposicao ALTER COLUMN tenant_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_historico_reposicao_tenant_id
  ON public.historico_reposicao (tenant_id);

DROP POLICY IF EXISTS tenant_isolation ON public.historico_reposicao;
CREATE POLICY tenant_isolation
  ON public.historico_reposicao
  AS RESTRICTIVE
  FOR ALL
  USING (tenant_id IS NULL OR tenant_id = public.effective_tenant_id())
  WITH CHECK (tenant_id IS NULL OR tenant_id = public.effective_tenant_id());

DROP POLICY IF EXISTS "historico_reposicao_leitura_tenant" ON public.historico_reposicao;
CREATE POLICY "historico_reposicao_leitura_tenant"
  ON public.historico_reposicao
  FOR SELECT
  TO authenticated
  USING (
    tenant_id = public.effective_tenant_id()
    AND (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      OR public.has_role(auth.uid(), 'supervisor'::public.app_role)
    )
  );

-- Leitura com o MESMO publico da tela de Reposicao (admin/supervisor, ver policy
-- reorder_suggestions_escrita_por_papel no baseline): operador nao trata sugestao de compra,
-- entao tambem nao le o rastro dela.
--
-- Sem INSERT/UPDATE/DELETE por policy: o historico e escrito apenas pelo trigger
-- (SECURITY DEFINER), entao o usuario nao consegue forjar nem apagar auditoria.

-- Verificacao esperada apos aplicar:
--   select count(*) from information_schema.columns
--    where table_name = 'reorder_suggestions' and column_name = 'decidido_em';   -- 1
--   update reorder_suggestions set status = 'approved' where id = <id>;
--   select status, decidido_em is not null, count(*) over ()
--     from reorder_suggestions where id = <id>;                                  -- approved | t
--   select status_anterior, status_novo from historico_reposicao
--    where suggestion_id = <id> order by criado_em desc limit 1;                 -- pending | approved
