# Picking (separação)

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 9             | 23       | 8                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Edge function picking-assign (Atribuir Picking)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:340` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador em todo o repo (src, outras edges, migrations com cron/pg_net, workflows)
  - Tabelas public.pick_lists e public.users continuam sem CREATE TABLE em supabase/migrations/ — as queries falhariam em runtime
  - Sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/picking-assign/index.ts (lido integralmente) é byte-a-byte igual ao estado anterior: usa tabelas 'users' (:24-29) e 'pick_lists' (:41-46,55-65,84-87), sem GenericPayloadSchema específico, sem withLogging
  - git log --oneline -- supabase/functions/picking-assign/index.ts mostra só o commit 52b02f6 (bump de dependência, 12/11/2026, anterior ao commit-base 1412962 de 19/11/2026) — nenhuma mudança desde a auditoria antiga
  - grep -rl 'picking-assign' em src, .github, supabase/functions, supabase/migrations: nenhum chamador (função só aparece dentro da própria pasta)

### M2. Edge functions picking-batch / picking-cancel / picking-skip / picking-split

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:341,343,344,345` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma lógica de negócio nas quatro funções — continuam sendo eco de payload
  - Sem chamador em src, outras edges, migrations ou workflows
  - Sem withLogging(); Zod ainda genérico
- **Evidência no HEAD:**
  - supabase/functions/picking-batch/index.ts (lido integralmente): ainda só valida GenericPayloadSchema, cria client service_role sem usar, e devolve {success:true, function:'picking-batch', timestamp, ...payload}
  - diff entre picking-batch e cada um de picking-cancel/picking-skip/picking-split (substituindo só o nome) = vazio, ou seja continuam idênticos entre si
  - git log -- (os 4 arquivos) mostra só 52b02f6 (bump de dependência anterior ao commit-base), nenhuma alteração de lógica desde a auditoria antiga

### M3. Estratégia de picking FEFO

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:242` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Tabela location_stock continua ausente das migrations
  - generate-pick-list continua sem chamador
  - useFEFO continua código morto
- **Evidência no HEAD:**
  - supabase/functions/generate-pick-list/index.ts:12,22-30 — strategy FEFO ordena location_stock por expiration_date, sem withLogging
  - grep -rln "location_stock" supabase/migrations/ não retorna nenhum arquivo — tabela consultada pela edge não existe nas migrations
  - src/services/stockService.ts:74-96 também referencia location_stock (mesma causa raiz, tabela inexistente)

### M4. Estratégia de picking FIFO

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:241` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - location_stock continua inexistente
  - useFIFO continua sem consumidor
  - generate-pick-list sem chamador
- **Evidência no HEAD:**
  - supabase/functions/generate-pick-list/index.ts:12,19-21 — strategy default FIFO ordena location_stock por created_at
  - grep -rln "location_stock" supabase/migrations/ vazio — tabela não existe
  - grep -rn "useFIFO" src/ só acha a definição em src/hooks/useFIFO.ts:11 (código morto, sem import em outro arquivo)

