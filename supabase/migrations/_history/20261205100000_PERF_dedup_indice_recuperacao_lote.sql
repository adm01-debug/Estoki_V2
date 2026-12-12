-- Deduplica o indice de lote de recuperacao_materiais.
--
-- 20260712221844 criou idx_recuperacao_materiais_lote_id (lote_id) e 20261130130000
-- criou idx_recuperacao_lote (lote_id) -- mesma tabela, mesma coluna, mesmas opcoes.
-- O planner so usa um deles; o segundo custa escrita em todo INSERT/UPDATE/DELETE da
-- tabela e espaco em disco sem entregar leitura nenhuma.
--
-- Fica o que a tela de conserto exige explicitamente (a prova de 20261130130000 conta
-- idx_recuperacao_lote), e o nome antigo sai. Se o indice antigo nao existir o
-- `if exists` mantem a migration reaplicavel.

drop index if exists public.idx_recuperacao_materiais_lote_id;

do $prova$
begin
  if to_regclass('public.idx_recuperacao_lote') is null then
    raise exception 'idx_recuperacao_lote ausente: o lote ficaria sem indice de FK';
  end if;
end
$prova$;