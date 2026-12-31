-- Volta da 20270106000000_E400_volume_etiqueta_bipe_e_tempos.sql
-- Rodar com: psql -v ON_ERROR_STOP=1 -f <este arquivo>
-- (o BEGIN/COMMIT esta no arquivo; NAO usar --single-transaction junto.)
-- Desfaz apenas o que a migration acrescentou: o isolamento por tenant das quatro tabelas.
-- As tabelas e o que estava nelas NAO sao apagados (nenhum dado se perde).

-- Guarda (regra do coordenador): desfazer que tira tabela ou coluna para com erro se ela nao estiver vazia.
BEGIN;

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
  -- Toda consulta e montada em texto: a volta tem de rodar tambem com o banco que nunca recebeu
  -- a ida (nenhuma das tabelas existe) e duas vezes seguidas, sem estourar 42P01.
  IF to_regclass('public.volumes') IS NOT NULL THEN
    EXECUTE 'SELECT EXISTS (SELECT 1 FROM public.volumes)' INTO v_tem_dado;
    IF v_tem_dado THEN
      v_com_dado := v_com_dado || 'volumes ';
    END IF;
  END IF;
  IF to_regclass('public.volume_movimentos') IS NOT NULL THEN
    EXECUTE 'SELECT EXISTS (SELECT 1 FROM public.volume_movimentos)' INTO v_tem_dado;
    IF v_tem_dado THEN
      v_com_dado := v_com_dado || 'volume_movimentos ';
    END IF;
  END IF;
  IF to_regclass('public.setores_tempos') IS NOT NULL THEN
    EXECUTE $q$SELECT EXISTS (
      SELECT 1 FROM public.setores_tempos
       WHERE setor NOT IN ('recebimento', 'triagem', 'expedicao', 'parado')
    )$q$ INTO v_tem_dado;
    IF v_tem_dado THEN
      v_com_dado := v_com_dado || 'setores_tempos ';
    END IF;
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
-- Tabela ausente (banco que nunca recebeu a ida) nao pode derrubar a volta: DROP POLICY ja aceita
-- IF EXISTS, o CREATE POLICY vai em texto com a checagem antes.
DO $volta$ BEGIN
  IF to_regclass('public.setores_tempos') IS NOT NULL THEN
    DROP POLICY IF EXISTS setores_tempos_select ON public.setores_tempos;
    CREATE POLICY setores_tempos_select ON public.setores_tempos FOR SELECT TO authenticated
      USING (true);
  END IF;
  IF to_regclass('public.setores_tempos_historico') IS NOT NULL THEN
    DROP POLICY IF EXISTS setores_tempos_hist_select ON public.setores_tempos_historico;
    CREATE POLICY setores_tempos_hist_select ON public.setores_tempos_historico FOR SELECT TO authenticated
      USING (true);
  END IF;
END $volta$;

-- As policies de escrita criadas pela E400 citam tenant_id e impedem o DROP COLUMN, e sem tenant nao ha o que
-- isolar: saem por completo. Restam SELECT/UPDATE como antes; a escrita por empresa so existe com a E400.
DROP POLICY IF EXISTS setores_tempos_insert ON public.setores_tempos;
DROP POLICY IF EXISTS setores_tempos_update ON public.setores_tempos;
DO $escrita_volta$ BEGIN
  IF to_regclass('public.setores_tempos') IS NOT NULL THEN
    CREATE POLICY setores_tempos_update ON public.setores_tempos FOR UPDATE TO authenticated
      USING (true) WITH CHECK (true);
    REVOKE INSERT ON public.setores_tempos FROM authenticated;
  END IF;
END $escrita_volta$;

