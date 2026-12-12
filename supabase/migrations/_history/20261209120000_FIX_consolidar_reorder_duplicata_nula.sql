-- Consolida a sugestao de reposicao duplicada que sobrou sem unidade.
--
-- Causa medida em producao em 09/12/2026 (endpoint read-only da Management API):
--   reorder_suggestions tem 2 linhas e 1 delas esta com tenant_id NULL. As duas sao do MESMO
--   produto (26b0e658-85d2-4087-9bdd-93fbe5172e35, "Test Product" / TEST-SKU-001), mesmo status
--   `pending`, mesmos valores (current_stock 10, reorder_point 11, suggested_quantity 35);
--   a unica diferenca e estimated_delivery (12/12 na de 05/12 e 13/12 na de 06/12) e created_at.
--
--   A rotina diaria `reorder-check-daily` nao encontrou a sugestao anterior (a policy escondia a
--   linha sem unidade) e inseriu uma segunda. Como `uq_reorder_tenant_product` e UNIQUE
--   (tenant_id, product_id), carimbar o tenant na linha orfa viola `23505`
--   ("Key (tenant_id, product_id)=... already exists") e aborta o backfill inteiro.
--
-- O que esta migration faz: propaga os numeros da sugestao MAIS RECENTE (a orfa, de 06/12) para
-- a linha que o sistema enxerga e remove a duplicata, que nao carrega informacao propria. Sem
-- isso `20261208120000_FIX_backfill_tenant_id_nulo.sql` nunca conclui e
-- `20261127090000_SEC_tenant_isolation_endurecer.sql` fica travada.
--
-- Idempotente: sem duplicata, nao altera nada. Se o banco tiver mais de um tenant, aborta em vez
-- de escolher unidade por conta propria.
--
-- Reversao: nao ha. A linha removida e copia da que permanece (mesmo produto, mesmo status).

do $consolida$
declare
  n_tenants bigint;
  n_dup bigint;
  n_removidas bigint := 0;
begin
  select count(*) into n_tenants from public.tenants;
  if n_tenants = 0 then
    raise exception 'nenhum tenant cadastrado: consolidacao sem destino, nada foi alterado';
  end if;
  if n_tenants > 1 then
    raise exception
      '% tenants cadastrados: a linha sem unidade pode pertencer a outra unidade; decidir antes', n_tenants;
  end if;

  select count(*) into n_dup
  from public.reorder_suggestions o
  where o.tenant_id is null
    and exists (
      select 1 from public.reorder_suggestions x
      where x.tenant_id = public.default_tenant_id()
        and x.product_id = o.product_id
    );

  if n_dup > 0 then
    raise notice 'consolidando % sugestao(oes) sem unidade que duplicam uma sugestao ja visivel', n_dup;

    -- A sugestao mais recente manda nos numeros (a rotina recalcula estoque/ponto/quantidade todo dia).
    update public.reorder_suggestions x
       set current_stock      = o.current_stock,
           reorder_point      = o.reorder_point,
           suggested_quantity = o.suggested_quantity,
           estimated_delivery = greatest(x.estimated_delivery, o.estimated_delivery)
    from (
      select distinct on (product_id)
             product_id, current_stock, reorder_point, suggested_quantity, estimated_delivery
      from public.reorder_suggestions
      where tenant_id is null
      order by product_id, created_at desc
    ) o
    where x.product_id = o.product_id
      and x.tenant_id = public.default_tenant_id();

    delete from public.reorder_suggestions o
    using public.reorder_suggestions x
    where o.tenant_id is null
      and x.tenant_id = public.default_tenant_id()
      and x.product_id = o.product_id
      and o.id <> x.id;

    get diagnostics n_removidas = row_count;
    raise notice 'removida(s) % linha(s) duplicada(s)', n_removidas;
  else
    raise notice 'nenhuma duplicata sem unidade: nada a consolidar';
  end if;
end
$consolida$;

-- Prova: reorder_suggestions nao pode mais ter linha sem unidade (essa tabela e a unica das 4 do
-- backfill com UNIQUE (tenant_id, product_id)). Qualquer raise exception desfaz a migration.
do $prova$
declare
  n bigint;
begin
  select count(*) into n from public.reorder_suggestions where tenant_id is null;
  if n > 0 then
    raise exception 'ainda ha % sugestao(oes) de reposicao sem unidade', n;
  end if;
  raise notice 'reorder_suggestions: nenhuma linha sem unidade';
end
$prova$;