-- OCORRENCIA ABERTA CHEGA AO FINANCE: liga o destino que a 20270105240000 deixou pronto.
--
-- So entra com a migration 20261229190300 ja no banco do Finance: antes dela, ele guarda o aviso como erro.
-- A partir daqui, ocorrencia aberta segura o saldo do fornecedor ate Compras resolver.
--
-- Aviso que ja saiu so para o Supply ganha tambem a entrega ao Finance. O Finance aceita em qualquer ordem e nao
-- repete aviso com o mesmo codigo.
--
-- Idempotente. Sem o destino, nao faz nada.
-- Volta: select public.eventos_destino_ativar('finance_ocorrencias', false); nada e apagado, e o que estava na fila espera.
update public.evento_destinos set ativo = true where nome = 'finance_ocorrencias' and not ativo;

insert into public.outbox_entregas (evento_id, destino)
select o.evento_id, d.nome
  from public.outbox o
  join public.evento_destinos d on d.nome = 'finance_ocorrencias' and d.ativo and o.tipo = any (d.tipos)
on conflict (evento_id, destino) do nothing;