### M5. Estratégia de picking LIFO

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:243` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhuma edge de picking implementa LIFO
  - useLIFO e waveFormSchema continuam código morto
  - Tela /picking não aplica/oferece estratégia
- **Evidência no HEAD:**
  - supabase/functions/_shared/schemas.ts:577 GeneratePickListSchema aceita só enum ["FIFO","FEFO","LOCATION"] — sem LIFO
  - supabase/functions/_shared/schemas.ts:726 'LIFO' aparece só no enum de método de valoração de estoque (FIFO/LIFO/AVG/STANDARD), não em picking
  - grep -rn "useLIFO" src/ só acha a definição em src/hooks/useLIFO.ts:8 — sem consumidor

### M6. FEFO é default para item com validade

- **Fonte:** `docs/agentes/regras-dominio.md:49-50` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** NÃO IMPLEMENTADO · confiança alta
- **O que falta:**
  - Nenhuma regra que escolha FEFO automaticamente quando o item tem data de validade; default permanece FIFO em ambos os pontos
- **Evidência no HEAD:**
  - supabase/functions/generate-pick-list/index.ts:12 'const { orderId, items, strategy = "FIFO" } = v.data;' — default continua FIFO
  - src/lib/schemas/waveFormSchema.ts:23 '.default("fifo")' — inalterado
  - grep 'FEFO' em src/ e supabase/migrations: continua só em labels de UI/hooks, nenhuma lógica condicional por data_validade encontrada

### M7. Otimização automática de rotas de picking

- **Fonte:** `docs/ROADMAP.md:30` · **Declarado:** planejado · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nada dispara a otimização automaticamente (sem trigger/cron/UI)
  - tarefas.rota/ondas_separacao.rota continuam não preenchidas pela otimização
- **Evidência no HEAD:**
  - grep -rln "picking-optimize\|wave-optimize" supabase/migrations/*.sql vazio — sem cron.schedule/pg_net chamando as edges
  - grep -rln "picking-optimize\|wave-optimize" src/ vazio — sem chamada da UI
  - grep -rniE "optimi\|functions.invoke" src/features/picking/ vazio — tela /picking não chama otimização

### M8. Status de tarefa 'atribuida'

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:354` · **Declarado:** descrito como existente · **Hoje (37217c6):** **NÃO IMPLEMENTADO** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum código grava status='atribuida', operador_id ou data_atribuicao em tarefas
  - Máquina de estados (state-machines.ts) continua não importada por nenhuma tela
- **Evidência no HEAD:**
  - src/lib/state-machines.ts:28-31,96 — tarefaTransitions ainda define pendente→atribuida etc., mas grep 'state-machines' em src/ (fora do próprio arquivo) retorna 0 consumidores
  - src/components/tarefas/TarefaCard.tsx:86-97 — só há ação para status 'pendente' (Iniciar) e 'em_andamento' (Concluir); nenhuma ação leva a/sai de 'atribuida'
  - grep 'atribuida\|operador_id\|data_atribuicao' em src/ (fora de types/tarefas.ts e integrations/supabase/types.ts): nenhuma ocorrência ligada à tabela tarefas — só em outros módulos (movimentação, triagem, putaway)

### M9. 2-opt multi-start em `_shared/tsp.ts`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:24` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - picking-optimize e wave-optimize continuam sem chamador real no repo
  - picking-optimize grava em picking_routes, tabela sem CREATE TABLE em supabase/migrations/
- **Evidência no HEAD:**
  - supabase/functions/_shared/tsp.ts:45 twoOpt(route, dist, maxIter=100) e :66-83 optimizeRoute (multi-start com seeds) continuam presentes e inalterados na lógica
  - supabase/functions/picking-optimize/index.ts:6 e wave-optimize/index.ts:6 continuam importando optimizeRoute/locationToPoint/routeLength — sem nenhum chamador em src/, migrations, outras edges, tests ou .github fora de si mesmos
  - supabase/functions/picking-optimize/index.ts grava em .from('picking_routes') — grep 'picking_routes' em supabase/migrations/ continua sem resultado (tabela inexistente)

### M10. Componente Execução de Picking

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:333` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda não existe componente separado PickingExecution.tsx; a execução vive inteira em PickingPage.tsx
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:1-355 ainda concentra toda a execução; não existe arquivo PickingExecution.tsx (find/grep em src sem resultado)
  - src/pages/picking/ foi removido do HEAD (antigo órfão citado por AuditoriaEnterpriseViewer não existe mais)
  - PickingPage.tsx:270-274 agora renderiza <ErrorState> com onRetry quando usePicking().error existe — estado de erro de carregamento resolvido (antes só havia toast em mutação)

### M11. Componente Scanner de Picking

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:334` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Continua sem leitor de câmera/barcode real — é um <Input> de texto + reconhecimento de voz
  - Não existe arquivo de componente dedicado a 'scanner'; lógica inline em PickingPage.tsx
- **Evidência no HEAD:**
  - grep por 'PickingScanner' em src: sem resultado; src/components/picking/ não existe — ainda não há componente de scanner isolado
  - grep por 'PROD-SCAN-OK' em src: sem resultado — o mock de valor fixo foi removido
  - src/features/picking/pages/PickingPage.tsx:70-82 isScannedCodeFromTask compara o código digitado/escaneado/dito por voz contra produto_sku, produto_barcode, produto_id e posicao_origem_codigo da tarefa ativa

