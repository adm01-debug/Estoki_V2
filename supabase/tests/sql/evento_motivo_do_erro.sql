-- E265: evento que falha tem de dizer POR QUE no painel.
-- Medido em 31/12/2026: os 4 eventos presos de 24-25/12 estavam com `motivo` nulo e o painel
-- (eventos-painel, acao `resumo`) mostrava so "entradas.pendentes = 4", sem causa na tela.
-- Esperado: 2 x "OK" (pendente + motivo com o texto do erro).
create or replace function pg_temp.ok(c text, cond bool, extra text default '') returns text language plpgsql as $$
begin raise notice '%: % %', case when cond then 'OK  ' else 'FALHA' end, c, extra; return c; end $$;
-- tratador que estoura de proposito
create or replace function public.eventos_tratador_do_sistema(p_evento_id uuid) returns jsonb language plpgsql as $$
begin raise exception 'tipo_nao_tratado: %', 'x'; end $$;
do $$
declare e public.evento_inbox%rowtype; m text;
begin
  insert into public.evento_inbox (evento_id,tipo,origem,ids,dados,recebido_em)
  values (gen_random_uuid(),'teste.motivo','estoki','{}','{}',now()) returning * into e;
  select motivo into m from public.evento_inbox where evento_id=e.evento_id;
  perform pg_temp.ok('evento pendente depois da falha', (select processado_em is null from public.evento_inbox where evento_id=e.evento_id));
  perform pg_temp.ok('motivo da entrada mostra o erro', m like '%tipo_nao_tratado%', coalesce(m,'(nulo)'));
end $$;
