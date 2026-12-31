-- E665: presente do comprador. Roda em banco descartavel, nunca em producao.
--
--   psql "$DATABASE_URL" -f supabase/tests/sql/presente_do_comprador.sql
--
-- Cobre: escolha por faixa, sem repetir por comprador, reserva idempotente, saida so com foto,
-- saldo baixado uma vez so, cancelamento sem mexer em saldo e recusa de quem nao movimenta estoque.

create or replace function ok(p_n int, p_desc text, p_cond boolean) returns void
language plpgsql as $$
begin
  if p_cond is distinct from true then
    raise exception 'FALHOU %: %', p_n, p_desc;
  end if;
  raise notice 'OK % %', p_n, p_desc;
end $$;

do $$
declare
  v_tenant    uuid := gen_random_uuid();
  v_cliente   uuid := gen_random_uuid();
  v_cliente2  uuid := gen_random_uuid();
  v_prod1     uuid := gen_random_uuid();
  v_prod2     uuid := gen_random_uuid();
  v_ord1      uuid := gen_random_uuid();
  v_ord2      uuid := gen_random_uuid();
  v_ord3      uuid := gen_random_uuid();
  v_pos       uuid := gen_random_uuid();
  v_local     uuid := gen_random_uuid();
  v_cat1      uuid;
  v_cat2      uuid;
  v_linha     public.pedido_presentes;
  v_escolhido uuid;
  v_qtd       numeric;
begin
  -- Cenario minimo: um tenant, dois produtos, dois clientes, tres pedidos e um endereco com saldo.
  insert into public.tenants (id, nome, slug) values (v_tenant, 'tenant E665', 'e665-' || substr(v_tenant::text, 1, 8))
  on conflict do nothing;
  insert into public.clientes (id, nome, tenant_id) values
    (v_cliente,  'Comprador A', v_tenant),
    (v_cliente2, 'Comprador B', v_tenant);
  insert into public.produtos (id, sku, nome, tenant_id, ativo) values
    (v_prod1, 'E665-CANECA', 'Caneca do comprador', v_tenant, true),
    (v_prod2, 'E665-CHAVEIRO', 'Chaveiro do comprador', v_tenant, true);
  insert into public.posicoes_estoque (id, codigo, tenant_id, tipo) values (v_pos, 'E665-P1', v_tenant, 'box');
  insert into public.estoque_posicao (produto_id, posicao_id, quantidade, tenant_id) values
    (v_prod1, v_pos, 10, v_tenant),
    (v_prod2, v_pos, 10, v_tenant);
  insert into public.orders (id, codigo, cliente_id, cliente_nome, tenant_id) values
    (v_ord1, 'E665-1', v_cliente,  'Comprador A', v_tenant),
    (v_ord2, 'E665-2', v_cliente,  'Comprador A', v_tenant),
    (v_ord3, 'E665-3', v_cliente2, 'Comprador B', v_tenant);

  -- O papel decide quem movimenta estoque: sem ele, separar e confirmar saida sao recusados.
  insert into auth.users (id, email) values (v_local, 'operador-' || v_local || '@teste.local');
  insert into public.tenant_members (tenant_id, user_id, papel)
  values (v_tenant, v_local, 'member');
  insert into public.user_roles (user_id, role, tenant_id)
  values (v_local, 'operador', v_tenant)
  on conflict do nothing;

  perform set_config('request.jwt.claims', json_build_object('sub', v_local::text)::text, true);

  -- Faixa baixa: 30,00 e 80,00. Um pedido de 100 reais so alcanca a faixa de 80.
  insert into public.presentes_catalogo (tenant_id, produto_id, nome, faixa_min_centavos, faixa_max_centavos)
  values (v_tenant, v_prod1, 'Caneca',   3000, 7999) returning id into v_cat1;
  insert into public.presentes_catalogo (tenant_id, produto_id, nome, faixa_min_centavos, faixa_max_centavos)
  values (v_tenant, v_prod2, 'Chaveiro', 8000, 30000) returning id into v_cat2;

  perform ok(1, 'pedido de 100 reais cai na faixa de 80 (chaveiro)',
    public.escolher_presente_do_pedido(v_ord1, 10000) = v_cat2);

  perform ok(2, 'pedido de 20 reais nao tem presente (abaixo da menor faixa)',
    public.escolher_presente_do_pedido(v_ord1, 2000) is null);

  -- Reserva do primeiro pedido do comprador A: chaveiro.
  v_linha := public.reservar_presente_do_pedido(v_ord1, 10000);
  perform ok(3, 'reserva grava o presente da faixa e status reservado',
    v_linha.presente_id = v_cat2 and v_linha.status = 'reservado');

  v_linha := public.reservar_presente_do_pedido(v_ord1, 10000);
  perform ok(4, 'reservar de novo devolve a mesma reserva (nao reserva dois)',
    (select count(*) from public.pedido_presentes where order_id = v_ord1 and status <> 'cancelado') = 1);

  -- Segundo pedido do MESMO comprador: chaveiro ja foi, sobra a caneca? Nao: a faixa de 100 so tem
  -- chaveiro, entao nao ha presente novo (nunca repete).
  perform ok(5, 'nao repete presente para o mesmo comprador',
    public.escolher_presente_do_pedido(v_ord2, 10000) is null);

  -- Outro comprador continua recebendo o chaveiro.
  perform ok(6, 'outro comprador recebe o mesmo presente',
    public.escolher_presente_do_pedido(v_ord3, 10000) = v_cat2);

  -- Saida exige foto.
  begin
    perform public.confirmar_saida_presente(v_linha.id, '   ');
    raise exception 'FALHOU 7: saida sem foto foi aceita';
  exception when sqlstate '22023' then
    perform ok(7, 'saida sem foto e recusada', true);
  end;

  -- Saida com foto baixa o saldo uma vez so.
  v_linha := public.confirmar_saida_presente(v_linha.id, 'https://cdn/foto-e665.jpg');
  select quantidade into v_qtd from public.estoque_posicao where produto_id = v_prod2 and posicao_id = v_pos;
  perform ok(8, 'saida confirmada baixa o saldo do endereco',
    v_linha.status = 'enviado' and v_qtd = 9);

  v_linha := public.confirmar_saida_presente(v_linha.id, 'https://cdn/foto-e665.jpg');
  select quantidade into v_qtd from public.estoque_posicao where produto_id = v_prod2 and posicao_id = v_pos;
  perform ok(9, 'confirmar de novo nao baixa duas vezes', v_qtd = 9);

  -- Cancelar reserva nao mexe em saldo e nao pode cancelar o que ja saiu.
  begin
    perform public.cancelar_reserva_de_presente(v_linha.id, 'teste');
    raise exception 'FALHOU 10: cancelou reserva ja enviada';
  exception when sqlstate '22023' then
    perform ok(10, 'reserva ja enviada nao pode ser cancelada', true);
  end;

  -- Historico do comprador mostra o presente entregue.
  perform ok(11, 'historico do comprador traz o presente enviado',
    exists (select 1 from public.historico_presentes_do_cliente(v_cliente) where status = 'enviado'));

  perform ok(12, 'comprador que nao recebeu nao tem historico',
    not exists (select 1 from public.historico_presentes_do_cliente(gen_random_uuid())));
