-- Volta de 20270110000000_FIX_reprocessa_sonda_recusada.
-- Nao ha o que desfazer sem apagar fato: o evento processado e um pedido a mais no fluxo, e o erro
-- fechado registra que ele foi atendido. Desmarcar isso apagaria a prova de que o evento entrou.
-- De proposito, uma volta vazia e explicita, e nao um silencio.
select 'nada a desfazer: o reprocessamento so carimbou eventos que ja estavam na caixa de entrada' as volta;
