-- F466 (parte 2): baseline das 3 tabelas que existem em producao e nao tem `CREATE TABLE` no repo.
--
-- `ip_whitelist`, `login_logs` e `user_devices` aparecem em `src/integrations/supabase/types.ts` e sao
-- consumidas pelo codigo, mas nenhuma migration as cria -- so policies (`CREATE POLICY`), o que quebraria
-- num `db reset` e deixa o repo incapaz de responder "o que existe no banco".
--
-- Este arquivo foi gerado a partir do schema REAL de producao (pg_attribute/pg_constraint/pg_indexes em
-- ookjbflsnoefnsixrspc, 05/12/2026), nao da documentacao: colunas, tipos, defaults, FKs, UNIQUE, indices
-- e as policies vivas estao reproduzidos como estao. `IF NOT EXISTS` em tudo, para ser no-op onde as
-- tabelas ja existem.
--
-- As 3 tabelas ficam FORA do isolamento por tenant de proposito: sao de identidade e seguranca de login,
-- mesmo tratamento de `login_attempts` e `perfis`. Colocar tenant_id aqui mudaria o comportamento de
-- autenticacao.
--
-- Reversao: DROP TABLE IF EXISTS public.login_logs, public.user_devices, public.ip_whitelist CASCADE;
-- (destrutivo: apaga o historico de logins e dispositivos confiaveis)

-- ------------------------------------------------------------------ user_devices (antes de login_logs: a FK aponta para ela)
CREATE TABLE IF NOT EXISTS public.user_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  device_fingerprint text NOT NULL,
  browser text,
  os text,
  ip_address inet,
  location text,
  is_trusted boolean DEFAULT false,
  first_seen_at timestamptz DEFAULT now(),
  last_seen_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  CONSTRAINT user_devices_user_id_device_fingerprint_key UNIQUE (user_id, device_fingerprint)
);

CREATE INDEX IF NOT EXISTS idx_user_devices_fingerprint ON public.user_devices (device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_user_devices_user_id ON public.user_devices (user_id);

ALTER TABLE public.user_devices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own devices" ON public.user_devices;
CREATE POLICY "Users can manage their own devices"
  ON public.user_devices FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own devices" ON public.user_devices;
CREATE POLICY "Users can view their own devices"
  ON public.user_devices FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- ------------------------------------------------------------------ login_logs
CREATE TABLE IF NOT EXISTS public.login_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  device_id uuid REFERENCES public.user_devices(id),
  ip_address inet,
  browser text,
  os text,
  location text,
  is_new_device boolean DEFAULT false,
  login_at timestamptz DEFAULT now(),
  success boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_login_logs_device_id ON public.login_logs (device_id);
CREATE INDEX IF NOT EXISTS idx_login_logs_user_success ON public.login_logs (user_id, success, login_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_logs_login_at ON public.login_logs (login_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_logs_user_id ON public.login_logs (user_id);

ALTER TABLE public.login_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own login logs" ON public.login_logs;
CREATE POLICY "Users can view their own login logs"
  ON public.login_logs FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- Trilha de login e append-only: so service_role e funcoes SECURITY DEFINER gravam (igual audit_log/F467).
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.login_logs FROM authenticated, anon;

-- ------------------------------------------------------------------ ip_whitelist
CREATE TABLE IF NOT EXISTS public.ip_whitelist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address inet NOT NULL UNIQUE,
  description text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  is_active boolean NOT NULL DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_ip_whitelist_created_by ON public.ip_whitelist (created_by);
CREATE INDEX IF NOT EXISTS idx_ip_whitelist_active ON public.ip_whitelist (is_active) WHERE is_active;

ALTER TABLE public.ip_whitelist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage ip_whitelist" ON public.ip_whitelist;
CREATE POLICY "Admins can manage ip_whitelist"
  ON public.ip_whitelist FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Admins and supervisors can view IP whitelist" ON public.ip_whitelist;
CREATE POLICY "Admins and supervisors can view IP whitelist"
  ON public.ip_whitelist FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR public.has_role(auth.uid(), 'supervisor'::public.app_role)
  );