-- VOLTA da 20270108000000 (E315 - porta indicadores-360 do Estoque).
--
-- Tira a porta do ar: quem chamar recebe "funcao nao existe", como antes da entrega.
-- Apaga a funcao e as chaves de acesso. NAO apaga dado de negocio: as tabelas lidas pela
-- funcao (ocorrencias_perda, inventario_contagens, ajustes_estoque, estoque_posicao, lotes)
-- continuam como estao.
--
-- As chaves ficam registradas na conversa do MARCA? antes de rodar; depois daqui, quem for
-- religar a porta cria chave nova.
--
-- Idempotente: pode rodar quantas vezes quiser. Ensaiada no pg-descartavel junto da ida.

begin;

drop function if exists public.indicadores_360_estoki(text);

drop table if exists public.indicadores_360_chaves;

commit;
