-- E265 (teste): reprocessar a entrada roda o tratador de verdade.
-- Roda em banco descartavel depois das migracoes do kit e do E265.
begin;

-- Helper do ensaio: levanta excecao quando falha.
create or replace function public.ok(n int, descricao text, condicao boolean) returns void
language plpgsql as $f$
begin
  if condicao then raise notice 'OK [%] %', n, descricao;
  else raise exception 'FALHOU [%] %', n, descricao; end if;
end
$f$;

-- Limpeza: o teste pode rodar mais de uma vez no mesmo banco.
delete from public.produtos where sku = 'SKU-E265-AINDA-NAO-EXISTE';
delete from public.evento_inbox_erros where evento_id in (
  'bbbbbbbb-0000-0000-0000-00000000f001', 'bbbbbbbb-0000-0000-0000-00000000f002',
  'bbbbbbbb-0000-0000-0000-00000000f003');
delete from public.evento_inbox where evento_id in (
  'bbbbbbbb-0000-0000-0000-00000000f001', 'bbbbbbbb-0000-0000-0000-00000000f002',
  'bbbbbbbb-0000-0000-0000-00000000f003');
delete from public.lotes where supply_pedido_compra_id in ('OC-E265-REPROC', 'OC-E265-REPROC2');
delete from public.produtos where sku = 'SKU-E265-REPROC';

-- Tenant do ensaio: sem ele o produto nasce com tenant_id nulo e a OC nao acha o SKU.
insert into public.tenants (id, nome, slug)
values ('e265e265-0000-0000-0000-000000000000', 'Tenant do teste E265', 'teste-e265')
on conflict (id) do nothing;

insert into public.produtos (sku, nome, tenant_id)
select 'SKU-E265-REPROC', 'Produto do teste E265', 'e265e265-0000-0000-0000-000000000000'::uuid;

select ok(1, 'gatilho vale em INSERT e em UPDATE da coluna processado_em',
  exists (
    select 1 from pg_trigger g
     where g.tgrelid = 'public.evento_inbox'::regclass
       and g.tgname = 'trg_evento_inbox_processar'
       and (g.tgtype & 4) > 0      -- INSERT
       and (g.tgtype & 16) > 0     -- UPDATE
       and g.tgattr::text <> ''    -- so na coluna processado_em
  ));

-- 2. Primeira tentativa falha (SKU fora do cadastro): erro aberto, sem carimbo.
select public.eventos_receber(
  'bbbbbbbb-0000-0000-0000-00000000f001', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"OC-E265-REPROC","singu_fornecedor_id":"forn-e265"}'::jsonb,
  '{"numero":"OC-E265-REPROC","previsao_chegada":"2027-02-01",
    "itens":[{"quantidade":3,"sku":"SKU-E265-AINDA-NAO-EXISTE"}]}'::jsonb);

select ok(2, 'falha deixa o evento sem carimbo e o erro aberto',
  (select processado_em is null from public.evento_inbox
    where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f001')
  and (select resolvido_em is null and erro like '%SKU SKU-E265-AINDA-NAO-EXISTE%'
         from public.evento_inbox_erros
        where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f001'));

-- 3. Causa resolvida (produto cadastrado) e reprocessamento: tem de rodar.
create temp table prova_ante (passo text primary key, n int);
insert into prova_ante select 'antes', tentativas from public.evento_inbox_erros
 where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f001';
-- Resolve a causa: cadastra o SKU que faltava.
insert into public.produtos (sku, nome, tenant_id)
select 'SKU-E265-AINDA-NAO-EXISTE', 'Produto do item da OC', 'e265e265-0000-0000-0000-000000000000'::uuid;

select public.eventos_reprocessar_entrada('bbbbbbbb-0000-0000-0000-00000000f001');

select ok(3, 'reprocessar com a causa resolvida carimba o evento',
  (select processado_em is not null from public.evento_inbox
    where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f001'));

select ok(4, 'reprocessar cria o lote previsto da OC',
  exists (select 1 from public.lotes
           where supply_pedido_compra_id = 'OC-E265-REPROC'
             and numero_lote = 'OC-E265-REPROC-1'
             and status = 'aguardando'
             and quantidade_pedida = 3));

select ok(5, 'erro antigo fica resolvido e a tentativa NAO sobe',
  (select resolvido_em is not null
          and tentativas = (select n from prova_ante where passo = 'antes')
     from public.evento_inbox_erros
    where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f001'));

-- 6. O carimbo escrito pelo tratador nao pode disparar processamento de novo.
select public.eventos_reprocessar_entrada('bbbbbbbb-0000-0000-0000-00000000f001');
select ok(6, 'reprocessar evento ja processado nao duplica lote nem tentativa',
  (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'OC-E265-REPROC')
  and (select tentativas = (select n from prova_ante where passo = 'antes')
         from public.evento_inbox_erros
        where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f001'));

-- 7. Falha continua falhando depois da correcao (nao vira carimbo em falso).
select public.eventos_receber(
  'bbbbbbbb-0000-0000-0000-00000000f002', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"OC-E265-REPROC2","singu_fornecedor_id":"forn-e265"}'::jsonb,
  '{"numero":"OC-E265-REPROC2","previsao_chegada":"2027-02-01",
    "itens":[{"quantidade":1,"sku":"SKU-E265-NAO-CADASTRADO"}]}'::jsonb);
select public.eventos_reprocessar_entrada('bbbbbbbb-0000-0000-0000-00000000f002');
select ok(7, 'reprocessar com a causa ainda la: segue sem carimbo e soma tentativa',
  (select processado_em is null from public.evento_inbox
    where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f002')
  and (select resolvido_em is null and tentativas >= 2
         from public.evento_inbox_erros
        where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f002'));

-- 8. Origem recusada continua recusada (a correcao nao afrouxa a porta).
select public.eventos_receber(
  'bbbbbbbb-0000-0000-0000-00000000f003', 'compra.emitida', 'outro-sistema', now(),
  '{"singu_fornecedor_id":"forn-e265"}'::jsonb, '{"numero":"OC-X"}'::jsonb);
select ok(8, 'origem nao aceita segue recusada',
  (select processado_em is null from public.evento_inbox
    where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f003')
  and (select erro like '%origem não aceita%' from public.evento_inbox_erros
        where evento_id = 'bbbbbbbb-0000-0000-0000-00000000f003'));

rollback;