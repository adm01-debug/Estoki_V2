-- F563 (docs/estado/o-que-falta-2026-12-14-itens.csv): 16 tabelas public tem a coluna
-- updated_at mas nenhum trigger BEFORE UPDATE. Nelas o updated_at fica congelado no
-- instante do INSERT -- quem ordena por "ultima alteracao" ou detecta mudanca comparando
-- updated_at le dado errado, de forma silenciosa.
--
-- Levantamento (nao chutado): 58 tabelas public declaram updated_at; 44 tem trigger que
-- toca em UPDATE; sobram estas 16. A funcao public.update_updated_at_column() ja existe
-- (00000000000000_baseline_public.sql:5153) e e a mesma usada pelos outros 40 triggers --
-- reaproveitada aqui para nao haver dois comportamentos de updated_at no schema.
--
-- Idempotente: se o trigger ja existir com outro nome, o DROP ... IF EXISTS do nome padrao
-- e o CREATE ... garante o mesmo estado em qualquer ambiente.

DO $$
DECLARE
  t text;
  alvos text[] := ARRAY[
    'cadastros_contatos',
    'cadastros_parceiros',
    'colaboradores_espelho',
    'fornecedor_scores',
    'inventario_config',
    'locations',
    'login_attempts',
    'mestres_sync_estado',
    'metricas_dashboard',
    'password_reset_requests',
    'produtos_sync_estado',
    'purchase_orders',
    'receivings',
    'relatorios_agendados',
    'shipments',
    'suppliers'
  ];
BEGIN
  FOREACH t IN ARRAY alvos LOOP
    -- a tabela pode nao existir em bases antigas: melhor pular do que quebrar a migration
    IF to_regclass(format('public.%I', t)) IS NULL THEN
      RAISE NOTICE 'F563: tabela public.% nao existe, pulando',t;
      CONTINUE;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = t AND column_name = 'updated_at'
    ) THEN
      RAISE NOTICE 'F563: public.% nao tem updated_at, pulando', t;
      CONTINUE;
    END IF;

    EXECUTE format('DROP TRIGGER IF EXISTS trg_%s_updated_at ON public.%I', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%1$s_updated_at BEFORE UPDATE ON public.%1$I '
      'FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column()', t);
  END LOOP;
END $$;

COMMENT ON COLUMN public.shipments.updated_at IS
  'F563: mantido por trg_shipments_updated_at (update_updated_at_column).';
