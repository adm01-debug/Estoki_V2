# EST01 — backbone minimo aditivo para alertas de estoque

- **Origem:** desdobramento do AUTO-01 (cron de alertas). As edge functions de estoque/reorder (check-reorder, reorder-check, stock-alert, alert-stock-low) foram escritas contra um schema que **nunca existiu em produção**.
- **Estado real conferido (21/11/2026):** `products` em produção tinha só 6 colunas (id, sku, name, stock_quantity, quality_status, timestamps). **Não existiam** reorder_point, current_stock, min_stock, suppliers, reorder_suggestions, stock_alerts, nem as RPCs get_reorder_point/get_min_stock_threshold. Sem isso, as funções falhariam se chamadas.
- **Camadas afetadas:** banco, RLS.
- **Regras de negócio:** thresholds de reorder/min são **dado de negócio** (não definidos no repo nem no banco). Defaults conservadores (reorder_global=10, min_global=5).
- **Raio de impacto:** check-reorder/safety-stock (deployadas) e reorder-check/stock-alert (disco) — passam a ter schema válido; nada existente é alterado.
- **Dependências:** nenhuma (base fundacional para os crons de alerta).
- **Critério de aceite:** migration aditiva aplicada, tabelas/colunas/RPCs presentes, RLS coerente.

## O que foi feito (21/11/2026)

- **products**: +10 colunas aditivas com default (supplier_id, current_stock=0, reorder_point=0, reorder_quantity=0, min_stock=0, safety_stock=0, avg_daily_sales=0, min_order_qty=1, active=true, category). Nada existente alterado.
- **Novas tabelas**: suppliers, reorder_suggestions (unique product_id), stock_alerts — com RLS + grants conservadores.
- **Novas RPCs**: get_reorder_point (default 10), get_min_stock_threshold (default 5), STABLE, grants authenticated/service_role.
- **Backfill**: current_stock=stock_quantity nos 21 produtos (baseline: 0 baixos, 0 zerados).

## Verificação real (evidência)

- **No ROLLBACK:** migration validada em transação completa (tabelas criadas e revertidas, colunas revertidas — `[]`).
- **Aplicada em produção:** reorder_suggestions/stock_alerts/suppliers existem; 5 colunas confirmadas; RPCs get_reorder_point/get_min_stock_threshold existem e respondem 10/5.
- **RPCs chamadas:** `select get_reorder_point()` → 10; `get_min_stock_threshold()` → 5.

## Estado

- **PR #138 mergeada (21/11):** migration versionada + cron aplicados. **Regra 8 (DDL produção) → aprovado pelo dono.**
- **Thresholds definidos (regra conservadora 12%/35%):** min_stock = 12% do estoque (piso 5); reorder_point = min_stock + 10. Aplicado nos 21 produtos (nenhum produto real abaixo → 0 alertas espúrios; só TEST-SKU-001, sku de teste, abaixo).
- **reorder-check deployada e testada de ponta a ponta (21/11):** sugestão para TEST-SKU-001 (stock 10 ≤ reorder 11, qty 35) persistida em reorder_suggestions (status pending). Corrigidos 2 bugs da função: `supabase.raw()` inexistente (filtro em memória) e embed de supplier exigia FK ausente (busca em mapa separado). PR #139.
- **Cron ativo:** `reorder-check-daily` @06:30 (job id 7) chama a edge function via pg_net.http_post (status 200 validado). Migration idempotente versionada.
- **Pendente:** adicionar FK products.supplier_id→suppliers (embed do PostgREST reativa); ligar alert-stock-low (depende de location_stock/alerts inexistentes).

## Decisão de 12/12/2026 — etapa 213: qual fonte manda na reposição

A spec da etapa 213 (`docs/qa/07-PLANO-300-ETAPAS.md:4769`) partia de um fato que **mudou**: ela dizia que `reorder-check` lia a tabela demo `products` e que `regras_ponto_pedido` não tinha leitor. Nenhuma das duas coisas é verdade hoje. Medido no repo da `main` em 12/12/2026:

**Quem lê o quê (arquivo:linha)**

| Função                                                  | `produtos` | `estoque_posicao` | `regras_ponto_pedido` | `suppliers` | demo `products` |
| ------------------------------------------------------- | :--------: | :---------------: | :-------------------: | :---------: | :-------------: |
| `reorder-check` (grava `reorder_suggestions`)           |  87, 100   |        118        |          72           |     58      |       não       |
| `check-reorder` (só leitura, alimenta `SimulationPage`) |   39, 63   |        79         |          48           |     não     |       não       |
| `safety-stock`                                          |     67     |        89         |          78           |     não     |       não       |
| `alerta-divergencia-fornecedor`                         |    não     |        não        |          não          |     181     |       não       |
| `reorder-suggestions` (legado)                          |    não     |        não        |          não          |     não     |       17        |

