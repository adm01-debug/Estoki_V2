-- Corrente "perda nao prevista" (20261224151000_INTEG_ocorrencia_aberta_da_ocorrencia.sql):
-- a perda/avaria registrada depois da conferencia publica `ocorrencia.aberta` pela
-- chave da ocorrencia. Roda depois de precedentes.sql.


-- 1. A perda nasce depois da conferencia -> publica pela chave da ocorrencia -----
insert into public.ocorrencias_perda (id, codigo, tipo, produto_id, lote_id, quantidade,
                                      zona_detectada, parecer, reportado_por, tenant_id)
values ('55555555-5555-5555-5555-555555555555', 'OC-1-A', 'avaria',
        '33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444',
        3, 'triagem', 'embalagem amassada', '22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111');

select ok(1, 'perda depois da conferencia publica ocorrencia.aberta',
  (select count(*) from public.outbox
    where tipo = 'ocorrencia.aberta'
      and chave_unica = 'ocorrencia:55555555-5555-5555-5555-555555555555') = 1);

select ok(2, 'envelope leva os ids obrigatorios e a quantidade da ocorrencia',
  (select ids ->> 'supply_pedido_compra_id' = 'ped-1'
      and ids ->> 'champions_item_id' = 'ci-1'
      and (dados ->> 'quantidade_divergente')::numeric = 3
      and dados ->> 'ocorrencia_id' = '55555555-5555-5555-5555-555555555555'
      and dados ->> 'motivo' like 'avaria%'
     from public.outbox
    where chave_unica = 'ocorrencia:55555555-5555-5555-5555-555555555555'));

select ok(3, 'a entrega vai so para o destino supply',
  (select array_agg(distinct destino) from public.outbox_entregas e
     join public.outbox o on o.evento_id = e.evento_id
    where o.chave_unica = 'ocorrencia:55555555-5555-5555-5555-555555555555') = array['supply']);

-- 2. Republicar a mesma ocorrencia nao duplica evento nem entrega -----------------
-- 3. Perda em lote sem os ids da corrente -> explica e nao publica --------------
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          status, tenant_id)
values ('66666666-6666-6666-6666-666666666666', '33333333-3333-3333-3333-333333333333',
        'L-OC-2', 5, 5, 'conferido', '11111111-1111-1111-1111-111111111111')
  on conflict (id) do nothing;

insert into public.ocorrencias_perda (id, codigo, tipo, produto_id, lote_id, quantidade,
                                      reportado_por, tenant_id)
values ('77777777-7777-7777-7777-777777777777', 'OC-2-A', 'perda',
        '33333333-3333-3333-3333-333333333333', '66666666-6666-6666-6666-666666666666',
        1, '22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111');

select ok(4, 'perda em lote sem ids nao publica e explica em evento_publicacao_falha',
  (select count(*) from public.outbox
    where chave_unica = 'ocorrencia:77777777-7777-7777-7777-777777777777') = 0
  and exists (select 1 from public.evento_publicacao_falha
               where chave_negocio = 'ocorrencia:77777777-7777-7777-7777-777777777777'
                 and motivo like 'sem_ids:%'));

-- 4. Nenhuma retencao indevida: lote completo e sem falta nao publica ------------
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id,
                          supply_pedido_compra_id, champions_item_id)
values ('88888888-8888-8888-8888-888888888888', '33333333-3333-3333-3333-333333333333',
        'L-OC-3', 5, 5, 5, 'divergencia', '11111111-1111-1111-1111-111111111111',
        'ped-2', 'ci-2')
  on conflict (id) do nothing;
select public.publicar_ocorrencia_aberta('88888888-8888-8888-8888-888888888888');

select ok(5, 'lote sem falta de quantidade nao publica',
  (select count(*) from public.outbox
    where chave_unica = 'ocorrencia:lote:88888888-8888-8888-8888-888888888888') = 0
  and exists (select 1 from public.evento_publicacao_falha
               where chave_negocio = 'ocorrencia:lote:88888888-8888-8888-8888-888888888888'
                 and motivo like 'sem_divergencia%'));
