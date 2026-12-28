-- Cadastro de pessoas do kit: sai a chave estrangeira do chefe (kit promo-tarefas 0.23.1).
--
-- 20261228090000 e 20261228100000 criam `acesso_usuario_chefe_fk`. Com ela, o aviso do
-- Departamento Pessoal sobre quem tem um chefe ainda fora do espelho falha inteiro, porque os
-- avisos nao vem em ordem de hierarquia. O chefe fica anotado e passa a valer quando chegar.
--
-- Roda depois das duas. Sem a tabela, nao faz nada. Nenhum dado muda. Idempotente.
-- Volta: nao ha motivo; se preciso, recriar a chave como na 20261228090000.
set local lock_timeout = '5s';

do $$
begin
  if to_regclass('public.acesso_usuario') is not null then
    alter table public.acesso_usuario drop constraint if exists acesso_usuario_chefe_fk;
  end if;
end
$$;
