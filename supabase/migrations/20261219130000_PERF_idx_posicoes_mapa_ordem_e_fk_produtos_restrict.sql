-- F236 + etapas 085/118: objetos que ja existem em producao mas nunca tiveram migration no repo.
--
-- Medido no banco live (19/12/2026):
--   * `idx_posicoes_mapa_ordem` existe em `posicoes_estoque` com exatamente
--     (tenant_id, porta_palete, secao, nivel);
--   * `estoque_posicao_produto_id_fkey` e `regras_ponto_pedido_produto_id_fkey` estao com
--     ON DELETE RESTRICT.
--
-- Sem isto, qualquer ambiente novo nasce sem o indice (o mapa de ocupacao ordena a tabela
-- inteira em memoria a cada carga) e com CASCADE nas duas FKs (apagar um SKU levaria junto o
-- saldo fisico por posicao e a politica de reposicao). Tudo idempotente.

create index if not exists idx_posicoes_mapa_ordem
  on public.posicoes_estoque (tenant_id, porta_palete, secao, nivel);

analyze public.posicoes_estoque;

-- DROP + ADD na mesma migration: entre um e outro a tabela ficaria sem FK e uma escrita
-- concorrente passaria sem validacao.
alter table public.estoque_posicao drop constraint if exists estoque_posicao_produto_id_fkey;
alter table public.estoque_posicao
  add constraint estoque_posicao_produto_id_fkey
  foreign key (produto_id) references public.produtos(id) on delete restrict;

alter table public.regras_ponto_pedido drop constraint if exists regras_ponto_pedido_produto_id_fkey;
alter table public.regras_ponto_pedido
  add constraint regras_ponto_pedido_produto_id_fkey
  foreign key (produto_id) references public.produtos(id) on delete restrict;