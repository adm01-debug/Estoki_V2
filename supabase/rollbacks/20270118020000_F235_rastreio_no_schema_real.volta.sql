-- Volta de 20270118020000_F235_rastreio_no_schema_real.sql
-- Tira os gatilhos e as funcoes do rastreio. AS COLUNAS FICAM: coluna a mais nao atrapalha ninguem e tirar
-- exigiria derrubar dado de remessa ja gravado. Nada e apagado.
-- Roda com: psql "$URL" -v ON_ERROR_STOP=1 -f <este arquivo>

begin;

drop trigger if exists tr_shipments_espelhar_rastreio on public.shipments;
drop trigger if exists tr_shipments_refletir_no_pedido on public.shipments;
drop function if exists public.fn_shipments_espelhar_rastreio();
drop function if exists public.fn_shipments_refletir_no_pedido();
drop function if exists public.fn_romaneio_item_do_pedido(uuid);

commit;
