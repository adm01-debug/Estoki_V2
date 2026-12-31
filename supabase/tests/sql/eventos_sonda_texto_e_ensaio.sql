-- E265: sonda em texto e compra de ensaio no tratador do sistema.
-- Antes desta correcao: dados.sonda de TEXTO ("loggi", que o Supply manda) estourava no cast
-- ::boolean e o evento ficava pendente para sempre; compra com numero ENSAIO-* falhava na
-- previsao de compra (item sem champions_item_id). Os 4 eventos de 24-25/12 presos na inbox
-- de producao caem exatamente nesses 2 casos.
-- Esperado: 5 x "OK" e nenhum "FALHA".
create or replace function pg_temp.ok(c text, cond bool, extra text default '') returns text language plpgsql as $$
begin raise notice '%: % %', case when cond then 'OK  ' else 'FALHA' end, c, extra; return c; end $$;
create or replace function pg_temp.envia(tipo text, origem text, ids jsonb, dados jsonb) returns jsonb language plpgsql as $$
declare e public.evento_inbox%rowtype; r jsonb;
begin
  insert into public.evento_inbox (evento_id, tipo, origem, ids, dados, recebido_em)
  values (gen_random_uuid(), tipo, origem, ids, dados, now()) returning * into e;
  if e.processado_em is not null then
    select motivo into r from public.evento_inbox where evento_id = e.evento_id;
  end if;
  return public.eventos_tratador_do_sistema(e.evento_id);
end $$;
do $$
declare r jsonb;
begin
  r := pg_temp.envia('compra.emitida', 'supply-sonda', '{}'::jsonb, '{"sonda": true}'::jsonb);
  perform pg_temp.ok('sonda true responde sonda_recebida', r ->> 'resultado' = 'sonda_recebida', r::text);

  r := pg_temp.envia('compra.emitida', 'supply-sonda', '{}'::jsonb, '{"sonda": "loggi"}'::jsonb);
  perform pg_temp.ok('sonda em TEXTO "loggi" responde sonda_recebida', r ->> 'resultado' = 'sonda_recebida', r::text);

  r := pg_temp.envia('compra.emitida', 'supply', '{"numero": "C-1"}'::jsonb, '{"sonda": false, "itens": []}'::jsonb);
  perform pg_temp.ok('sonda false nao e sonda: vai para a previsao de compra', (r ->> 'lotes_criados') = '1', r::text);

  r := pg_temp.envia('compra.emitida', 'supply-sonda-ensaio', '{}'::jsonb, '{"numero": "ENSAIO-001", "itens": []}'::jsonb);
  perform pg_temp.ok('ENSAIO-001 responde ensaio_recebido sem criar lote', r ->> 'resultado' = 'ensaio_recebido', r::text);

  r := pg_temp.envia('kit.rota.teste', 'supply-verificacao-261225', '{}'::jsonb, '{"destino": "estoki"}'::jsonb);
  perform pg_temp.ok('kit.rota.teste continua respondendo teste_de_rota', r ->> 'resultado' = 'teste_de_rota', r::text);
end $$;
