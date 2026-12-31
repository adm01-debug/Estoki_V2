-- INDICADORES 360 QUEBRADOS NO AR: a funcao lia produtos.preco_custo, coluna que nao existe.
--
-- Medido em producao em 31/12/2026: public.indicadores_360_estoki(text) tem o mesmo corpo de
-- 20270108000000 e calcula valor imobilizado (P06.F3.I05) e custo das perdas (P06.F4.I07) com
-- coalesce(p.preco_custo, 0). A tabela public.produtos nao tem nenhuma coluna de custo ou preco
-- (medido: nenhuma coluna com 'cust' ou 'preco' no nome; nenhuma tabela de preco ligada a
-- produtos). Toda chamada com chave valida estoura 42703 undefined_column -- a porta
-- indicadores-360 nunca respondeu.
--
-- 20270108000000 ja esta APLICADA: corrigir aquele arquivo nao chegaria a producao. A correcao
-- entra aqui, em mudanca nova, com desfazer proprio e a funcao inteira reescrita.
--
-- Segundo defeito medido no mesmo corpo: o bloco de perdas lia stock_movements.quantidade e
-- m.produto_id. A tabela tem product_id e quantity, e quantity e sempre positiva (CHECK > 0):
-- a saida esta no type. Ou seja, mesmo sem preco_custo o item P06.F4.I07 nunca seria calculado.
--
-- Decisao do dono mantida: sem custo no cadastro nao se inventa valor.
--   * P06.F3.I05 valor imobilizado: sai em UNIDADES (unidade 'un') -- soma das quantidades
--     positivas em estoque, que e o que o Estoki sabe medir.
--   * P06.F4.I07 perda: soma das unidades que sairam do armazem na janela (unidade 'un'), com o
--     numero de ocorrencias de perda como amostra. Zero = nenhuma unidade perdida, nunca
--     "custo zero". O item nao some quando ha perda sem unidade lancada.
--
-- Base: corpo lido da producao em 31/12/2026 (unico arquivo dono, regra do 6109).
-- Idempotente: CREATE OR REPLACE. Volta: supabase/rollbacks/<esta versao>.volta.sql (BEGIN/COMMIT).

