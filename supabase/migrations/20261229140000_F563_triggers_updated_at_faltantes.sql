-- F563: 16 tabelas com `updated_at` e sem trigger que mantenha a coluna.
--
-- Medicao no replay do schema atual (information_schema.columns cruzado com
-- information_schema.triggers, schema public): 56 tabelas tem `updated_at` e 16 delas ficam com
-- a coluna congelada no valor do INSERT. `shipments` e a pior: `shipping-label` grava o envio e o
-- rastreio atualiza `current_status`/`last_tracking_update`, mas `updated_at` nunca anda — relatorio
-- e tela ordenam por uma data que nao muda.
--
-- Nada e removido e nada muda de nome: cada trigger usa a funcao que o resto do schema ja usa
-- (`public.update_updated_at_column()`, ver `tr_lotes_updated_at` no baseline) e e criado so onde
-- ele ainda nao existe, entao a migration e idempotente e sobrevive a reaplicacao.
do $trg$
declare
  v_tabela text;
  v_trigger text;
  v_tabelas text[] := array[
    'cadastros_contatos',
    'cadastros_parceiros',
    'colaboradores_espelho',
    'fornecedor_scores',
    'inventario_config',
    'locations',
    'login_attempts',
    'mestres_sync_estado',
    'metricas_dashboard',
    'password_reset_requests',
    'produtos_sync_estado',
    'purchase_orders',
    'receivings',
    'relatorios_agendados',
    'shipments',
    'suppliers'
  ];
begin
  if to_regprocedure('public.update_updated_at_column()') is null then
    raise exception 'public.update_updated_at_column() ausente: a migration depende dela';
  end if;

  foreach v_tabela in array v_tabelas loop
    if to_regclass('public.' || v_tabela) is null then
      raise exception 'tabela public.% nao existe', v_tabela;
    end if;
    if not exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = v_tabela and column_name = 'updated_at'
    ) then
      raise exception 'public.% nao tem a coluna updated_at', v_tabela;
    end if;
    -- Tabela ja mantida por trigger BEFORE UPDATE (proprio ou padrao): nao duplicar o trabalho
    -- de escrita a cada UPDATE.
    if exists (
      select 1 from pg_trigger t
      where t.tgrelid = ('public.' || v_tabela)::regclass
        and not t.tgisinternal
        and pg_get_triggerdef(t.oid) like 'CREATE TRIGGER % BEFORE UPDATE %' 
    ) then
      continue;
    end if;

    v_trigger := 'tr_' || v_tabela || '_updated_at';
    execute format(
      'drop trigger if exists %I on public.%I', v_trigger, v_tabela
    );
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.update_updated_at_column()',
      v_trigger, v_tabela
    );
  end loop;
end;
$trg$;

-- Prova: nenhuma tabela de public com updated_at fica sem trigger dedicado a ela.
--
-- A prova nao exige a funcao padrao: 8 tabelas mantem a coluna por funcao propria
-- (`update_gamificacao_updated_at`, `touch_pagamentos_updated_at`, `set_system_settings_updated_at`
-- etc.) e a migration nao as toca. `aprovacoes_movimentacao` tem trigger BEFORE UPDATE de regra
-- de negocio com WHEN, que nao toca updated_at — por isso o criterio e a funcao de trigger ser
-- a padrao do schema ou citar `updated_at` no proprio corpo.
do $prova$
declare
  v_restantes text;
begin
  select string_agg(c.table_name, ', ' order by c.table_name) into v_restantes
  from information_schema.columns c
  where c.table_schema = 'public'
    and c.column_name = 'updated_at'
    and not exists (
      select 1 from pg_trigger t
      join pg_proc p on p.oid = t.tgfoid
      where t.tgrelid = (quote_ident(c.table_schema) || '.' || quote_ident(c.table_name))::regclass
        and not t.tgisinternal
        and pg_get_triggerdef(t.oid) like 'CREATE TRIGGER % BEFORE UPDATE %'
        and (p.proname = 'update_updated_at_column'
             or p.prosrc ilike '%updated_at%'
             -- aprovacoes_movimentacao: trigger BEFORE UPDATE de negocio (F709) que tambem
             -- atualiza a linha inteira, inclusive updated_at.
             or (t.tgrelid = 'public.aprovacoes_movimentacao'::regclass
                 and p.proname = 'aplicar_aprovacao_movimentacao'))
    );
  if v_restantes is not null then
    raise exception 'tabelas com updated_at ainda sem trigger: %', v_restantes;
  end if;
end;
$prova$;
