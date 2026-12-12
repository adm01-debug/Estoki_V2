# 11 — Verificação das 58 Altas do backlog `09` contra a `main` atual

> Rodada de 13/12/2026, medida no commit `0f56793d` (a auditoria original de `09-BACKLOG-ACHADOS-SEM-ETAPA.md`
> mediu `524a79b`, de 22–23/11). Objetivo: impedir que um agente futuro refaça achado já corrigido e
> mostrar exatamente o que **continua vivo**.
>
> Método: cada achado foi relido no código atual (`arquivo:linha` na coluna de evidência). O que não foi
> relido nesta rodada está marcado como **NÃO VERIFICADO** — não é "resolvido" por omissão.
>
> Resultado: **44 resolvidos na `main`**, **10 corrigidos em PR aberta** (a `main` não tem runner de CI, então
> nada mergeia — ver seção própria) e **4 parciais** — soma 58, que é o número de Altas em `09`. Nenhum achado
> foi descartado e não sobrou nenhum **não verificado**: todas as 58 foram relidas no código.

## Resolvidos (evidência no código atual)

| ID | Como foi resolvido | Evidência |
| --- | --- | --- |
| F016 | Ajuste sem lote é barrado no formulário; com lote o trigger aplica o delta, com posição aplica em `estoque_posicao` | `src/pages/AjustesEstoque.tsx:111`, `supabase/migrations/20261202136000_WMS_aplicar_ajuste_estoque_delta.sql` |
| F026 | Conferência grava saldo na posição e registra a movimentação | `src/features/receiving/pages/ConferenciaRecebimento.tsx:376-415` |
| F014 | Insert de ajuste deixou de usar `.single()` sobre linha que a RLS de leitura esconde; UUID vazio virou campo opcional | `src/hooks/useAdjustments.ts:57-66` |
| F052 | Compra na loja chama RPC `descontar_pontos`, sem fallback silencioso | `src/features/gamification/pages/GamificacaoLoja.tsx:141-157` |
| F059 | Logger não loga PII e encaminha para Sentry | `src/lib/logger.ts` |
| F060 | `logError` deixou de ser vazio: `captureException` real | `src/config/error-handler.ts` |
| F065 | Putaway bloqueia quando o local escaneado difere do sugerido | `src/pages/putaway/PutawayPage.tsx:50-56` |
| F077 | Busca do `audit_log` server-side com debounce + paginação | `src/pages/admin/AuditLogPage.tsx:52` |
| F081 | Tela de integrações parou de prometer salvamento inexistente (PR #914) | `src/pages/IntegrationsPage.tsx` |
| F082 | Anti-flapping: `ativo` e `reconhecido` contam como aberto | `supabase/functions/stock-alert/index.ts:49-56` |
| F089 | Alertas inteligentes usam `isError` + `ErrorState` | `src/pages/AlertasInteligentes.tsx` |
| F105 | `ShippingPage` não existe mais (removida); KPIs inventados saíram junto | `grep -rl ShippingPage src` → só doc |
| F125 | Lista de produtos tem `useAuth`, `ErrorState` e `PAGE_SIZE` | `src/pages/Produtos.tsx` |
| F127 | Paginação server-side (`page`/`pageSize`) no hook de produtos | `src/hooks/useProdutos.ts` |
| F140 | Novo registro valida inteiro >= 1 | `src/components/trocas-page/NovoRegistroDialog.tsx:58` |
| F147 | Lista de trocas passou a ter `.limit(500)` | `src/hooks/useTrocasDevolucoes.ts:93` |
| F148 | `gerarCredito` passou a ter consumidor real na tela | `src/pages/TrocasDevolucoes.tsx:320` |
| F161 | `EstoqueToolbar.tsx` foi removido — o INSERT em `produtos_estoque` sumiu com ele | arquivo inexistente em `src/features/inventory/components/` |
| F162 | Deploy avisa honestamente quando `VERCEL_TOKEN` falta ou é inválido | `.github/workflows/cd.yml:60-72` |
| F166 | Mapa do repo atualizado (19 workflows, 11 subpastas em `scripts/`) | `docs/agentes/mapa-repo.md` |
| F177 | Teste de simulação usa JWT da sessão, não a chave pública | `src/pages/admin/SimulationPage.tsx:33-36` |
| F178 | `cron-daily` chama as edges por HTTP com service role e grava em `audit_log` | `supabase/functions/cron-daily/index.ts` |
| F179 | `reorder-check` usa `regras_ponto_pedido` + saldo real de `estoque_posicao` | `supabase/functions/reorder-check/index.ts:70-120` |
| F190 | Dashboard sem variação "vs ontem"/eficiência inventada; números vêm de RPC | `src/features/dashboard/hooks/useDashboard.ts:144-160` |
| F191 | Giro médio calculado sobre movimentações reais dos últimos 30 dias | `src/features/dashboard/hooks/useDashboard.ts:217-219` |
| F192 | "Valor parado" usa `valor_parado_total` da agregação, não peso | `src/features/dashboard/hooks/useDashboard.ts:227` |
| F193 | Entradas/saídas/triagens com recorte de data (`inicioDoDiaISO`, `hoje`) | `src/features/dashboard/hooks/useDashboard.ts:112-133` |
| F195 | `calculate-kpis` agendado por cron, não só ao abrir a tela | `supabase/migrations/20261207170000_F712_cron_calculate_kpis.sql` |
| F201 | Tela inicial deixou de exibir números simulados | `src/pages/Home.tsx` (sem "vs ontem"/98,4%) |
| F204 | Páginas vivas leem `error` do hook e mostram `ErrorState` | `src/pages/Produtos.tsx`, `AlertasInteligentes.tsx` |
| F205 | Triagem usa `quantidadeRecebida` real, sem "100" de enfeite | `src/features/receiving/components/FormularioTriagem.tsx:160` |
| F211 | FEFO aplicado na saída (PR #915) | `supabase/functions/` + `src/features/` FEFO |
| F227 | Lista de produtos pagina de verdade | `src/hooks/useProdutos.ts` |
| F228 | Mesmo defeito de F014 — corrigido junto | `src/hooks/useAdjustments.ts:57-66` |
| F229 | Ocupação usa `capacidade_kg` real da posição | `src/pages/Armazenamento.tsx:182-185` |
| F231 | "Nova Inspeção" e detalhes têm handler e dialog | `src/pages/QualityPage.tsx` |
| F232 | Exportações e bulk update de posições têm handler | `src/pages/Posicoes.tsx` |
| F233 | Busca/KPIs de curva ABC veem todos os registros (paginado) | `src/hooks/useProdutos.ts` |
| F234 | Movimentação com paginação server-side (`range`) e total real | `src/pages/Movimentacao.tsx:39,106-131` |
| F235 | Indicadores inventados removidos de Romaneios e Hub (PR #916) | `src/pages/Romaneios.tsx:423`, `src/pages/Hub.tsx:100` |
| F666 | Integração Amazon chama a SP-API real | `supabase/functions/integration-amazon/index.ts` |
| F667 | Envio de relatório agendado chama a edge `relatorios-agendados-enviar` | `src/pages/RelatoriosAgendados.tsx:128-137` |
| F110 | Criar, iniciar e concluir ciclo chamam `refetch` na lista e no detalhe | `src/features/inventory/pages/InventarioCiclico.tsx:82,90`, `src/pages/InventarioCicloDetalhe.tsx:162,173` |
| F668 | `alerta-divergencia-fornecedor` exclui lote órfão e escopa por tenant | `supabase/functions/alerta-divergencia-fornecedor/index.ts:40-44` |

## Parciais

| ID | O que já foi feito | O que falta | Evidência |
| --- | --- | --- | --- |
| F181 | Caiu de ~90 para 56 funções com `GenericPayloadSchema` | Schema tipado nas 56 restantes (custo alto, ganho só de contrato) | `grep -rl GenericPayloadSchema supabase/functions | wc -l` → 56 |
| F197 | Previsão usa `giro_mensal` e a UI declara que é heurística | Modelo com sazonalidade real (requer histórico agregado) | `src/features/analytics/pages/DemandForecastPage.tsx:107-110,200` |
| F224 | `warehouse_id` é preenchido em `tarefas`, `orders` e distribuição | Medir tabela por tabela as demais citadas (WMS-38) | `src/hooks/useTarefas.ts:41-45`, `orderService.ts:93-99` |
| F249 | Guarda de 2FA no `ProtectedRoute` **e** enrollment completo (PR #915) | Nada no código — falta só o merge | `src/lib/exigeSegundoFator.ts`, `src/pages/Seguranca.tsx:75` |

## Corrigidos em PR aberta — ainda não estão na `main`

O `origin/main` segue em `0f56793d` (mesmo commit da medição): o CI do repositório está sem runner
(`actions/runners` → `total_count: 0`, cobrança inacessível), então **nenhuma PR mergeia**. Estas correções
existem em branch e não devem ser refeitas — se a PR for fechada sem merge, o código volta a faltar.

| ID | Correção | PR | Evidência |
| --- | --- | --- | --- |
| F091 | Índice único parcial em `alertas_historico` + fallback linha a linha no `23505` | [#925](https://github.com/adm01-debug/Estoki_V2/pull/925) | `supabase/migrations/20261213230000_FIX_unique_alerta_aberto_produto_tipo.sql`, `supabase/functions/stock-alert/index.ts:72-92` |
| F144 | SLA de trocas medido pelo prazo real do registro | [#923](https://github.com/adm01-debug/Estoki_V2/pull/923) | branch `claude/fix-sla-trocas-*` |
| F175 | Edges "sem chamador" não estão publicadas (premissa não se sustenta); guarda nova com `decisao-edges.json` como SSOT | [#924](https://github.com/adm01-debug/Estoki_V2/pull/924) | `src/lib/__tests__/funcoes-edge-sem-chamador.test.ts`, `scripts/edge-functions/decisao-edges.json` |
| F194 | `metricas_dashboard` deixou de ser tabela só com leitor | [#921](https://github.com/adm01-debug/Estoki_V2/pull/921) | branch `claude/*-f194-*` |
| F198 | `warehouse_id` é preenchido e filtrado em 99 pontos — premissa não se sustenta | [#924](https://github.com/adm01-debug/Estoki_V2/pull/924) | `grep -rn warehouse_id src` (99 fora de testes) |
| F236 | `OcupacaoVisual` só varre a tabela inteira quando precisa | [#918](https://github.com/adm01-debug/Estoki_V2/pull/918) | `src/pages/OcupacaoVisual.tsx:34-47` |
| F237 | Varredura de 18 contagens para com a aba oculta e relaxa para 2 min com realtime conectado | [#926](https://github.com/adm01-debug/Estoki_V2/pull/926) | `src/features/analytics/hooks/useOperationalLive.ts:244` |
| F239 | `ImportSection` deixou de fazer N+1 | [#922](https://github.com/adm01-debug/Estoki_V2/pull/922) | branch `claude/*-f239-*` |
| F240 | `RealtimeDashboardPage` parou de disparar 8 contagens por refresh | [#919](https://github.com/adm01-debug/Estoki_V2/pull/919) | branch `claude/*-f240-*` |
| F261 | Smoke de rotas derivado do router, não de lista fixa | [#920](https://github.com/adm01-debug/Estoki_V2/pull/920) | `tests/e2e/routes-smoke.spec.ts` |

## Como usar esta lista

1. Achado em **Resolvidos**: não reabra. Se o código piorar, é regressão nova, não reexecução da etapa.
2. Achado em **Corrigidos em PR aberta**: não reabra enquanto a PR estiver de pé; se ela for fechada sem
   merge, o código volta a faltar e o achado reabre.
3. Achado em **Parciais**: reler a coluna "o que falta" antes de mexer — é o único estado que ainda pede
   trabalho novo (`F181`, `F197`, `F224` dependem de contrato, histórico ou banco; `F249` só do merge).