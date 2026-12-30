-- E293: o Fast precisa saber que o material da gravacao chegou e esta liberado.
--
-- A triagem do Estoki libera o material (triagem.ok) e o Fast espera por isso para
-- tirar a O.S. de "aguardando material". Faltava a ponte: o tipo nao tinha destino
-- no barramento e o aviso morria em evento_publicacao_falha (sem_destino).
--
-- O destino do Fast nasce DESLIGADO: o endereco da inbox e o segredo sao dele e
-- entram na migration do proprio Fast. Aqui so existe a linha para que a publicacao
-- saiba o nome do destino que falta, em vez de um 'sem_destino' generico.

BEGIN;

INSERT INTO public.evento_destinos (nome, url, tipos, segredo_env, ativo, max_tentativas)
SELECT 'fast', 'https://fast-gravacoes.invalid/functions/v1/eventos-inbox', '{triagem.ok}', 'PROMO_EVENTOS_SEGREDO_FAST', false, 7
 WHERE NOT EXISTS (SELECT 1 FROM public.evento_destinos d WHERE d.nome = 'fast');

COMMIT;
