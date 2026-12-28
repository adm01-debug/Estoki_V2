-- OCORRENCIA ABERTA TAMBEM PARA O FINANCE: destino pronto e DESLIGADO.
--
-- O Finance segura o pagamento quando falta peca ou ha peca reprovada, mas nao fica sabendo de ocorrencia aberta
-- numa compra com todas as pecas aprovadas. O contrato `ocorrencia.aberta` v1 ja lista o Finance.
--
-- Linha propria, com o mesmo endereco e a mesma chave do destino `finance`, para ligar e desligar sem mexer nos
-- dois avisos que ja saem. Nasce com ativo = false: nada e enviado nem guardado para depois.
-- Ligar, quando o Finance avisar que recebe: select public.eventos_destino_ativar('finance_ocorrencias', true);
--
-- Idempotente: rodar de novo nao desliga o que foi ligado. Sem o destino `finance`, nao faz nada.
-- Volta: select public.eventos_destino_ativar('finance_ocorrencias', false);
insert into public.evento_destinos (nome, url, tipos, segredo_env, nome_chave, ativo, max_tentativas)
select 'finance_ocorrencias', f.url, array['ocorrencia.aberta'], f.segredo_env, f.nome_chave, false, f.max_tentativas
  from public.evento_destinos f
 where f.nome = 'finance'
on conflict (nome) do nothing;
