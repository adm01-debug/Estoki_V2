# Auditoria — lente "advogado da implementação" (HEAD 37217c6, 2026-11-29)

Revisão dos itens EA-NUM#8, EA-NUM#9, EA-NUM#12, EA-PEND#3, EA-PEND#4, EA-PEND#5, EA-PEND#7,
EA-PEND#8 e EA-PEND#10/11 (idx 298, 299, 302, 305, 306, 307, 309, 310, 312, 313), julgados
parcial/não implementado em rodada anterior. Método: tentar provar cada veredito errado, só
derrubando com evidência `arquivo:linha` lida neste checkout. Nenhum achado foi revertido.

## idx 298 — EA-NUM#8 (backbone EST01: RPCs get_reorder_point / get_min_stock_threshold)

**Status final: parcial** (mantido)

- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:57-72` cria
  `get_reorder_point`; `:75-89` cria `get_min_stock_threshold`; `:103-104` dá `GRANT EXECUTE` a
  `authenticated, service_role` nas duas.
- `supabase/functions/check-reorder/index.ts:17` chama `supabase.rpc('get_reorder_point')` —
  único caller real da primeira RPC.
- `grep -rn get_min_stock_threshold` em `src/` e `supabase/` só acha
  `src/integrations/supabase/types.ts:5528` (tipo gerado) e a própria migration — sem chamador.
- `supabase/functions/stock-alert/index.ts:21-23` lê a coluna `estoque_minimo` direto da tabela
  `produtos` (schema PT), não chama `get_min_stock_threshold`.

Lacuna: `get_min_stock_threshold` é código morto (RPC existe, sem chamador em todo o repo); só
`get_reorder_point` tem cadeia ponta a ponta (cron `reorder-check-daily` → `check-reorder` → RPC).

## idx 299 — EA-NUM#9 (thresholds 12%/piso 5 aplicados em produção)

**Status final: não_verificável_estaticamente** (mantido)

- `supabase/migrations/20261121090000_EST01_stock-alert-backbone.sql:9,11` — `reorder_point` e
  `min_stock` nascem com `DEFAULT 0`; nenhuma migration do repo contém `UPDATE` aplicando
  12%/piso 5 ou `min_stock+10`.
- `docs/pendencias/EST01-stock-alert-backbone.md:27` relata a aplicação dos thresholds nos 21
  produtos como ação direta em produção, fora de migration versionada.

Lacuna: valor real da coluna em produção não é verificável por leitura do repo (seria preciso
consultar a tabela `products` em produção, fora do escopo desta tarefa).

## idx 302 — EA-NUM#12 (PR #139 aberta aguardando aprovação regra 8)

**Status final: não_implementado** (claim desatualizado — mantido)

- `github_get_pull_request` (owner `adm01-debug`, repo `Estoki_V2`, #139): `state: "closed"`,
  `merged: true`, `merged_at: "2026-11-21T14:24:52Z"`,
  `merge_commit_sha: "7b250a1c624598601692ec0853582fd4753d7cfd"`.
- `ESTADO_ATUAL.md:43-44` ainda afirma "#139 aberta... aguardando aprovação regra 8" — não reflete
  o estado real em HEAD 37217c6 (29/11/2026): a PR já foi mergeada.

## idx 305 — EA-PEND#3 (SEC-01, rotacionar management token)

**Status final: não_verificável_estaticamente** (mantido)

- `docs/pendencias/_ordem.md:31` ainda lista, em "Itens AGUARDANDO HUMANO": "SEC-01 — Rotacionar o
  Management token `sbp_...` — foi exposto em chat/.env local. Tem poder de deploy/delete de
  functions."
- Rotação de secret/token não deixa rastro em código-fonte; só é confirmável no painel do
  Supabase, ação exclusiva do dono.

## idx 306 — EA-PEND#4 (SEC-02, publishable key no Vercel)

**Status final: não_verificável_estaticamente** (mantido)

- `docs/pendencias/_ordem.md:32` ainda lista, em "Itens AGUARDANDO HUMANO": "SEC-02 — Conferir
  publishable key ativa no Vercel".
- Qual key o Vercel injeta é configuração da plataforma, fora do repo — não verificável por
  leitura estática.

## idx 307 — EA-PEND#5 (multi-tenant Fase 2)

**Status final: parcial** (mantido)

- `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:50-92` aplica `tenant_id` +
  policy `RESTRICTIVE` em ~70 tabelas (array em `:54`), incluindo `produtos` (schema PT) — mas
  **não** inclui `products` (schema EN, usado por EST01/reposição).
- `supabase/migrations/20260619150429_*.sql:27-30` — a policy de `products` continua
  `USING (true)` / `WITH CHECK (auth.uid() IS NOT NULL)`, sem filtro de tenant.
- `src/hooks/useCurrentTenant.ts` — `grep -rn useCurrentTenant src/` só acha o próprio arquivo:
  nenhuma tela importa o hook, não há seletor/troca de tenant na UI.
- `supabase/migrations/20260723151620_f5a04e04-21b9-449f-858b-d364e3162e33.sql:64-90` —
  `current_tenant_id()` lê o claim `tenant_id` do JWT (preferência) e cai em fallback para o
  primeiro `tenant_members` do usuário (`ORDER BY created_at ASC LIMIT 1`) quando não há claim —
  nenhum Auth Hook foi encontrado preenchendo esse claim; o fallback não permite trocar de tenant
  quando o usuário pertence a mais de um.

Lacunas: tabela `products` fora do isolamento por tenant; sem mecanismo de troca de tenant no
frontend (hook órfão) nem Auth Hook no servidor para o claim preferencial.

## idx 309 — EA-PEND#7 (picking por voz)

**Status final: parcial** (mantido)

- `src/features/picking/pages/PickingPage.tsx:23,37-51,181-194` — rota `/picking` carrega este
  arquivo; botão de microfone chama `startVoice`/`stopVoice` de `useSpeechRecognition` e preenche
  `scannedCode` com o transcript (linhas 46-51), validado contra o produto da tarefa.
- `src/features/picking/pages/PickingPage.tsx:216-227` — campo "Quantidade Coletada"
  (`confirmQty`) é `<Input type="number">` com `onChange` manual; não há integração de voz para a
  quantidade.
- `grep -rn useSpeechSynthesis src/` só acha `src/hooks/useSpeechSynthesis.ts` (o próprio arquivo)
  — hook existe mas sem chamador; não há retorno falado/instrução de áudio em `PickingPage.tsx`.

Lacunas: só o código de barras é preenchido por voz; quantidade continua manual; sem saída de voz
(hands-free incompleto).

## idx 310 — EA-PEND#8 (builder de relatórios)

**Status final: parcial** (mantido)

- `grep -rniE "builder.*relat|ReportBuilder|report-builder" src/` → 0 ocorrências.
- `src/pages/Relatorios.tsx:49-57` importa `@dnd-kit/core`/`@dnd-kit/sortable` só para reordenar
  widgets já existentes (drag-and-drop), não para montar relatório ad-hoc.
- `supabase/functions/report-custom/index.ts:9-16,32-38` — schema Zod (campos/filtros/formato) e
  `exigirSessao()`; delega para a função `reports` (`action: "inventory_summary"`) — motor de
  builder existe no backend.
- `grep -rn report-custom src/` → 0 ocorrências (função sem chamador no frontend).

Lacunas: nenhuma rota/página chama `report-custom`; sem UI de seleção de campos/filtros/formato.

## idx 312 — EA-PEND#10 (integrar ERPs)

**Status final: parcial** (mantido)

- `src/pages/admin/IntegrationsPage.tsx:25-85,117` — lista 6 integrações (`integration-sap`,
  `integration-totvs`, `integration-amazon`, `integration-mercado-livre`, `integration-ifood`,
  `integration-rappi`) chamadas via `supabase.functions.invoke(def.fn, { body })`.
- `supabase/functions/integration-erp/index.ts` existe, mas `grep -rn integration-erp` em todo o
  repo só acha o próprio arquivo e inventário/OpenAPI — `inventario/ia/INDEX.md:352` confirma:
  "`integration-erp` — chamada por 0 arquivo(s) do front — **ÓRFÃ**".
- `docs/PLANO_MELHORIAS_2026.md:22` — item 11 confirma Fase 1 (backbone) feita e Fase 2
  (credenciais reais SAP/TOTVS/marketplaces) como "bloqueio de negócio, não de engenharia".

Lacunas: credenciais/endpoints reais ausentes (depende de produção/segredo); função genérica
`integration-erp` permanece sem chamador no frontend.

## idx 313 — EA-PEND#11 (roadmap Q1–Q4 2025 a reconciliar)

**Status final: não_implementado** (mantido)

- `docs/ROADMAP.md:7-19` ainda planeja "Q1 2025 / Janeiro / Fevereiro", sem referência a 2026.
- `git log -p -1 -- docs/ROADMAP.md` → commit `52b02f6` (12/11/2026, autor `dependabot[bot]`,
  "build(deps): bump @tanstack/react-query..."), que recria o arquivo (`new file mode`) só como
  efeito colateral de squash/rebase de dependabot — sem reconciliar datas.
- `ESTADO_ATUAL.md:171` já registra: "`docs/ROADMAP.md` planeja Q1–Q4 2025. Hoje é agosto de 2026:
  o roadmap está vencido". Hoje é 29/11/2026 e nada mudou.

Lacuna: nenhuma reconciliação do roadmap com o backlog real (`docs/pendencias/_ordem.md`) foi
feita.
