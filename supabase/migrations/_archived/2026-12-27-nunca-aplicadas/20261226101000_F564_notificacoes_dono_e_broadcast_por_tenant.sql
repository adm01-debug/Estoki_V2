-- F564: public.notificacoes.user_id aceita qualquer uuid (inclusive de usuario que nao existe) e
-- nao tem FK nenhuma. A policy de leitura ainda libera para admin/supervisor toda linha com
-- user_id nulo, mas nada garante que o dono exista nem que o valor nulo seja intencional.
--
-- Correcao:
--   1. FK NOT VALID (nao trava a tabela) + VALIDATE so quando nao houver orfao;
--   2. policy explicita: user_id nulo = notificacao do tenant, visivel apenas a admin/supervisor
--      do mesmo tenant (antes a linha sem dono era exposta so por ser sem dono).

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'notificacoes_user_id_fkey'
      AND conrelid = 'public.notificacoes'::regclass
  ) THEN
    ALTER TABLE public.notificacoes
      ADD CONSTRAINT notificacoes_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE NOT VALID;
  END IF;
END;
$$;

-- Linhas orfas (usuario removido) viram notificacao do tenant em vez de bloquear a FK.
UPDATE public.notificacoes n
SET user_id = NULL
WHERE n.user_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = n.user_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'notificacoes_user_id_fkey'
      AND conrelid = 'public.notificacoes'::regclass
      AND convalidated
  ) THEN
    ALTER TABLE public.notificacoes VALIDATE CONSTRAINT notificacoes_user_id_fkey;
  END IF;
END;
$$;

DROP POLICY IF EXISTS "Users can read own notifications" ON public.notificacoes;
CREATE POLICY "Users can read own notifications"
  ON public.notificacoes
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (
      user_id IS NULL
      AND tenant_id = public.effective_tenant_id()
      AND (
        public.has_role((SELECT auth.uid()), 'admin'::public.app_role)
        OR public.has_role((SELECT auth.uid()), 'supervisor'::public.app_role)
      )
    )
  );

CREATE INDEX IF NOT EXISTS idx_notificacoes_user_id
  ON public.notificacoes (user_id);
