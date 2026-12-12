# Auditoria — veredito das mudanças entre 1412962 e HEAD (37217c6)

Gerado em 2026-11-29. Releitura do checkout em `/home/user/Estoki_V2` no HEAD `37217c6`
("fix(edges): conecta 6 funcoes as tabelas reais de producao (#368)"), confrontando cada
item com o código real (não com a descrição do achado antigo). Critério de "implementado"
conforme `AGENTS.md`: ponta a ponta, sem mock/stub/TODO, com chamador real (UI, cron ou edge).

Todos os 10 itens abaixo **mantiveram** o status proposto pela lente cética — a evidência
citada se sustenta integralmente na leitura do código.

## idx 224 — cron-weekly: sem agendamento e quebra no primeiro passo

**status final: parcial** (melhorou, mas segue quebrado)

- `supabase/functions/cron-weekly/index.ts:24` ainda chama `supabase.raw("min_stock")`,
  API inexistente no supabase-js v2 — `TypeError` no 1º passo, antes de chegar nos demais.
- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:11` — a coluna
  `min_stock` em `products` **agora existe** (antes não existia).
- `weekly_digest` (usada em `index.ts:46`), `recalculate_weekly_stats` (RPC, `index.ts:39`),
  `activity_logs` (`index.ts:32`) e `cron_logs` (`index.ts:51`) continuam **inexistentes**
  em `supabase/migrations/*.sql` (grep vazio para as quatro).
- Nenhum `cron.schedule` nem workflow chama `cron-weekly` — sem agendador.

Lacunas: `supabase.raw` continua quebrando a função inteira; as 4 tabelas/coluna/RPC usadas
nos passos 2–4 continuam inexistentes; sem cron ou chamador.

## idx 230 — report-daily / report-weekly / report-monthly: stubs sem disparo

**status final: parcial** (melhorou: deixou de ser eco)

- `supabase/functions/report-daily/index.ts:19-55` agora exige sessão (`exigirSessao`,
  linha 21), valida o corpo com Zod (`RelatorioPeriodoSchema`) e repassa para a função
  `reports` com `{report: "inventory_summary", params}`, lendo o corpo real devolvido.
  `report-weekly` e `report-monthly` seguem o mesmo padrão, só muda a janela padrão.
- `supabase/functions/reports/index.ts` implementa `inventory_summary` como case real.
- `grep -rn "report-daily|report-weekly|report-monthly" src/ supabase/migrations/ *.yml`
  → nenhum resultado: nenhum chamador fora dos próprios arquivos (sem cron, sem UI).

Lacuna: lógica real, mas sem nenhum agendamento ou entrada de UI que os chame.

## idx 236 — alert-expiration: sem agendamento e sobre tabelas inexistentes

**status final: implementado**

- `supabase/functions/alert-expiration/index.ts:44-46` lê `lotes` (schema PT real);
  `:67-72` lê `alertas_historico` para dedup; `:116-120` grava em `alertas_historico`.
- `CREATE TABLE public.lotes` em
  `supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:77`;
  `CREATE TABLE public.alertas_historico` em
  `supabase/migrations/20251216161138_95eefea7-eb4a-44b6-bb2d-4cba5d09e1bb.sql:36` —
  ambas existem.
- `index.ts:6,13` usa `exigirSessaoOuCron`
  (`supabase/functions/_shared/auth.ts:77-79`).
- Cron real: `supabase/migrations/20261121130000_AUTO01_alert-expiration-cron.sql:13-17`
  — `cron.schedule('alert-expiration-daily', '0 7 * * *', ...net.http_post.../alert-expiration...)`.
- `git log --oneline --follow -- supabase/functions/alert-expiration/index.ts` confirma
  `b6fac32 "fix: alert-expiration no schema PT real (lotes) + cron diario (#149)"`.

Lacuna: valor efetivo do segredo de cron no Vault de produção — NÃO VERIFICADO
estaticamente (depende de runtime/produção).

## idx 237 — alert-pending-orders: sem agendamento e join em tabela inexistente

**status final: parcial** (melhorou: schema corrigido, mas sem chamador)

- `supabase/functions/alert-pending-orders/index.ts:9-14` (comentário explica a troca);
  `:35-39` lê `orders` com colunas reais `codigo`/`cliente_nome` (sem embed em
  `customers`); `:64` grava em `stock_alerts`.
- `CREATE TABLE IF NOT EXISTS public.orders` em
  `supabase/migrations/20260512180116_3205b2c7-9a11-48f3-b9b2-e5ed6a3ae7b9.sql:10`;
  `CREATE TABLE IF NOT EXISTS public.stock_alerts` em
  `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:46` — ambas existem.
- `index.ts:18` ainda usa `exigirSessao` (não `exigirSessaoOuCron`); grep em `src/`,
  `supabase/migrations/*.sql` e workflows por `alert-pending-orders` → nenhum resultado:
  sem `cron.schedule` e sem chamador de frontend.

Lacuna: schema corrigido, mas continua sem cron e sem chamador — "sem chamador = parcial".

## idx 238 — alert-stock-low: sem agendamento e sobre schema inexistente

**status final: parcial** (melhorou: schema corrigido, mas sem chamador)

- `supabase/functions/alert-stock-low/index.ts:9-14` (comentário explica a troca);
  `:20-30` pagina `estoque_posicao` (`produto_id`, `quantidade`) em vez de
  `location_stock`; `:57-63` lê `produtos` real; `:91` grava em `stock_alerts`.
- `CREATE TABLE public.produtos` em
  `supabase/migrations/20251216155903_52c599ec-7e02-4b42-9164-1542337d24f0.sql:56`;
  `CREATE TABLE public.estoque_posicao` na mesma migration, linha 96;
  `stock_alerts` em `20261121090000_EST01_stock-alert-backbone.sql:46`.
- `index.ts:39` ainda usa `exigirSessao`; grep por `alert-stock-low` em `src/`,
  `supabase/migrations/*.sql` e workflows → nenhum resultado: sem cron, sem UI.

Lacuna: schema corrigido, mas sem disparo (nem cron, nem UI) — "sem chamador = parcial".

## idx 239 — stock-alert: RPC e tabela inexistentes

**status final: implementado**

- `supabase/functions/stock-alert/index.ts:20-23` lê `produtos` + embed
  `estoque_posicao(quantidade)`, somado em memória (sem RPC como filtro).
- `:33-35` lê `alertas_config` (regras editáveis) e monta via `montarAlertas`
  (`supabase/functions/_shared/alertas.ts`); `:57` grava em `alertas_historico`.
- `index.ts:9` usa `exigirSessaoOuCron`.
- `alertas_config` em
  `supabase/migrations/20251216161138_95eefea7-eb4a-44b6-bb2d-4cba5d09e1bb.sql:20`;
  `alertas_historico` na mesma migration, linha 36.
- Cron real: `supabase/migrations/20261121120000_EST01_stock-alert-cron.sql:11-16` —
  `cron.schedule('stock-alert-daily', '45 6 * * *', ...net.http_post.../stock-alert...)`.

Lacuna: valor efetivo do segredo de cron no Vault — NÃO VERIFICADO estaticamente.

## idx 240 — check-expiration / tabela 'lots' inexistente

**status final: implementado**

- `check-expiration` (a função quebrada que consultava `lots`) foi **removida**:
  `git show --stat 1637f78` = "chore: remove check-expiration, fonte morta que
  consultava lots (#362)"; `supabase/functions/check-expiration/` não existe no HEAD.
- Em seu lugar, `alert-expiration` (ver idx 236) consulta `lotes` (schema PT real) e
  está agendada via `cron.schedule` real.
- `supabase/functions/cron-daily/index.ts:32` ainda invoca `expiration-check` (stub de
  eco, `supabase/functions/expiration-check/index.ts`) — código morto residual, mas
  não afeta mais a verificação de validade (já feita por `alert-expiration`).

Lacuna (residual, não bloqueante): `expiration-check` continua sendo chamado por
`cron-daily` sem fazer nada útil.

## idx 241 — check-reorder / reorder-check: reposição automática

**status final: parcial** (melhorou: tabelas criadas e reorder-check agendado)

- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:7-16` adiciona
  `current_stock/reorder_point/reorder_quantity/safety_stock/avg_daily_sales/min_order_qty`
  em `products`; `:19-25` cria `suppliers`; `:28-41` cria `reorder_suggestions`;
  `get_reorder_point` RPC na mesma migration — tudo que antes faltava agora existe.
- `supabase/migrations/20261121110000_EST01_reorder-check-cron.sql:11-16` agenda
  `cron.schedule('reorder-check-daily', '30 6 * * *', ...net.http_post.../reorder-check...)`.
- `supabase/functions/reorder-check/index.ts:19-55` não usa `supabase.raw`; usa
  `current_stock`/`reorder_point` reais e grava em `reorder_suggestions`.
- `supabase/functions/check-reorder/index.ts:16-18` **ainda** faz
  `.lte("stock_quantity", supabase.rpc("get_reorder_point"))` (passa o builder, não o
  valor) — cai no catch; mas o fallback em `:19-24` usa colunas reais
  (`reorder_point`/`stock_quantity`), então devolve contagem correta em vez de mentir
  com `alerts:0`.
- `check-reorder` continua sem `cron.schedule`; único chamador é
  `src/pages/admin/SimulationPage.tsx:44` (painel de simulação, aceita `[200,500]`),
  não automação de produção.

Lacunas: `check-reorder` segue sem agendamento/chamador de produção; o bug de passar o
builder do RPC em `check-reorder/index.ts:17` não foi corrigido, só deixou de importar
porque o fallback agora usa dados reais. `reorder-check` (a via de produção) está correta
e agendada.

## idx 247 — Alertas Inteligentes: tipos configuráveis sem avaliador

**status final: parcial** (melhorou: 1 avaliador passou a ler a config)

- `supabase/functions/stock-alert/index.ts:33-35` lê `alertas_config` e usa
  `supabase/functions/_shared/alertas.ts:montarAlertas` para gerar `estoque_minimo`,
  `ponto_pedido` e `estoque_maximo`, respeitando `ativo` e `severidade`
  (`alertas.ts:47-50,52-56`).
- `grep -n "alertas_config" supabase/functions/alert-expiration/index.ts
supabase/functions/alerta-divergencia-fornecedor/index.ts` → vazio: nenhum dos dois lê
  a config.
- `grep -rln "posicao_ociosa|gargalo_triagem|item_sem_movimentacao"
supabase/functions/*/index.ts` → vazio: esses 3 tipos continuam sem gerador.

Lacunas: 3 dos 8 tipos (`posicao_ociosa`, `gargalo_triagem`, `item_sem_movimentacao`) sem
avaliador; `vencimento_proximo` (alert-expiration) e `divergencia_inventario`
(alerta-divergencia-fornecedor) têm gerador mas ignoram `alertas_config`.

## idx 249 — inventario_config: campos nunca lidos

**status final: parcial** (melhorou: 2 dos 7 campos passaram a ser lidos)

- `src/hooks/useInventarioConfig.ts:62-117` agora lê/grava `inventario_config` de
  verdade (CRUD real da tela de configuração).
- `src/hooks/useInventarioCiclico/index.ts:7,16-32` busca `threshold_divergencia` de
  `inventario_config` e usa `divergenciaExcedeTolerancia` para decidir divergência —
  esse campo passou a ser realmente consumido fora do CRUD.
- `grep -rn "frequencia_zona|alerta_posicao_ociosa_dias|alerta_vencimento_dias" src/
supabase/functions/ --include=*.ts --include=*.tsx | grep -v __tests__ | grep -v
useInventarioConfig.ts | grep -v InventarioConfigTab.tsx` → só aparições em
  `src/integrations/supabase/types.ts` (tipos gerados): nenhum código de negócio lê
  esses 5 campos.

Lacunas: `frequencia_zona_a/b/c` (7/14/30 dias) sem leitor — nenhuma geração automática
de ciclos por curva ABC; `alerta_posicao_ociosa_dias` e `alerta_vencimento_dias` sem
leitor fora do CRUD da tela de configuração.

---

## Resumo

| idx | título curto                                          | status final | mantido vs. proposto |
| --- | ----------------------------------------------------- | ------------ | -------------------- |
| 224 | cron-weekly quebrado                                  | parcial      | mantido              |
| 230 | report-daily/weekly/monthly sem disparo               | parcial      | mantido              |
| 236 | alert-expiration                                      | implementado | mantido              |
| 237 | alert-pending-orders sem chamador                     | parcial      | mantido              |
| 238 | alert-stock-low sem chamador                          | parcial      | mantido              |
| 239 | stock-alert                                           | implementado | mantido              |
| 240 | check-expiration removido / alert-expiration no lugar | implementado | mantido              |
| 241 | check-reorder (sim) / reorder-check (produção)        | parcial      | mantido              |
| 247 | Alertas Inteligentes: 3/8 tipos sem avaliador         | parcial      | mantido              |
| 249 | inventario_config: 5/7 campos sem leitor              | parcial      | mantido              |

---

## Atualização de 16/12/2026 — ruptura de estoque gerando ~500 alertas falsos por rodada

Medição em produção antes da correção: `alertas_historico` com **933** alertas ativos de
`estoque_minimo`, dos quais apenas **10** tinham limiar configurado e **1** tinha linha em
`estoque_posicao`; **923** eram produtos do catálogo importado do Promo Gifts (sem WMS), exemplo
`XBZ-09443-ROS`. Ou seja: a regra de ruptura (`atual <= 0` → severidade `urgente`) não exigia que o
produto fosse controlado pelo WMS, e cada execução do `stock-alert` criava o lote de alertas.

Correção (PR #999, mergeada em 16/12 `025086f3`): `_shared/alertas.ts` ganhou `tem_controle_estoque`
opcional — ausente conta como `true`, para não mudar o contrato de quem não calcula o sinal — e a
ruptura passou a exigir `tem_controle_estoque !== false`. `stock-alert/index.ts` calcula a flag por
produto (tem linha em `estoque_posicao` **ou** limiar > 0) e aplica o mesmo critério ao
`out_of_stock`. Dois testes novos em `_shared/alertas_test.ts` (15/15 verdes), `deno check` e
`prettier --check` limpos.

Verificação em produção depois do deploy: `net.http_post` com `x-cron-secret` devolveu HTTP 200 e
`{"alerts_created":0,"alerts_conflitados":6,"low_stock":11,"out_of_stock":11}` — zero alertas novos,
11 produtos realmente controlados.

⚠️ **Pendente de aprovação do dono (regra 8):** os **933** alertas já gravados continuam na tabela e
aparecem em `/alertas`. Limpar é deleção de dado em produção; o critério seguro é remover os alertas de
`estoque_minimo` cujo produto não tem posição em `estoque_posicao` nem limiar > 0.

