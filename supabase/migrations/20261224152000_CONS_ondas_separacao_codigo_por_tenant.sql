-- Etapa 220 / E-162 — `ondas_separacao.codigo` passa a ser unico POR TENANT.
--
-- O codigo da onda e gerado no cliente (`gerarCodigoOnda()`), conferido com um
-- SELECT e so depois inserido (`NovoOndaDialog.tsx`). Dois operadores abrindo o
-- dialogo no mesmo instante recebiam o mesmo codigo, os dois passavam no SELECT e
-- a segunda onda era gravada com codigo repetido — a tela nao conseguia distinguir
-- as duas ondas.
--
-- Repetir codigo entre tenants e legitimo (cada tenant tem seu proprio fluxo de
-- separacao), entao o indice e composto (tenant_id, codigo) — mesma decisao tomada
-- para `purchase_orders.order_number` na etapa 220.
begin;

-- Nada impedia codigo repetido ate aqui: renomeia as repeticoes preservando a onda
-- mais antiga do tenant e sufixando as demais com um codigo livre.
do $$
declare
  r record;
  novo text;
  n int;
begin
  create temp table ondas_renomeadas (tenant_id uuid, codigo text) on commit drop;
  for r in
    select id, codigo, tenant_id
      from (
        select id,
               codigo,
               tenant_id,
               row_number() over (
                 partition by tenant_id, codigo
                 order by data_criacao, id
               ) as ordem
          from public.ondas_separacao
      ) repetidas
     where ordem > 1
  loop
    n := 2;
    loop
      novo := r.codigo || '-' || n;
      -- `not exists` sozinho nao enxerga as linhas ja renomeadas nesta mesma
      -- instrucao (snapshot do comando): o sufixo podia ser reaproveitado e o
      -- indice unico abortar a migration. `ondas_renomeadas` acumula o que a
      -- propria rotina ja ocupou.
      exit when not exists (
        select 1
          from public.ondas_separacao
         where tenant_id = r.tenant_id
           and codigo = novo
      ) and not exists (
        select 1 from ondas_renomeadas o
         where o.tenant_id = r.tenant_id and o.codigo = novo
      );
      n := n + 1;
    end loop;

    update public.ondas_separacao set codigo = novo where id = r.id;
    insert into ondas_renomeadas values (r.tenant_id, novo);
  end loop;
end $$;

create unique index if not exists ondas_separacao_tenant_codigo_key
  on public.ondas_separacao (tenant_id, codigo);

commit;
