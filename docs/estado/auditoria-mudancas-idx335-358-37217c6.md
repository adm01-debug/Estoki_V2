# Auditoria — revisão de 10 itens entre o commit `1412962` e o HEAD `37217c6`

> Verificação estática, lida diretamente no checkout em `37217c6` (branch `main`, 28/11/2026). Cada
> item tinha um status proposto por uma revisão anterior (`rv_neg.json`, idx = idx original, lente
> "cética da mudança": todos marcados `mudou=melhorou`); aqui foi reaberto e confirmado com evidência
> de arquivo:linha. Nenhum arquivo de código foi alterado por esta auditoria.

## Resumo

| idx | Título                                                  | Status final                      | Mudou    |
| --- | ------------------------------------------------------- | --------------------------------- | -------- |
| 335 | Tabela `comprovantes_entrega` (Comprovantes de entrega) | **parcial**                       | melhorou |
| 338 | Status de entrega `recusado`                            | **parcial**                       | melhorou |
| 339 | Status de romaneio `confirmado`                         | **implementado**                  | melhorou |
| 340 | Status de romaneio `em_transito`                        | **implementado**                  | melhorou |
| 341 | Status de romaneio `entregue`                           | **parcial**                       | melhorou |
| 343 | Status de romaneio `cancelado`                          | **parcial**                       | melhorou |
| 345 | Baseline 32/516 componentes com ARIA                    | **não verificável estaticamente** | melhorou |
| 348 | Backtest walk-forward em `forecast.ts`                  | **parcial**                       | melhorou |
| 349 | Biblioteca de forecast `_shared/forecast.ts`            | **parcial**                       | melhorou |
| 358 | Externalizar prompt de IA da função `scanner-ocr`       | **implementado**                  | melhorou |

## Detalhe por item

### idx 335 — Tabela `comprovantes_entrega` (Comprovantes de entrega) — **parcial**

- `src/features/shipping/hooks/useRomaneios.ts:125-139` `registrarEntrega` deixou de ser stub: chama
  `shippingService.registrarEntrega(romaneioId, itemId, status, dados)` de fato e trata erro/sucesso
  com toast.
- `src/features/shipping/services/shippingService.ts:276-323` `registrarEntrega` grava/atualiza
  `comprovantes_entrega` (status, data_entrega, recebedor_nome/documento, assinatura_url,
  foto_entrega_url, observacoes) e chama `sincronizarEntregasRealizadas` (linhas 28-49), que recalcula
  `romaneios.entregas_realizadas` a partir dos comprovantes.
- `src/pages/Romaneios.tsx:660-663` liga `RomaneioDetalhesDialog.onFinalizarEntrega ->
registrarEntrega(rid, iid, status)`; `src/components/romaneios/RomaneioDetalhesDialog.tsx:142,150`
  mostra os botões "Entregue"/"Recusado" apenas quando `romaneio.status === 'em_transito'` e
  `itemStatus === 'pendente'` — fluxo ponta a ponta confirmado.
- `grep -rn "assinatura_url|foto_entrega_url" src/`: as duas colunas só aparecem na escrita
  (`shippingService.ts:303-304`) e nos tipos gerados (`src/integrations/supabase/types.ts`); nenhum
  componente lê ou exibe essas colunas — continuam write-only.
- `RomaneioDetalhesDialog.tsx:64` define `finalizarEntrega(itemId, status)` sem receber `dados`, e os
  dois `onClick` (linhas 142/150) chamam `finalizarEntrega(item.id, "entregue"/"recusado")` sem
  parâmetro extra — na prática `dados` nunca é passado pela UI, então `assinatura_url`/
  `foto_entrega_url`/`observacoes` ficam sempre `undefined`.
- `grep -n "GRANT" supabase/migrations/20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql` (migration
  que cria a tabela, linha 84): só `ENABLE ROW LEVEL SECURITY` (linha 107) + 2 `CREATE POLICY` (linhas
  131/134) — sem `GRANT` explícito nessa migration.
- Lacunas confirmadas: assinatura/foto nunca exibidas na UI (write-only); `dados` nunca chega pela UI
  real; sem `GRANT` explícito na migration da tabela.

### idx 338 — Status de entrega `recusado` — **parcial**

- `shippingService.ts:276-323` `registrarEntrega` grava de verdade em `comprovantes_entrega`
  (insert/update condicional por `comprovanteExistente`) e não é mais stub.
- `RomaneioDetalhesDialog.tsx:136-155`: botões "Entregue"/"Recusado" só aparecem com
  `romaneio.status === 'em_transito'` (linha 150 chama `finalizarEntrega(item.id, "recusado")`).
- `supabase/migrations/20251216162229_9c79ef99-3503-4fdf-ad96-34eba3110e3a.sql:22` enum
  `status_entrega` contém `'recusado'`; linha 97 confirma a coluna `motivo_recusa TEXT` ainda existe na
  tabela.
- Lacuna confirmada: captura de `motivo_recusa` continua ausente na UI —
  `shippingService.ts:298-306` (payload de `registrarEntrega`) não inclui `motivo_recusa`, e
  `RomaneioDetalhesDialog.tsx:150` chama `finalizarEntrega` sem passar `dados`; o motivo da recusa nunca
  é persistido pelo fluxo real de clique.

