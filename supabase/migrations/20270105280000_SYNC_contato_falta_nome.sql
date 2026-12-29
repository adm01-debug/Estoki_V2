-- CONTATO QUE FALTA O NOME: marca para quem for preencher no Singu.
--
-- Contato sem nome no Singu passa a entrar como "Sem nome (telefone final 1234)". A marca sai do proprio nome: no dia em
-- que o Singu tiver o nome certo, a copia troca o nome e a marca cai junto. A funcao mestres-sync nao grava esta coluna,
-- entao ela funciona antes ou depois desta migration.
--
-- Volta: alter table public.cadastros_contatos drop column falta_nome; so sai a marca, que e calculada.
alter table public.cadastros_contatos
  add column if not exists falta_nome boolean generated always as (nome like 'Sem nome (%') stored;

comment on column public.cadastros_contatos.falta_nome is
  'Verdadeiro quando o Singu ainda nao tem o nome do contato. Calculada pelo nome; ninguem grava.';
