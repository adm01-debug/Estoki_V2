-- F136 — a conferencia de recebimento descartava autor, peso e embalagem.
--
-- Causa (src/features/receiving/pages/ConferenciaRecebimento.tsx:320-372, antes deste PR):
-- handleSalvar gravava quantidade_atual, status, data_conferencia e as observacoes, mas
-- `pesoConferido` (estado da tela) e `tipoEmbalagem` nunca saiam da memoria do navegador —
-- recarregar a pagina perdia o peso pesado na balanca — e `conferido_por` (coluna que existe
-- desde 20261214039000_FIX_lotes_colunas_status_conferencia.sql) ficava sempre nulo: nao havia
-- como saber quem conferiu o lote. A nota fiscal, o peso e a embalagem sao o que sustenta a
-- contestacao de divergencia com o fornecedor; sem eles a conferencia nao prova nada.
--
-- Correcao: tres colunas aditivas em `lotes`. Nenhuma coluna existente e alterada ou removida;
-- `add column if not exists` deixa o apply no-op em ambiente que ja as tenha.
-- `conferido_por` ja existe e passa a ser preenchida pelo front (nao precisa de DDL).
--
-- Peso e guardado em kg (o campo da tela e kg) e pode ter fracao — `numeric(12,3)`.
-- `tipo_embalagem` e texto livre: o seletor da tela tem caixa, pallet, fardo, saco e "outro",
-- e uma lista fechada no banco barraria a embalagem que o fornecedor inventar.

alter table public.lotes
  add column if not exists peso_conferido_kg numeric(12,3),
  add column if not exists tipo_embalagem text,
  add column if not exists conferencia_contexto jsonb;

comment on column public.lotes.peso_conferido_kg is
  'F136: peso aferido na balanca durante a conferencia de recebimento, em kg.';
comment on column public.lotes.tipo_embalagem is
  'F136: embalagem usada no recebimento (caixa, pallet, fardo, saco, outro...).';
comment on column public.lotes.conferencia_contexto is
  'F136: retrato da conferencia (peso, embalagem, quantidade esperada/conferida) no momento do salvamento.';

alter table public.lotes
  drop constraint if exists ck_lotes_peso_conferido_nao_negativo;
alter table public.lotes
  add constraint ck_lotes_peso_conferido_nao_negativo
  check (peso_conferido_kg is null or peso_conferido_kg >= 0);