### idx 339 — Status de romaneio `confirmado` — **implementado**

- `shippingService.ts:169-210` `confirmarRomaneio` existe de fato: valida `status === 'rascunho'`
  (linha 183), exige ao menos 1 item (`total_entregas > 0`, linha 186), busca o usuário autenticado
  (linhas 190-194) e grava `responsavel_id` + `status: 'confirmado'` com `update` condicional
  `.eq('status','rascunho')` (optimistic lock, linhas 196-209).
- `src/features/shipping/hooks/useRomaneios.ts` expõe `confirmarRomaneioMutation` chamando
  `shippingService.confirmarRomaneio` e `confirmarRomaneio: (id) => confirmarRomaneioMutation.mutate(id)`.
- `src/pages/Romaneios.tsx:508-514` botão "Confirmar" só aparece com `romaneio.status === 'rascunho'` e
  chama `confirmarRomaneio(romaneio.id)`.
- `supabase/migrations/20251216162229...sql:19` enum `status_romaneio` contém `'confirmado'`.
- Cadeia completa: UI (botão condicional) → hook → service (validação + lock otimista) → tabela com
  RLS. Sem lacuna identificada.

### idx 340 — Status de romaneio `em_transito` — **implementado**

- `src/pages/Romaneios.tsx:515-523` (card) e `:609-617` (lista): botão "Iniciar Rota"/"Iniciar" só
  aparece com `romaneio.status === 'confirmado'` e chama `atualizarStatus(romaneio.id, 'em_transito')`.
- Como `confirmado` é alcançável pela UI (idx 339), a cadeia `rascunho → confirmado → em_transito` é
  percorrível sem edição manual no banco.
- `shippingService.ts:212-218` `atualizarStatus` grava `data_saida = new Date().toISOString()` quando
  `status === 'em_transito'`.
- Sem lacuna identificada.

### idx 341 — Status de romaneio `entregue` — **parcial**

- A cadeia `rascunho → confirmado → em_transito` alcançável pela UI (idx 339/340) torna `entregue`
  alcançável também.
- `src/features/shipping/pages/ShippingPage.tsx:342-365` (aba "em-rota"): lista romaneios com
  `status === 'em_transito'` e botão "Finalizar" (linhas 355-361) chama
  `atualizarStatus(r.id, 'entregue')` diretamente, sem checar quantos itens já foram entregues.
- `src/routes/wmsRoutes.tsx:288-292`: rota `/expedicao` carrega `ShippingPage`; `:278-282` rota
  `/romaneios` carrega `src/pages/Romaneios.tsx` — são duas telas distintas sobre a mesma tabela.
- `shippingService.ts:212-218`: `atualizarStatus` grava `data_retorno` quando `status` é `'entregue'`
  ou `'parcial'`.
- Lacunas confirmadas: em `/romaneios` (`src/pages/Romaneios.tsx`) não existe ação que marque o
  romaneio como `entregue` no nível do romaneio — só o botão de item (Entregue/Recusado) em
  `RomaneioDetalhesDialog.tsx:142-153`, que não altera `romaneio.status`; o botão "Finalizar" de
  `ShippingPage.tsx:358` grava `entregue` sem verificar se todos os itens foram entregues (poderia
  finalizar como `entregue` mesmo com itens pendentes/recusados).

### idx 343 — Status de romaneio `cancelado` — **parcial**

- `shippingService.ts:236-274` `cancelarRomaneio` existe: valida que o romaneio não está
  `'entregue'`/`'cancelado'` (linha 250), grava o motivo em `observacoes` quando informado (linhas
  254-257) e faz `update` condicional por `status` atual (lock otimista, linhas 259-265).
- `useRomaneios.ts` expõe `cancelarRomaneioMutation` chamando `shippingService.cancelarRomaneio`.
- `src/pages/Romaneios.tsx:553-561` item de menu "Cancelar Rota" abre o fluxo (`setRomaneioCancelar`) e
  o `ConfirmDialog` chama `handleCancelarRomaneio`, que invoca `cancelarRomaneio(id, motivo)` com o
  motivo capturado em `motivoCancelamento`.
- `src/features/shipping/pages/ShippingPage.tsx:277-279` também expõe botão "Cancelar" ligado a
  `handleCancelarRomaneio` → `cancelarRomaneio`.
- Lacuna confirmada: o filtro de status em `Romaneios.tsx:382-386` lista apenas
  `rascunho/confirmado/em_transito/entregue` — `'cancelado'` não é uma opção do filtro, então um
  romaneio cancelado não pode ser isolado na lista por esse controle (a ação de cancelar funciona
  ponta a ponta; o filtro de listagem é que está incompleto).

### idx 345 — Baseline 32/516 componentes com ARIA — **não verificável estaticamente**

- `grep -rl "aria-" src/components --include="*.tsx" | wc -l` → 141 de 487 arquivos `.tsx` (~29%),
  valor bem maior que os 41/478 (~8,6%) de uma auditoria anterior — a métrica evoluiu, mas continua
  sendo só presença da string `aria-`, não uma medida real de acessibilidade.
