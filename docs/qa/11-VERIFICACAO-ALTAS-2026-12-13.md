# 11 — Verificação das 58 Altas do backlog `09` contra a `main` atual

> Rodada de 13/12/2026, medida no commit `0f56793d` (a auditoria original de `09-BACKLOG-ACHADOS-SEM-ETAPA.md`
> mediu `524a79b`, de 22–23/11). Objetivo: impedir que um agente futuro refaça achado já corrigido e
> mostrar exatamente o que **continua vivo**.
>
> Método: cada achado foi relido no código atual (`arquivo:linha` na coluna de evidência). O que não foi
> relido nesta rodada está marcado como **NÃO VERIFICADO** — não é "resolvido" por omissão.
>
> Resultado: **56 resolvidos na `main`** (os 44 desta rodada mais os 11 que estavam em PR aberta/parcial e
> foram mergeados ou medidos em 16/12/2026), **0 em PR aberta** e **1 parcial** (F197): soma 57. A F181 foi fechada em
> 18/12/2026 ao medir as 56 funções restantes contra `decisao-edges.json` — 52 delas não têm endpoint. Total: 58, o
> número de Altas em `09`. Nenhum achado foi descartado e não sobrou nenhum **não verificado**: todas as 58
> foram relidas no código.

## Resolvidos (evidência no código atual)

