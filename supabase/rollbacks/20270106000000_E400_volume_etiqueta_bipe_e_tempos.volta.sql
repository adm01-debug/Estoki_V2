-- Volta da 20270106000000_E400_volume_etiqueta_bipe_e_tempos.sql
-- Desfaz apenas o que a migration acrescentou: o isolamento por tenant das quatro tabelas.
-- As tabelas e o que estava nelas NAO sao apagados (nenhum dado se perde).

-- 1. Isolamento restritivo sai; as policies anteriores (volumes_select, volumes_write,
--    volume_movimentos_select, volume_movimentos_insert, setores_tempos_select,
--    setores_tempos_update, setores_tempos_hist_select) ficam como estavam.
DROP POLICY IF EXISTS tenant_isolation ON public.volumes;
DROP POLICY IF EXISTS tenant_isolation ON public.volume_movimentos;
DROP POLICY IF EXISTS tenant_isolation ON public.setores_tempos;
DROP POLICY IF EXISTS tenant_isolation ON public.setores_tempos_historico;

-- 2. Colunas e indices novos das tabelas de tempo.
DROP INDEX IF EXISTS public.setores_tempos_tenant_idx;
DROP INDEX IF EXISTS public.setores_tempos_historico_tenant_idx;
ALTER TABLE public.setores_tempos DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE public.setores_tempos_historico DROP COLUMN IF EXISTS tenant_id;

-- 3. Nas tabelas que ja tinham tenant_id (volumes, volume_movimentos) a coluna e mantida:
--    a migration nao a criou com dado novo e apaga-la quebraria referencias do resto do sistema.
