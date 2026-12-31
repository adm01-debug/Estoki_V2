-- Desfazer da 20270122000000_E665_presente_do_comprador.sql
--
-- RECUSA rodar se ja existe presente registrado: apagar as tabelas levaria junto o historico de
-- quem ja recebeu presente, e esse historico nao se reconstroi. Para tirar a funcao do ar sem
-- perder nada, use `update public.presentes_catalogo set ativo = false` — nao apague.
-- Rodar com: psql -v ON_ERROR_STOP=1 -f <este arquivo>
-- O BEGIN/COMMIT e o que faz a recusa valer: um RAISE dentro de DO aborta so o bloco, e sem
-- transacao o psql segue e executa os DROP de baixo "avisando e apagando assim mesmo".
begin;

do $$
begin
  if to_regclass('public.pedido_presentes') is not null
     and exists (select 1 from public.pedido_presentes) then
    raise exception 'E665: existem presentes registrados em pedido_presentes; desfazer apagaria o historico. Desative o catalogo (ativo = false) em vez de apagar.';
  end if;
end
$$;

drop function if exists public.historico_presentes_do_cliente(uuid);
drop function if exists public.presente_do_pedido(uuid);
drop function if exists public.cancelar_reserva_de_presente(uuid, text);
drop function if exists public.confirmar_saida_presente(uuid, text);
drop function if exists public.separar_presente(uuid, uuid, uuid, boolean);
drop function if exists public.reservar_presente_do_pedido(uuid, integer);
drop function if exists public.escolher_presente_do_pedido(uuid, integer);

drop table if exists public.pedido_presentes;
drop table if exists public.presentes_catalogo;

commit;