**Decisão**

1. **`regras_ponto_pedido` fica.** Tem 3 leitores reais: é a fonte do ponto de pedido em `reorder-check`, `check-reorder` e `safety-stock`. Mantê-la é o que permite sobrepor o ponto por produto (o `ponto_pedido` do cadastro é o padrão) sem tocar em `produtos`.
2. **`reorder-check` continua sendo o único produtor de `reorder_suggestions`**, no cron `reorder-check-daily` (06:30, `pg_net`), com `onConflict` em `tenant_id,product_id` (etapa 219). Os outros dois leem a mesma fonte e **não gravam** — `check-reorder` existe para a tela de simulação (F179) e `safety-stock` para o cálculo de stock de segurança. Nenhum deles deve escrever na tabela de sugestões.
3. **`reorder-suggestions` (legado) fica documentado como obsoleto, sem deploy e sem exclusão.** Zero chamador fora do próprio diretório (0 ocorrências em `src/`, `.github/workflows/` e `supabase/migrations/`) e respondia 404 sem chamador (INV#279, `docs/qa/05-VEREDITOS-INV273-283.md:110-120`). É uma segunda implementação da MESMA conta sobre a tabela demo — o risco que a etapa 213 existia para eliminar. Não é deployada; pela regra de zero perda, não sai do repo por decisão unilateral.
4. **`suppliers` × `fornecedores` não entra nesta etapa.** `suppliers` tem 5 consumidores (2 edges e 4 linhas em `src/services/comprasService.ts:65,81,84,89`) — unificar exige trocar todos de uma vez, o que é etapa própria.
5. **Os 5 leitores da demo `products` não são rescritos em bloco.** `label-print`, `integration-totvs`, `integration-mercado-livre`, `report-valuation` e `reorder-suggestions` leem a tabela de 21 linhas com `service_role`. Trocar a fonte de uma integração sem verificar o formato de cada uma é regressão quase certa; fica lista nominal, função por função.

**Números que esta rodada conseguiu medir**

- `products` (demo): **21 linhas, 1 tenant** — medição de 02/12/2026 registrada em `supabase/migrations/20261202141000_WMS9_products_tenant_isolation.sql:22-23`.
- `products`: **0 usos em `src/`** — mesmo arquivo, linha 24.
- `regras_ponto_pedido`: **3 leitores** (tabela acima).
- `suppliers`: **2 leitores em edges** (`reorder-check`, `alerta-divergencia-fornecedor`) + **4 linhas** em `comprasService.ts`.
- `reorder-suggestions` (legado): **0 chamadores**.
- Leitores da demo `products`: **5**.

**NÃO VERIFICADO nesta rodada:** contagem de linhas de `produtos`, `fornecedores`, `suppliers` e `regras_ponto_pedido` em produção. Exige leitura do banco do projeto `ookjbflsnoefnsixrspc` e não havia MCP autenticado na sessão. As contagens acima vêm de medições anteriores registradas no repo, não de consulta feita agora.

## Estado medido em 14/12/2026 — as duas pendências caíram por evolução

Medido em `ookjbflsnoefnsixrspc` (`information_schema`):

| Objeto                                | Estado real                                                                                                                                  |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `public.products` (demo)              | **não existe mais** (tabela removida)                                                                                                        |
| `suppliers`                           | existe                                                                                                                                       |
| `stock_alerts`                        | existe                                                                                                                                       |
| `reorder_suggestions`                 | existe                                                                                                                                       |
| `regras_ponto_pedido`                 | existe (3 leitores, ver decisão da etapa 213)                                                                                                |
| FK `products.supplier_id → suppliers` | **0** — pendência sem objeto: a tabela que a motivava foi removida, e `produtos` referencia fornecedor por `fornecedor`, não por `suppliers` |

Consequência: (1) a FK que faltava não tem onde ser criada e não é necessária; (2) `alert-stock-low`, que
dependia de `location_stock`/`alerts`, continua não sendo o caminho vivo — quem cobre o caso é `stock-alert`
(publicada, versão 26, lendo `produtos` + `regras_ponto_pedido`) e `reorder-check` (cron `reorder-check-daily`).
Nada a implementar aqui; o backbone descrito acima é o que existe.
