-- Desfazer da 20270122000000_E665_presente_do_comprador.sql
--
-- ATENCAO: apagar as tabelas apaga o historico de presentes ja entregues ao comprador. Rode o
-- desfazer so antes de qualquer dado real entrar; depois disso, prefira desativar o catalogo
-- (`update presentes_catalogo set ativo = false`), que tira a funcao do ar sem perder o historico.
drop function if exists public.historico_presentes_do_cliente(uuid);
drop function if exists public.presente_do_pedido(uuid);
drop function if exists public.cancelar_reserva_de_presente(uuid, text);
drop function if exists public.confirmar_saida_presente(uuid, text);
drop function if exists public.separar_presente(uuid, uuid, uuid, boolean);
drop function if exists public.reservar_presente_do_pedido(uuid, integer);
drop function if exists public.escolher_presente_do_pedido(uuid, integer);

drop table if exists public.pedido_presentes;
drop table if exists public.presentes_catalogo;