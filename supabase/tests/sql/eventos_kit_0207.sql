-- Prova da adocao do kit de eventos 0.20.7 (20261230100000_INTEG_promo_eventos_0207.sql).
-- Depende de precondicao.sql e precedentes.sql. Banco DESCARTAVEL.
--   psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/precondicao.sql \
--     -f supabase/tests/sql/precedentes.sql -f supabase/tests/sql/eventos_kit_0207.sql
-- Vale nos dois estados do banco: com e sem o modulo de tarefas do kit.

-- O retorno de cada chamada e guardado numa instrucao e conferido na seguinte: dentro
-- da MESMA instrucao a consulta nao enxerga o que a funcao acabou de gravar.
create temp table prova_ret (passo text primary key, v text);

-- ENTRADA ---------------------------------------------------------------------
-- Sem usuario na sessao: e assim que a edge `eventos-inbox` (service_role) chega.
select set_config('request.jwt.claims', '{}', false);

-- 1. compra.emitida do Supply vira lote previsto e o evento fica carimbado.
select ok(1, 'compra.emitida nova devolve true',
  public.eventos_receber('aaaaaaaa-0000-0000-0000-000000000001', 'compra.emitida', 'supply', now(),
    '{"supply_pedido_compra_id":"oc-kit-1","singu_fornecedor_id":"forn-kit-1"}'::jsonb,
    '{"numero":"OC-KIT-1","previsao_chegada":"2027-01-15","itens":[{"champions_item_id":"ci-kit-1","champions_pedido_id":"cp-kit-1","quantidade":12,"sku":"OC-1"}]}'::jsonb));
select ok(2, 'virou um lote aguardando, com os ids da corrente',
  (select count(*) = 1 and bool_and(l.status::text = 'aguardando') and bool_and(l.quantidade_pedida = 12)
      and bool_and(l.champions_item_id = 'ci-kit-1') and bool_and(l.singu_fornecedor_id = 'forn-kit-1')
     from public.lotes l where l.supply_pedido_compra_id = 'oc-kit-1'));
