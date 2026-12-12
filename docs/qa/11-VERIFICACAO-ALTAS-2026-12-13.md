# 11 — Verificação das 58 Altas do backlog `09` contra a `main` atual

> Rodada de 13/12/2026, medida no commit `0f56793d` (a auditoria original de `09-BACKLOG-ACHADOS-SEM-ETAPA.md`
> mediu `524a79b`, de 22–23/11). Objetivo: impedir que um agente futuro refaça achado já corrigido e
> mostrar exatamente o que **continua vivo**.
>
> Método: cada achado foi relido no código atual (`arquivo:linha` na coluna de evidência). O que não foi
> relido nesta rodada está marcado como **NÃO VERIFICADO** — não é "resolvido" por omissão.
>
> Resultado: **48 resolvidos**, **7 parciais**, **1 aberto com evidência** e **2 não verificados** — soma 58, que é
> o número de Altas em `09`. Nenhum achado foi descartado.

## Resolvidos (evidência no código atual)

| ID | Como foi resolvido | Evidência |
| --- | --- | --- |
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
| F261 | Smoke cobre 92 rotas e um teste unitário deriva as rotas do router, falhando quando a lista fica para trás | `src/routes/__tests__/rotas-smoke-completas.test.ts` |
| F233 | Busca/KPIs de curva ABC veem todos os registros (paginado) | `src/hooks/useProdutos.ts` |
| F234 | Movimentação com paginação server-side (`range`) e total real | `src/pages/Movimentacao.tsx:39,106-131` |
| F235 | Indicadores inventados removidos de Romaneios e Hub (PR #916) | `src/pages/Romaneios.tsx:423`, `src/pages/Hub.tsx:100` |
| F236 | Mapa de ocupação para de varrer a tabela inteira a cada 30 s com a aba em segundo plano | `src/pages/OcupacaoVisual.tsx:41-46` |
| F666 | Integração Amazon chama a SP-API real | `supabase/functions/integration-amazon/index.ts` |
| F667 | Envio de relatório agendado chama a edge `relatorios-agendados-enviar` | `src/pages/RelatoriosAgendados.tsx:128-137` |
| F668 | `alerta-divergencia-fornecedor` exclui lote órfão e escopa por tenant | `supabase/functions/alerta-divergencia-fornecedor/index.ts:40-44` |

| F194 | Série de 7 dias do dashboard deixou de ler `metricas_dashboard` (tabela sem escritor) e passou a somar os eventos reais de `rastreamento_historico` por dia, separando entradas e saídas por tipo de evento | `src/features/dashboard/hooks/useDashboard.ts:54-77,214-243`, teste em `src/features/dashboard/hooks/__tests__/useDashboard.test.tsx` |

| F016 | Ajuste aprovado aplica o delta no estoque por trigger e estorna ao desfazer; criar ajuste exige lote ou posição | `supabase/migrations/20261204090000_ajuste_estoque_delta_e_estorno.sql:13-70`, `src/hooks/useAdjustments.ts:115` |
| F026 | Conferência grava o saldo na posição de destino (upsert com a chave composta correta) | `src/features/receiving/pages/ConferenciaRecebimento.tsx:398-416` |
| F239 | Importação em lote: uma consulta de SKU e um INSERT por arquivo, com fallback linha a linha só quando o lote falha | `src/components/ImportExport/ImportSection.tsx:41-155`, teste em `src/components/ImportExport/__tests__/ImportSection.lote.test.tsx` |

| F144 | Card mostra dias em aberto e avisa 'Fora do SLA' depois de 5 dias; dashboard de trocas ganhou o KPI de vencidos (calculado de `data_abertura`, sem coluna nova) | `src/lib/slaTrocas.ts`, `src/components/trocas/RegistroCard.tsx:96-110`, `src/components/trocas/TrocasKPIs.tsx` |

## Parciais

| ID | O que já foi feito | O que falta | Evidência |
| --- | --- | --- | --- |
| F110 | Hook de inventário cíclico expõe `refetch` | Confirmar que as telas chamam após concluir a contagem | `src/hooks/useInventarioCiclico/index.ts:465` |
| F181 | Caiu de ~90 para 56 funções com `GenericPayloadSchema` | Schema tipado nas 56 restantes | `grep -rl GenericPayloadSchema supabase/functions | wc -l` → 56 |
| F197 | Previsão usa `giro_mensal` e a UI declara que é heurística | Modelo com sazonalidade real (requer histórico agregado) | `src/features/analytics/pages/DemandForecastPage.tsx:107-110,200` |
| F224 | `warehouse_id` é preenchido em `tarefas`, `orders` e distribuição | Medir tabela por tabela as demais citadas (WMS-38) | `src/hooks/useTarefas.ts:41-45`, `orderService.ts:93-99` |
| F237 | `useOperationalLive` limita a 5 e usa realtime | Intervalo de 30 s ainda refaz varredura completa | `src/hooks/useOperationalLive.ts:70-244` |
| F240 | Eventos realtime agrupados em 400 ms; fallback de 30 s pausa com a aba escondida | Os 8 COUNT exatos continuam por refresh | `src/features/analytics/pages/RealtimeDashboardPage.tsx:172-230` |
| F249 | Guarda de 2FA no `ProtectedRoute` (PR #915) | Fluxo de enrollment para quem não tem fator | `src/components/auth/ProtectedRoute.tsx:48-58` |

## Abertos com evidência confirmada nesta rodada

| ID | Problema | Onde | Correção |
| --- | --- | --- | --- |
| F091 | Deduplicação de alerta é read-then-insert na edge: duas execuções concorrentes criam o mesmo alerta duas vezes | `supabase/functions/stock-alert/index.ts:50-74` | Índice único parcial em `alertas_historico(tenant_id, produto_id, tipo)` para status aberto + `upsert ... ignoreDuplicates` |

## Abertos não verificados nesta rodada

F175 (funções sem chamador) e F198 (`warehouse_id` no dashboard). Continuam listados como Alta em `09` até
alguém reler a evidência.

## Como usar esta lista

1. Achado em **Resolvidos**: não reabra. Se o código piorar, é regressão nova, não reexecução da etapa.
2. Achado em **Abertos com evidência**: pode virar etapa direto, com a correção sugerida.
3. Achado em **Não verificado**: releia a evidência antes de qualquer mudança — pode já estar resolvido.
