-- E314 — O lote da prova diaria precisa dizer que e prova, e o estoque nao pode conta-lo.
--
-- Problema medido em producao (2027-01-14): de 37 lotes, 25 sao da prova diaria (numero_lote
-- comecando em CONF-) e carregam 1.200 unidades de 4.185 no total. Eram 29% do estoque
-- exibido, numero inventado, contra 2.985 unidades realmente recebidas.
--
-- A causa e dupla:
--   1. nao existe nenhuma marca de "isto e prova" em public.lotes. A prova se identifica
--      apenas pelo prefixo do numero, que e texto livre e nao garante nada;
--   2. public.get_multi_warehouse_dashboard() soma public.lotes inteiro, sem filtrar.
--
-- Correcao:
--   * coluna lotes.eh_teste (default false = nenhum lote existente muda de significado);
--   * a funcao public.lotes_marca_prova() preenche a marca sozinha quando o numero comeca
--     em CONF-, entao o insert antigo continua funcionando e passa a ser reconhecido;
--   * o dashboard passa a ignorar lote de prova;
--
-- O saldo continua sendo gravado no lote de prova de proposito: a prova precisa dele para
-- exercitar a conferencia; o que nao pode e ele aparecer como estoque da empresa.

begin;

-- 1. A marca ---------------------------------------------------------------
alter table public.lotes
  add column if not exists eh_teste boolean not null default false;

comment on column public.lotes.eh_teste is
  'E314: lote gerado pela prova diaria. Nao entra em relatorio de estoque. Preenchido por public.lotes_marca_prova().';

-- 2. A marca se preenche sozinha ------------------------------------------
create or replace function public.lotes_marca_prova()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Prefixo CONF- e a convencao da prova diaria. Quem marcar explicitamente (true) tambem vale,
  -- entao o teste pode usar outro numero se precisar.
  if new.numero_lote is not null and upper(new.numero_lote) like 'CONF-%' then
    new.eh_teste := true;
  end if;
  return new;
end;
$$;

-- Funcao de gatilho nao e chamavel por ninguem: quem marca e o Banco, ao gravar o lote.
-- O baseline da EXECUTE a PUBLIC por padrao, entao sem este revoke anon e authenticated aparecem
-- com execucao sobre uma funcao que nunca deve ser chamada direto.
revoke all on function public.lotes_marca_prova() from public, anon, authenticated;

drop trigger if exists lotes_marca_prova on public.lotes;
create trigger lotes_marca_prova
  before insert or update of numero_lote on public.lotes
  for each row execute function public.lotes_marca_prova();

-- 3. Os lotes que ja existem e sao de prova --------------------------------
-- Recalcula o passado com a mesma regra do gatilho. Fica registrado quantos mudaram.
do $$
declare
  v_marcados int;
begin
  update public.lotes
     set eh_teste = true
   where eh_teste is distinct from true
     and numero_lote is not null
     and upper(numero_lote) like 'CONF-%';
  get diagnostics v_marcados = row_count;
  raise notice 'E314: % lote(s) existentes marcados como prova', v_marcados;
end $$;

-- 4. O dashboard do armazem para de contar prova ---------------------------
-- Mesma versao de producao (mesma autorizacao, mesmas colunas de saida), com o filtro.
CREATE OR REPLACE FUNCTION public.get_multi_warehouse_dashboard()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'supervisor')) THEN
    RAISE EXCEPTION 'Acesso restrito a administradores e supervisores';
  END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(t) ORDER BY t.codigo), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      a.id                AS armazem_id,
      a.codigo            AS codigo,
      a.nome              AS nome,
      a.cidade            AS cidade,
      a.estado            AS estado,
      a.ativo             AS ativo,
      a.capacidade_total  AS capacidade_total,
      COALESCE(p.total_posicoes, 0)   AS total_posicoes,
      COALESCE(p.posicoes_ocupadas, 0) AS posicoes_ocupadas,
      CASE WHEN COALESCE(p.total_posicoes,0) > 0
           THEN ROUND((p.posicoes_ocupadas::numeric * 100) / p.total_posicoes, 1)
           ELSE 0 END      AS taxa_ocupacao,
      COALESCE(l.total_lotes, 0)      AS total_lotes,
      COALESCE(l.quantidade_estoque, 0) AS quantidade_estoque,
      COALESCE(o.orders_pendentes, 0) AS orders_pendentes,
      COALESCE(o.orders_total, 0)     AS orders_total,
      COALESCE(t.tarefas_abertas, 0)  AS tarefas_abertas,
      COALESCE(t.tarefas_total, 0)    AS tarefas_total
    FROM public.armazens a
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS total_posicoes,
             count(*) FILTER (WHERE status = 'ocupado') AS posicoes_ocupadas
      FROM public.posicoes_estoque
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) p ON p.warehouse_id = a.id
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS total_lotes,
             COALESCE(sum(quantidade_atual), 0) AS quantidade_estoque
      FROM public.lotes
      WHERE tenant_id = public.effective_tenant_id()
        AND coalesce(eh_teste, false) = false   -- E314: prova nao e estoque
      GROUP BY warehouse_id
    ) l ON l.warehouse_id = a.id
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS orders_total,
             count(*) FILTER (WHERE status IN ('pendente','em_separacao','embalagem')) AS orders_pendentes
      FROM public.orders
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) o ON o.warehouse_id = a.id
    LEFT JOIN (
      SELECT warehouse_id,
             count(*) AS tarefas_total,
             count(*) FILTER (WHERE status NOT IN ('concluida','cancelada')) AS tarefas_abertas
      FROM public.tarefas
      WHERE tenant_id = public.effective_tenant_id()
      GROUP BY warehouse_id
    ) t ON t.warehouse_id = a.id
    -- O filtro da tabela de fora fica DEPOIS dos LEFT JOIN: em SQL a clausula WHERE vem no fim do
    -- FROM, nao colada no `FROM public.armazens a` (ali seria erro de sintaxe).
    WHERE a.tenant_id = public.effective_tenant_id()
  ) t;
  -- E314: o retorno continua o mesmo do que esta no ar ({filiais, generated_at}); a tela
  -- (useMultiWarehouseDashboard.ts) le payload.filiais. So o filtro de lote de prova entrou.
  RETURN jsonb_build_object('filiais', v_result, 'generated_at', now());
END;
$function$;

commit;
