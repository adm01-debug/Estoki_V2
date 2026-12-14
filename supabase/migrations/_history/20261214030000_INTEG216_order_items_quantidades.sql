-- Etapa 216 (achado F554): `public.order_items` guarda `quantidade INTEGER NOT NULL` e
-- `quantidade_atendida INTEGER DEFAULT 0` sem nenhum CHECK relacional
-- (20260512180116_3205b2c7-9a11-48f3-b9b2-e5ed6a3ae7b9.sql:24-30). Nada impede gravar
-- atendido maior que pedido, quantidade zero ou negativa -- a validacao ficou no cliente.
--
-- Medido no replay (ensaio23): ordem de servico aberta, `quantidade_atendida > quantidade`
-- aceita sem erro; 0 linhas violando na base.
--
-- Duas guardas de dominio (sempre verdadeiras, inclusive para dado antigo):
--   quantidade > 0 e quantidade_atendida >= 0.
-- Uma guarda relacional (a invariante que nunca existiu): atendida <= pedido.
--
-- `NOT VALID` + `VALIDATE` separados: a adicao nao trava a tabela e o VALIDATE só ocorre se o
-- dado existente respeitar (medido 0 violacoes). Se o VALIDATE falhar em producao, a constraint
-- fica NOT VALID e nao ha rollback necessario: as linhas novas continuam guardadas.

do $mig$
begin
  if to_regclass('public.order_items') is null then
    raise notice 'public.order_items inexistente: nada a fazer';
    return;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'ck_order_items_quantidade_positiva') then
    alter table public.order_items
      add constraint ck_order_items_quantidade_positiva check (quantidade > 0) not valid;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'ck_order_items_atendida_nao_negativa') then
    alter table public.order_items
      add constraint ck_order_items_atendida_nao_negativa
      check (coalesce(quantidade_atendida, 0) >= 0) not valid;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'ck_order_items_atendida_ate_pedido') then
    alter table public.order_items
      add constraint ck_order_items_atendida_ate_pedido
      check (coalesce(quantidade_atendida, 0) <= quantidade) not valid;
  end if;
end
$mig$;

do $val$
begin
  if to_regclass('public.order_items') is null then
    return;
  end if;

  if exists (select 1 from pg_constraint where conname = 'ck_order_items_quantidade_positiva' and not convalidated) then
    alter table public.order_items validate constraint ck_order_items_quantidade_positiva;
  end if;
  if exists (select 1 from pg_constraint where conname = 'ck_order_items_atendida_nao_negativa' and not convalidated) then
    alter table public.order_items validate constraint ck_order_items_atendida_nao_negativa;
  end if;
  if exists (select 1 from pg_constraint where conname = 'ck_order_items_atendida_ate_pedido' and not convalidated) then
    alter table public.order_items validate constraint ck_order_items_atendida_ate_pedido;
  end if;
end
$val$;
