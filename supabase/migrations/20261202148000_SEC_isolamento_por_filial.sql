-- SEC (etapa 128): isolamento por FILIAL nas 4 tabelas operacionais.
--
-- Causa raiz medida no repo: a coluna warehouse_id existe nas 4 tabelas desde
-- supabase/migrations/20261122100000_WMS38_multi_filial_dashboard.sql:7-17, cujo cabecalho (:1-4)
-- declara que nenhuma policy e alterada — e, de fato,
--   grep -rn warehouse_id supabase/migrations/*.sql | grep -iE 'policy|using|with check'
-- = 0 linhas. Nenhuma policy olha filial, e `public.profiles` nao tem warehouse_id
-- (src/integrations/supabase/types.ts:3652-3661). Hoje qualquer usuario logado le o estoque, os
-- pedidos e as tarefas de TODAS as filiais do tenant.
--
-- Filtro no cliente NAO e fronteira: com a sessao do proprio usuario, uma requisicao direta ao
-- PostgREST continua devolvendo todas as filiais. A fronteira e a RLS, e por isso esta migration
-- existe.
--
-- ATENCAO, ESTA E A MIGRATION DE MAIOR RISCO DO CONJUNTO: RESTRICTIVE errada esconde estoque de
-- quem trabalha com ele (producao: posicoes_estoque 164 linhas, tarefas 66, lotes 37, orders 5).
-- Antes do apply, obrigatorio: Postgres descartavel com 2 filiais e 2 usuarios, provando que
-- (a) operador da filial A nao le linha da filial B, (b) admin le as duas, e (c) linha com
-- warehouse_id nulo continua visivel.
--
-- O `warehouse_id IS NULL` FICA no predicado: warehouse_id e nullable em types.ts e o endurecimento
-- de 20261127090000_SEC_tenant_isolation_endurecer.sql tratou SO tenant_id. Sem essa perna, linha
-- legada sem filial desapareceria calada.
--
-- O backfill do passo 2 nao e zelo: sem ele todo profile fica com warehouse_id nulo,
-- user_warehouse_id() devolve NULL, e a policy fecha o sistema para quem nao e admin.
--
-- NAO dropa nem reescreve policy existente: as 4 policies novas sao RESTRICTIVE e combinam por AND
-- com as permissivas e com a `tenant_isolation` da Fase 2.
-- NAO toca a RPC get_multi_warehouse_dashboard (SECURITY DEFINER; tem de continuar vendo todas as
-- filiais do tenant, que e o proposito do painel comparativo).
--
-- O QUE FALTA ANTES DO APPLY (nao e tarefa de banco):
--   1. DECISAO DO DONO: filial e fronteira de seguranca (esta migration) ou so filtro de tela?
--      Aplicar isto responde "fronteira" por decreto.
--   2. UI de troca de filial. O seletor nao entrou nesta PR porque os 3 arquivos de locale
--      (src/i18n/locales/*.json) estao em PR aberta de outro agente (#513) e nao podem receber
--      chave nova. Sem seletor, cada usuario fica preso a filial gravada no proprio profile.
--   3. Nao prometer "multi-CD pronto": as outras 92 tabelas de public continuam sem filial.
--
-- NAO APLICADA por esta PR (apply de DDL e manual neste repo).
-- Reversao em segundos: DROP das 4 policies filial_isolation.

-- 1. Filial do usuario, no profile.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS warehouse_id uuid REFERENCES public.armazens(id);

-- 2. Backfill no CD principal (mesmo criterio do backfill de 20261122100000:21-35).
UPDATE public.profiles
   SET warehouse_id = (SELECT id FROM public.armazens WHERE codigo = 'ARM-01' LIMIT 1)
 WHERE warehouse_id IS NULL;

COMMENT ON COLUMN public.profiles.warehouse_id IS
  'Filial (public.armazens) do usuario. Lida pela RLS via public.user_warehouse_id() (etapa 128).';

-- 3. Filial da sessao. SECURITY DEFINER porque a policy de profiles nao pode ser pre-requisito
--    para ler o proprio warehouse_id dentro de outra policy.
CREATE OR REPLACE FUNCTION public.user_warehouse_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT warehouse_id FROM public.profiles WHERE id = auth.uid()
$$;

REVOKE ALL ON FUNCTION public.user_warehouse_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_warehouse_id() TO authenticated, service_role;

-- 4. A policy, nas 4 tabelas que tem warehouse_id.
DO $do$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['posicoes_estoque', 'lotes', 'orders', 'tarefas'] LOOP
    IF to_regclass('public.' || quote_ident(t)) IS NULL THEN
      RAISE NOTICE 'etapa 128: public.% nao existe; ignorada', t;
      CONTINUE;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_attribute
      WHERE attrelid = to_regclass('public.' || quote_ident(t))
        AND attname = 'warehouse_id' AND NOT attisdropped
    ) THEN
      RAISE NOTICE 'etapa 128: public.% sem warehouse_id; ignorada', t;
      CONTINUE;
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS filial_isolation ON public.%I', t);
    EXECUTE format(
      'CREATE POLICY filial_isolation ON public.%I AS RESTRICTIVE FOR ALL TO authenticated '
      'USING (warehouse_id IS NULL OR warehouse_id = public.user_warehouse_id() '
      '       OR public.has_role(auth.uid(), ''admin'')) '
      'WITH CHECK (warehouse_id IS NULL OR warehouse_id = public.user_warehouse_id() '
      '       OR public.has_role(auth.uid(), ''admin''))',
      t);
    RAISE NOTICE 'etapa 128: filial_isolation criada em public.%', t;
  END LOOP;
END
$do$;