### M12. Consumo de lote FIFO, FEFO e LIFO

- **Fonte:** `docs/agentes/regras-dominio.md:49` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Hooks FIFO/FEFO/LIFO continuam sem importador fora de src/hooks
  - LIFO continua inexistente na edge (cai em location_code)
  - generate-pick-list continua lendo location_stock inexistente e sem chamador
  - pickingStrategy de waveFormSchema.ts continua não consumido
- **Evidência no HEAD:**
  - grep 'useFIFO\|useFEFO\|useLIFO' em src/ fora de src/hooks/use{FIFO,FEFO,LIFO}.ts: zero resultados — hooks continuam código morto
  - supabase/functions/generate-pick-list/index.ts:20-24 strategy FIFO='created_at', FEFO='expiration_date', senão 'location_code' (sem LIFO real) — inalterado
  - supabase/functions/generate-pick-list/index.ts:26 ainda lê .from('location_stock') (tabela inexistente) e continua sem chamador

### M13. Edge function picking-confirm (Confirmar Picking)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:342` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Ainda sem chamador real (o teste de contrato só valida o schema Zod, não invoca a função)
  - Tabelas pick_list_items/pick_lists e a RPC decrease_location_stock continuam sem CREATE TABLE/CREATE FUNCTION em supabase/migrations/
  - Sem withLogging()
- **Evidência no HEAD:**
  - supabase/functions/picking-confirm/index.ts (lido): ainda referencia pick_list_items (:30,64), decrease_location_stock via rpc (:43), pick_lists (:72,78) e orders (:85) — mesmas dependências inexistentes de antes
  - git log -- supabase/functions/picking-confirm/index.ts: só 52b02f6 (anterior ao commit-base); nenhuma mudança de lógica
  - grep CREATE TABLE pick_list_items / function decrease_location_stock em supabase/migrations: sem resultado — continuam inexistentes

### M14. Edge function picking-list-generate (Gerar Lista de Picking)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:347` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador no repo
  - location_stock continua sem CREATE TABLE nas migrations (consulta falharia)
  - Sem withLogging()
  - Nome ainda divergente do que o doc chama de 'picking-list-generate'
- **Evidência no HEAD:**
  - ls supabase/functions ainda não tem 'picking-list-generate'; existe 'generate-pick-list' (nome continua divergente do doc)
  - supabase/functions/generate-pick-list/index.ts (lido): :26 ainda lê 'location_stock' (sem CREATE TABLE em supabase/migrations); :55 ainda grava em 'pick_orders' (criada em supabase/migrations/20260522135907_d6535911-...sql, confirmada)
  - git log -- supabase/functions/generate-pick-list/index.ts: só 52b02f6, anterior ao commit-base — sem mudança de lógica

### M15. Edge function picking-route-optimize (Otimização de Rota)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:346` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela picking_routes continua sem CREATE TABLE nas migrations
  - Sem chamador real (hook local não invoca a edge)
  - Sem withLogging(); Zod ainda genérico; sem checagem de Authorization de entrada
  - Nome ainda divergente (picking-optimize vs picking-route-optimize citado no doc)
- **Evidência no HEAD:**
  - Não existe supabase/functions/picking-route-optimize; existe picking-optimize (nome ainda divergente)
  - supabase/functions/picking-optimize/index.ts (lido): :25 order_items (existe), :73 insere em 'picking_routes' sem CREATE TABLE em nenhuma migration (grep vazio); ainda usa GenericPayloadSchema (:5,17) e service_role sem checar header Authorization
  - git log -- supabase/functions/picking-optimize/index.ts: só 52b02f6, anterior ao commit-base — função não mudou desde a auditoria antiga

### M16. Heurística Nearest Neighbor em _shared/tsp.ts

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:24` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Algoritmo só alcançável via edges sem chamador
  - tsp_test.ts continua desligado de runner/CI
- **Evidência no HEAD:**
  - supabase/functions/_shared/tsp.ts:29-43 nearestNeighbor (Manhattan) e :46-64 twoOpt/optimizeRoute continuam implementados
  - grep -rln "tsp.ts" supabase/functions/ retorna só picking-optimize/index.ts, wave-optimize/index.ts e _shared/tsp_test.ts — mesmos 2 importadores, sem novo chamador
  - grep -rln "picking-optimize\|wave-optimize" src/ supabase/migrations/ supabase/functions/ .github/ — vazio, as duas edges continuam sem chamador

### M17. Métricas baseline vs. otimizado e ganho percentual na resposta

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:24` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Colunas de order_items/picking_routes/ondas_separacao.pedidos_ids continuam inexistentes — consulta falha em runtime
  - status 'otimizada' continua fora do enum status_onda
  - Nenhum chamador nem UI exibe as métricas