select ok(3, 'evento carimbado e sem erro',
  (select processado_em is not null from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-000000000001')
  and not exists (select 1 from public.evento_inbox_erros where evento_id = 'aaaaaaaa-0000-0000-0000-000000000001'));
insert into prova_ret select 'repetido', public.eventos_receber('aaaaaaaa-0000-0000-0000-000000000001', 'compra.emitida', 'supply', now(),
    '{"supply_pedido_compra_id":"oc-kit-1","singu_fornecedor_id":"forn-kit-1"}'::jsonb,
    '{"numero":"OC-KIT-1","previsao_chegada":"2027-01-15","itens":[{"champions_item_id":"ci-kit-1","champions_pedido_id":"cp-kit-1","quantidade":12,"sku":"OC-1"}]}'::jsonb)::text;
select ok(4, 'o mesmo evento de novo devolve false e nao duplica o lote',
  (select v = 'false' from prova_ret where passo = 'repetido')
  and (select count(*) from public.lotes where supply_pedido_compra_id = 'oc-kit-1') = 1);

-- 2. Origem que o Estoki nao aceita: evento guardado, erro aberto, sem carimbo.
select public.eventos_receber('aaaaaaaa-0000-0000-0000-000000000002', 'compra.emitida', 'outro-sistema', now(),
  '{"supply_pedido_compra_id":"oc-kit-2","singu_fornecedor_id":"forn-kit-1"}'::jsonb,
  '{"numero":"OC-KIT-2","previsao_chegada":"2027-01-15","itens":[{"champions_item_id":"ci-kit-2","champions_pedido_id":"cp-kit-2","quantidade":3,"sku":"OC-1"}]}'::jsonb);
select ok(5, 'origem nao aceita: erro aberto com a mesma mensagem de antes, sem carimbo e sem lote',
  (select processado_em is null from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-000000000002')
  and (select erro = 'compra.emitida de origem não aceita: outro-sistema' and resolvido_em is null
         from public.evento_inbox_erros where evento_id = 'aaaaaaaa-0000-0000-0000-000000000002')
  and not exists (select 1 from public.lotes where supply_pedido_compra_id = 'oc-kit-2'));

-- 3. Falha do dominio (SKU sem cadastro) sobe para o kit; reprocessar roda UMA vez.
--    (No recebimento o kit tenta pelo gatilho e pelo proprio eventos_receber: o
--    contador ja nasce em 2 quando falha. Por isso a prova mede a DIFERENCA.)
create temp table prova_tent (passo text primary key, n int);
select public.eventos_receber('aaaaaaaa-0000-0000-0000-000000000003', 'compra.emitida', 'promo_supply', now(),
  '{"supply_pedido_compra_id":"oc-kit-3","singu_fornecedor_id":"forn-kit-1"}'::jsonb,
  '{"numero":"OC-KIT-3","previsao_chegada":"2027-01-15","itens":[{"champions_item_id":"ci-kit-3","champions_pedido_id":"cp-kit-3","quantidade":4,"sku":"SKU-KIT-NOVO"}]}'::jsonb);
select ok(6, 'SKU sem cadastro: erro aberto com o motivo, sem carimbo',
  (select processado_em is null from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-000000000003')
  and (select erro like '%SKU SKU-KIT-NOVO não está cadastrado%' and resolvido_em is null
         from public.evento_inbox_erros where evento_id = 'aaaaaaaa-0000-0000-0000-000000000003'));
insert into prova_tent select 'recebido', tentativas from public.evento_inbox_erros
 where evento_id = 'aaaaaaaa-0000-0000-0000-000000000003';
insert into prova_ret select 'reprocessar_1', public.eventos_reprocessar_entrada('aaaaaaaa-0000-0000-0000-000000000003')::text;
select ok(7, 'reprocessar com a causa ainda la: devolve true (esta na inbox) e soma UMA tentativa',
  (select v = 'true' from prova_ret where passo = 'reprocessar_1')
  and (select tentativas = (select n + 1 from prova_tent where passo = 'recebido') and resolvido_em is null
         from public.evento_inbox_erros where evento_id = 'aaaaaaaa-0000-0000-0000-000000000003'));
insert into prova_ret select 'antiga_1', public.reprocessar_evento_recebido('aaaaaaaa-0000-0000-0000-000000000003')::text;
select ok(8, 'reprocessar_evento_recebido (funcao antiga) com a causa ainda la: false e mais UMA tentativa',
  (select v = 'false' from prova_ret where passo = 'antiga_1')
  and (select tentativas = (select n + 2 from prova_tent where passo = 'recebido')
         from public.evento_inbox_erros where evento_id = 'aaaaaaaa-0000-0000-0000-000000000003'));

select set_config('request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","tenant_id":"11111111-1111-1111-1111-111111111111"}', false);
insert into public.produtos (id, sku, nome, tenant_id) values
  ('33333333-3333-3333-3333-33333333aaaa', 'SKU-KIT-NOVO', 'Produto cadastrado depois',
   '11111111-1111-1111-1111-111111111111');
do $$
begin
  perform public.reprocessar_evento_recebido('aaaaaaaa-0000-0000-0000-000000000003');
  raise exception 'FALHOU [9] reprocessar_evento_recebido aceitou sessao de usuario';
exception when insufficient_privilege then
  raise notice 'ok 9 reprocessar_evento_recebido recusa sessao de usuario (42501)';
end $$;
select set_config('request.jwt.claims', '{}', false);

insert into prova_ret select 'antiga_2', public.reprocessar_evento_recebido('aaaaaaaa-0000-0000-0000-000000000003')::text;
select ok(10, 'causa corrigida: reprocessar_evento_recebido devolve true, cria o lote e resolve o erro',
  (select v = 'true' from prova_ret where passo = 'antiga_2')
  and (select processado_em is not null from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-000000000003')
  and (select resolvido_em is not null and tentativas = (select n + 2 from prova_tent where passo = 'recebido')
         from public.evento_inbox_erros where evento_id = 'aaaaaaaa-0000-0000-0000-000000000003')
  and (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'oc-kit-3' and status::text = 'aguardando'));
insert into prova_ret select 'antiga_3', (public.processar_evento_recebido('aaaaaaaa-0000-0000-0000-000000000003')
                                           or public.reprocessar_evento_recebido('aaaaaaaa-0000-0000-0000-000000000003'))::text;
select ok(11, 'evento ja processado: as duas funcoes antigas devolvem false e nada muda',
  (select v = 'false' from prova_ret where passo = 'antiga_3')
  and (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'oc-kit-3'));
insert into prova_ret select 'reprocessar_2', public.eventos_reprocessar_entrada('aaaaaaaa-0000-0000-0000-000000000003')::text;
insert into prova_ret select 'reprocessar_fora', public.eventos_reprocessar_entrada('aaaaaaaa-0000-0000-0000-00000000ffff')::text;
select ok(12, 'eventos_reprocessar_entrada em evento processado roda de novo e nao duplica o lote; fora da inbox devolve false',
  (select v = 'true' from prova_ret where passo = 'reprocessar_2')
  and (select processado_em is not null from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-000000000003')
  and (select count(*) = 1 from public.lotes where supply_pedido_compra_id = 'oc-kit-3')
  and (select v = 'false' from prova_ret where passo = 'reprocessar_fora'));

-- 4. Tipo que ninguem trata: erro aberto e visivel (antes ficava parado em silencio).
-- Com o modulo de tarefas (20270105190000) o motivo passa a ser `sem_tratador`, no lugar do erro.
select public.eventos_receber('aaaaaaaa-0000-0000-0000-000000000004', 'assunto.desconhecido', 'supply', now(),
  '{}'::jsonb, '{"qualquer":"coisa"}'::jsonb);
select ok(13, 'tipo desconhecido: sem carimbo, com erro aberto ou motivo sem_tratador',
  (select processado_em is null from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-000000000004')
  and (exists (select 1 from public.evento_inbox_erros
                where evento_id = 'aaaaaaaa-0000-0000-0000-000000000004'
                  and erro = 'tipo_nao_tratado: assunto.desconhecido' and resolvido_em is null)
       or (select to_jsonb(i) ->> 'motivo' = 'sem_tratador' from public.evento_inbox i
            where evento_id = 'aaaaaaaa-0000-0000-0000-000000000004')));
select ok(14, 'nenhum evento recebido aqui ficou sem carimbo E sem explicacao',
  not exists (select 1 from public.evento_inbox i
               where i.evento_id::text like 'aaaaaaaa-0000-0000-0000-%' and i.processado_em is null
                 and to_jsonb(i) ->> 'motivo' is distinct from 'sem_tratador'
                 and not exists (select 1 from public.evento_inbox_erros x
                                  where x.evento_id = i.evento_id and x.resolvido_em is null)));

-- 5. Teste de rota entra ja carimbado e nao passa por tratador nenhum.
select public.eventos_receber('aaaaaaaa-0000-0000-0000-000000000005', 'kit.rota.teste', 'supply', now(),
  '{"rota_teste_id":"aaaaaaaa-0000-0000-0000-000000000005"}'::jsonb, '{"destino":"estoki"}'::jsonb);
select ok(15, 'kit.rota.teste entra carimbado, sem erro, e aparece em evento_rota_entrada',
  (select processado_em is not null from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-000000000005')
  and not exists (select 1 from public.evento_inbox_erros where evento_id = 'aaaaaaaa-0000-0000-0000-000000000005')
  and (select testes_recebidos = 1 from public.evento_rota_entrada where origem = 'supply'));
-- Linha de teste gravada por fora do eventos_receber (carga manual): o gatilho carimba.
insert into public.evento_inbox (evento_id, tipo, origem, ocorrido_em)
values ('aaaaaaaa-0000-0000-0000-000000000006', 'kit.rota.teste', 'supply', now());
select ok(16, 'kit.rota.teste inserido por fora e carimbado pelo gatilho do kit',
  (select processado_em is not null from public.evento_inbox where evento_id = 'aaaaaaaa-0000-0000-0000-000000000006')
  and not exists (select 1 from public.evento_inbox_erros where evento_id = 'aaaaaaaa-0000-0000-0000-000000000006'));

-- SAIDA -----------------------------------------------------------------------
select set_config('request.jwt.claims',
  '{"sub":"22222222-2222-2222-2222-222222222222","tenant_id":"11111111-1111-1111-1111-111111111111"}', false);

-- Fatos de cada uma das 4 publicadoras, primeiro COM destino ativo.
create temp table prova_kit (rotulo text primary key, id uuid);

-- 6a. ocorrencia.aberta do lote (falta de quantidade).
update public.lotes set quantidade_atual = 7 where id = '44444444-4444-4444-4444-444444444444';
insert into prova_kit values ('ocorrencia_lote', public.publicar_ocorrencia_aberta('44444444-4444-4444-4444-444444444444'));
-- 6b. ocorrencia.aberta da perda registrada depois da conferencia (o gatilho ja publica).
insert into public.ocorrencias_perda (id, codigo, tipo, produto_id, lote_id, quantidade,
                                      zona_detectada, parecer, reportado_por, tenant_id)
values ('55555555-5555-5555-5555-5555555500a1', 'KIT-A1', 'avaria',
        '33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444',
        2, 'triagem', 'embalagem amassada', '22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111');
insert into prova_kit values ('ocorrencia_perda', public.publicar_ocorrencia_aberta_da_ocorrencia('55555555-5555-5555-5555-5555555500a1'));
-- 6c. recebimento.conferido (o gatilho ja publica quando a OC fecha).
insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id, supply_pedido_compra_id,
                          champions_pedido_id, champions_item_id)
values ('99999999-0000-0000-0000-0000000000a1', '33333333-3333-3333-3333-333333333333',
        'L-KIT-A1', 5, 5, 5, 'em_conferencia', '11111111-1111-1111-1111-111111111111', 'oc-kit-a1', 'cp-kit-a', 'ci-kit-a1');
update public.lotes set status = 'conferido', data_conferencia = now(), volumes_conferencia = '[{"id":1}]'
 where id = '99999999-0000-0000-0000-0000000000a1';
insert into prova_kit values ('recebimento', public.publicar_recebimento_conferido('99999999-0000-0000-0000-0000000000a1'));
-- 6d. triagem.ok.
insert into public.eventos_triagem (id, produto_id, lote_id, tenant_id, data_fim, resultado,
                                    quantidade_recebida, quantidade_aprovada, quantidade_liberada)
values ('77777777-0000-0000-0000-0000000000a1', '33333333-3333-3333-3333-333333333333',
        '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', now(),
        'aprovado', 5, 5, 5);
insert into prova_kit values ('triagem', public.publicar_triagem_ok('77777777-0000-0000-0000-0000000000a1'));

select ok(17, 'com destino ativo as 4 publicadoras devolvem o evento_id (uuid) do evento na outbox, com entrega',
  (select count(*) = 4 and bool_and(p.id is not null)
      and bool_and(exists (select 1 from public.outbox o where o.evento_id = p.id))
      and bool_and(exists (select 1 from public.outbox_entregas e where e.evento_id = p.id and e.status = 'pendente'))
     from prova_kit p));
select ok(18, 'os tipos e as chaves de negocio sao os de antes',
  (select array_agg(o.tipo || '|' || o.chave_unica order by p.rotulo) = array[
       'ocorrencia.aberta|ocorrencia:lote:44444444-4444-4444-4444-444444444444',
       'ocorrencia.aberta|ocorrencia:55555555-5555-5555-5555-5555555500a1',
       'recebimento.conferido|recebimento:99999999-0000-0000-0000-0000000000a1:conferido',
       'triagem.ok|triagem:77777777-0000-0000-0000-0000000000a1:v1']
     from prova_kit p join public.outbox o on o.evento_id = p.id));
insert into prova_ret select 'triagem_de_novo', public.publicar_triagem_ok('77777777-0000-0000-0000-0000000000a1')::text;
select ok(19, 'publicar de novo o mesmo fato devolve o mesmo evento_id e nao duplica',
  (select v from prova_ret where passo = 'triagem_de_novo') = (select id::text from prova_kit where rotulo = 'triagem')
  and (select count(*) = 1 from public.outbox where chave_unica = 'triagem:77777777-0000-0000-0000-0000000000a1:v1'));

-- 7. Destino desligado: devolve NULL, sem levantar, e a tentativa fica COM o conteudo.
update public.evento_destinos set ativo = false;
delete from prova_kit;

insert into public.lotes (id, produto_id, numero_lote, quantidade_inicial, quantidade_atual,
                          quantidade_pedida, status, tenant_id, supply_pedido_compra_id,
                          champions_pedido_id, champions_item_id)
values ('99999999-0000-0000-0000-0000000000b1', '33333333-3333-3333-3333-333333333333',
        'L-KIT-B1', 10, 6, 10, 'conferido', '11111111-1111-1111-1111-111111111111', 'oc-kit-b1', 'cp-kit-b', 'ci-kit-b1'),
       ('99999999-0000-0000-0000-0000000000b2', '33333333-3333-3333-3333-333333333333',
        'L-KIT-B2', 5, 5, 5, 'em_conferencia', '11111111-1111-1111-1111-111111111111', 'oc-kit-b2', 'cp-kit-b', 'ci-kit-b2');
insert into prova_kit values ('ocorrencia_lote', public.publicar_ocorrencia_aberta('99999999-0000-0000-0000-0000000000b1'));
insert into public.ocorrencias_perda (id, codigo, tipo, produto_id, lote_id, quantidade,
                                      zona_detectada, parecer, reportado_por, tenant_id)
values ('55555555-5555-5555-5555-5555555500b1', 'KIT-B1', 'avaria',
        '33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444',
        1, 'triagem', 'caixa molhada', '22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111');
insert into prova_kit values ('ocorrencia_perda', public.publicar_ocorrencia_aberta_da_ocorrencia('55555555-5555-5555-5555-5555555500b1'));
update public.lotes set status = 'conferido', data_conferencia = now(), volumes_conferencia = '[{"id":1}]'
 where id = '99999999-0000-0000-0000-0000000000b2';
insert into prova_kit values ('recebimento', public.publicar_recebimento_conferido('99999999-0000-0000-0000-0000000000b2'));
insert into public.eventos_triagem (id, produto_id, lote_id, tenant_id, data_fim, resultado,
                                    quantidade_recebida, quantidade_aprovada, quantidade_liberada)
values ('77777777-0000-0000-0000-0000000000b1', '33333333-3333-3333-3333-333333333333',
        '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', now(),
        'aprovado', 4, 4, 4);
insert into prova_kit values ('triagem', public.publicar_triagem_ok('77777777-0000-0000-0000-0000000000b1'));

select ok(20, 'sem destino ativo as 4 publicadoras devolvem NULL e nada entra na outbox',
  (select count(*) = 4 and bool_and(p.id is null) from prova_kit p)
  and not exists (select 1 from public.outbox o
                   where o.chave_unica in ('ocorrencia:lote:99999999-0000-0000-0000-0000000000b1',
                                           'ocorrencia:55555555-5555-5555-5555-5555555500b1',
                                           'recebimento:99999999-0000-0000-0000-0000000000b2:conferido',
                                           'triagem:77777777-0000-0000-0000-0000000000b1:v1')));
select ok(21, 'cada fato sem destino ficou registrado pelo kit COM dados e ids (republicavel)',
  (select count(distinct f.chave_negocio) = 4
      and bool_and(f.dados is not null and f.dados <> '{}'::jsonb)
      and bool_and(f.ids is not null and f.ids <> '{}'::jsonb)
      and bool_and(f.republicado_em is null)
     from public.evento_publicacao_falha f
    where f.motivo = 'sem_destino'
      and f.chave_negocio in ('ocorrencia:lote:99999999-0000-0000-0000-0000000000b1',
                              'ocorrencia:55555555-5555-5555-5555-5555555500b1',
                              'recebimento:99999999-0000-0000-0000-0000000000b2:conferido',
                              'triagem:77777777-0000-0000-0000-0000000000b1:v1')));
select ok(22, 'nenhuma tentativa virou erro sem conteudo (o defeito do cast para uuid)',
  not exists (select 1 from public.evento_publicacao_falha f where f.motivo like 'erro:%'));
select ok(23, 'a saude da fila mostra o que ficou sem destino',
  (select max(sem_destino) from public.evento_fila_saude)
    = (select count(*) from public.evento_publicacao_falha where motivo = 'sem_destino' and republicado_em is null)
  and (select quantidade >= 4 from public.evento_fila_motivos where motivo = 'sem_destino'));

-- 8. Destino religado: o que ficou sem destino volta para a fila pelo RPC do kit.
update public.evento_destinos set ativo = true;
insert into prova_ret select 'republicar', public.eventos_republicar_sem_destino()::text;
select ok(24, 'eventos_republicar_sem_destino devolve para a fila tudo o que estava parado',
  (select v::int from prova_ret where passo = 'republicar')
    = (select count(*) from public.evento_publicacao_falha where motivo = 'sem_destino' and republicado_em is not null)
  and (select v::int >= 4 from prova_ret where passo = 'republicar')
  and not exists (select 1 from public.evento_publicacao_falha where motivo = 'sem_destino' and republicado_em is null));
select ok(25, 'os 4 fatos estao na outbox, com o conteudo guardado e entrega pendente',
  (select count(*) = 4
      and bool_and(o.dados <> '{}'::jsonb and o.ids <> '{}'::jsonb)
      and bool_and(exists (select 1 from public.outbox_entregas e where e.evento_id = o.evento_id and e.status = 'pendente'))
     from public.outbox o
    where o.chave_unica in ('ocorrencia:lote:99999999-0000-0000-0000-0000000000b1',
                            'ocorrencia:55555555-5555-5555-5555-5555555500b1',
                            'recebimento:99999999-0000-0000-0000-0000000000b2:conferido',
                            'triagem:77777777-0000-0000-0000-0000000000b1:v1')));
insert into prova_ret select 'triagem_republicada', public.publicar_triagem_ok('77777777-0000-0000-0000-0000000000b1')::text;
select ok(26, 'publicar de novo o fato republicado devolve o evento_id que esta na outbox',
  (select v from prova_ret where passo = 'triagem_republicada')
    = (select evento_id::text from public.outbox where chave_unica = 'triagem:77777777-0000-0000-0000-0000000000b1:v1'));

-- PERMISSOES ------------------------------------------------------------------
-- 9. Usuario logado e anonimo nao executam funcao do kit nem do tratador.
select ok(27, 'authenticated e anon nao executam nada do barramento',
  not exists (
    select 1 from unnest(array[
      'public.eventos_publicar(text,text,jsonb,jsonb,text,integer)',
      'public.eventos_reservar_lote(integer)',
      'public.eventos_finalizar(uuid,text,boolean,text)',
      'public.eventos_receber(uuid,text,text,timestamptz,jsonb,jsonb,text)',
      'public.evento_inbox_processar(uuid,text)',
      'public.evento_inbox_ao_receber()',
      'public.eventos_reenfileirar(uuid,text)',
      'public.eventos_reprocessar_entrada(uuid)',
      'public.eventos_reenviar_janela(text,timestamptz,timestamptz)',
      'public.eventos_republicar_sem_destino(text,integer)',
      'public.eventos_cron_valido(text)',
      'public.eventos_segredo_destino(text)',
      'public.eventos_destino_salvar(text,text,text[],text,boolean,integer)',
      'public.eventos_destino_ativar(text,boolean)',
      'public.eventos_rota_testar(text,text)',
      'public.eventos_tratador_do_sistema(uuid)',
      'public.estoki_evento_publicar(text,text,jsonb,jsonb,text,integer)',
      'public.processar_evento_recebido(uuid)',
      'public.reprocessar_evento_recebido(uuid)',
      'public.lote_previsto_de_compra_emitida(jsonb,jsonb)']) f(fn)
     where has_function_privilege('authenticated', f.fn, 'execute')
        or has_function_privilege('anon', f.fn, 'execute')));
select ok(28, 'service_role executa o que as edges chamam',
  has_function_privilege('service_role', 'public.eventos_receber(uuid,text,text,timestamptz,jsonb,jsonb,text)', 'execute')
  and has_function_privilege('service_role', 'public.eventos_reservar_lote(integer)', 'execute')
  and has_function_privilege('service_role', 'public.eventos_finalizar(uuid,text,boolean,text)', 'execute')
  and has_function_privilege('service_role', 'public.eventos_reprocessar_entrada(uuid)', 'execute')
  and has_function_privilege('service_role', 'public.reprocessar_evento_recebido(uuid)', 'execute')
  and has_function_privilege('service_role', 'public.eventos_cron_valido(text)', 'execute'));
select ok(29, 'authenticated nao le as tabelas nem as visoes do barramento',
  not exists (
    select 1 from unnest(array['evento_destinos', 'outbox', 'outbox_entregas', 'evento_inbox',
                               'evento_publicacao_falha', 'evento_inbox_erros', 'contratos_produzidos',
                               'evento_fila_saude', 'evento_fila_motivos', 'evento_rota_saude',
                               'evento_rota_entrada']) t(nome)
     where has_table_privilege('authenticated', 'public.' || t.nome, 'select')
        or has_table_privilege('anon', 'public.' || t.nome, 'select')));

-- 10. O unico caminho do usuario logado continua publicando: concluir_triagem.
insert into public.profiles (id) values ('22222222-2222-2222-2222-222222222222') on conflict (id) do nothing;
insert into public.eventos_triagem (id, produto_id, lote_id, tenant_id, operador_id, quantidade_recebida)
values ('77777777-0000-0000-0000-0000000000c1', '33333333-3333-3333-3333-333333333333',
        '44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222', 6);
grant insert, select on prova_ret to authenticated;
set role authenticated;
insert into prova_ret select 'concluir', public.concluir_triagem('77777777-0000-0000-0000-0000000000c1', 6) ->> 'resultado';
do $$
begin
  perform public.eventos_publicar('triagem.ok', 'estoki', '{}'::jsonb, '{}'::jsonb, 'prova:direto', 1);
  raise exception 'FALHOU [31] usuario logado executou eventos_publicar';
exception when insufficient_privilege then
  raise notice 'ok 31 usuario logado nao executa eventos_publicar (42501)';
end $$;
reset role;
select ok(30, 'usuario logado conclui a triagem',
  (select v = 'aprovado' from prova_ret where passo = 'concluir'));
select ok(32, 'concluir_triagem publicou triagem.ok na outbox, com entrega',
  (select count(*) = 1 and bool_and(o.tipo = 'triagem.ok')
      and bool_and(exists (select 1 from public.outbox_entregas e where e.evento_id = o.evento_id))
     from public.outbox o where o.chave_unica = 'triagem:77777777-0000-0000-0000-0000000000c1:v1'));

-- CATALOGO --------------------------------------------------------------------
select ok(33, 'os 3 tipos que o Estoki publica estao em contratos_produzidos, cada um com destino ativo',
  (select count(*) = 3 from public.contratos_produzidos where dono = 'Estoki_V2')
  and not exists (
    select 1 from public.contratos_produzidos c
     where not exists (select 1 from public.evento_destinos d
                        where d.ativo and (c.tipo = any (d.tipos) or '*' = any (d.tipos)))));
select ok(34, 'na inbox so existe o gatilho do kit',
  (select array_agg(t.tgname::text order by t.tgname) = array['trg_evento_inbox_processar']
     from pg_trigger t where t.tgrelid = 'public.evento_inbox'::regclass and not t.tgisinternal));
\echo 'PROVA DA ADOCAO DO KIT DE EVENTOS 0.20.7: 34/34'
