-- Volta de 20270118000000_E293_fast_material_disponivel_na_triagem.sql
-- Tira o destino do Fast. Nenhuma entrega sai daqui: ele nasce desligado.
BEGIN;

DELETE FROM public.evento_destinos WHERE nome = 'fast';

COMMIT;