- **Evidência no HEAD:**
  - supabase/functions/picking-optimize/index.ts:24-27 e wave-optimize/index.ts:44-46 continuam selecionando order_items com product_id/quantity (camelCase/inglês)
  - supabase/migrations/20260512180116_...sql:24-30 CREATE TABLE order_items usa produto_id (não product_id) e quantidade (não quantity) — colunas da query continuam inexistentes
  - grep -rln "picking_routes" supabase/ src/ só retorna o próprio supabase/functions/picking-optimize/index.ts (linha 73, insert) — tabela não existe em nenhuma migration nem em types.ts

### M18. Otimização de rota de picking TSP (Nearest Neighbor + 2-opt)

- **Fonte:** `README.md:21 \| README_PT.md:21 \| docs/agentes/regras-dominio.md:12` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - picking_routes e primary_location continuam fora das migrations (grep vazio em supabase/migrations/)
  - Sem chamador no front para picking-optimize/wave-optimize (grep vazio em src/)
  - Sem withLogging nos dois arquivos; picking-optimize ainda lê payload de __raw em vez de __v.data (index.ts:19)
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:112 'deno test --allow-all --node-modules-dir=none supabase/functions/_shared/' (step id=deno, cobre tsp_test.ts) e qa.yml:201 '[ "${{ steps.deno.outcome }}" = "success" ] \|\| fail "deno test (edge functions)"' — mesmo com continue-on-error no step, outcome é checado no gate final, então agora BARRA a PR; resolve a lacuna antiga 'nenhum workflow roda deno test'
  - supabase/functions/picking-optimize/index.ts:17-19 continua lendo '__raw' direto ('const { order_ids, strategy = "zone" } = __raw;') em vez de __v.data — Zod validado mas não usado para extrair os campos, igual ao achado antigo
  - supabase/functions/picking-optimize/index.ts:70 ainda grava em .from('picking_routes'); grep 'CREATE TABLE.*picking_routes' em supabase/migrations: zero resultados

### M19. Picking por voz (Web Speech API)

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:53; docs/ROADMAP.md:18` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - useSpeechRecognition.ts:6 usa useRef<any>, contra a convenção do repo (sem any)
  - useSpeechSynthesis.ts continua sem nenhum consumidor
- **Evidência no HEAD:**
  - src/features/picking/pages/PickingPage.tsx:23,37-43 — importa e usa useSpeechRecognition (transcript/isListening/start/stop/isSupported)
  - src/features/picking/pages/PickingPage.tsx:46-51 — useEffect preenche scannedCode com o transcript ditado e chama stopVoice
  - src/features/picking/pages/PickingPage.tsx:177-194 — botão com ícone Mic/MicOff, title 'Validar por voz' / 'Voz não suportada neste navegador', disabled={!isSpeechSupported}

### M20. Picking sem dados: pick_orders, eventos_picking

- **Fonte:** `docs/estado/EVIDENCIAS.md:37-45` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - location_stock continua inexistente -> generate-pick-list falha antes de popular pick_orders
  - Nenhum chamador de generate-pick-list em src/
  - Sem GRANT explícito em pick_orders/eventos_picking
  - SELECT de pick_orders ainda USING (true) para qualquer authenticated
- **Evidência no HEAD:**
  - supabase/migrations/20260522135907_d6535911-4dd9-4eed-9112-efc0ed8e5940.sql:105 CREATE TABLE IF NOT EXISTS public.pick_orders (ainda existe)
  - supabase/migrations/20251216161833_fa29eba2-ada4-4094-bacd-834357f7de93.sql:75 CREATE TABLE public.eventos_picking (ainda existe)
  - grep GRANT nesses dois arquivos de migration: sem resultado — continua sem GRANT explícito

### M21. Prioridade de tarefa 'urgente'

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:366` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Tarefa com prioridade 'urgente' não recebe destaque visual diferenciado em /picking: Badge compara com 'critica', valor inexistente no enum prioridade_tarefa
- **Evidência no HEAD:**
  - supabase/migrations/20251216160741_...sql:11 — enum inclui 'urgente' (não existe valor 'critica' no enum)
  - src/types/tarefas.ts:37,44 — label 'Urgente' e cor vermelha
  - src/features/picking/services/pickingService.ts:17 — .order('prioridade', {ascending:false})

