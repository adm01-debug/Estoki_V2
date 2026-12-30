-- 3 eventos compra.emitida de supply-sonda foram recusados em 24 e 25/12/2026, antes de a origem
-- entrar na lista aceita do tratador. O payload esta em evento_inbox e nunca foi processado
-- (`processado_em` nulo). Agora a origem e aceita, entao basta reenfileirar.
--
-- Nao reescreve o tratador nem recria o ramo: chama `evento_inbox_processar`, o mesmo caminho do
-- gatilho da caixa de entrada. Se o evento continua sem quem o trate, o erro volta e o registro
-- segue aberto - o certo, porque o que nao foi atendido tem de aparecer.

do $$
declare
  r record;
  v_ok int := 0;
  v_falhou int := 0;
begin
  for r in
    select e.evento_id
    from public.evento_inbox_erros e
    join public.evento_inbox i on i.evento_id = e.evento_id
    where e.resolvido_em is null
      and e.tipo = 'compra.emitida'
      and i.origem in ('supply-sonda', 'supply-sonda-ensaio')
      and i.processado_em is null
  loop
    begin
      perform public.evento_inbox_processar(r.evento_id);
      -- Processou de fato: `evento_inbox_processar` carimba `processado_em`. Sem carimbo, o evento
      -- ficou sem tratador e o erro tem de continuar aberto.
      if exists (select 1 from public.evento_inbox i where i.evento_id = r.evento_id and i.processado_em is not null) then
        v_ok := v_ok + 1;
      else
        v_falhou := v_falhou + 1;
      end if;
    exception when others then
      v_falhou := v_falhou + 1;
    end;
  end loop;
  raise notice 'sonda reprocessada no evento_inbox: % atendido(s), % sem tratador', v_ok, v_falhou;
end $$;