- `tests/e2e/a11y-smoke.spec.ts:21` `PUBLIC_ROUTES = ["/", "/auth", "/auth/login"]` — `/auth/login`
  está de volta ao smoke, com comentário (linhas 9-15) atribuindo isso a um ajuste de contraste
  (`text-sidebar-foreground`, `text-primary`).
- `tests/e2e/a11y-private.spec.ts` existe no checkout atual, ampliando a cobertura para rotas
  autenticadas.
- `playwright.config.ts:13` `testDir: "./tests/e2e"`; `.github/workflows/ci.yml:74` roda
  `npm run test:e2e:build` sem filtro de arquivo (varre a pasta inteira, incluindo os dois specs de
  a11y) — mas esse job depende de `npm ci` (`ci.yml:66`), cujo resultado real em CI remoto não foi
  consultado nesta auditoria (é não verificado neste checkout).
- `grep -n "a11y" .github/workflows/qa.yml` → nenhuma ocorrência: `qa.yml` (o gate de PR) só roda
  `tests/e2e/routes-smoke.spec.ts` (linha 119); os specs de a11y não fazem parte do gate que bloqueia PR.
- Mantido como não verificável estaticamente: a métrica em si (grep de `aria-`) é um proxy estático
  sem relação garantida com acessibilidade real, e o resultado do job de CI que roda os specs de a11y
  depende de execução remota não consultada aqui.

### idx 348 — Backtest walk-forward em `forecast.ts` — **parcial**

- `supabase/functions/_shared/forecast.ts:152-163` `walkForwardBacktest` continua com um único corte
  treino/teste (`cut = Math.max(1, series.length - holdout)`, linha 157) — não é rolling-origin; o
  holdout único permanece.
- `supabase/functions/_shared/forecast_test.ts` tem 86 linhas e agora é executado em CI:
  `.github/workflows/qa.yml:110-113` (step "Testes das Edge Functions (deno)", `id: deno`, roda
  `deno test --allow-all --node-modules-dir=none supabase/functions/_shared/`); o gate final do mesmo
  workflow (linhas ~201) checa `steps.deno.outcome == 'success'` e falha a PR se não passar — a lacuna
  antiga ("não é gate") está resolvida.
- `grep -rln "demand-forecast" src/ supabase/functions supabase/migrations` → só o próprio arquivo
  (`supabase/functions/demand-forecast/index.ts`); nenhum chamador externo — segue código morto.
- Lacunas confirmadas: ainda não é walk-forward real (sem janela deslizante), continua holdout único;
  o único consumidor (`demand-forecast`) continua sem chamador.

### idx 349 — Biblioteca de forecast `_shared/forecast.ts` — **parcial**

- `supabase/functions/_shared/forecast.ts` continua exportando os modelos usados por
  `demand-forecast/index.ts:6` (`autoForecast`, `bucketDaily`, `runModel`).
- `forecast_test.ts` agora roda em CI (`qa.yml:110-113`, step `id: deno`) e está no bloco que barra a
  PR (`qa.yml` gate final, `steps.deno.outcome`) — lacuna antiga de teste órfão resolvida.
- `grep -rln "demand-forecast" src/ supabase/functions supabase/migrations` → 0 chamadores além do
  próprio arquivo — o único consumidor da lib continua sendo código morto em produção.
- Lacuna confirmada: a lib em si não é usada em produção, porque seu único consumidor
  (`demand-forecast`) não tem nenhum chamador em `src/`, outra edge function ou migration.

### idx 358 — Externalizar prompt de IA da função `scanner-ocr` — **implementado**

- `supabase/functions/scanner-ocr/index.ts:5`: `import { SCANNER_OCR_PROMPT } from
"../_shared/prompts.ts";`.
- `supabase/functions/_shared/prompts.ts` (arquivo íntegro, 31 linhas): módulo dedicado "Prompts de IA
  centralizados", exporta `SCANNER_OCR_PROMPT` com o mesmo conteúdo usado por `scanner-ocr`.
- `docs/PLANO_MELHORIAS_2026.md:52` confirma: "35. Externalizar prompt IA de scanner-ocr. — ✅
  (2026-11-21) PR #159 mergeada: prompt movido para supabase/functions/_shared/prompts.ts
  (SCANNER_OCR_PROMPT), contrato inalterado."
- Lacuna anotada (não rebaixa o status): o prompt continua sendo uma constante TS hardcoded, não uma
  tabela, variável de ambiente ou config externa — resolve o pedido literal do plano (centralizar em
  arquivo dedicado), mas não é uma externalização para config/DB/env.

## Metodologia

Cada item foi reaberto no HEAD `37217c6` e confirmado linha a linha nos arquivos citados (services,
hooks, páginas, migrations e workflows de CI), sem rodar `npm ci`, scripts que gravam no repo, ou
acessar banco de produção. Nenhum status foi mantido sem evidência de arquivo:linha lida neste
checkout; nenhuma lacuna da revisão anterior foi descartada sem confirmação.
