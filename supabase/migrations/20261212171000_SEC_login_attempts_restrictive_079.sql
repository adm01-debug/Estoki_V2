-- Etapa 079 (F471): as policies de negacao de login_attempts foram criadas PERMISSIVE.
-- Policy PERMISSIVE que avalia false nao nega nada: apenas nao contribui para o OR.
-- Recriadas como RESTRICTIVE, com o mesmo nome, comando e predicado (false), passam a
-- combinar por AND e a negar de fato a escrita de authenticated.
-- Nao tocar em login_attempts_deny_anon_all: nao existe policy permissiva para anon,
-- entao ela ja e inofensiva. Nao tocar em "Admins can view login attempts" nem em
-- "Service role can manage login attempts".
DROP POLICY IF EXISTS "login_attempts_deny_insert" ON public.login_attempts;
CREATE POLICY "login_attempts_deny_insert"
  ON public.login_attempts
  AS RESTRICTIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (false);

DROP POLICY IF EXISTS "login_attempts_deny_update" ON public.login_attempts;
CREATE POLICY "login_attempts_deny_update"
  ON public.login_attempts
  AS RESTRICTIVE
  FOR UPDATE
  TO authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS "login_attempts_deny_delete" ON public.login_attempts;
CREATE POLICY "login_attempts_deny_delete"
  ON public.login_attempts
  AS RESTRICTIVE
  FOR DELETE
  TO authenticated
  USING (false);
