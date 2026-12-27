-- LOTE 8 - VINCULOS ENTRE TABELAS E INDICES DOS PAINEIS (F561, F564 e F242, que nunca foram ao banco)
--
-- Substitui 20261226101000, 20261229110000 (copia dela), 20261229180000 e 20270103100000,
-- arquivadas em _archived/2026-12-27-nunca-aplicadas.
--
-- O que muda em relacao as originais:
--   * NAO APAGA nada. A F561 apagava os vinculos de unidade de contas que nao existem mais (8 linhas
--     em 27/12/2026). Eles ficam; a chave vale so para vinculo novo (NOT VALID);
--   * apagar uma pessoa ou produto nao apaga nem limpa registro: as chaves recusam a exclusao. As
--     originais apagavam junto avisos, filtros e vinculos, e limpavam quem conferiu o lote;
--   * coluna que ja tem chave e pulada. `reorder_suggestions.product_id` ganharia uma segunda, e a
--     API recusa juntar duas tabelas quando ha dois caminhos entre elas;
--   * a regra de leitura dos avisos fica como esta: a de unidade ja garante o que a F564 repetia.
--
-- Nada e apagado. Idempotente. Volta: estado-anterior-estoki/volta-lote8.sql (coordenacao).
set local lock_timeout = '5s';

do $fks$
declare
  v_fks constant text[][] := array[
    ['notificacoes',            'user_id',             'auth.users'],
    ['locations',               'warehouse_id',        'public.armazens'],
    ['stock_movements',         'user_id',             'auth.users'],
    ['reorder_suggestions',     'supplier_id',         'public.suppliers'],
    ['stock_alerts',            'product_id',          'public.produtos'],
    ['tenant_members',          'user_id',             'auth.users'],
    ['agv_missions',            'order_id',            'public.orders'],
    ['aprovacoes_movimentacao', 'solicitante_id',      'auth.users'],
    ['aprovacoes_movimentacao', 'aprovador_id',        'auth.users'],
    ['checkpoints_zona',        'operador_id',         'auth.users'],
    ['custodia_transferencias', 'operador_origem_id',  'auth.users'],
    ['custodia_transferencias', 'operador_destino_id', 'auth.users'],
    ['ocorrencias_perda',       'ultimo_operador_id',  'auth.users'],
    ['saved_filters',           'user_id',             'auth.users'],
    ['query_telemetry',         'user_id',             'auth.users'],
    ['lotes',                   'conferido_por',       'auth.users']
  ];
  v_tab regclass;
  v_nome text;
  v_orfaos bigint;
  i int;
begin
  for i in 1 .. array_length(v_fks, 1) loop
    v_tab := ('public.' || v_fks[i][1])::regclass;
    v_nome := v_fks[i][1] || '_' || v_fks[i][2] || '_fkey';
    if not exists (
      select 1 from pg_constraint c
        join pg_attribute a on a.attrelid = c.conrelid and a.attname = v_fks[i][2]
       where c.contype = 'f' and c.conrelid = v_tab and c.conkey = array[a.attnum]
    ) then
      execute format('alter table %s add constraint %I foreign key (%I) references %s (id) not valid',
                     v_tab, v_nome, v_fks[i][2], v_fks[i][3]);
    end if;
    -- Chave sem indice de apoio obriga a varrer a tabela a cada exclusao no outro lado.
    if not exists (
      select 1 from pg_index x
        join pg_attribute a on a.attrelid = x.indrelid and a.attname = v_fks[i][2]
       where x.indrelid = v_tab and x.indisvalid and x.indpred is null and x.indkey[0] = a.attnum
    ) then
      execute format('create index if not exists %I on %s (%I)',
                     'idx_' || v_fks[i][1] || '_' || v_fks[i][2], v_tab, v_fks[i][2]);
    end if;
    -- Valida so onde nao ha linha antiga apontando para o vazio.
    if exists (select 1 from pg_constraint where conrelid = v_tab and conname = v_nome and not convalidated) then
      execute format('select count(*) from %s t where t.%I is not null and not exists (select 1 from %s p where p.id = t.%I)',
                     v_tab, v_fks[i][2], v_fks[i][3], v_fks[i][2]) into v_orfaos;
      if v_orfaos = 0 then
        execute format('alter table %s validate constraint %I', v_tab, v_nome);
      else
        raise notice 'F561: %.% tem % linha(s) antiga(s) sem par; a chave vale so para linha nova',
          v_fks[i][1], v_fks[i][2], v_orfaos;
      end if;
    end if;
  end loop;
end
$fks$;

-- Indices dos paineis ao vivo (filtro por unidade e dia, mais novo primeiro) ---------------------
CREATE INDEX IF NOT EXISTS idx_eventos_picking_tenant_data_inicio
  ON public.eventos_picking USING btree (tenant_id, data_inicio DESC);

CREATE INDEX IF NOT EXISTS idx_eventos_triagem_tenant_data_inicio
  ON public.eventos_triagem USING btree (tenant_id, data_inicio DESC);

CREATE INDEX IF NOT EXISTS idx_metricas_operacionais_tenant_data
  ON public.metricas_operacionais USING btree (tenant_id, data DESC);

COMMENT ON INDEX public.idx_eventos_picking_tenant_data_inicio IS
  'F242: dashboards de picking filtram por data_inicio >= hoje e ordenam desc';
COMMENT ON INDEX public.idx_eventos_triagem_tenant_data_inicio IS
  'F242: dashboards de triagem filtram por data_inicio >= hoje e ordenam desc';
COMMENT ON INDEX public.idx_metricas_operacionais_tenant_data IS
  'F242: KPIs operacionais filtram por data >= inicio e ordenam desc';
