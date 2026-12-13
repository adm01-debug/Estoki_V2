-- Etapas 984 / 989 / 990: tres arquivos da `main` tiveram o efeito aplicado no banco oficial
-- via Management API, mas ficaram sem linha em `supabase_migrations.schema_migrations`.
-- Medido em 13/12/2026 no projeto ookjbflsnoefnsixrspc (prova por objeto):
--   * 20261216170000_CONS_purchase_order_number_por_tenant  -> unique (tenant_id, numero_pedido) existe;
--   * 20261216170000_FIX_reorder_suggestions_fk_produto     -> FK reorder_suggestions_product_id_fkey existe;
--   * 20261216180000_FIX_fk_lotes_recebimento_produtos      -> FKs de estoque_posicoes e regras_ponto_pedido
--                                                              apontam para `produtos` com ON DELETE RESTRICT.
--
-- Sem o registro, qualquer `db push` futuro reexecuta os tres e morre em "constraint already exists".
-- Dois desses arquivos carregavam o mesmo prefixo 20261216170000, e o ledger tem uma linha por versao:
-- por isso `FIX_reorder_suggestions_fk_produto` passou a 20261216170100 nesta migration (conteudo intacto).
--
-- Idempotente e inerte em banco novo: sem `supabase_migrations.schema_migrations` (replay em Postgres
-- descartavel) o bloco nao faz nada, e versao ja registrada nao e reescrita.

DO $$
BEGIN
  IF to_regclass('supabase_migrations.schema_migrations') IS NULL THEN
    RAISE NOTICE 'sem supabase_migrations.schema_migrations: replay em banco descartavel, nada a registrar';
    RETURN;
  END IF;

  INSERT INTO supabase_migrations.schema_migrations (version, name)
  SELECT v.version, v.name
  FROM (
    VALUES
      ('20261216170000', 'CONS_purchase_order_number_por_tenant'),
      ('20261216170100', 'FIX_reorder_suggestions_fk_produto'),
      ('20261216180000', 'FIX_fk_lotes_recebimento_produtos')
  ) AS v(version, name)
  WHERE NOT EXISTS (
    SELECT 1 FROM supabase_migrations.schema_migrations AS s WHERE s.version = v.version
  );
END;
$$;

-- Verificacao esperada apos aplicar:
--   select version, name from supabase_migrations.schema_migrations
--    where version in ('20261216170000','20261216170100','20261216180000');  -- 3 linhas