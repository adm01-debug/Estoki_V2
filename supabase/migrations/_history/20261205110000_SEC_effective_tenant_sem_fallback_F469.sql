-- F469: `effective_tenant_id()` cai no tenant 'default' para usuario sem vinculo.
--
-- Antes: `COALESCE(current_tenant_id(), default_tenant_id())`
-- (20261122134000_WMS9_fase2_tenant_isolation.sql:33-40). O fallback foi posto na PR #172
-- para nao trancar usuario orfao. Efeito colateral: qualquer usuario autenticado SEM vinculo em
-- `tenant_members` -- ou com `user_roles` num tenant onde nao e membro -- enxergava e escrevia
-- dentro do tenant 'default' inteiro, porque o DEFAULT das 72 tabelas de negocio e todas as
-- policies RESTRICTIVE apontam para esta funcao.
--
-- Agora a funcao devolve NULL quando o usuario nao e membro de nada. NULL propaga para
-- `tenant_id = effective_tenant_id()` como NULL (nunca TRUE em SQL), entao o predicado da
-- RESTRICTIVE fecha: o usuario orfao passa a ver zero linha em vez do tenant default.
-- INSERT com DEFAULT NULL falha em `tenant_id` NOT NULL? Nao: a coluna continua nullable por
-- desenho (20261122134000, cabecalho). Ver secao 2 abaixo.
--
-- Compatibilidade verificada em producao antes deste arquivo:
--   * `tenant_members`: 15 vinculos, 0 usuarios de `auth.users` sem vinculo;
--   * `user_roles`: 7 linhas, 0 sem `tenant_members` correspondente, 0 em tenant onde nao e
--     membro.
-- Ou seja, hoje nenhuma sessao real depende do fallback -- troca sem regressao.
--
-- Quem e owner/admin em tenant_members mantem o fallback explicito: e o dono da instalacao
-- e nao pode ficar afastado do proprio tenant. A checagem le tenant_members.papel direto.

-- 1. Guarda de seguranca: so aplica se nao houver nenhum usuario dependente do fallback.
DO $do$
DECLARE
  v_orfaos integer;
BEGIN
  SELECT count(*) INTO v_orfaos
  FROM auth.users u
  WHERE NOT EXISTS (SELECT 1 FROM public.tenant_members tm WHERE tm.user_id = u.id);

  IF v_orfaos > 0 THEN
    RAISE EXCEPTION
      'F469 abortada: % usuario(s) de auth.users sem vinculo em tenant_members. Vincule-os antes de aplicar.',
      v_orfaos;
  END IF;
END
$do$;

-- 2. Default das 72 tabelas de negocio passa a aceitar NULL (usuario orfao grava e a linha
--    fica invisivel, em vez de cair no tenant default de outra pessoa). Idempotente.
DO $do$
DECLARE
  v_tabela text;
BEGIN
  FOR v_tabela IN
    SELECT c.table_name
    FROM information_schema.columns c
    JOIN pg_class pc ON pc.relname = c.table_name AND pc.relnamespace = 'public'::regnamespace
    JOIN pg_attrdef d ON d.adrelid = pc.oid AND d.adnum = c.ordinal_position
    WHERE c.table_schema = 'public'
      AND c.column_name = 'tenant_id'
      AND pg_get_expr(d.adbin, d.adrelid) LIKE '%effective_tenant_id%'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ALTER COLUMN tenant_id DROP NOT NULL', v_tabela);
  END LOOP;
END
$do$;

-- 3. A funcao: sem fallback para usuario comum, com fallback explicito e restrito ao admin.
CREATE OR REPLACE FUNCTION public.effective_tenant_id()
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- has_role nao serve aqui: ela mesma chama effective_tenant_id (recursao infinita
  -- quando o papel tem tenant_id preenchido). A fonte direta e 	enant_members.papel.
  SELECT COALESCE(
    public.current_tenant_id(),
    CASE
      WHEN EXISTS (
        SELECT 1 FROM public.tenant_members tm
        WHERE tm.user_id = auth.uid() AND tm.papel IN ('owner', 'admin')
      ) THEN public.default_tenant_id()
      ELSE NULL
    END
  )
$function$;

REVOKE ALL ON FUNCTION public.effective_tenant_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.effective_tenant_id() TO authenticated, anon, service_role;

COMMENT ON FUNCTION public.effective_tenant_id() IS
  'Tenant da sessao para RLS e DEFAULT de tenant_id. NULL quando o usuario nao e membro de nenhum tenant (sem fallback para o default, F469).';