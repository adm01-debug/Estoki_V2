-- Volta da 20270106000000_E400_volume_etiqueta_bipe_e_tempos.sql
-- Desfaz apenas o que a migration acrescentou: o isolamento por tenant das quatro tabelas.
-- As tabelas e o que estava nelas NAO sao apagados (nenhum dado se perde).

-- Guarda (regra do coordenador): desfazer que tira tabela ou coluna para com erro se ela nao estiver vazia.
DO $guarda$
DECLARE
  v_com_dado text := '';
  v_tem_coluna boolean;
  v_tem_dado boolean;
BEGIN
  -- A volta tem de poder rodar duas vezes seguidas: so olha tenant_id se ele ainda existe.
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'setores_tempos' AND column_name = 'tenant_id'
  ) INTO v_tem_coluna;

  -- reltuples e estimativa e nao cai depois de DELETE: aqui a pergunta e exata.
  IF EXISTS (SELECT 1 FROM public.volumes) THEN
    v_com_dado := v_com_dado || 'volumes ';
  END IF;
  IF EXISTS (SELECT 1 FROM public.volume_movimentos) THEN
    v_com_dado := v_com_dado || 'volume_movimentos ';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.setores_tempos
     WHERE setor NOT IN ('recebimento', 'triagem', 'expedicao', 'parado')
  ) THEN
    v_com_dado := v_com_dado || 'setores_tempos ';
  END IF;
  IF v_tem_coluna AND v_com_dado NOT LIKE '%setores_tempos %' THEN
    -- Depois da 1a volta a coluna nao existe mais: consultar aqui exige SQL montado em texto.
    EXECUTE 'SELECT EXISTS (SELECT 1 FROM public.setores_tempos WHERE tenant_id IS NOT NULL)'
      INTO v_tem_dado;
    IF v_tem_dado THEN
      v_com_dado := v_com_dado || 'setores_tempos ';
    END IF;
  END IF;
  -- tenant_id do historico so pode ser citado se existir: por isso a consulta e montada em texto.
  IF v_tem_coluna AND EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'setores_tempos_historico' AND column_name = 'tenant_id'
  ) THEN
    EXECUTE 'SELECT EXISTS (SELECT 1 FROM public.setores_tempos_historico WHERE tenant_id IS NOT NULL)'
      INTO v_tem_dado;
    IF v_tem_dado THEN
      v_com_dado := v_com_dado || 'setores_tempos_historico ';
    END IF;
  END IF;

  IF v_com_dado <> '' THEN
    RAISE EXCEPTION 'volta recusada: ha dado nas tabelas afetadas (%). A volta so tira as policies e as colunas novas de tempo; com dado, a limpeza e decisao do dono.', btrim(v_com_dado)
      USING ERRCODE = '55000';
  END IF;
END
$guarda$;

-- 1. Isolamento restritivo sai; as policies anteriores (volumes_select, volumes_write,
--    volume_movimentos_select, volume_movimentos_insert, setores_tempos_select,
--    setores_tempos_update) e devolvidas na forma anterior (leitura so de linha com empresa).
DROP POLICY IF EXISTS volumes_sem_empresa ON public.volumes;
DROP POLICY IF EXISTS volume_movimentos_sem_empresa ON public.volume_movimentos;
DROP POLICY IF EXISTS tenant_isolation ON public.volumes;
DROP POLICY IF EXISTS tenant_isolation ON public.volume_movimentos;
DROP POLICY IF EXISTS tenant_isolation ON public.setores_tempos;
DROP POLICY IF EXISTS tenant_isolation ON public.setores_tempos_historico;

-- A leitura do tempo de setor volta a enxergar a linha global (tenant_id NULL), que e como era antes.
DROP POLICY IF EXISTS setores_tempos_select ON public.setores_tempos;
CREATE POLICY setores_tempos_select ON public.setores_tempos FOR SELECT TO authenticated
  USING (true);
DROP POLICY IF EXISTS setores_tempos_hist_select ON public.setores_tempos_historico;
CREATE POLICY setores_tempos_hist_select ON public.setores_tempos_historico FOR SELECT TO authenticated
  USING (true);

