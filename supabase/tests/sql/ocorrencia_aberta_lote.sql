-- Corrente "lote divergente" (20261224150000_INTEG_ocorrencia_aberta_publica.sql):
-- o recebimento que fecha com falta publica `ocorrencia.aberta` pela chave do lote,
-- e o lote sem falta nao retem nada. Depende da fixture de precedentes.sql.

-- 1. Lote com falta depois do recebimento -> publica pela chave do lote -----------
update public.lotes set quantidade_atual = 7 where id = '44444444-4444-4444-4444-444444444444';
select public.publicar_ocorrencia_aberta('44444444-4444-4444-4444-444444444444');

select ok(6, 'divergencia do lote publica com chave do lote e quantidade positiva',
  (select (dados ->> 'quantidade_divergente')::numeric = 3
      and dados ->> 'ocorrencia_id' = '44444444-4444-4444-4444-444444444444'
     from public.outbox
    where chave_unica = 'ocorrencia:lote:44444444-4444-4444-4444-444444444444'));

-- 2. Lote COM ids mas sem falta de quantidade -> nao retem nada --------------------
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id,
                          supply_pedido_compra_id, champions_item_id)
values ('88888888-8888-8888-8888-888888888888', '33333333-3333-3333-3333-333333333333',
        'L-OC-3', 5, 5, 5, 'divergencia', '11111111-1111-1111-1111-111111111111',
        'ped-2', 'ci-2')
  on conflict (id) do nothing;
select public.publicar_ocorrencia_aberta('88888888-8888-8888-8888-888888888888');

select ok(7, 'lote sem falta de quantidade nao publica',
  (select count(*) from public.outbox
    where chave_unica = 'ocorrencia:lote:88888888-8888-8888-8888-888888888888') = 0
  and exists (select 1 from public.evento_publicacao_falha
               where chave_negocio = 'ocorrencia:lote:88888888-8888-8888-8888-888888888888'
                 and motivo like 'sem_divergencia%'));

-- 3. Quem nao e service_role nao chama as publicadoras ----------------------------
select ok(8, 'authenticated nao executa as publicadoras',
  not has_function_privilege('authenticated',
    'public.publicar_ocorrencia_aberta_da_ocorrencia(uuid)', 'execute')
  and not has_function_privilege('authenticated',
    'public.publicar_ocorrencia_aberta(uuid)', 'execute'));

select ok(9, 'service_role executa as duas publicadoras',
  has_function_privilege('service_role',
    'public.publicar_ocorrencia_aberta_da_ocorrencia(uuid)', 'execute')
  and has_function_privilege('service_role',
    'public.publicar_ocorrencia_aberta(uuid)', 'execute'));

\echo 'PROVA DE ocorrencia.aberta: 9/9'