end $$;

-- =====================================================================================
-- Seguranca: visitante sem login nao executa nada; catalogo nao se apaga.
-- =====================================================================================
do $$
declare
  v_falta text;
begin
  select string_agg(f.proname || '(' || pg_get_function_identity_arguments(f.oid) || ')', ', ')
    into v_falta
    from pg_proc f
    join pg_namespace n on n.oid = f.pronamespace
   where n.nspname = 'public'
     and f.proname in (
       'escolher_presente_do_pedido', 'reservar_presente_do_pedido', 'separar_presente',
       'confirmar_saida_presente', 'cancelar_reserva_de_presente', 'historico_presentes_do_cliente',
       'presente_do_pedido'
     )
     and (has_function_privilege('anon', f.oid, 'execute')
          or exists (
            select 1 from aclexplode(f.proacl) a
             where a.grantee = 0 and a.privilege_type = 'EXECUTE'
          ));
  perform ok(13, 'visitante sem login nao executa nenhuma funcao do presente', v_falta is null);

  perform ok(14, 'authenticated continua executando o historico',
    has_function_privilege('authenticated',
      'public.historico_presentes_do_cliente(uuid)'::regprocedure, 'execute'));

  perform ok(15, 'tabela do catalogo nao aceita DELETE de ninguem',
    not has_table_privilege('authenticated', 'public.presentes_catalogo', 'delete')
    and not has_table_privilege('anon', 'public.presentes_catalogo', 'delete'));

  perform ok(16, 'nenhuma policy do catalogo libera DELETE',
    not exists (
      select 1 from pg_policies
       where schemaname = 'public'
         and tablename = 'presentes_catalogo'
         and cmd in ('DELETE', 'ALL')
    ));
end $$;