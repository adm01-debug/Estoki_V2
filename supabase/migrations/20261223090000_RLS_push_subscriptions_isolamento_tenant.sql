-- rls-audit: `push_subscriptions` nasceu na `20261222100000_CRON_push_subscriptions_e_canal_push.sql`
-- ja com `tenant_id NOT NULL DEFAULT public.current_tenant_id()`, RLS e policies por dono,
-- mas ficou fora da lista `v_tabelas` da Fase 2 (`_history/20261122134000_...`), entao o
-- auditor textual nao a enxergava como isolada e o Quality Gate reprovava toda PR.
--
-- Em vez de editar a migration historica (ja aplicada), esta migration soma as garantias
-- que a Fase 2 aplica: coluna de FK para `tenants`, indice e policy RESTRICTIVE
-- `tenant_isolation`. Idempotente: pode rodar em banco que ja tem tudo.

DO $do$
DECLARE
  v_coluna int := 0;
  v_policy int := 0;
BEGIN
  IF to_regclass('public.push_subscriptions') IS NULL THEN
    RAISE NOTICE 'RLS push_subscriptions: tabela ausente, nada a fazer';
    RETURN;
  END IF;

  EXECUTE 'ALTER TABLE public.push_subscriptions '
          'ADD COLUMN IF NOT EXISTS tenant_id uuid '
          'DEFAULT public.effective_tenant_id() REFERENCES public.tenants(id) ON DELETE RESTRICT';
  v_coluna := v_coluna + 1;

  EXECUTE 'CREATE INDEX IF NOT EXISTS idx_push_subscriptions_tenant_id '
          'ON public.push_subscriptions (tenant_id)';

  EXECUTE 'DROP POLICY IF EXISTS tenant_isolation ON public.push_subscriptions';
  EXECUTE 'CREATE POLICY tenant_isolation ON public.push_subscriptions AS RESTRICTIVE FOR ALL '
          'USING (tenant_id IS NULL OR tenant_id = public.effective_tenant_id()) '
          'WITH CHECK (tenant_id IS NULL OR tenant_id = public.effective_tenant_id())';
  v_policy := v_policy + 1;

  RAISE NOTICE 'RLS push_subscriptions: % coluna(s), % policy(ies) restrictive', v_coluna, v_policy;
END
$do$;

COMMENT ON COLUMN public.push_subscriptions.tenant_id IS 'Tenant dono da linha (WMS-9 fase 2, tabela criada depois da fase).';