create or replace function public.indicadores_360_estoki(p_chave text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $fn$
declare
  -- Data de estreia (Q55): antes dela o dado nao e real e nao entra na conta.
  c_estreia    constant date := date '2027-01-05';
  -- Janela de contagem: um ciclo de inventario vive 90 dias. Antes disso a
  -- acuracidade nao pode ser medida contra algo que ninguem contou.
  c_janela_contagem constant interval := interval '90 days';
  -- Recebimento parado por mais tempo que isso deixa a area travada.
  c_horas_travado   constant integer := 24;

  v_empresa      text;
  v_nome         text;
  v_itens        jsonb := '[]'::jsonb;
  v_hoje         date := (now() at time zone 'America/Sao_Paulo')::date;
  v_inicio_mes   date := date_trunc('month', (now() at time zone 'America/Sao_Paulo'))::date;
  v_fim_mes      date := (date_trunc('month', (now() at time zone 'America/Sao_Paulo')) + interval '1 month - 1 day')::date;
  v_qtd          integer;
  v_num          numeric;
  v_valor        numeric;
  v_rec          record;
begin
  -- ---- 1. autenticacao da chave ----
  select c.nome, c.empresa_id into v_nome, v_empresa
    from public.indicadores_360_chaves c
   where c.chave_hash = encode(extensions.digest(p_chave, 'sha256'), 'hex')
     and c.ativo
     and (c.expira_em is null or c.expira_em > now())
   limit 1;

  if v_nome is null then
    raise exception 'chave invalida para indicadores-360' using errcode = '42501';
  end if;

  -- ---- 2. P06.F3.I05 valor imobilizado dentro de casa ----
  -- Foto do momento, nao do mes: o que esta no armazem hoje.
  -- Sem coluna de custo no cadastro de produto (medido em 31/12/2026): o valor imobilizado sai
  -- em UNIDADES. Inventar preco seria pior que dizer em que unidade o numero esta medido.
  select count(distinct e.produto_id), coalesce(sum(e.quantidade), 0)
    into v_qtd, v_valor
    from public.estoque_posicao e
   where coalesce(e.quantidade, 0) > 0;

  if v_qtd > 0 then
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P06.F3.I05',
      'recorte', jsonb_build_object('empresa', v_empresa, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', v_hoje, 'fim', v_hoje),
      'valor', round(v_valor, 0),
      'unidade', 'un',
      'n_amostra', v_qtd,
      'referencia_abrir', '/estoque?filtro=valor-imobilizado'
    );
  end if;

  -- ---- 3. P06.F4.I01 acuracidade por contagem ----
  -- Posicoes que bateram / posicoes contadas. O que passou pela contagem no periodo.
  select count(*), count(*) filter (where c.quantidade_contada is not distinct from c.quantidade_sistema)
    into v_qtd, v_valor
    from public.inventario_contagens c
   where c.quantidade_contada is not null
     and c.created_at >= now() - c_janela_contagem;

  if v_qtd > 0 then
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P06.F4.I01',
      'recorte', jsonb_build_object('empresa', v_empresa, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
      'periodo', jsonb_build_object('tipo', 'trimestre', 'inicio', (now() - c_janela_contagem) at time zone 'America/Sao_Paulo',
                                    'fim', v_hoje),
      'valor', round(v_valor::numeric / v_qtd * 100, 2),
      'unidade', '%',
      'n_amostra', v_qtd,
      'referencia_abrir', '/inventario?filtro=divergencias'
    );

    -- ---- 4. P06.F4.I02 tamanho do desvio ----
    -- Mediana da diferenca absoluta, em unidades, so entre os que divergiram.
    select count(x.dif), round(percentile_cont(0.5) within group (order by x.dif)::numeric, 2)
      into v_qtd, v_valor
      from (
        select abs(c.quantidade_contada - coalesce(c.quantidade_sistema, 0)) as dif
          from public.inventario_contagens c
         where c.quantidade_contada is not null
           and c.quantidade_contada is distinct from c.quantidade_sistema
           and c.created_at >= now() - c_janela_contagem
      ) x;

    if v_qtd > 0 then
      v_itens := v_itens || jsonb_build_object(
        'codigo', 'P06.F4.I02',
        'recorte', jsonb_build_object('empresa', v_empresa, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
        'periodo', jsonb_build_object('tipo', 'trimestre', 'inicio', (now() - c_janela_contagem) at time zone 'America/Sao_Paulo',
                                      'fim', v_hoje),
        'valor', v_valor,
        'unidade', 'unidades',
        'n_amostra', v_qtd,
        'referencia_abrir', '/inventario?filtro=divergencias'
      );
    end if;
  end if;

  -- ---- 5. P06.F4.I03 cobertura da contagem ----
  -- Enderecos com saldo que foram contados na janela / enderecos com saldo.
  select
    (select count(distinct e.posicao_id) from public.estoque_posicao e where coalesce(e.quantidade, 0) > 0),
    (select count(distinct c.posicao_id)
       from public.inventario_contagens c
       join public.estoque_posicao e on e.posicao_id = c.posicao_id
      where c.quantidade_contada is not null and c.created_at >= now() - c_janela_contagem)
    into v_qtd, v_num;

  if coalesce(v_qtd, 0) > 0 and v_num is not null then
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P06.F4.I03',
      'recorte', jsonb_build_object('empresa', v_empresa, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
      'periodo', jsonb_build_object('tipo', 'trimestre', 'inicio', (now() - c_janela_contagem) at time zone 'America/Sao_Paulo',
                                    'fim', v_hoje),
      'valor', round(v_num::numeric / v_qtd * 100, 2),
      'unidade', '%',
      'n_amostra', v_qtd,
      'referencia_abrir', '/inventario'
    );
  end if;

  -- ---- 6. P06.F4.I04 ajustes de saldo (mes corrente) ----
  select count(*), coalesce(sum(abs(a.diferenca)), 0)
    into v_qtd, v_valor
    from public.ajustes_estoque a
   where (a.created_at at time zone 'America/Sao_Paulo')::date between greatest(v_inicio_mes, c_estreia) and v_fim_mes;

  if v_qtd > 0 then
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P06.F4.I04',
      'recorte', jsonb_build_object('empresa', v_empresa, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
      'periodo', jsonb_build_object('tipo', 'mes', 'inicio', greatest(v_inicio_mes, c_estreia), 'fim', v_fim_mes),
      'valor', v_qtd,
      'unidade', 'ajustes',
      'n_amostra', v_qtd,
      'referencia_abrir', '/estoque?filtro=ajustes'
    );
  end if;

  -- ---- 7. P06.F4.I07 perda total sobre o que passou ----
  select count(*)
    into v_qtd
    from public.ocorrencias_perda o
   where (o.created_at at time zone 'America/Sao_Paulo')::date >= c_estreia
     and o.created_at >= now() - c_janela_contagem;

  if v_qtd > 0 then
    -- Sem coluna de custo no cadastro (medido em 31/12/2026) o divisor em dinheiro nao existe.
    -- A perda passa a ser medida em UNIDADES contra o que saiu do armazem na janela, e o item
    -- diz isso na propria unidade. Zero significa "nenhuma unidade perdida", nao "custo zero".
    -- stock_movements guarda product_id/quantity e so aceita quantity positiva: a saida e o
    -- proprio type (medido em 31/12/2026).
    select coalesce(sum(abs(m.quantity)), 0), count(*)
      into v_num, v_qtd
      from public.stock_movements m
     where m.created_at >= now() - c_janela_contagem
       and coalesce(m.quantity, 0) > 0
       and coalesce(m.type, '') in ('saida', 'saída', 'out', 'perda', 'perda_estoque');

    if v_num > 0 then
      v_itens := v_itens || jsonb_build_object(
        'codigo', 'P06.F4.I07',
        'recorte', jsonb_build_object('empresa', v_empresa, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
        'periodo', jsonb_build_object('tipo', 'trimestre', 'inicio', (now() - c_janela_contagem) at time zone 'America/Sao_Paulo',
                                      'fim', v_hoje),
        'valor', round(v_num, 0),
        'unidade', 'un',
        'n_amostra', v_qtd,
        'referencia_abrir', '/estoque?filtro=perdas'
      );
    end if;
  end if;

  -- ---- 8. P06.F5.I02 material sem endereco ----
  select count(*) into v_qtd
    from public.estoque_posicao e
    left join public.posicoes_estoque pos on pos.id = e.posicao_id
   where coalesce(e.quantidade, 0) > 0
     and (e.posicao_id is null or pos.id is null);

  if v_qtd > 0 then
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P06.F5.I02',
      'recorte', jsonb_build_object('empresa', v_empresa, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', v_hoje, 'fim', v_hoje),
      'valor', v_qtd,
      'unidade', 'posicoes',
      'n_amostra', v_qtd,
      'referencia_abrir', '/estoque?filtro=sem-endereco'
    );
  end if;

  -- ---- 9. P06.F5.I03 area de recebimento travada ----
  -- Recebimento que chegou e continua sem conferencia depois do prazo. A chegada e o
  -- proprio recebimento lancado (a tabela nao tem hora de entrada separada).
  select count(*) into v_qtd
    from public.receivings r
   where coalesce(r.created_at, now()) < now() - make_interval(hours => c_horas_travado)
     and coalesce(r.status, '') not in ('concluido', 'concluida', 'concluído', 'concluída', 'cancelado', 'cancelada');

  if v_qtd > 0 then
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P06.F5.I03',
      'recorte', jsonb_build_object('empresa', v_empresa, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', v_hoje, 'fim', v_hoje),
      'valor', v_qtd,
      'unidade', 'recebimentos',
      'n_amostra', v_qtd,
      'referencia_abrir', '/recebimento?filtro=travado'
    );
  end if;

  return jsonb_build_object(
    'contrato_versao', '1',
    'fonte', 'estoki',
    'gerado_em', to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SSOF'),
    'sinal_de_vida', to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD"T"HH24:MI:SSOF'),
    'data_de_estreia', to_char(c_estreia, 'YYYY-MM-DD'),
    'itens', v_itens
  );
end;
$fn$;

-- Permissoes como estao na producao (medido: postgres, authenticated, service_role, anon).
revoke all on function public.indicadores_360_estoki(text) from public;
grant execute on function public.indicadores_360_estoki(text) to anon, authenticated, service_role;

comment on function public.indicadores_360_estoki(text) is
  'Porta indicadores-360 do Estoque (contrato v1, Q70). Devolve P06.F3.I05, P06.F4.I01-I04 e I07, P06.F5.I02-I03 ja calculados. Sem chave valida em indicadores_360_chaves, recusa com 42501. Sem dado, o item nao vai. Valor imobilizado e perda saem em unidades: produtos nao tem coluna de custo, e nao se inventa preco.';