-- As policies de escrita criadas pela E400 citam tenant_id e impedem o DROP COLUMN, e sem tenant nao ha o que
-- isolar: saem por completo. Restam SELECT/UPDATE como antes; a escrita por empresa so existe com a E400.
DROP POLICY IF EXISTS setores_tempos_insert ON public.setores_tempos;
DROP POLICY IF EXISTS setores_tempos_update ON public.setores_tempos;
CREATE POLICY setores_tempos_update ON public.setores_tempos FOR UPDATE TO authenticated
  USING (true) WITH CHECK (true);
REVOKE INSERT ON public.setores_tempos FROM authenticated;

-- 2. Colunas e indices novos das tabelas de tempo.
DROP INDEX IF EXISTS public.setores_tempos_tenant_idx;
DROP INDEX IF EXISTS public.setores_tempos_historico_tenant_idx;
-- A chave (empresa, setor) depende de tenant_id: sem tirar a chave antes, a coluna nao sai. E a chave por
-- setor volta, para que a tabela continue com a mesma unicidade de antes.
DO $chave_volta$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'setores_tempos_tenant_setor_uk'
              AND conrelid = 'public.setores_tempos'::regclass) THEN
    ALTER TABLE public.setores_tempos DROP CONSTRAINT setores_tempos_tenant_setor_uk;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.setores_tempos'::regclass AND contype = 'p') THEN
    ALTER TABLE public.setores_tempos ADD CONSTRAINT setores_tempos_pkey PRIMARY KEY (setor);
  END IF;
END
$chave_volta$;
DO $sem_fk$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema = 'public' AND table_name = 'setores_tempos' AND column_name = 'tenant_id') THEN
    ALTER TABLE public.setores_tempos DROP CONSTRAINT IF EXISTS setores_tempos_tenant_id_fkey;
  END IF;
END
$sem_fk$;
ALTER TABLE public.setores_tempos DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE public.setores_tempos_historico DROP COLUMN IF EXISTS tenant_id;

-- 3. Nas tabelas que ja tinham tenant_id (volumes, volume_movimentos) a coluna e mantida:
--    a migration nao a criou com dado novo e apaga-la quebraria referencias do resto do sistema.

-- 4. Devolve os acessos como estavam. Privilégio é dado por NOME: o DROP TABLE/FUNCTION daqui de cima não leva
--    junto o que a ida concedeu, e sem este trecho a volta deixava 88 acessos a mais (conferente: #1559).
--    Nenhuma das quatro tabelas/funções existia antes da E400, então o original é não ter nada.
DO $acesso_volta$
BEGIN
  IF to_regclass('public.volumes') IS NULL THEN
    REVOKE ALL ON TABLE public.volumes FROM PUBLIC, anon, authenticated, service_role;
  END IF;
  IF to_regclass('public.volume_movimentos') IS NULL THEN
    REVOKE ALL ON TABLE public.volume_movimentos FROM PUBLIC, anon, authenticated, service_role;
  END IF;
  IF to_regclass('public.setores_tempos_historico') IS NULL THEN
    REVOKE ALL ON TABLE public.setores_tempos_historico FROM PUBLIC, anon, authenticated, service_role;
  END IF;
  -- setores_tempos é anterior à E400: volta só o que a ida acrescentou.
  REVOKE INSERT ON TABLE public.setores_tempos FROM authenticated;
  IF to_regprocedure('public.alcada_baixa_perda(numeric)') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.alcada_baixa_perda(numeric) FROM PUBLIC, anon, authenticated, service_role;
  END IF;
  IF to_regprocedure('public.volume_movimento_exige_bipe()') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.volume_movimento_exige_bipe() FROM PUBLIC, anon, authenticated, service_role;
  END IF;
  IF to_regprocedure('public.setores_tempos_guarda_historico()') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.setores_tempos_guarda_historico() FROM PUBLIC, anon, authenticated, service_role;
  END IF;
  IF to_regprocedure('public.ocorrencias_perda_calcula_alcada()') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.ocorrencias_perda_calcula_alcada() FROM PUBLIC, anon, authenticated, service_role;
  END IF;
END
$acesso_volta$;
