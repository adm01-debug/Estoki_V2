-- VOLTA da 20270106090000 (FIX XP sem sessão grava a unidade do usuário).
--
-- Tira os 4 gatilhos e apaga a função que eles chamavam. Sem ela, o INSERT sem sessão volta a
-- gravar tenant_id NULL, como antes da entrega (o comportamento da F469).
--
-- Não apaga dado de negócio: as linhas de gamificacao_usuarios, xp_historico, conquistas_usuarios
-- e desafios_usuarios que já receberam a unidade continuam com ela.
--
-- Idempotente: pode rodar quantas vezes quiser. Ensaiada no pg-descartavel junto da ida.

begin;

drop trigger if exists trg_gamificacao_usuarios_fill_tenant on public.gamificacao_usuarios;
drop trigger if exists trg_xp_historico_fill_tenant on public.xp_historico;
drop trigger if exists trg_conquistas_usuarios_fill_tenant on public.conquistas_usuarios;
drop trigger if exists trg_desafios_usuarios_fill_tenant on public.desafios_usuarios;

drop function if exists public.tg_gamificacao_fill_tenant();

commit;
