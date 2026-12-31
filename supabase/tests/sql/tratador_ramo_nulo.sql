-- Prova de 20270125000000_FIX_tratador_nulo_nao_apaga_ramo
--
-- Rodar depois do replay das migrations:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/sql/tratador_ramo_nulo.sql
--
-- O defeito: ramo do tratador que devolvia NULL sumia do objeto (|| de jsonb ignora nulo) e o
-- evento saia processado sem efeito. A correcao faz o tratador falhar. Tudo aqui roda em
-- transacao revertida: os stubs nao ficam no banco.

begin;

-- 1) caminho bom: o ramo do pedido continua entregando o objeto do pedido.
create or replace function public.registrar_pedido_formalizado(p_evento_id uuid, p_ocorrido_em timestamptz, p_ids jsonb, p_dados jsonb)
returns jsonb language sql as $$ select jsonb_build_object('id', 'ok') $$;

with novo as (
  insert into public.evento_inbox (evento_id, tipo, origem, ocorrido_em, ids, dados, recebido_em)
values (gen_random_uuid(), 'pedido.formalizado', 'champions', now(), '{}'::jsonb, '{}'::jsonb, now())
returning evento_id
)
select evento_id into temp table caso1 from novo;

do $teste$
declare
  v_res jsonb;
begin
  v_res := public.eventos_tratador_do_sistema((select evento_id from caso1));
  if (v_res -> 'pedido') is null or not (v_res ? 'pedido') then
    raise exception 'FALHOU: caminho bom sem o objeto do pedido (%).', v_res;
  end if;
  raise notice 'OK caminho bom: %', v_res;
end;
$teste$;

-- 2) pedido nulo: tem de FALHAR, nao devolver {"pedido": null}.
create or replace function public.registrar_pedido_formalizado(p_evento_id uuid, p_ocorrido_em timestamptz, p_ids jsonb, p_dados jsonb)
returns jsonb language sql as $$ select null::jsonb $$;

with novo as (
  insert into public.evento_inbox (evento_id, tipo, origem, ocorrido_em, ids, dados, recebido_em)
values (gen_random_uuid(), 'pedido.formalizado', 'champions', now(), '{}'::jsonb, '{}'::jsonb, now())
returning evento_id
)
select evento_id into temp table caso2 from novo;

do $teste$
declare
  v_res jsonb;
begin
  begin
    v_res := public.eventos_tratador_do_sistema((select evento_id from caso2));
  exception when others then
    raise notice 'OK pedido nulo: falhou como devia (%)', sqlerrm;
    return;
  end;
  raise exception 'FALHOU: pedido nulo passou como processado (%)', v_res;
end;
$teste$;

-- 3) ocorrencia nula: mesmo criterio.
create or replace function public.registrar_ocorrencia_resolvida(p_ids jsonb, p_dados jsonb)
returns jsonb language sql as $$ select null::jsonb $$;

with novo as (
  insert into public.evento_inbox (evento_id, tipo, origem, ocorrido_em, ids, dados, recebido_em)
values (gen_random_uuid(), 'ocorrencia.resolvida', 'supply', now(), '{}'::jsonb, '{}'::jsonb, now())
returning evento_id
)
select evento_id into temp table caso3 from novo;

do $teste$
declare
  v_res jsonb;
begin
  begin
    v_res := public.eventos_tratador_do_sistema((select evento_id from caso3));
  exception when others then
    raise notice 'OK ocorrencia nula: falhou como devia (%)', sqlerrm;
    return;
  end;
  raise exception 'FALHOU: ocorrencia nula passou como processada (%)', v_res;
end;
$teste$;

rollback;