### M22. Página Lista de Tarefas (picking)

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:332` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Botão 'Iniciar' continua sem persistência real (só toast) — esse sub-ponto é nao_implementado
  - Query de tarefas (useTarefas.ts) ainda sem .limit(500)
- **Evidência no HEAD:**
  - src/routes/wmsRoutes.tsx:32,256-260 — rota 'tarefas' carrega src/pages/GestaoTarefas.tsx (src/pages/Tarefas.tsx continua não existindo)
  - src/config/menu.ts:32 — item 'Tarefas' → /tarefas
  - src/pages/GestaoTarefas.tsx:36,48,88-96 — agora trata isError com <ErrorState message="Não foi possível carregar as tarefas." onRetry={...}/> antes de isLoading (git log mostra commit cc47353 'feat(a11y): estados de erro e vazio nas telas operacionais do lote 2 (E-181) (#250)')

### M23. Schema Zod específico para picking

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:10` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - 6 de 7 funções picking-* continuam sem schema dedicado e sem chamador
  - picking-batch (e as demais) continuam stubs que só ecoam o payload recebido
  - pick_lists/pick_list_items referenciados pelo desenho não existem em supabase/migrations/
- **Evidência no HEAD:**
  - supabase/functions/picking-assign/index.ts:5,17 — ainda GenericPayloadSchema
  - supabase/functions/picking-batch/index.ts:4,11 — ainda GenericPayloadSchema, função só ecoa payload (echo em ...v.data)
  - supabase/functions/picking-cancel, picking-optimize, picking-skip, picking-split/index.ts — idem, todos GenericPayloadSchema

### M24. Schema Zod pickingFormSchema.ts

- **Fonte:** `docs/history/IMPLEMENTACAO_CONCLUIDA_30DEZ2024.md:113` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum formulário/página importa pickingFormSchema/PickingFormData
  - Barrel index.ts não reexporta o arquivo
  - Caminho real continua src/lib/schemas/, não src/schemas/
- **Evidência no HEAD:**
  - src/lib/schemas/pickingFormSchema.ts existe (mtime 20/nov, antes do commit-base), src/schemas/ continua não existindo
  - src/lib/schemas/index.ts:13 export * from "./pickingSchema" — ainda não reexporta pickingFormSchema
  - grep -rln 'pickingFormSchema\|PickingFormData' em src/ e tests/: só o próprio arquivo — continua código morto

### M25. Status de tarefa 'bloqueada'

- **Fonte:** `docs/history/DOCUMENTACAO_TECNICA_ESTOKI_WMS.md:357` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Divergência de chave 'bloqueado' vs enum 'bloqueada' continua quebrando label/cor
  - Sem ação de bloquear/desbloquear tarefa na UI
  - state-machines.ts continua sem consumidor
- **Evidência no HEAD:**
  - src/types/tarefas.ts:18,28 — chave continua 'bloqueado' (masculino), não 'bloqueada' (enum real)
  - src/components/tarefas/TarefaCard.tsx:32-37 — lookup statusColors/statusLabels por tarefa.status: para 'bloqueada' cai no fallback (texto cru / sem classe de cor), idêntico ao achado antigo
  - src/lib/state-machines.ts:28-33 — tarefaTransitions['bloqueada'] existe mas grep confirma 0 importadores do módulo em src/

