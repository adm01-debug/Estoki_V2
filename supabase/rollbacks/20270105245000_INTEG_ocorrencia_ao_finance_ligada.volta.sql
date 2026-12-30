-- VOLTA da 20270105245000 (E-ocorrência: ocorrência aberta chega ao Finance).
--
-- Desliga o destino finance_ocorrencias e tira da fila as entregas que a ida criou para ele.
-- Idas voltam a ir só para o Supply, como antes. Nada de negócio é apagado: as ocorrências e os
-- avisos publicados continuam em ocorrencias, outbox e evento_inbox.
--
-- A linha de evento_destinos NÃO é removida: ela nasceu na 20270105240000 e fica inativa, que é
-- como estava antes desta entrega. Se o destino nem existe, a volta não faz nada.
--
-- Idempotente: pode rodar quantas vezes quiser. Ensaiada no pg-descartavel junto da ida.

begin;

do $volta_ocorrencia$
begin
  if exists (select 1 from public.evento_destinos where nome = 'finance_ocorrencias') then
    update public.evento_destinos set ativo = false where nome = 'finance_ocorrencias';

    delete from public.outbox_entregas e
     using public.evento_destinos d
     where d.nome = 'finance_ocorrencias'
       and e.destino = d.nome
       and e.status in ('pendente', 'erro', 'morto');
  end if;
end
$volta_ocorrencia$;

commit;
