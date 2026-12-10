-- trocas_devolucoes.aberto_por nasceu sem DEFAULT (20251220120926:52) e
-- src/hooks/useTrocasDevolucoes.ts (criarRegistro) nunca envia esse campo no insert — toda troca/
-- devolução criada pela tela grava aberto_por NULL. Achado na remedição das 300 etapas (etapa 062).
--
-- Medido em produção em 10/12/2026: 30 linhas, 0 com aberto_por nulo hoje (todas do mesmo usuário,
-- aparentam ser dado de teste/seed que preenchia o campo manualmente) — sem backfill necessário, e
-- o DEFAULT basta: o Postgrest só grava a coluna que vier no payload; omitida, o DEFAULT do banco
-- assume. Não precisa mudar o hook.
alter table public.trocas_devolucoes
  alter column aberto_por set default auth.uid();