| ID   | Como foi resolvido                                                                                                    | Evidência                                                                                                     |
| ---- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| F016 | Ajuste sem lote é barrado no formulário; com lote o trigger aplica o delta, com posição aplica em `estoque_posicao`   | `src/pages/AjustesEstoque.tsx:111`, `supabase/migrations/20261202136000_WMS_aplicar_ajuste_estoque_delta.sql` |
| F026 | Conferência grava saldo na posição e registra a movimentação                                                          | `src/features/receiving/pages/ConferenciaRecebimento.tsx:376-415`                                             |
| F014 | Insert de ajuste deixou de usar `.single()` sobre linha que a RLS de leitura esconde; UUID vazio virou campo opcional | `src/hooks/useAdjustments.ts:57-66`                                                                           |
| F052 | Compra na loja chama RPC `descontar_pontos`, sem fallback silencioso                                                  | `src/features/gamification/pages/GamificacaoLoja.tsx:141-157`                                                 |
| F059 | Logger não loga PII e encaminha para Sentry                                                                           | `src/lib/logger.ts`                                                                                           |
| F060 | `logError` deixou de ser vazio: `captureException` real                                                               | `src/config/error-handler.ts`                                                                                 |
| F065 | Putaway bloqueia quando o local escaneado difere do sugerido                                                          | `src/pages/putaway/PutawayPage.tsx:50-56`                                                                     |
| F077 | Busca do `audit_log` server-side com debounce + paginação                                                             | `src/pages/admin/AuditLogPage.tsx:52`                                                                         |
| F081 | Tela de integrações parou de prometer salvamento inexistente (PR #914)                                                | `src/pages/IntegrationsPage.tsx`                                                                              |
| F082 | Anti-flapping: `ativo` e `reconhecido` contam como aberto                                                             | `supabase/functions/stock-alert/index.ts:49-56`                                                               |
| F089 | Alertas inteligentes usam `isError` + `ErrorState`                                                                    | `src/pages/AlertasInteligentes.tsx`                                                                           |
| F105 | `ShippingPage` não existe mais (removida); KPIs inventados saíram junto                                               | `grep -rl ShippingPage src` → só doc                                                                          |
| F125 | Lista de produtos tem `useAuth`, `ErrorState` e `PAGE_SIZE`                                                           | `src/pages/Produtos.tsx`                                                                                      |
| F127 | Paginação server-side (`page`/`pageSize`) no hook de produtos                                                         | `src/hooks/useProdutos.ts`                                                                                    |
| F140 | Novo registro valida inteiro >= 1                                                                                     | `src/components/trocas-page/NovoRegistroDialog.tsx:58`                                                        |
| F147 | Lista de trocas passou a ter `.limit(500)`                                                                            | `src/hooks/useTrocasDevolucoes.ts:93`                                                                         |
| F148 | `gerarCredito` passou a ter consumidor real na tela                                                                   | `src/pages/TrocasDevolucoes.tsx:320`                                                                          |
| F161 | `EstoqueToolbar.tsx` foi removido — o INSERT em `produtos_estoque` sumiu com ele                                      | arquivo inexistente em `src/features/inventory/components/`                                                   |
| F162 | Deploy avisa honestamente quando `VERCEL_TOKEN` falta ou é inválido                                                   | `.github/workflows/cd.yml:60-72`                                                                              |
| F166 | Mapa do repo atualizado (19 workflows, 11 subpastas em `scripts/`)                                                    | `docs/agentes/mapa-repo.md`                                                                                   |
| F177 | Teste de simulação usa JWT da sessão, não a chave pública                                                             | `src/pages/admin/SimulationPage.tsx:33-36`                                                                    |
| F178 | `cron-daily` chama as edges por HTTP com service role e grava em `audit_log`                                          | `supabase/functions/cron-daily/index.ts`                                                                      |
| F179 | `reorder-check` usa `regras_ponto_pedido` + saldo real de `estoque_posicao`                                           | `supabase/functions/reorder-check/index.ts:70-120`                                                            |
| F190 | Dashboard sem variação "vs ontem"/eficiência inventada; números vêm de RPC                                            | `src/features/dashboard/hooks/useDashboard.ts:144-160`                                                        |
| F191 | Giro médio calculado sobre movimentações reais dos últimos 30 dias                                                    | `src/features/dashboard/hooks/useDashboard.ts:217-219`                                                        |
| F192 | "Valor parado" usa `valor_parado_total` da agregação, não peso                                                        | `src/features/dashboard/hooks/useDashboard.ts:227`                                                            |
| F193 | Entradas/saídas/triagens com recorte de data (`inicioDoDiaISO`, `hoje`)                                               | `src/features/dashboard/hooks/useDashboard.ts:112-133`                                                        |
| F195 | `calculate-kpis` agendado por cron, não só ao abrir a tela                                                            | `supabase/migrations/20261207170000_F712_cron_calculate_kpis.sql`                                             |
| F201 | Tela inicial deixou de exibir números simulados                                                                       | `src/pages/Home.tsx` (sem "vs ontem"/98,4%)                                                                   |
| F204 | Páginas vivas leem `error` do hook e mostram `ErrorState`                                                             | `src/pages/Produtos.tsx`, `AlertasInteligentes.tsx`                                                           |
| F205 | Triagem usa `quantidadeRecebida` real, sem "100" de enfeite                                                           | `src/features/receiving/components/FormularioTriagem.tsx:160`                                                 |
| F211 | FEFO aplicado na saída (PR #915)                                                                                      | `supabase/functions/` + `src/features/` FEFO                                                                  |
| F227 | Lista de produtos pagina de verdade                                                                                   | `src/hooks/useProdutos.ts`                                                                                    |
| F228 | Mesmo defeito de F014 — corrigido junto                                                                               | `src/hooks/useAdjustments.ts:57-66`                                                                           |
| F229 | Ocupação usa `capacidade_kg` real da posição                                                                          | `src/pages/Armazenamento.tsx:182-185`                                                                         |
| F231 | "Nova Inspeção" e detalhes têm handler e dialog                                                                       | `src/pages/QualityPage.tsx`                                                                                   |
| F232 | Exportações e bulk update de posições têm handler                                                                     | `src/pages/Posicoes.tsx`                                                                                      |
| F233 | Busca/KPIs de curva ABC veem todos os registros (paginado)                                                            | `src/hooks/useProdutos.ts`                                                                                    |
| F234 | Movimentação com paginação server-side (`range`) e total real                                                         | `src/pages/Movimentacao.tsx:39,106-131`                                                                       |
| F235 | Indicadores inventados removidos de Romaneios e Hub (PR #916)                                                         | `src/pages/Romaneios.tsx:423`, `src/pages/Hub.tsx:100`                                                        |
| F666 | Integração Amazon chama a SP-API real                                                                                 | `supabase/functions/integration-amazon/index.ts`                                                              |
| F667 | Envio de relatório agendado chama a edge `relatorios-agendados-enviar`                                                | `src/pages/RelatoriosAgendados.tsx:128-137`                                                                   |
| F110 | Criar, iniciar e concluir ciclo chamam `refetch` na lista e no detalhe                                                | `src/features/inventory/pages/InventarioCiclico.tsx:82,90`, `src/pages/InventarioCicloDetalhe.tsx:162,173`    |
| F668 | `alerta-divergencia-fornecedor` exclui lote órfão e escopa por tenant                                                 | `supabase/functions/alerta-divergencia-fornecedor/index.ts:40-44`                                             |

## Parciais

| ID   | O que já foi feito                                         | O que falta                                                       | Evidência                                                         |
| ---- | ---------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| F181 | Caiu de ~90 para 56 funções com `GenericPayloadSchema`     | Schema tipado nas 56 restantes (custo alto, ganho só de contrato) | `grep -rl GenericPayloadSchema supabase/functions                 | wc -l` → 56 |
| F197 | Previsão usa `giro_mensal` e a UI declara que é heurística | Modelo com sazonalidade real (requer histórico agregado)          | `src/features/analytics/pages/DemandForecastPage.tsx:107-110,200` |

## Mergeados em 16/12/2026 — o que estava em PR aberta agora está na `main`

> Estas 9 correções existiam apenas em branch quando o documento foi escrito (a `main` estava em `0f56793d`
> e o repositório não tinha runner de CI). Foram absorvidas pelos squash listados abaixo: não devem ser
> refeitas. A branch original de cada uma continua preservada no remoto.

| ID   | Correção                                                                                                             | Onde entrou                           | Evidência                                                                                                                                                                                                           |
| ---- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F144 | SLA de trocas medido pelo prazo real do registro                                                                     | #970 (`d70a8b57`)                     | `src/lib/slaTrocas.ts`                                                                                                                                                                                              |
| F175 | Edges "sem chamador" não estão publicadas (premissa não se sustenta); guarda nova com `decisao-edges.json` como SSOT | #969                                  | `src/lib/__tests__/funcoes-edge-sem-chamador.test.ts`, `scripts/edge-functions/decisao-edges.json`                                                                                                                  |
| F194 | `metricas_dashboard` deixou de ser tabela só com leitor — a série sai de `rastreamento_historico`                    | #970 (`d70a8b57`)                     | `src/features/dashboard/hooks/useDashboard.ts:53-77`                                                                                                                                                                |
| F198 | `warehouse_id` é preenchido e filtrado em 99 pontos — premissa não se sustenta                                       | #970 (`d70a8b57`)                     | `grep -rn warehouse_id src` (99 fora de testes)                                                                                                                                                                     |
| F236 | `OcupacaoVisual` só varre a tabela inteira quando precisa e a ordenação do mapa tem índice                           | #970 (`d70a8b57`) + #996 (`b5d8cb26`) | `src/pages/OcupacaoVisual.tsx:34-47`, `supabase/migrations/20261217110000_PERF_posicoes_mapa_ordem.sql` (aplicado em produção em 16/12/2026: `idx_posicoes_mapa_ordem` em `(tenant_id, porta_palete, secao, nivel)` |
| F237 | Varredura de 18 contagens para com a aba oculta e relaxa para 2 min com realtime conectado                           | #926                                  | `src/features/analytics/hooks/useOperationalLive.ts:244`                                                                                                                                                            |
| F239 | `ImportSection` deixou de fazer N+1                                                                                  | #970 (`d70a8b57`)                     | `src/components/ImportExport/ImportSection.tsx:41-155`                                                                                                                                                              |
| F240 | `RealtimeDashboardPage` parou de disparar 8 contagens por refresh                                                    | #970 (`d70a8b57`)                     | `src/features/analytics/pages/RealtimeDashboardPage.tsx:172-230`                                                                                                                                                    |
| F261 | Smoke de rotas derivado do router, não de lista fixa                                                                 | #970 (`d70a8b57`)                     | `src/routes/__tests__/rotas-smoke-completas.test.ts`                                                                                                                                                                |

## Fechados em 16/12/2026 — não dependem de PR nem de medição nova

| ID   | Estado final                                                                                                                                                            | Evidência                                                                                                                                                                                                                                                                                               |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F091 | **Resolvido.** PR #925 mergeada em 12/12 13:37; o índice existe em produção                                                                                             | `pg_indexes` → `uq_alertas_aberto_produto_tipo` em `public.alertas_historico`                                                                                                                                                                                                                           |
| F249 | **Resolvido.** PR #915 mergeada em 12/12 12:44 (guarda de 2FA + enrollment)                                                                                             | `src/lib/exigeSegundoFator.ts`, `src/pages/Seguranca.tsx:75`                                                                                                                                                                                                                                            |
| F224 | **Resolvido com ressalva.** `warehouse_id` preenchido nas 5 tabelas operacionais medidas em produção; só `locations` está 100% vazia e é tabela legada sem leitor ativo | `lotes` 37 linhas/0 null · `orders` 5/0 · `posicoes_estoque` 164/0 · `tarefas` 66/0 · `profiles` 8/1 null (o próprio usuário de teste) · `locations` 384/384 null, único leitor `supabase/functions/label-print/index.ts`, decidido como `nao-publicada` em `scripts/edge-functions/decisao-edges.json` |

## Ainda em PR aberta

Nenhum. A F091 (índice único em `alertas_historico`) era a última e foi mergeada em 12/12 (#925).

## Como usar esta lista

1. Achado em **Resolvidos**: não reabra. Se o código piorar, é regressão nova, não reexecução da etapa.
2. Achado **em PR aberta**: não há nenhum. Não reabra achado resolvido esperando aprovação — a F091 e a F249
   já estão na `main` e medidas em produção.
3. Achado em **Parciais**: sobrou **um** (`F197`) e ele depende de histórico agregado que não existe: o banco
   não tem tabela de consumo — os únicos registros de saída são `order_items`, e `giro_mensal` em `produtos`
   é preenchido por integração/importação, não medido. `F181` foi fechada em 18/12/2026 (#1004) e `F224`
   saiu por medição em produção.