### M26. TSP integrado em `picking-optimize`

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:24` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem chamador em src/, outra edge function, migration ou workflow
  - Tabela picking_routes não existe (INSERT falha silenciosamente, erro ignorado no catch genérico)
  - Coluna primary_location não existe
  - Sem withLogging() e Zod ainda genérico (GenericPayloadSchema)
- **Evidência no HEAD:**
  - .github/workflows/qa.yml:110-113 novo step 'Testes das Edge Functions (deno)' roda `deno test --allow-all supabase/functions/_shared/` (cobre tsp_test.ts)
  - .github/workflows/qa.yml:201 `[ "${{ steps.deno.outcome }}" = "success" ] \|\| fail "deno test (edge functions)"` — o gate final barra o job se os testes Deno (incl. TSP) falharem, mesmo com continue-on-error no step
  - git log -S 'deno test (edge functions)': commit ad723f5 'ci: roda os 49 testes Deno das edge functions no Quality Gate (#333)'

### M27. _shared/tsp.ts otimização de rota

- **Fonte:** `docs/agentes/edge-functions.md:78` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** implementado · confiança alta
- **O que falta:**
  - Sem chamador em src/ (picking-optimize, wave-optimize não chegam à UI)
  - Teste duplicado em supabase/functions/tests/tsp_test.ts foi removido (módulo de teste encolheu, mas tsp_test.ts em _shared permanece)
- **Evidência no HEAD:**
  - supabase/functions/_shared/tsp.ts:23 routeLength, :29 nearestNeighbor, :45 twoOpt, :66 optimizeRoute, :92 locationToPoint
  - supabase/functions/picking-optimize/index.ts:6 e wave-optimize/index.ts:6 importam de ../_shared/tsp.ts
  - supabase/functions/_shared/tsp_test.ts existe; supabase/functions/tests/tsp_test.ts NÃO existe mais (removido)

### M28. generate-pick-list usa location_stock inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:154` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Tabela location_stock continua inexistente nas migrations
  - Sem withLogging
  - Sem chamador
  - stockService.ts também depende da mesma tabela inexistente
- **Evidência no HEAD:**
  - supabase/functions/generate-pick-list/index.ts:26 .from('location_stock') — inalterado
  - grep 'CREATE TABLE._location_stock' em supabase/migrations/_.sql: zero resultados
  - src/services/stockService.ts:74,81,85,91,96 também usam 'location_stock' (mesma tabela inexistente), inalterado

### M29. picking-assign usa pick_lists e users inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:169` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - pick_lists e public.users continuam inexistentes nas migrations
  - Sem chamador em src/
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/picking-assign/index.ts:24 .from("users"); :42,:56,:85 .from("pick_lists") — código inalterado
  - grep CREATE TABLE public.users e public.pick_lists em supabase/migrations/: sem resultado
  - grep -rln picking-assign em src/: sem resultado — sem chamador

### M30. picking-confirm usa pick_list_items, pick_lists e a RPC decrease_location_stock, inexistentes

- **Fonte:** `docs/estado/EVIDENCIAS.md:170 \| docs/estado/EVIDENCIAS.md:202` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - pick_list_items e pick_lists continuam inexistentes
  - RPC decrease_location_stock continua inexistente
  - Sem chamador
  - Sem withLogging
- **Evidência no HEAD:**
  - supabase/functions/picking-confirm/index.ts:30,:64 .from("pick_list_items"); :72,:78 .from("pick_lists"); :43 supabase.rpc("decrease_location_stock", ...)
  - grep -ri decrease_location_stock em supabase/migrations/ e supabase/functions/_shared/: sem resultado — RPC não existe
  - grep CREATE TABLE public.pick_list_items / public.pick_lists em migrations: sem resultado

### M31. picking-optimize usa picking_routes inexistente

- **Fonte:** `docs/estado/EVIDENCIAS.md:171` · **Declarado:** já reconhecido como quebrado/ausente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - picking_routes continua inexistente; insert falha silenciosamente
  - Nenhum chamador em src/
  - Validação ainda manual via GenericPayloadSchema
- **Evidência no HEAD:**
  - supabase/functions/picking-optimize/index.ts:73 .from("picking_routes").insert(...); :88 route_id: route?.id — ainda ignora erro do insert e devolve route_id undefined
  - grep CREATE TABLE public.picking_routes em supabase/migrations/: sem resultado
  - supabase/functions/picking-optimize/index.ts:5,:17 ainda usa GenericPayloadSchema/validateInput (validação manual, não schema dedicado)
