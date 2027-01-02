-- E314 - os indicadores do Estoque deixam de contar o lote da prova diaria.
--
-- public.indicadores_360_estoki somava contagem e ajuste sem olhar lotes.eh_teste (20270114000000).
-- BASE: o corpo da 20270130000000 da PR #1657 (ainda aberta), que conserta a leitura de
-- produtos.preco_custo, coluna inexistente: hoje a funcao em producao (20270108000000) falha em
-- toda chamada com chave valida. A unica diferenca para aquele corpo e o filtro de lote de prova
-- em P06.F4.I01, I02, I03 e I04. Linha sem lote segue contando. Nada e apagado.
--
-- ORDEM: depende de lotes.eh_teste (20270114000000); desfazer aquela exige desfazer esta antes.
-- ORDEM: aplicar DEPOIS das 20270123000000/20270130000000 (se a #1657 entrar); aplicada antes
-- delas, o filtro seria sobrescrito. Sem a #1657, esta mudanca sozinha ja resolve.
--
-- create or replace preserva dono; grants reafirmados. Nao ha tabela nova (RLS inalterada).
-- search_path e SECURITY DEFINER mantidos.
-- Volta: supabase/rollbacks/20270204000000_E314_indicadores_360_sem_lote_de_prova.volta.sql

begin;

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
  -- Sem coluna de custo no banco, o valor sai em UNIDADES: R$ aqui seria numero inventado.
  select count(distinct e.produto_id), coalesce(sum(e.quantidade), 0), coalesce(sum(e.quantidade), 0)
    into v_qtd, v_num, v_valor
    from public.estoque_posicao e
   where coalesce(e.quantidade, 0) > 0;

  if v_qtd > 0 then
    v_itens := v_itens || jsonb_build_object(
      'codigo', 'P06.F3.I05',
      'recorte', jsonb_build_object('empresa', v_empresa, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', v_hoje, 'fim', v_hoje),
      'valor', v_valor,
      'unidade', 'unidades',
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
     and c.created_at >= now() - c_janela_contagem
     and not exists (select 1 from public.lotes l where l.id = c.lote_id and l.eh_teste);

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
           and not exists (select 1 from public.lotes l where l.id = c.lote_id and l.eh_teste)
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
      where c.quantidade_contada is not null and c.created_at >= now() - c_janela_contagem
        and not exists (select 1 from public.lotes l where l.id = c.lote_id and l.eh_teste))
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
   where (a.created_at at time zone 'America/Sao_Paulo')::date between greatest(v_inicio_mes, c_estreia) and v_fim_mes
     and not exists (select 1 from public.lotes l where l.id = a.lote_id and l.eh_teste);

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
  -- Prejuizo reconhecido na janela dividido pelo valor que saiu do armazem na janela.
  select coalesce(sum(o.valor_prejuizo), 0), count(*)
    into v_valor, v_qtd
    from public.ocorrencias_perda o
   where (o.created_at at time zone 'America/Sao_Paulo')::date >= c_estreia
     and o.created_at >= now() - c_janela_contagem;

  -- P06.F4.I07 (perda total sobre o que passou) depende do valor em R$ que saiu do armazem, e o
  -- banco nao tem custo (`produtos` sem coluna de custo, medido em 31/12/2026). Pelo contrato,
  -- sem dado o item NAO vai na resposta: um 0% ou um percentual sobre custo ficticio mentiria
  -- para o Promo 360. Volta a sair quando `produtos` tiver custo real.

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
  -- Recebimento que chegou e continua sem conferencia depois do prazo.
  select count(*) into v_qtd
    from public.receivings r
   where r.created_at < now() - make_interval(hours => c_horas_travado)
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

revoke all on function public.indicadores_360_estoki(text) from public;
grant execute on function public.indicadores_360_estoki(text) to anon, authenticated, service_role;

comment on function public.indicadores_360_estoki(text) is
  'Porta indicadores-360 do Estoque (contrato v1, Q70). Devolve P06.F3.I05, P06.F4.I01-I04 e I07, P06.F5.I02-I03 ja calculados. Sem chave valida em indicadores_360_chaves, recusa com 42501. Sem dado, o item nao vai.';

commit;