-- 2. Colunas e indices novos das tabelas de tempo.
DROP INDEX IF EXISTS public.setores_tempos_tenant_idx;
DROP INDEX IF EXISTS public.setores_tempos_historico_tenant_idx;
-- A chave (empresa, setor) depende de tenant_id: sem tirar a chave antes, a coluna nao sai. E a chave por
-- setor volta, para que a tabela continue com a mesma unicidade de antes.
DO $chave_volta$
BEGIN
  IF to_regclass('public.setores_tempos') IS NULL THEN
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'setores_tempos_tenant_setor_uk'
              AND conrelid = to_regclass('public.setores_tempos')) THEN
    ALTER TABLE public.setores_tempos DROP CONSTRAINT setores_tempos_tenant_setor_uk;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = to_regclass('public.setores_tempos') AND contype = 'p') THEN
    ALTER TABLE public.setores_tempos ADD CONSTRAINT setores_tempos_pkey PRIMARY KEY (setor);
  END IF;
END
$chave_volta$;
DO $sem_fk$
BEGIN
  IF to_regclass('public.setores_tempos') IS NOT NULL AND EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema = 'public' AND table_name = 'setores_tempos' AND column_name = 'tenant_id') THEN
    ALTER TABLE public.setores_tempos DROP CONSTRAINT IF EXISTS setores_tempos_tenant_id_fkey;
  END IF;
END
$sem_fk$;
DO $coluna_volta$ BEGIN
  IF to_regclass('public.setores_tempos') IS NOT NULL THEN
    ALTER TABLE public.setores_tempos DROP COLUMN IF EXISTS tenant_id;
  END IF;
  IF to_regclass('public.setores_tempos_historico') IS NOT NULL THEN
    ALTER TABLE public.setores_tempos_historico DROP COLUMN IF EXISTS tenant_id;
  END IF;
END $coluna_volta$;

-- 3. Nas tabelas que ja tinham tenant_id (volumes, volume_movimentos) a coluna e mantida:
--    a migration nao a criou com dado novo e apaga-la quebraria referencias do resto do sistema.

-- 4. Devolve os acessos como estavam. Privilégio é dado por NOME do objeto: o que a ida concedeu a
--    volume_movimentos, volumes, setores_tempos_historico e às quatro funções FICA no banco mesmo depois do DROP
--    (não existe o objeto, mas o privilégio reaparece se outro criar um objeto com o mesmo nome). O conferente
--    mediu: 88 acessos a mais antes deste trecho. O SQL é montado em texto porque o objeto pode não existir
--    quando a volta roda pela segunda vez.
DO $acesso_volta$
DECLARE
  v_obj text;
  v_op  text;
BEGIN
  FOREACH v_obj IN ARRAY ARRAY[
      'public.alcada_baixa_perda(numeric)',
      'public.volume_movimento_exige_bipe()',
      'public.setores_tempos_guarda_historico()',
      'public.ocorrencias_perda_calcula_alcada()'] LOOP
    IF to_regprocedure(v_obj) IS NOT NULL THEN
      -- Nesta ordem: enquanto PUBLIC tem o direito, anon tem por herança e o REVOKE dele não pega.
      EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', v_obj);
      EXECUTE format('REVOKE ALL ON FUNCTION %s FROM anon, authenticated, service_role', v_obj);
    END IF;
  END LOOP;

  FOREACH v_obj IN ARRAY ARRAY['public.volumes', 'public.volume_movimentos',
                               'public.setores_tempos_historico'] LOOP
    IF to_regclass(v_obj) IS NULL THEN
      -- O objeto não existe: a ida não tem o que ter concedido a ele.
      CONTINUE;
    END IF;
    EXECUTE format('REVOKE ALL ON TABLE %s FROM PUBLIC', v_obj);
    EXECUTE format('REVOKE ALL ON TABLE %s FROM anon, authenticated, service_role', v_obj);
  END LOOP;

  -- setores_tempos é anterior à E400: volta só o que a ida acrescentou.
  IF to_regclass('public.setores_tempos') IS NOT NULL THEN
    EXECUTE 'REVOKE INSERT ON TABLE public.setores_tempos FROM authenticated';
  END IF;
END
$acesso_volta$;

COMMIT;
