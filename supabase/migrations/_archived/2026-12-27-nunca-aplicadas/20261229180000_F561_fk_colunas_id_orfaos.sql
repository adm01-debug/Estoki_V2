-- F561 — colunas *_id sem FOREIGN KEY apesar de a tabela-alvo existir.
--
-- Sem FK o Postgres nao bloqueia id invalido nem orfao, e o PostgREST nao consegue fazer
-- embed (select aninhado) por essa relacao. Ja quebrou feature uma vez neste repo
-- (20261121170237, "Reativa o embed do PostgREST no reorder-check").
--
-- Estado medido no baseline (00000000000000_baseline_public.sql), das 19 do achado:
--   ja tinham FK -> orders.cliente_id, purchase_orders.supplier_id, agv_missions.device_id
--   nao existem  -> pick_orders.order_id, putaway_orders.receiving_id (tabelas nao criadas)
--   corrigidas aqui: as 16 restantes abaixo.
--
-- Orfaos medidos em producao (somente leitura, via PostgREST) antes de escrever:
--   notificacoes.user_id            18 preenchidos, 0 orfao
--   locations.warehouse_id           0 preenchidos, 0 orfao
--   stock_movements.user_id          0 preenchidos, 0 orfao
--   reorder_suggestions.product_id  10 preenchidos, 0 orfao
--   reorder_suggestions.supplier_id  0 preenchidos, 0 orfao
--   stock_alerts.product_id          0 preenchidos, 0 orfao
--   agv_missions.order_id            0 preenchidos, 0 orfao
--   aprovacoes_movimentacao.solicitante_id  25 preenchidos, 0 orfao
--   aprovacoes_movimentacao.aprovador_id    16 preenchidos, 0 orfao
--   checkpoints_zona.operador_id            24 preenchidos, 0 orfao
--   custodia_transferencias.operador_origem_id  30 preenchidos, 0 orfao
--   custodia_transferencias.operador_destino_id 30 preenchidos, 0 orfao
--   ocorrencias_perda.ultimo_operador_id     0 preenchidos, 0 orfao
--   saved_filters.user_id                    0 preenchidos, 0 orfao
--   query_telemetry.user_id                  0 preenchidos, 0 orfao
--   lotes.conferido_por                      0 preenchidos, 0 orfao
--   tenant_members.user_id          16 preenchidos, 9 sem usuario valido  <-- ver abaixo
--
-- tenant_members e o unico caso com dado sujo: dos 9 ids sem profiles, 8 nem existem mais
-- como usuario (auth devolve 404 — membro de tenant de conta apagada) e 1 e usuario real
-- (e2e@promobrindes.com.br) que ficou sem profile. A FK aponta para auth.users, que e a
-- relacao real do dominio, e a membership orfa e removida antes de validar: ela referencia
-- usuario inexistente e nunca poderia autenticar. O usuario real permanece.

-- ---------- ajuda: cria a FK so se ela ainda nao existir ----------
DO $fks$
DECLARE
  -- (tabela, coluna, tabela alvo, acao no delete)
  v_fks text[][] := ARRAY[
    ['notificacoes',            'user_id',              'auth.users',            'CASCADE'],
    ['locations',               'warehouse_id',         'public.armazens',       'SET NULL'],
    ['stock_movements',         'user_id',              'auth.users',            'SET NULL'],
    ['reorder_suggestions',     'product_id',           'public.produtos',       'SET NULL'],
    ['reorder_suggestions',     'supplier_id',          'public.suppliers',      'SET NULL'],
    ['stock_alerts',            'product_id',           'public.produtos',       'CASCADE'],
    ['tenant_members',          'user_id',              'auth.users',            'CASCADE'],
    ['agv_missions',            'order_id',             'public.orders',         'SET NULL'],
    ['aprovacoes_movimentacao', 'solicitante_id',       'auth.users',            'RESTRICT'],
    ['aprovacoes_movimentacao', 'aprovador_id',         'auth.users',            'SET NULL'],
    ['checkpoints_zona',        'operador_id',          'auth.users',            'RESTRICT'],
    ['custodia_transferencias', 'operador_origem_id',   'auth.users',            'RESTRICT'],
    ['custodia_transferencias', 'operador_destino_id',  'auth.users',            'RESTRICT'],
    ['ocorrencias_perda',       'ultimo_operador_id',   'auth.users',            'SET NULL'],
    ['saved_filters',           'user_id',              'auth.users',            'CASCADE'],
    ['query_telemetry',         'user_id',              'auth.users',            'SET NULL'],
    ['lotes',                   'conferido_por',        'auth.users',            'SET NULL']
  ];
  v_nome text;
  i int;
  v_removidas int;
