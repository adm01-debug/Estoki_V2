# Auditoria de mudança — commit 1412962 → HEAD 37217c6 (28/11/2026) — idx 360-395

Reverificação cética de 10 achados do relatório de QA (`rv_D.json`) que a análise automática marcou
como tendo mudado de status entre o commit `1412962` e o HEAD `37217c6`. Cada item foi reaberto no
HEAD e, quando necessário, comparado com `git show 1412962:<arquivo>` ou `git log -S`. Critério de
"implementado": AGENTS.md (integração ponta a ponta, sem mock/hardcode/TODO).

## idx 360 — OpenAPI apontava servidor para projeto Supabase diferente do oficial

**Veredito: implementado** (mudou: melhorou)

- `public/openapi.json:17` — `servers[0].url` é `https://ookjbflsnoefnsixrspc.supabase.co/functions/v1`,
  igual a `supabase/config.toml:1` (`project_id = "ookjbflsnoefnsixrspc"`).
- `git log -1 --format='%H %s' -S wrhidiguevvnqywlueps -- public/openapi.json` aponta o commit
  `2281188` (PR #144, "openapi.json corrigido (server real) e 248 paths") como quem trocou a URL antiga.

Lacuna: nenhuma para o spec em si; `docs/agentes/banco.md:25` ainda cita a URL antiga como exemplo de
texto (detalhe de documentação, não afeta o `openapi.json` nem nenhuma chamada real).

## idx 363 — apikey anônima bastava para escrever via funções públicas com service_role (bypass de RLS)

**Veredito: parcial** (mudou: melhorou) — **conferido no HEAD `37217c6`**, o commit pedido pela tarefa.

- PR #296 (commit `8874e2a`) adicionou `exigirSessao` em `supabase/functions/nfe-import/index.ts:6,10`
  e `supabase/functions/carrier-track/index.ts:6,10`.
- PR #368 (commit `37217c6`, já no HEAD) adicionou `exigirSessao` em
  `supabase/functions/stock-movement/index.ts:4,167`.
- No HEAD `37217c6`, continuavam **sem** checagem de sessão, só com `SUPABASE_SERVICE_ROLE_KEY`:
  `supabase/functions/inventory-reserve/index.ts:14`, `supabase/functions/picking-confirm/index.ts`,
  `supabase/functions/pix-generate/index.ts:55`, `supabase/functions/boleto-generate/index.ts:47` e
  `supabase/functions/adjust-inventory/index.ts:23` (checagem comentada) e `:28` (service_role).

Lacuna (no HEAD `37217c6`): os 5 arquivos acima continuavam graváveis com a anon key pública.

**Nota de atualização (verificado nesta mesma sessão, antes do commit desta auditoria):** o branch
`main` do GitHub já avançou para `063b234`, à frente do `37217c6` pedido pela tarefa. No commit
`f1249f5` ("fix(edges): guarda de sessao nas 139 edges sem autenticacao (#385)"), posterior ao
`37217c6`, os 5 arquivos listados acima ganharam `exigirSessao` — ex.:
`supabase/functions/inventory-reserve/index.ts:4,23`, `supabase/functions/picking-confirm/index.ts:4,24`,
`supabase/functions/pix-generate/index.ts:4,51`, `supabase/functions/boleto-generate/index.ts:4,43` e
`supabase/functions/adjust-inventory/index.ts:4,55` (todos lidos de verdade no checkout deste
worktree, criado a partir de `origin/main` em `063b234`). Ou seja: **no HEAD `37217c6` pedido pela
tarefa o veredito `parcial` está correto**; no `main` atual (`063b234`) a lacuna já foi encerrada —
vale reauditar o item 363 contra `063b234` para possivelmente promovê-lo a `implementado`.

## idx 374 — Dois manifests PWA conflitantes

**Veredito: implementado** (mudou: melhorou)

- `vite.config.ts:78-80` — comentário "Manifest único: public/manifest.json ... Desligado aqui para
  não gerar /manifest.webmanifest divergente." e `manifest: false` na config do `VitePWA`.
- `index.html:60` — `<link rel="manifest" href="/manifest.json" />` (único manifest referenciado).
- `public/manifest.json:1-9` — `name: "ESTOKI WMS - Sistema de Gestão de Estoque"`,
  `theme_color: "#0f172a"` (único conjunto de valores).

Lacuna: nenhuma.

## idx 379 — Botão "Continuar/Resolver Divergência" do recebimento leva a rota inexistente

**Veredito: implementado** (mudou: melhorou)

- `src/features/receiving/pages/RecebimentoPage.tsx:434` —
  `navigate(\`/recebimento/conferencia/${item.id}\`)`.
- `src/routes/wmsRoutes.tsx:121-129` — `<Route path="recebimento/conferencia/:id" element={...
  <ConferenciaRecebimento/> ...} />` existe.

Lacuna: nenhuma.

## idx 380 — Clique no card de recebimento leva a /recebimento/:id, rota inexistente

**Veredito: implementado** (mudou: melhorou)

- `src/features/receiving/pages/RecebimentoPage.tsx:323` — `navigate(\`/recebimento/${item.id}\`)`.
- `src/pages/Scanner.tsx:85` — `navigate(\`/recebimento/${result.id}\`)`.
- `src/routes/wmsRoutes.tsx:111-120` — `<Route path="recebimento/:id" element={...
  <ConferenciaRecebimento/> ...} />` existe.

Lacuna: nenhuma.

## idx 381 — Tela /conferencia roteada sem :id nunca carrega um recebimento

**Veredito: implementado** (mudou: melhorou)

- `src/routes/wmsRoutes.tsx:112,122` — as duas rotas (`recebimento/:id` e
  `recebimento/conferencia/:id`) declaram `:id`.
- `src/features/receiving/pages/ConferenciaRecebimento.tsx:36` — `const { id } = useParams<{ id:
  string }>()`.
- `src/features/receiving/pages/ConferenciaRecebimento.tsx:129-138` — `useEffect` carrega o lote por
  `id` quando `recebimentos` chega.
- `src/features/receiving/pages/ConferenciaRecebimento.tsx:152` — `handleSalvar`: `if (!recebimento ||
  !id) return;` (`id` vem preenchido pelas duas rotas).

Lacuna: nenhuma.

## idx 382 — Validação de item e posição na conferência é simulada (não compara código)

**Veredito: parcial** (mudou: melhorou)

- `src/features/receiving/pages/ConferenciaRecebimento.tsx:140-143` — `handleScanItem = () => {
  setItemScanned(true); toast(...) }` continua sem ler/comparar nenhum código de produto.
- `src/features/receiving/pages/ConferenciaRecebimento.tsx:145-159` — `handleScanLocation` agora faz
  uma query real (`supabase.from("posicoes_estoque").select("id").eq("status","livre").limit(1)`) e
  grava `posicaoDestinoId`, usado depois no upsert de `estoque_posicao` (linhas ~189-204 do arquivo
  completo), mas continua sem ler/comparar nenhum código escaneado pelo usuário — só pega a primeira
  posição livre.
- `src/features/receiving/pages/ConferenciaRecebimento.tsx:160-175` — bloqueio "Item não validado" /
  "Local não validado" continua satisfeito sem scan real.

Lacuna: `handleScanItem` continua stub puro (sem leitura/comparação de código); `handleScanLocation`
ganhou efeito real no banco, mas não valida contra nenhum código escaneado.

## idx 389 — Iniciar triagem navega para /triagem/:id, rota inexistente

**Veredito: implementado** (mudou: melhorou)

- `src/routes/wmsRoutes.tsx:71-79` — rota `path="triagem/:id"` existe, renderizando
  `FormularioTriagem`.
- `src/features/quality/pages/TriagemPage.tsx:185,661` — `navigate(\`/triagem/${result.id}\`)` e
  `onNavigate={(id) => navigate(\`/triagem/${id}\`)}`, ambos apontando para a rota agora existente.
- `src/features/quality/components/triagem-page/QuickScanner.tsx:37` e `src/pages/Scanner.tsx:89` —
  idem.
- `git log -1 --format='%H %ci %s' -S'path="triagem/:id"' src/routes/wmsRoutes.tsx` →
  `fa535208d414cb003a4df4978f1dddef560cbea8` 2026-11-23 "fix(triagem): rota com id, tratamento sem id e
  fotos assinadas (F032/F033/F035) (#196)".

Lacuna: nenhuma.

## idx 392 — Resultado de triagem não grava quantidades, checklist, amostragem nem resultado "parcial"

**Veredito: parcial** (mudou: melhorou)

- `src/features/quality/pages/FormularioTriagem.tsx:144` — `handleSubmit` continua só aceitando
  `"aprovado" | "reprovado"` (sem "parcial").
- `src/features/quality/pages/FormularioTriagem.tsx:161-166` — `updateTriagem.mutateAsync` continua só
  enviando `{ id, resultado, observacoes, data_fim }`.
- `src/features/quality/pages/FormularioTriagem.tsx:68-84` — `checklist` / `quantidadeAprovada` /
  `quantidadeReprovada` / `volumes` / `amostragemConfirmada` continuam só em estado React.
- Novo: `src/features/quality/pages/FormularioTriagem.tsx:169-187` — quando reprovado e
  `quantidadeConserto > 0`, agora chama `consertoService.registrarPlanoConserto` (persistência real em
  `recuperacao_materiais`, via `src/features/quality/services/consertoService.ts`).
- `git log -1 --format='%H %s' -S'registrarPlanoConserto' src/features/quality/pages/FormularioTriagem.tsx`
  → `7663d53` "feat: setor de conserto passa a gravar de verdade (#356)".

Lacuna: checklist, quantidades aprovada/reprovada, volumes e confirmação de amostragem continuam só no
estado React, nunca persistidos; resultado "Parcial" (previsto em `docs/agentes/regras-dominio.md:20`)
continua sem caminho no formulário.

## idx 395 — Histórico de defeitos da triagem é mock hardcoded

**Veredito: implementado** (mudou: melhorou)

- `grep -rn mockHistoricoDefeitos src/` → nenhuma ocorrência; o mock foi removido de
  `src/features/quality/components/DefeitoHistorico.tsx`.
- `src/features/quality/components/DefeitoHistorico.tsx:46-60` — nova função `derivaHistoricoDefeitos`
  deriva o histórico real a partir das triagens filtradas por sku do lote
  (`triagens.filter(t => t.lotes?.produtos?.sku === sku)`).
- `src/features/quality/pages/FormularioTriagem.tsx:441-448` — chama
  `derivaHistoricoDefeitos(triagens, triagem.produto_sku)`, condicionado a
  `triagem?.produto_sku && triagens.length > 0`.
- `git log -1 --format='%H %ci %s' -S'mockHistoricoDefeitos' -- src/features/quality/components/DefeitoHistorico.tsx`
  → `5ca4583823e1d3bf60f661c0cc818fa3cc736bfd` 2026-11-21 "fix(qualidade): charts e historico de
  triagem com dados reais em vez de mock (#164)".

Lacuna: nenhuma.

---

Metodologia: todos os arquivos acima foram reabertos no checkout principal da sessão (HEAD local
`37217c6`, o commit que a tarefa pediu para auditar); este arquivo foi então commitado a partir de um
worktree isolado criado de `origin/main` em `063b234` (mais novo que o `37217c6` pedido). Nenhuma
afirmação deste documento se baseia em memória do relatório anterior sem conferência direta no fonte;
onde o `origin/main` atual (`063b234`) já diverge do `37217c6` auditado (idx 363), isso está registrado
explicitamente na "Nota de atualização" do item.
