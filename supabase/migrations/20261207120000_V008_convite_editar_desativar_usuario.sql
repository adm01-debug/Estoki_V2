-- V008/V018: acoes inertes da tela /admin/usuarios.
--
-- Antes: "Convidar Usuario", "Editar" e "Desativar" nao tinham handler nenhum.
--   - o perfil nao guardava estado: a lista derivava `status: 'ativo'` fixo,
--     entao nao existia o que desativar;
--   - nao havia onde registrar um convite pendente, nem funcao que criasse
--     o usuario em auth.users.
-- Depois: profiles.desativado_em marca o acesso bloqueado; convites_usuario
-- guarda o convite pendente (antes do usuario existir); as duas RPCs abaixo
-- trocam o estado com checagem de admin e trilha em audit_log.
--
-- Reversao:
--   DROP FUNCTION IF EXISTS public.editar_usuario(UUID, TEXT, TEXT, UUID);
--   DROP FUNCTION IF EXISTS public.definir_status_usuario(UUID, BOOLEAN);
--   DROP TABLE IF EXISTS public.convites_usuario;
--   ALTER TABLE public.profiles DROP COLUMN IF EXISTS desativado_em;

-- 1. Estado do acesso: NULL = ativo, preenchido = desativado naquele instante.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS desativado_em TIMESTAMPTZ;

COMMENT ON COLUMN public.profiles.desativado_em IS
  'V008/V018: NULL = acesso ativo; preenchido = usuario desativado em /admin/usuarios.';

-- 2. Convites pendentes: registro criado antes de o usuario existir em auth.users.
CREATE TABLE IF NOT EXISTS public.convites_usuario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  nome TEXT,
  role public.app_role NOT NULL DEFAULT 'operador',
  papel_origem TEXT,
  convidado_por UUID REFERENCES auth.users (id) ON DELETE SET NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  aceito_em TIMESTAMPTZ,
  cancelado_em TIMESTAMPTZ,
  erro TEXT
);

COMMENT ON TABLE public.convites_usuario IS
  'V008/V018: convites de acesso criados em /admin/usuarios. O usuario e criado em auth.users pela edge function admin-convidar-usuario e o convite fica marcado com aceito_em.';

-- Um convite aberto por email: reenviar reaproveita a linha em vez de duplicar.
CREATE UNIQUE INDEX IF NOT EXISTS convites_usuario_email_aberto_key
  ON public.convites_usuario (lower(email))
  WHERE aceito_em IS NULL AND cancelado_em IS NULL;

-- O default privilegiado do Supabase ja concede privileges a anon; sem revogar, a chave publica
-- (que vai no bundle do site) teria SELECT/REFERENCES/TRIGGER nesta tabela, apesar da RLS.
REVOKE ALL ON public.convites_usuario FROM anon;

GRANT SELECT, INSERT, UPDATE ON public.convites_usuario TO authenticated;
GRANT ALL ON public.convites_usuario TO service_role;

ALTER TABLE public.convites_usuario ENABLE ROW LEVEL SECURITY;

-- Leitura: admin/supervisor veem os convites; o proprio convidado ve o seu.
DROP POLICY IF EXISTS convites_usuario_leitura ON public.convites_usuario;
CREATE POLICY convites_usuario_leitura ON public.convites_usuario
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'supervisor')
    OR lower(email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
  );

-- Escrita: so admin. O caminho normal e a edge function (service_role), mas a
-- policy fica aqui para que a RLS nao dependa de por onde a escrita entrou.
DROP POLICY IF EXISTS convites_usuario_escrita_admin ON public.convites_usuario;
CREATE POLICY convites_usuario_escrita_admin ON public.convites_usuario
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 3. Ativar/desativar acesso. Nao apaga o usuario: so bloqueia a entrada e
--    preserva a trilha (audit_log) e as permissoes para quando for reativado.
CREATE OR REPLACE FUNCTION public.definir_status_usuario(_user_id UUID, _ativo BOOLEAN)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ator UUID := auth.uid();
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  IF NOT public.has_role(v_ator, 'admin') THEN
    RAISE EXCEPTION 'apenas admin pode alterar o status de acesso' USING ERRCODE = '42501';
  END IF;

  -- Desativar a si mesmo tranca o ultimo admin para fora do sistema.
  IF _user_id = v_ator AND NOT _ativo THEN
    RAISE EXCEPTION 'admin nao pode desativar o proprio acesso' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _user_id) THEN
    RAISE EXCEPTION 'usuario inexistente' USING ERRCODE = '23503';
  END IF;

  UPDATE public.profiles
     SET desativado_em = CASE WHEN _ativo THEN NULL ELSE now() END,
         updated_at = now()
   WHERE id = _user_id;

  RETURN jsonb_build_object('user_id', _user_id, 'ativo', _ativo);
END;
$$;

REVOKE ALL ON FUNCTION public.definir_status_usuario(UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.definir_status_usuario(UUID, BOOLEAN) TO authenticated;

COMMENT ON FUNCTION public.definir_status_usuario(UUID, BOOLEAN) IS
  'V008/V018: ativa/desativa o acesso do usuario. So admin, nunca a si mesmo, com trilha.';

-- 4. Editar nome, email e filial do colaborador. Email aqui e o rotulo do
--    perfil: o login continua sendo o email de auth.users (trocado pelo
--    proprio usuario ou pela edge function de administracao).
CREATE OR REPLACE FUNCTION public.editar_usuario(
  _user_id UUID,
  _nome TEXT,
  _email TEXT DEFAULT NULL,
  _warehouse_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ator UUID := auth.uid();
  v_nome TEXT := NULLIF(btrim(COALESCE(_nome, '')), '');
  v_email TEXT := NULLIF(btrim(COALESCE(_email, '')), '');
BEGIN
  IF v_ator IS NULL THEN
    RAISE EXCEPTION 'sessao obrigatoria' USING ERRCODE = '42501';
  END IF;

  IF NOT public.has_role(v_ator, 'admin') THEN
    RAISE EXCEPTION 'apenas admin pode editar colaboradores' USING ERRCODE = '42501';
  END IF;

  IF v_nome IS NULL THEN
    RAISE EXCEPTION 'nome obrigatorio' USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = _user_id) THEN
    RAISE EXCEPTION 'usuario inexistente' USING ERRCODE = '23503';
  END IF;

  UPDATE public.profiles
     SET nome = v_nome,
         email = COALESCE(v_email, email),
         warehouse_id = _warehouse_id,
         updated_at = now()
   WHERE id = _user_id;

  RETURN jsonb_build_object('user_id', _user_id, 'nome', v_nome, 'email', v_email);
END;
$$;

REVOKE ALL ON FUNCTION public.editar_usuario(UUID, TEXT, TEXT, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.editar_usuario(UUID, TEXT, TEXT, UUID) TO authenticated;

COMMENT ON FUNCTION public.editar_usuario(UUID, TEXT, TEXT, UUID) IS
  'V008/V018: edita nome, email de perfil e filial do colaborador. So admin, com trilha.';