BEGIN
  -- tenant_members: limpa membership que aponta para usuario inexistente. Sem isso a
  -- constraint nao pode ser validada, e manter a linha nao serve para nada (nao ha quem
  -- autentique com esse id).
  DELETE FROM public.tenant_members tm
   WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = tm.user_id);
  GET DIAGNOSTICS v_removidas = ROW_COUNT;
  RAISE NOTICE 'F561: % membership(s) de tenant removida(s) por apontar para usuario inexistente', v_removidas;

  FOR i IN 1 .. array_length(v_fks, 1) LOOP
    v_nome := 'fk_' || v_fks[i][1] || '_' || v_fks[i][2];

    IF EXISTS (
      SELECT 1
        FROM pg_constraint c
        JOIN pg_class t ON t.oid = c.conrelid
       WHERE c.contype = 'f'
         AND c.conname = v_nome
         AND t.relname = v_fks[i][1]
    ) THEN
      CONTINUE;
    END IF;

    EXECUTE format(
      'ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %s(id) ON DELETE %s NOT VALID',
      v_fks[i][1], v_nome, v_fks[i][2], v_fks[i][3], v_fks[i][4]
    );
    EXECUTE format('ALTER TABLE public.%I VALIDATE CONSTRAINT %I', v_fks[i][1], v_nome);
  END LOOP;
END
$fks$;

-- Prova: nenhuma das 16 colunas fica sem FK e todas estao validadas (convalidated).
DO $prova$
DECLARE
  v_falta text;
BEGIN
  SELECT string_agg(esperado.t || '.' || esperado.c, ', ') INTO v_falta
    FROM (VALUES
      ('notificacoes','user_id'),
      ('locations','warehouse_id'),
      ('stock_movements','user_id'),
      ('reorder_suggestions','product_id'),
      ('reorder_suggestions','supplier_id'),
      ('stock_alerts','product_id'),
      ('tenant_members','user_id'),
      ('agv_missions','order_id'),
      ('aprovacoes_movimentacao','solicitante_id'),
      ('aprovacoes_movimentacao','aprovador_id'),
      ('checkpoints_zona','operador_id'),
      ('custodia_transferencias','operador_origem_id'),
      ('custodia_transferencias','operador_destino_id'),
      ('ocorrencias_perda','ultimo_operador_id'),
      ('saved_filters','user_id'),
      ('query_telemetry','user_id'),
      ('lotes','conferido_por')
    ) AS esperado(t, c)
   WHERE NOT EXISTS (
     SELECT 1
       FROM pg_constraint c
       JOIN pg_class t ON t.oid = c.conrelid
       JOIN pg_class alvo ON alvo.oid = c.confrelid
      WHERE c.contype = 'f'
        AND t.relname = esperado.t
        AND c.conname = 'fk_' || esperado.t || '_' || esperado.c
        AND c.convalidated
   );

  IF v_falta IS NOT NULL THEN
    RAISE EXCEPTION 'F561: FK faltando ou nao validada em: %', v_falta;
  END IF;

  IF EXISTS (SELECT 1 FROM public.tenant_members tm WHERE NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id = tm.user_id)) THEN
    RAISE EXCEPTION 'F561: sobrou membership de tenant sem usuario';
  END IF;
END
$prova$;