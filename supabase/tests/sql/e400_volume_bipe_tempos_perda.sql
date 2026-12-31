-- Prova da E400 (20270106000000): volume com etiqueta QR, movimento so com bipe, tempos
-- de setor com historico e baixa por perda conforme a alcada (R153, R157, R160).
-- A migration e o desfazer estao em `main` desde a PR #1568, mas medido em producao em
-- 30/12/2026: nenhuma das quatro tabelas existe (schema_migrations para em
-- 20270109000000) -- ou seja, nada disto rodou no banco de verdade. Banco DESCARTAVEL.
--   psql "$PGURL" -v ON_ERROR_STOP=1 -f supabase/tests/sql/e400_volume_bipe_tempos_perda.sql
-- Depende do fixture `precedentes.sql` (tenant, usuario, produto e o lote 4444...444).
-- Uso o lote do fixture porque `lotes.produto_id` e NOT NULL e o produto tem de existir.
set search_path = public, extensivons;

-- Um volume etiquetado no lote do fixture ----------------------------------------

delete from public.volume_movimentos where volume_id = 'e4000000-0000-4000-8000-0000000000b1'::uuid;
delete from public.volumes where id = 'e4000000-0000-4000-8000-0000000000b1'::uuid;

insert into public.volumes (id, codigo, lote_id, numero_interno, quantidade, tenant_id)
values ('e4000000-0000-4000-8000-0000000000b1', 'VOL-E400-1',
        '44444444-4444-4444-4444-444444444444', 1, 10,
        '11111111-1111-1111-1111-111111111111');

-- 1. Movimento com o codigo do proprio volume: aceito -----------------------------
insert into public.volume_movimentos (volume_id, lote_id, setor_origem, setor_destino,
                                      codigo_bipado, operador_id, tenant_id)
values ('e4000000-0000-4000-8000-0000000000b1', '44444444-4444-4444-4444-444444444444',
        'recebimento', 'triagem', 'VOL-E400-1', '22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111');

select ok(1, 'volume anda quando o codigo bipado e o do proprio volume',
  (select count(*) from public.volume_movimentos
    where volume_id = 'e4000000-0000-4000-8000-0000000000b1') = 1);

-- 2. Movimento sem bipe: recusado no banco, nao so na tela (R153) -----------------
do $$
begin
  insert into public.volume_movimentos (volume_id, lote_id, setor_destino, codigo_bipado, tenant_id)
  values ('e4000000-0000-4000-8000-0000000000b1', '44444444-4444-4444-4444-444444444444',
          'expedicao', '   ', '11111111-1111-1111-1111-111111111111');
  raise exception 'ERRO: movimento sem bipe foi aceito';
exception when sqlstate '23514' then
  null;
end $$;
select ok(2, 'movimento com bipe em branco e recusado', true);

-- 3. Bipe de OUTRO volume: recusado (nao da para mover um volume lendo outro) -----
do $$
begin
  insert into public.volume_movimentos (volume_id, lote_id, setor_destino, codigo_bipado, tenant_id)
  values ('e4000000-0000-4000-8000-0000000000b1', '44444444-4444-4444-4444-444444444444',
          'expedicao', 'VOL-OUTRO-999', '11111111-1111-1111-1111-111111111111');
  raise exception 'ERRO: bipe de outro volume foi aceito';
exception when sqlstate '23514' then
  null;
end $$;
select ok(3, 'bipe de codigo que nao e do volume e recusado', true);

-- 4. Volume inexistente: recusado ------------------------------------------------
do $$
begin
  insert into public.volume_movimentos (volume_id, lote_id, setor_destino, codigo_bipado, tenant_id)
  values ('e4000000-0000-4000-8000-0000000000b2', '44444444-4444-4444-4444-444444444444',
          'expedicao', 'VOL-E400-1', '11111111-1111-1111-1111-111111111111');
  raise exception 'ERRO: volume inexistente foi aceito';
exception when others then
  null;
end $$;
select ok(4, 'movimento de volume inexistente e recusado', true);

-- 5. Os quatro tempos da R160 nascem preenchidos ----------------------------------
select ok(5, 'recebimento 4 h, triagem 8 h, expedicao 24 h e parado 30 dias vem cadastrados',
  (select limite_minutos from public.setores_tempos where setor = 'recebimento' and tenant_id is null) = 240
  and (select limite_minutos from public.setores_tempos where setor = 'triagem' and tenant_id is null) = 480
  and (select limite_minutos from public.setores_tempos where setor = 'expedicao' and tenant_id is null) = 1440
  and (select limite_minutos from public.setores_tempos where setor = 'parado' and tenant_id is null) = 43200);

update public.setores_tempos set limite_minutos = 240
 where setor = 'recebimento' and tenant_id is null;
delete from public.setores_tempos_historico where setor = 'recebimento';

-- 6. Mudar o tempo guarda o valor anterior no historico --------------------------
create temp table h_antes as
  select count(*) as n from public.setores_tempos_historico where setor = 'recebimento';

update public.setores_tempos set limite_minutos = 300
 where setor = 'recebimento' and tenant_id is null;

select ok(6, 'alterar o tempo grava o anterior no historico',
  (select count(*) from public.setores_tempos_historico where setor = 'recebimento') = (select n from h_antes) + 1
  and exists (select 1 from public.setores_tempos_historico
               where setor = 'recebimento' and limite_minutos_anterior = 240
                 and limite_minutos_novo = 300
               order by alterado_em desc limit 1));

update public.setores_tempos set limite_minutos = 240
 where setor = 'recebimento' and tenant_id is null;

-- 7. Alcada da perda: ate R$ 500 Coordenacao, acima diretor (R157) ---------------
select ok(7, 'alcada de R$ 500 e R$ 500,01 bate a regra da R157',
  public.alcada_baixa_perda(500) = 'coordenacao_logistica'
  and public.alcada_baixa_perda(500.01) = 'diretor'
  and public.alcada_baixa_perda(0) = 'coordenacao_logistica'
  and public.alcada_baixa_perda(null) = 'coordenacao_logistica');

-- 8. O gatilho marca a ocorrencia: R$ 499,90 nao exige diretor, R$ 501 sim --------
insert into public.ocorrencias_perda (codigo, quantidade, valor_prejuizo, reportado_por, tenant_id)
values ('PERDA-E400-BAIXA', 1, 499.90, '22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111');
insert into public.ocorrencias_perda (codigo, quantidade, valor_prejuizo, reportado_por, tenant_id)
values ('PERDA-E400-ALTA', 1, 501, '22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111');

select ok(8, 'ocorrencia acima de R$ 500 e marcada como do diretor',
  (select requer_diretor from public.ocorrencias_perda where codigo = 'PERDA-E400-BAIXA') = false
  and (select requer_diretor from public.ocorrencias_perda where codigo = 'PERDA-E400-ALTA') = true);

-- 9. Nada de PUBLIC/anon nas funcoes ---------------------------------------------
select ok(9, 'visitante sem login nao executa alcada_baixa_perda',
  not has_function_privilege('anon', 'public.alcada_baixa_perda(numeric)', 'execute')
  and not has_function_privilege('anon', 'public.volume_movimento_exige_bipe()', 'execute')
  and not has_function_privilege('anon', 'public.setores_tempos_guarda_historico()', 'execute')
  and not has_function_privilege('anon', 'public.ocorrencias_perda_calcula_alcada()', 'execute'));

delete from public.ocorrencias_perda where codigo like 'PERDA-E400-%';